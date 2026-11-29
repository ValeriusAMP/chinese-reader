const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const readings = require('./week12_readings');

function eligibleWords(memory, today) {
  const names = new Set(memory.names_seen.map(n => n.t));
  return [...new Map(memory.words.map(w => [w.t, w])).values()]
    .filter(w => w.first_seen < today && !names.has(w.t));
}

function validate({ articles, review, index, manifest, memory, basic, today }) {
  assert.deepEqual(articles.map(a => a.topic), ['philosophy', 'finance', 'geopolitics', 'AI', 'compliance', 'history']);
  assert.equal(articles.filter(a => a.type === 'dialogue').length, 2);
  assert.equal(articles.filter(a => a.type === 'story').length, 1);
  assert.equal(index.week, 12);
  assert.equal(index.articles.length, 7);
  const stored = new Set(memory.words.map(w => w.t));
  const seenPrior = new Set([...stored, ...memory.week2_words.map(w => w.t), ...memory.names_seen.map(w => w.t)]);
  const positions = [0, 0, 0, 0];
  let uniquelyLongest = 0;
  const report = articles.map((a, i) => {
    const day = i + 1;
    assert.equal(a.day, day);
    assert.equal(a.week, 12);
    assert.equal(a.id, `w12d${day}`);
    assert.equal(a.target_level, 'HSK5');
    for (const field of ['id', 'day', 'type', 'topic', 'title', 'target_level']) {
      assert.equal(index.articles[i][field], a[field]);
    }
    const body = a.tokens.map(t => t.t).join('');
    const expected = readings[i].paragraphs.map(p => p.match(/Niji 8|[^ ]+/g).join('')).join('\n');
    assert.equal(body, expected, a.id + ': tokenized text differs from source');
    const countHan = text => (text.match(/\p{Script=Han}/gu) || []).length;
    const chars = countHan(a.type === 'story' ? body.split('\n').slice(1).join('') : body);
    assert(chars >= 270 && chars <= 340, a.id + ': invalid Han count ' + chars);
    const words = a.tokens.filter(t => !t.punct);
    const coverage = words.filter(t => t.py && t.g).length / words.length;
    assert(coverage >= .45, a.id + ': insufficient tappable coverage ' + coverage);
    assert(new Set(words.filter(t => t.domain).map(t => t.t)).size <= 5);
    for (const t of a.tokens) {
      assert.equal(Boolean(t.punct), t.t === '\n' || /^\p{P}$/u.test(t.t));
      assert.equal(Boolean(t.py), Boolean(t.g));
      if (!t.punct && !t.py) assert(basic.has(t.t) && !t.domain && !t.name, a.id + ': missing annotation for ' + t.t);
    }
    for (const [name] of Object.entries(readings[i].names || {})) {
      const occurrences = words.filter(t => t.t === name);
      assert(occurrences.length && occurrences.every(t => t.name && t.py && t.g));
      assert(occurrences[0].first && occurrences.slice(1).every(t => !t.first));
      assert(!stored.has(name));
    }
    assert.equal(a.stretch_words.length, 3);
    assert.equal(a.review_words.length, 3);
    const targets = new Set([...a.stretch_words, ...a.review_words]);
    assert.equal(targets.size, 6);
    for (const t of targets) assert(words.some(w => w.t === t && w.py && w.g), a.id + ': missing target ' + t);
    assert(a.stretch_words.every(t => !seenPrior.has(t)));
    assert(a.review_words.every(t => stored.has(t)));
    assert.equal(a.comprehension.length, 3);
    const [tf, ...mc] = a.comprehension;
    assert.equal(tf.type, 'true_false');
    assert.equal(typeof tf.answer, 'boolean');
    for (const q of mc) {
      assert.equal(q.type, 'multiple_choice');
      assert.equal(new Set(q.options).size, 4);
      assert(Number.isInteger(q.answer_index) && q.answer_index >= 0 && q.answer_index < 4);
      positions[q.answer_index]++;
      const sizes = q.options.map(s => [...s].length);
      const max = Math.max(...sizes);
      assert(max - Math.min(...sizes) <= 6);
      if (sizes[q.answer_index] === max && sizes.filter(n => n === max).length === 1) uniquelyLongest++;
    }
    return { day, title: a.title, chars, coverage: +(coverage * 100).toFixed(1) };
  });
  assert.deepEqual(positions, [3, 3, 3, 3]);
  assert(uniquelyLongest <= 3, 'Too many uniquely longest correct answers: ' + uniquelyLongest);
  assert(articles[5].tokens.map(t => t.t).join('').startsWith('【前情提要】'));
  const ai = articles[3], source = ai.sources[0];
  assert.equal(source.published_at, ai.news_date);
  assert.equal(source.accessed_at, today);
  assert.equal(ai.news_checked_at, today);
  assert.equal(source.title, 'Welcome to Niji 8!');
  assert.equal(source.url, 'https://nijijourney.com/blog/niji-8');
  const age = (Date.parse(today) - Date.parse(source.published_at)) / 86400000;
  assert(age >= 0 && age < memory.topic_policy.technology_news.news_window_days);
  assert.equal(ai.conversation_phrases.length, 3);

  assert.deepEqual(index.articles[6], { id: review.id, day: 7, type: 'review', title: review.title });
  assert.equal(review.id, 'w12d7');
  assert.equal(review.week, 12);
  assert.equal(review.items.length, memory.review_config.items_per_session);
  assert.equal(review.items[0].pairs.length, 5);
  const eligible = eligibleWords(memory, today);
  assert.equal(review.eligible_word_count, eligible.length);
  const eligibleTexts = new Set(eligible.map(w => w.t));
  const selected = new Set();
  const counts = {};
  for (const item of review.items) {
    counts[item.format] = (counts[item.format] || 0) + 1;
    for (const w of item.pairs || [item.word]) {
      assert(w.py && w.g && eligibleTexts.has(w.t), 'Ineligible review word ' + w.t);
      selected.add(w.t);
    }
    if (item.options) {
      assert.equal(new Set(item.options).size, 4);
      assert(Number.isInteger(item.answer_index) && item.answer_index >= 0 && item.answer_index < 4);
      assert.equal(item.options[item.answer_index], item.format === 'recognition_mc' ? item.word.g : item.word.t);
    }
    if (item.format === 'cloze') {
      assert.equal((item.sentence.match(/___/g) || []).length, 1);
      assert(articles.every(a => !a.tokens.map(t => t.t).join('').includes(item.sentence.replace('___', item.word.t))));
    }
  }
  assert.deepEqual(counts, memory.review_config.format_mix);
  assert.equal(selected.size, 17);
  const priority = w => w.lapses * 3 + (w.due <= today ? 2 : 0);
  const ranked = eligible.sort((a, b) => priority(b) - priority(a));
  assert(ranked.slice(0, 13).every(w => selected.has(w.t)));
  assert.deepEqual(review.items.filter(i => i.format === 'flashcard_selfrate').map(i => i.word.t), ranked.slice(0, 2).map(w => w.t));

  const previous = memory.history.find(h => h.week === 11);
  assert(previous.feedback_import?.source_sha256 && previous.articles.every(a => a.feedback));
  assert.equal(previous.articles[6].feedback.review_accuracy, 13 / 19);
  const clozeWords = review.items.filter(i => i.format === 'cloze').map(i => i.word.t).sort();
  assert.deepEqual(clozeWords, [...previous.articles[6].feedback.words_lapsed].sort());
  assert.equal(memory.calibration_notes.week11_update.per_level.HSK5.comprehension_correct, 16);
  assert.equal(memory.profile.level_estimate, 'HSK5');
  assert.equal(memory.profile.target_unknown_word_rate, .07);
  assert.equal(memory.profile.last_updated, today);
  assert.equal(memory.story.current.title, '《雨夜驿站》');
  assert.equal(memory.story.current.current_chapter, 3);
  assert.deepEqual(memory.weekly_mix.required_topics, ['history', 'AI']);
  assert.equal(memory.topic_policy.technology_news.required, true);
  assert.equal(memory.history.filter(h => h.week === 12).length, 1);
  assert.equal(manifest.latest, 12);
  assert.equal(manifest.weeks.filter(w => w === 12).length, 1);
  return { readings: report, reviewFormats: counts, reviewWords: selected.size, eligibleWords: eligible.length };
}

function main() {
  const { basic, buildBatch, today } = require('./generate_week12');
  const root = path.resolve(__dirname, '..');
  const read = file => JSON.parse(fs.readFileSync(path.join(root, file), 'utf8'));
  const dir = 'weeks/week-12';
  const index = read(`${dir}/index.json`);
  const entries = index.articles.map(({ id }) => read(`${dir}/${id}.json`));
  const memory = read('memory.json');
  const saved = { articles: entries.slice(0, 6), review: entries[6] };
  assert.deepEqual(saved, buildBatch(memory), 'Saved readings and review differ from the generator output');
  const report = validate({ ...saved, index, basic, today, manifest: read('weeks/manifest.json'), memory });
  console.log(JSON.stringify(report, null, 2));
}

module.exports = { eligibleWords, validate, main };
if (require.main === module) main();
