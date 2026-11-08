const fs = require('fs');
const path = require('path');
const ROOT = path.resolve(__dirname, '..');
const read = p => JSON.parse(fs.readFileSync(path.join(ROOT, p), 'utf8'));
const write = (p, value) => fs.writeFileSync(path.join(ROOT, p), JSON.stringify(value, null, 2) + '\n', 'utf8');
const today = '2026-11-08', week = 11;
const memory = read('memory.json');
if (!memory.history.find(h => h.week === 10)?.feedback_import) throw Error('Import Week 10 feedback first');
if (memory.history.some(h => h.week === week) || fs.existsSync(path.join(ROOT, 'weeks/week-11'))) {
  throw Error('Week 11 already exists; refusing to overwrite learner content');
}
const source = read('tools/week11_readings.json');
const lex = new Map();
for (let n = 1; n <= 10; n++) {
  const dir = `weeks/week-${String(n).padStart(2, '0')}`;
  for (const meta of read(`${dir}/index.json`).articles) {
    for (const t of read(`${dir}/${meta.id}.json`).tokens || []) {
      if (t.py && t.g) lex.set(t.t, { py: t.py, g: t.g });
    }
  }
}
for (const w of memory.words) lex.set(w.t, { py: w.py, g: w.g });
for (const [t, [py, g]] of Object.entries(source.lexicon)) lex.set(t, { py, g });
const basic = new Set(source.basic_words);
const missing = new Set();
const generated = source.articles.map(a => {
  const targets = new Set([...a.stretch_words, ...a.review_words, ...(a.domain_words || []), ...Object.keys(a.names || {})]);
  const first = new Set(), tokens = [];
  a.paragraphs.forEach((paragraph, i) => {
    if (i) tokens.push({ t: '\n', punct: true });
    for (const t of paragraph.split(/\s+/)) {
      if (/^\p{P}+$/u.test(t)) {
        for (const c of t) tokens.push({ t: c, punct: true });
        continue;
      }
      const token = { t };
      if (!basic.has(t) || targets.has(t)) {
        if (!lex.has(t)) missing.add(t);
        else Object.assign(token, lex.get(t));
      }
      if ((a.domain_words || []).includes(t)) token.domain = true;
      if (a.names?.[t]) {
        token.name = true;
        token.g = a.names[t];
        if (!first.has(t)) { token.first = true; first.add(t); }
      }
      tokens.push(token);
    }
  });
  const { paragraphs, names, domain_words, ...meta } = a;
  return { id: `w11d${a.day}`, week, ...meta, tokens,
    difficulty_design: { target_unknown_rate: .07, new_stretch_word_budget: 3, review_word_budget: 3 } };
});
if (missing.size) throw Error('Missing annotations: ' + [...missing].join(' '));

const word = t => {
  const w = memory.words.find(w => w.t === t);
  if (!w || w.first_seen >= today || memory.names_seen.some(n => n.t === t)) throw Error('Ineligible review: ' + t);
  return { t, ...(lex.get(t) || { py: w.py, g: w.g }) };
};
const mc = (format, t, prompt, options, answer_index) => ({ format, word: word(t),
  ...(format === 'cloze' ? { sentence: prompt } : { prompt }), options, answer_index });
const items = [
  { format: 'matching', pairs: ['将', '机构', '格局', '话语权', '经营'].map(word) },
  mc('recognition_mc', '预言', '预言的意思是：', ['repair', 'prophecy', 'permission', 'payment'], 1),
  mc('recognition_mc', '余地', '余地的意思是：', ['room to adjust', 'route to follow', 'reason to refuse', 'record to keep'], 0),
  mc('recognition_mc', '博弈', '博弈的意思是：', ['a fixed timetable', 'an advance payment', 'a strategic contest', 'a detailed record'], 2),
  mc('reverse_recall_mc', '重塑', '“reshape”用中文怎么说？', ['重复', '保留', '维护', '重塑'], 3),
  mc('reverse_recall_mc', '预测', '“predict”用中文怎么说？', ['预测', '预算', '预付', '预约'], 0),
  mc('reverse_recall_mc', '承诺', '“promise”用中文怎么说？', ['承认', '承诺', '承担', '接受'], 1),
  mc('cloze', '证据', '门口的录像拍下了事情经过，为调查提供了重要的___。', ['余地', '费用', '证据', '格局'], 2),
  mc('cloze', '调整', '新椅子太高了，她把座位向下___了一点，坐着就舒服多了。', ['保存', '分散', '宣布', '调整'], 3),
  mc('cloze', '分散', '为避免丢失全部照片，他把备份___存放在几台不同的电脑上。', ['分散', '履行', '维持', '依赖'], 0),
  mc('cloze', '轨道', '维修人员先清理电车行驶的___，再让车辆通行。', ['预算', '轨道', '机构', '立场'], 1),
  mc('cloze', '延迟', '歌声已经响起，字幕却过了两秒才出现，看来字幕有些___。', ['承诺', '重塑', '延迟', '固执'], 2),
  mc('cloze', '预算', '装修还没开始，两人先商量最多能花多少钱，定下一个___。', ['证据', '博弈', '预言', '预算'], 3),
];
const selected = new Set(items.flatMap(i => i.pairs || [i.word]).map(w => w.t));
const eligible = [...new Map(memory.words.map(w => [w.t, w])).values()]
  .filter(w => w.first_seen < today && !memory.names_seen.some(n => n.t === w.t));
