const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const { importFeedback } = require('./import_week10_feedback');

const root = path.resolve(__dirname, '..');
const directory = 'weeks/week-12';
const read = file => JSON.parse(fs.readFileSync(path.join(root, file), 'utf8'));
const today = '2026-12-13';

function analyze() {
  const raw = fs.readFileSync(path.join(root, directory, 'week-12-feedback.json'));
  const feedback = JSON.parse(raw.toString('utf8').replace(/^\uFEFF/, ''));
  const index = read(`${directory}/index.json`);
  assert.equal(feedback.week, index.week);
  const readings = new Map(index.articles.filter(a => a.type !== 'review')
    .map(({ id }) => [id, read(`${directory}/${id}.json`)]));
  assert.deepEqual(feedback.articles.map(a => a.id), [...readings.keys()]);
  const tapped = new Set();
  const unconfirmed = [];
  const confirmed = [];
  for (const item of feedback.articles) {
    const article = readings.get(item.id);
    assert.equal(item.topic, article.topic);
    assert.equal(item.type, article.type);
    assert.equal(item.target_level, article.target_level);
    assert.deepEqual(item.comprehension.map(q => q.type), article.comprehension.map(q => q.type));
    for (const q of item.comprehension) assert.equal(typeof q.correct, 'boolean');
    for (const { t } of item.words_tapped) {
      const token = article.tokens.find(w => w.t === t && w.py && w.g);
      assert(token, `${item.id}: unexpected tap ${t}`);
      if (!token.name) tapped.add(t);
    }
    if (item.comment?.trim()) {
      assert(item.id === 'w12d6' && item.comment.trim() === '没看过', 'New comments need manual assessment');
      unconfirmed.push(item.id);
    } else if (item.completed) confirmed.push(item);
  }
  const answered = confirmed.flatMap(a => a.comprehension);
  const reviewArticle = read(`${directory}/w12d7.json`);
  const key = (format, word) => JSON.stringify([format, word]);
  const expected = new Set(reviewArticle.items.flatMap(i => (i.pairs || [i.word]).map(w => key(i.format, w.t))));
  assert.deepEqual(new Set(feedback.review_results.map(r => key(r.format, r.word))), expected);
  assert.equal(feedback.review_results.length, expected.size);
  const missed = new Set();
  const reviewed = new Set();
  let reviewCorrect = 0;
  for (const result of feedback.review_results) {
    if (result.format === 'flashcard_selfrate') assert(['got_it', 'missed'].includes(result.self_rating));
    else assert.equal(typeof result.correct, 'boolean');
    const correct = result.format === 'flashcard_selfrate' ? result.self_rating === 'got_it' : result.correct;
    if (correct) reviewCorrect++;
    else missed.add(result.word);
    reviewed.add(result.word);
  }
  const report = {
    source_sha256: crypto.createHash('sha256').update(raw).digest('hex'),
    confirmedReadings: confirmed.length,
    unconfirmed, comprehensionCorrect: answered.filter(a => a.correct).length,
    comprehensionTotal: answered.length, tapped: [...tapped], reviewed: [...reviewed],
    reviewCorrect, reviewTotal: expected.size, missed: [...missed],
  };
  return { report, feedback, readings };
}

function importPrivateMemory() {
  const memoryPath = path.join(root, 'memory.json');
  if (!fs.existsSync(memoryPath)) return { status: 'not_available', reason: 'memory.json is private and not present' };
  const { report, feedback, readings } = analyze();
  const memory = read('memory.json');
  const previous = memory.history.find(entry => entry.week === 12);
  if (previous?.feedback_import?.source_sha256 === report.source_sha256) return { status: 'already_imported' };
  // Preserve the raw export; the explicit learner note overrides the completed flag for passive SRS and calibration only.
  const calibrated = { ...feedback, articles: feedback.articles.map(item => report.unconfirmed.includes(item.id)
    ? { ...item, completed: false } : item) };
  const result = importFeedback(memory, calibrated, readings, today, report.source_sha256, {
    week: 12,
    domainFor(_text, token, article) { return token?.domain ? article.topic : undefined; },
    assessComment() {
      return { observations: '没看过 says the learner has not read/seen it before; do not infer reading difficulty from the quiz.',
        strengths: ['Natural use of 过 to express experience'], areas_to_improve: [] };
    },
    assessment: {
      difficulty: 'Four of five confirmed readings were just right; philosophy was too easy. The historical chapter is unconfirmed.',
      verdict: 'Retain controlled HSK5, with more inference in philosophy and a self-contained history recap.',
      topic_signal: 'Geopolitics and history were disliked; retain the established topics but change the angle and improve entry points.',
      next_week_target: 'Retain the 7% design target. Practice all four missed cloze words in fresh contexts and use newly tapped words in reading first.'
    }
  });
  const scratch = fs.mkdtempSync(path.join(root, '.week12-memory-'));
  try {
    const temporary = path.join(scratch, 'memory.json');
    fs.writeFileSync(temporary, JSON.stringify(memory, null, 2) + '\n', { encoding: 'utf8', mode: 0o600, flag: 'wx' });
    fs.renameSync(temporary, memoryPath);
  } finally {
    fs.rmSync(scratch, { recursive: true, force: true });
  }
  return { status: 'imported', result };
}

if (require.main === module) {
  const { report } = analyze();
  console.log(JSON.stringify({ ...report, privateMemory: importPrivateMemory() }, null, 2));
}
module.exports = { analyze, importPrivateMemory, today };
