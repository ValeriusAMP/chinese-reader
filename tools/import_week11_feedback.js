const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const { importFeedback } = require('./import_week10_feedback');

const root = path.resolve(__dirname, '..');
const dir = path.join(root, 'weeks/week-11');
const memoryPath = path.join(root, 'memory.json');
const read = file => JSON.parse(fs.readFileSync(file, 'utf8'));

function main() {
  const raw = fs.readFileSync(path.join(dir, 'week-11-feedback.json'));
  const feedback = JSON.parse(raw.toString('utf8').replace(/^\uFEFF/, ''));
  const memory = read(memoryPath);
  const { articles } = read(path.join(dir, 'index.json'));
  const readings = new Map(articles.filter(a => a.type !== 'review')
    .map(a => [a.id, read(path.join(dir, `${a.id}.json`))]));
  const today = '2026-11-29';
  const history = memory.history.find(entry => entry.week === 11);
  const sourceHash = crypto.createHash('sha256').update(raw).digest('hex');
  if (history?.feedback_import?.source_sha256 === sourceHash) {
    console.log('Week 11 feedback already imported.');
    return;
  }
  if (feedback.articles.some(a => a.comment?.trim())) {
    throw Error('This export includes new writing comments that require assessment.');
  }
  const report = importFeedback(memory, feedback, readings, today, sourceHash, {
    week: 11,
    domainFor(text, token, article) {
      if (text === '英伟达') return 'AI';
      if (text === '预算') return undefined;
      return token?.domain ? article.topic : undefined;
    },
    assessment: {
      difficulty: 'Five of six readings felt just right. The historical chapter felt too hard; all six readings were completed.',
      verdict: 'Controlled HSK5 remains appropriate. Comprehension was 16/18; the history chapter had the highest tap rate despite 3/3 comprehension.',
      topic_signal: 'All six topic ratings were neutral.',
      next_week_target: 'Retain the 7% design target. Use shorter clauses and fewer period terms in the serial, concrete examples in compliance, and new cloze contexts for all six missed review words.'
    }
  });
  const serialized = JSON.stringify(memory, null, 2) + '\n';
  JSON.parse(serialized);
  const temporary = memoryPath + '.week11.tmp';
  fs.writeFileSync(temporary, serialized, 'utf8');
  fs.renameSync(temporary, memoryPath);
  console.log(JSON.stringify(report, null, 2));
  return report;
}

module.exports = { main };
if (require.main === module) main();
