const fs = require('fs'), path = require('path'), assert = require('assert/strict');
const root = path.resolve(__dirname, '..');
const read = p => JSON.parse(fs.readFileSync(path.join(root, p), 'utf8'));
const index = read('weeks/week-11/index.json');
const memory = read('memory.json');
const positions = [0, 0, 0, 0], report = [];
let longest = 0;
assert.equal(index.week, 11);
assert.equal(index.articles.length, 7);
assert.equal(index.articles.filter(a => a.type === 'dialogue').length, 2);
assert.equal(index.articles.filter(a => a.type === 'story').length, 1);
assert.deepEqual(index.articles.slice(0, 6).map(a => a.topic), ['philosophy', 'finance', 'geopolitics', 'AI', 'compliance', 'history']);
const source = read('tools/week11_readings.json');
const basic = new Set(source.basic_words);
for (let day = 1; day <= 6; day++) {
  const a = read(`weeks/week-11/w11d${day}.json`);
  assert.equal(a.id, `w11d${day}`); assert.equal(a.week, 11); assert.equal(a.day, day);
  assert.equal(a.target_level, 'HSK5');
  assert.equal(a.title, index.articles[day - 1].title);
  const body = a.tokens.map(t => t.t).join('');
  const expected = source.articles[day - 1].paragraphs.map(p => p.replace(/\s+/g, '')).join('\n');
  assert.equal(body, expected, `${a.id}: tokenization changes the prose`);
  assert(!body.includes('\ufffd') && !/[A-Za-z]/.test(body.replace('Cosmos', '')));
  const chars = (body.match(/\p{Script=Han}/gu) || []).length;
  assert(chars >= 270 && chars <= 340, `${a.id}: ${chars} characters`);
  const words = a.tokens.filter(t => !t.punct), coverage = words.filter(t => t.py && t.g).length / words.length;
  assert(coverage >= .45, `${a.id}: insufficient tap coverage`);
  assert.equal(a.stretch_words.length, 3); assert.equal(a.review_words.length, 3);
  assert(new Set(a.tokens.filter(t => t.domain).map(t => t.t)).size <= 5);
  for (const t of words) {
    assert.equal(Boolean(t.py), Boolean(t.g));
    if (!t.py) assert(basic.has(t.t), `${a.id}: unexplained bare word ${t.t}`);
    if (t.domain || t.name) assert(t.py && t.g);
  }
  for (const t of [...a.stretch_words, ...a.review_words]) assert(words.some(w => w.t === t && w.py && w.g));
  for (const t of a.stretch_words) assert(!memory.words.some(w => w.t === t), `Stretch word added to SRS without a tap: ${t}`);
  for (const t of a.review_words) assert(memory.words.some(w => w.t === t));
  const names = [...new Set(words.filter(t => t.name).map(t => t.t))];
  for (const name of names) {
    const occurrences = words.filter(t => t.t === name);
    assert(occurrences.every(t => t.name)); assert(occurrences[0].first);
    assert.equal(occurrences.filter(t => t.first).length, 1);
    assert(!memory.words.some(w => w.t === name));
  }
  assert.equal(a.comprehension.length, 3);
  assert.equal(a.comprehension[0].type, 'true_false'); assert.equal(typeof a.comprehension[0].answer, 'boolean');
  for (const q of a.comprehension.slice(1)) {
    assert.equal(q.type, 'multiple_choice'); assert.equal(q.options.length, 4);
    assert.equal(new Set(q.options).size, 4); assert(q.answer_index >= 0 && q.answer_index < 4);
    positions[q.answer_index]++;
    const sizes = q.options.map(s => [...s].length), max = Math.max(...sizes);
    assert(max - Math.min(...sizes) <= 6, `${a.id}: uneven option lengths`);
    if (sizes[q.answer_index] === max && sizes.filter(n => n === max).length === 1) longest++;
  }
  report.push({ day, title: a.title, chars, coverage: +(coverage * 100).toFixed(1) });
}
assert(positions.every(n => n === 3));
assert(longest <= 3, `Correct answer is uniquely longest ${longest} times`);
const ai = read('weeks/week-11/w11d4.json');
assert.equal(ai.news_date, '2026-11-05'); assert.equal(ai.news_checked_at, '2026-11-08');
assert.equal(ai.sources[0].published_at, ai.news_date);
const age = (Date.parse(ai.news_checked_at) - Date.parse(ai.news_date)) / 86400000;
assert(age >= 0 && age <= 7); assert(ai.sources[0].url.startsWith('https://huggingface.co/blog/nvidia/'));
assert.equal(ai.conversation_phrases.length, 3);
assert.equal(read('weeks/week-11/w11d6.json').topic, 'history');
assert.equal(memory.story.current.title, '《雨夜驿站》'); assert.equal(memory.story.current.current_chapter, 2);
assert(memory.story.genre_rotation.every(g => !/fighter|space|physics/.test(g)));
const review = read('weeks/week-11/w11d7.json');
assert.equal(review.items.length, 15);
const counts = {}, selected = new Set();
for (const item of review.items) {
  counts[item.format] = (counts[item.format] || 0) + 1;
  for (const w of item.pairs || [item.word]) {
    selected.add(w.t);
    assert(memory.words.some(t => t.t === w.t && t.first_seen < '2026-11-08'));
    assert(!memory.names_seen.some(t => t.t === w.t)); assert(w.py && w.g);
  }
  if (item.options) {
    assert.equal(item.options.length, 4); assert.equal(new Set(item.options).size, 4);
    assert(item.answer_index >= 0 && item.answer_index < 4);
    if (['cloze', 'reverse_recall_mc'].includes(item.format)) assert.equal(item.options[item.answer_index], item.word.t);
    if (item.format === 'cloze') {
      assert.equal((item.sentence.match(/___/g) || []).length, 1);
      for (const a of source.articles) assert(!a.paragraphs.some(p => p.replace(/\s/g, '').includes(item.sentence.replace('___', item.word.t))));
    }
  }
}
assert.deepEqual(counts, memory.review_config.format_mix);
assert.equal(review.items[0].pairs.length, 5); assert.equal(selected.size, 17);
for (const t of ['余地', '证据', '调整', '轨道', '重塑', '分散', '预言']) assert(selected.has(t));
const eligible = [...new Map(memory.words.map(w => [w.t, w])).values()].filter(w => w.first_seen < '2026-11-08' && !memory.names_seen.some(n => n.t === w.t));
assert.equal(review.eligible_word_count, eligible.length);
const weakest = eligible.filter(w => selected.has(w.t)).sort((a, b) => b.lapses - a.lapses).slice(0, 2).map(w => w.t);
assert.deepEqual(review.items.filter(i => i.format === 'flashcard_selfrate').map(i => i.word.t), weakest);
const manifest = read('weeks/manifest.json');
assert.equal(manifest.latest, 11); assert.equal(manifest.weeks.filter(n => n === 11).length, 1);
assert.equal(memory.history.filter(h => h.week === 11).length, 1);
const old = memory.history.find(h => h.week === 10);
assert(old.articles.every(a => a.feedback));
assert.equal(old.articles.find(a => a.day === 7).feedback.review_accuracy, 12 / 19);
assert.equal(memory.calibration_notes.week10_update.per_level.HSK5.comprehension_correct, 11);
assert.equal(memory.profile.level_estimate, 'HSK5'); assert.equal(memory.profile.target_unknown_word_rate, .07);
for (const t of ['boxing', 'MMA', 'fighter/martial-artist', 'astrophysics']) assert.equal(memory.topics.find(x => x.name === t).active, false);
assert.deepEqual(memory.weekly_mix.required_topics, ['history', 'AI']);
assert.equal(memory.topic_policy.technology_news.required, true);
assert.equal(memory.profile.last_updated, '2026-11-08');
console.log(JSON.stringify({ ok: true, report, positions, longest, reviewFormats: counts, reviewWords: selected.size, eligibleWords: eligible.length }, null, 2));