const priority = w => w.lapses * 3 + (w.due <= today ? 2 : 0);
const top11 = [...eligible].sort((a, b) => priority(b) - priority(a)).slice(0, 11);
for (const w of top11) if (!selected.has(w.t)) throw Error('Missing priority review: ' + w.t);
const weakest = eligible.filter(w => selected.has(w.t)).sort((a, b) => b.lapses - a.lapses).slice(0, 2);
for (const w of weakest) {
  const annotated = word(w.t);
  items.push({ format: 'flashcard_selfrate', word: annotated, prompt: w.t, back: `${annotated.py} — ${annotated.g}` });
}
const review = { id: 'w11d7', week, day: 7, type: 'review', title: '复习', eligible_word_count: eligible.length,
  selection_policy: 'Top 11 eligible words by lapse/due priority, all seven Week 10 review misses, and varied older vocabulary. New Week 10 taps get reading exposure before retrieval testing.', items };

// Apply explicit topic preferences while preserving past ratings and learned vocabulary.
const excluded = ['boxing', 'MMA', 'fighter/martial-artist', 'astrophysics', 'physics', 'science/space'];
for (const topic of memory.topics) {
  if (excluded.includes(topic.name)) {
    topic.active = false;
    topic.excluded_at = today;
    topic.exclusion_reason = 'Direct learner request: replace combat and physics topics with history and AI.';
  }
  if (topic.name === 'history') {
    topic.active = true;
    topic.note += ' Week 11 onward: explicit replacement for combat; the historical serial counts as the weekly history slot.';
  }
  if (topic.name === 'high technology') topic.note += ' Week 11 onward: use current, verified AI/technology news to explain useful concepts in everyday Chinese.';
}
memory.topics.push({ name: 'AI', register: 'informal', preference: 3, shown: 0, liked: 0, active: true,
  note: 'Explicit learner request. Anchor every AI/technology reading in verified news from the generation week; explain two or three concepts in accessible Chinese with reusable conversational phrases. Avoid technical specifications and unverified release claims.' });
memory.weekly_mix.combat_bodybuilding_max = 0;
memory.weekly_mix.required_topics = ['history', 'AI'];
memory.topic_policy = { updated_at: today, source: 'direct learner request', excluded_topics: excluded,
  excluded_themes: ['fighting and boxing', 'physics and astrophysics'],
  replacement_topics: ['history', 'AI'],
  history_slot: 'A historical serialized story counts as history; use the existing historical story.',
  technology_news: { required: true, news_window_days: 7, prefer_primary_sources: true,
    source_fields: ['title', 'url', 'published_at', 'accessed_at'],
    learning_goal: 'Discuss the news and explain basic AI ideas to someone in Chinese; teach two or three concepts through concrete examples.',
    fallback: 'If no suitable current-week primary source can be verified, state this clearly; never relabel an older release as this week’s news.' } };
memory.story.genre_rotation = memory.story.genre_rotation.filter(g => !/fighter|space|sci-fi|physics/.test(g));
if (memory.story.current.title !== '《雨夜驿站》' || memory.story.current.current_chapter !== 1) throw Error('Unexpected story state');
memory.story.current.current_chapter = 2;
memory.story.current.synopsis = '明代雨夜，信使沈宁因桥被大水冲坏而停在驿站。许伯建议绕北边小路。沈宁发现公文上多了一处印章，门外有人警告他不要送信。';
for (const a of generated) memory.topics.find(t => t.name === a.topic).shown++;
memory.profile.last_updated = today;
memory.history.push({ week, generated_at: today, mode: memory.profile.status,
  difficulty_policy: 'Controlled HSK5; 270–340 Han characters; three stretch and three review words per reading; broad tap coverage and literal comprehension.',
  topic_policy: 'History and current-week AI news replace combat and physics.',
  articles: [...generated, review].map(a => ({ day: a.day, id: a.id, type: a.type, topic: a.topic || null,
    ...(a.register ? { register: a.register, target_level: a.target_level } : {}), feedback: null })) });
memory.calibration_notes.week11_generation = { generated_at: today, target_unknown_rate: .07,
  topic_changes: memory.topic_policy, vocabulary_policy: 'Prioritize reactivation after Week 10; new taps may appear in readings but not this review session.',
  review_words: [...selected], news_source_date: '2026-11-05' };
const manifest = read('weeks/manifest.json');
manifest.weeks.push(week);
manifest.latest = week;

// Preflight the complete batch before publishing it to the offline reader.
for (const a of generated) {
  const words = a.tokens.filter(t => !t.punct);
  const chars = (a.tokens.map(t => t.t).join('').match(/\p{Script=Han}/gu) || []).length;
  if (chars < 270 || chars > 340) throw Error(a.id + ': invalid length ' + chars);
  if (words.filter(t => t.py && t.g).length / words.length < .45) throw Error(a.id + ': annotation coverage');
}
fs.mkdirSync(path.join(ROOT, 'weeks/week-11'));
for (const a of [...generated, review]) write(`weeks/week-11/${a.id}.json`, a);
write('weeks/week-11/index.json', { week, articles: [...generated.map(({ id, day, type, topic, title, target_level }) =>
  ({ id, day, type, topic, title, target_level })), { id: review.id, day: 7, type: 'review', title: review.title }] });
write('memory.json', memory);
write('weeks/manifest.json', manifest);
console.log('Generated Week 11: six readings and a 15-item review.');
