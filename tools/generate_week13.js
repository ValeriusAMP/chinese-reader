const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { analyze, today } = require('./import_week12_feedback');

const root = path.resolve(__dirname, '..');
const directory = 'weeks/week-13';
const read = file => JSON.parse(fs.readFileSync(path.join(root, file), 'utf8'));
const json = value => JSON.stringify(value, null, 2) + '\n';
const wordsIn = paragraph => paragraph.match(/Gemini Transcribe (?:Live )?1|[^ ]+/g);
const punctuation = t => t === '\n' || /^\p{P}$/u.test(t);
const han = text => (text.match(/\p{Script=Han}/gu) || []).length;
const topics = ['philosophy', 'finance', 'geopolitics', 'AI', 'compliance', 'history'];

function earlierLexicon() {
  const terms = new Map();
  for (let week = 1; week < 13; week++) {
    const dir = `weeks/week-${String(week).padStart(2, '0')}`;
    for (const { id } of read(`${dir}/index.json`).articles) {
      for (const token of read(`${dir}/${id}.json`).tokens || []) {
        if (token.py && token.g && !token.name) terms.set(token.t, [token.py, token.g]);
      }
    }
  }
  return terms;
}

function buildReview(report) {
  const previous = read('weeks/week-12/w12d7.json');
  const terms = new Map(previous.items.flatMap(item => item.pairs || [item.word]).map(w => [w.t, w]));
  const word = t => {
    assert(terms.has(t) && report.reviewed.includes(t), `No verified prior retrieval for ${t}`);
    return terms.get(t);
  };
  const mc = (format, t, text, options, answer_index) => ({ format, word: word(t),
    [format === 'cloze' ? 'sentence' : 'prompt']: text, options, answer_index });
  const recognition = 'recognition_mc', recall = 'reverse_recall_mc', cloze = 'cloze';
  const items = [
    { format: 'matching', pairs: ['将', '机构', '庞大', '话语权', '货物'].map(word) },
    mc(recognition, '预言', '预言的意思是？', ['record', word('预言').g, 'excuse', 'agreement'], 1),
    mc(recognition, '博弈', '博弈的意思是？', ['written request', 'work schedule', 'public meeting', word('博弈').g], 3),
    mc(recognition, '格局', '格局的意思是？', [word('格局').g, 'fee', 'rumor', 'deadline'], 0),
    mc(recall, '重塑', '“reshape”用中文怎么说？', ['复核', '推迟', '重塑', '分摊'], 2),
    mc(recall, '预测', '“predict”用中文怎么说？', ['预留', '预测', '预约', '预付'], 1),
    mc(recall, '维持', '“maintain”用中文怎么说？', ['维持', '中断', '封闭', '剔除'], 0),
    mc(cloze, '证据', '监控录像拍到了事情的经过，成了调查中最有力的___。', ['预算', '规定', '许可', '证据'], 3),
    mc(cloze, '调整', '椅子太高，我的脚碰不到地，可以___一下椅子的高度吗？', ['保存', '调整', '签收', '公布'], 1),
    mc(cloze, '分散', '把货放在两个仓库，是为了___风险，不让一场火灾烧掉全部的货。', ['确认', '保持', '分散', '增加'], 2),
    mc(cloze, '轨道', '夜里没有列车时，工人才能检查两根钢轨组成的___。', ['轨道', '证件', '站台', '车厢'], 0),
    mc(cloze, '延迟', '因为停电，原本晚上七点开始的演出___到八点才开场。', ['分散', '延迟', '维持', '签收'], 1),
    mc(cloze, '预算', '搬家前她算过，租车和请人最多花三千元；三千元就是她的___。', ['报价', '补贴', '预算', '收入'], 2),
    ...['分散', '轨道'].map(t => ({ format: 'flashcard_selfrate', word: word(t), prompt: t,
      back: `${word(t).py} — ${word(t).g}` }))
  ];
  return { id: 'w13d7', week: 13, day: 7, type: 'review', title: '复习',
    eligible_word_count: terms.size,
    selection_policy: 'Practice all 17 words whose Week 12 retrieval is verified. Retry each missed cloze in a new context; use newly tapped words in reading before testing them.',
    items };
}

function build() {
  const { report } = analyze();
  const prior = earlierLexicon();
  const basic = new Set(read('tools/week11_readings.json').basic_words);
  const source = read('tools/week13_readings.json');
  const articles = source.map(({ paragraphs, lexicon, names = {}, domain_words = [], ...meta }) => {
    const targets = new Set([...meta.stretch_words, ...meta.review_words, ...domain_words, ...Object.keys(names)]);
    const seenNames = new Set();
    const tokens = paragraphs.flatMap((paragraph, index) => [
      ...(index ? [{ t: '\n', punct: true }] : []),
      ...wordsIn(paragraph).map(t => {
        if (punctuation(t)) return { t, punct: true };
        const token = { t };
        const annotated = Object.hasOwn(lexicon, t) ? lexicon[t]
          : targets.has(t) || !basic.has(t) ? prior.get(t) : undefined;
        if (annotated) [token.py, token.g] = annotated;
        assert(!targets.has(t) || annotated, `${meta.day}: missing target gloss for ${t}`);
        if (domain_words.includes(t)) token.domain = true;
        if (Object.hasOwn(names, t)) {
          token.name = true;
          token.g = names[t];
          if (!seenNames.has(t)) token.first = true;
          seenNames.add(t);
        }
        return token;
      })
    ]);
    return { id: `w13d${meta.day}`, week: 13, ...meta, target_level: 'HSK5', tokens,
      difficulty_design: { target_unknown_rate: .07, new_stretch_word_budget: 3, review_word_budget: 3 } };
  });
  const review = buildReview(report);
  const index = { week: 13, articles: [...articles.map(({ id, day, type, topic, title, target_level }) =>
    ({ id, day, type, topic, title, target_level })), { id: review.id, day: 7, type: 'review', title: review.title }] };
  const entries = [...articles, review];
  return { metrics: validate({ report, prior, source, articles, review }), index, entries };
}

function validate({ report, prior, source, articles, review }) {
  assert.deepEqual(articles.map(a => a.topic), topics);
  assert.deepEqual(articles.map(a => a.type), ['dialogue', 'article', 'article', 'dialogue', 'article', 'story']);
  const priorEvidence = new Set([...report.tapped, ...report.reviewed]);
  const positions = [0, 0, 0, 0];
  let uniquelyLongest = 0;
  const allStretch = new Set();
  const readings = articles.map((a, i) => {
    assert.equal(a.day, i + 1);
    const body = a.tokens.map(t => t.t).join('');
    assert.equal(body, source[i].paragraphs.map(p => wordsIn(p).join('')).join('\n'));
    if (a.type === 'story') assert(body.startsWith('【前情提要】'));
    const chars = han(a.type === 'story' ? body.split('\n').slice(1).join('') : body);
    assert(chars >= 270 && chars <= 340, `${a.id}: ${chars} Han characters`);
    const words = a.tokens.filter(t => !t.punct);
    const coverage = words.filter(t => t.py && t.g).length / words.length;
    assert(coverage >= .45, `${a.id}: insufficient tappable coverage (${coverage})`);
    assert(new Set(words.filter(t => t.domain).map(t => t.t)).size <= 5);
    for (const t of a.tokens) {
      assert.equal(Boolean(t.punct), punctuation(t.t));
      assert.equal(Boolean(t.py), Boolean(t.g));
    }
    for (const name of Object.keys(source[i].names || {})) {
      const occurrences = words.filter(t => t.t === name);
      assert(occurrences.length && occurrences.every(t => t.name && t.py && t.g));
      assert(occurrences[0].first && occurrences.slice(1).every(t => !t.first));
    }
    assert.equal(a.stretch_words.length, 3);
    assert.equal(a.review_words.length, 3);
    const targets = new Set([...a.stretch_words, ...a.review_words]);
    assert.equal(targets.size, 6);
    for (const t of targets) assert(words.some(w => w.t === t && w.py && w.g), `${a.id}: missing target ${t}`);
    for (const t of a.stretch_words) {
      assert(!prior.has(t) && !priorEvidence.has(t) && !allStretch.has(t), `${a.id}: stretch word already seen (${t})`);
      allStretch.add(t);
    }
    for (const t of a.review_words) assert(priorEvidence.has(t), `${a.id}: no Week 12 feedback for ${t}`);
    assert.equal(a.comprehension.length, 3);
    const [tf, ...mc] = a.comprehension;
    assert.equal(tf.type, 'true_false');
    assert.equal(typeof tf.answer, 'boolean');
    assert(a.comprehension.every(q => typeof q.q === 'string' && q.q.trim()));
    for (const q of mc) {
      assert.equal(q.type, 'multiple_choice');
      assert.equal(q.options.length, 4);
      assert.equal(new Set(q.options).size, 4);
      assert(Number.isInteger(q.answer_index) && q.answer_index >= 0 && q.answer_index < 4);
      positions[q.answer_index]++;
      const lengths = q.options.map(opt => [...opt].length);
      const max = Math.max(...lengths);
      assert(max - Math.min(...lengths) <= 6, `${a.id}: wildly differing option lengths: ${q.q}`);
      if (lengths[q.answer_index] === max && lengths.filter(n => n === max).length === 1) uniquelyLongest++;
    }
    return { day: a.day, title: a.title, chars, tappable_percent: +(coverage * 100).toFixed(1) };
  });
  assert.deepEqual(positions, [3, 3, 3, 3]);
  assert(uniquelyLongest <= 3, `${uniquelyLongest} correct options uniquely longest`);
  const ai = articles[3];
  assert.equal(ai.news_date, ai.sources[0].published_at);
  assert.equal(ai.news_checked_at, today);
  assert(ai.sources.every(s => s.accessed_at === today && s.url.startsWith('https://')));
  const age = (Date.parse(today) - Date.parse(ai.news_date)) / 86400000;
  assert(age >= 0 && age < 7);
  assert.equal(ai.conversation_phrases.length, 3);
  const clozes = review.items.filter(i => i.format === 'cloze');
  assert(report.missed.every(w => clozes.some(i => i.word.t === w)));
  assert.equal(review.items.length, 15);
  assert.equal(review.items[0].pairs.length, 5);
  assert.equal(review.items.filter(i => i.format === 'recognition_mc').length, 3);
  assert.equal(review.items.filter(i => i.format === 'reverse_recall_mc').length, 3);
  assert.equal(review.items.filter(i => i.format === 'flashcard_selfrate').length, 2);
  assert.equal(clozes.length, 6);
  const prevClozes = read('weeks/week-12/w12d7.json').items.filter(i => i.format === 'cloze').map(i => i.sentence);
  for (const item of review.items) {
    for (const w of item.pairs || [item.word]) assert(w.py && w.g);
    if (item.options) {
      assert.equal(item.options.length, 4);
      assert.equal(new Set(item.options).size, 4);
      assert.equal(item.options[item.answer_index], item.format === 'recognition_mc' ? item.word.g : item.word.t);
    }
    if (item.format === 'cloze') {
      assert.equal((item.sentence.match(/___/g) || []).length, 1);
      assert(!prevClozes.includes(item.sentence));
      assert(articles.every(a => !a.tokens.map(t => t.t).join('').includes(item.sentence.replace('___', item.word.t))));
    }
  }
  const selected = new Set(review.items.flatMap(i => (i.pairs || [i.word]).map(w => w.t)));
  assert.deepEqual(selected, new Set(report.reviewed));
  return { readings, reviewExercises: review.items.length, reviewWords: selected.size, clozeRetakes: report.missed };
}

function main() {
  const verify = process.argv.includes('--check');
  const { metrics, index, entries } = build();
  const manifest = read('weeks/manifest.json');
  if (verify) {
    assert.equal(manifest.latest, 13);
    assert.equal(manifest.weeks.filter(w => w === 13).length, 1);
    assert.deepEqual(read(`${directory}/index.json`), index);
    for (const entry of entries) assert.deepEqual(read(`${directory}/${entry.id}.json`), entry);
  } else {
    assert.equal(manifest.latest, 12, 'Expected Week 12 to be the latest week; use --check to verify existing output');
    assert(!manifest.weeks.includes(13));
    fs.mkdirSync(path.join(root, directory));
    for (const entry of entries) fs.writeFileSync(path.join(root, directory, `${entry.id}.json`), json(entry), { flag: 'wx' });
    fs.writeFileSync(path.join(root, directory, 'index.json'), json(index), { flag: 'wx' });
    manifest.weeks.push(13);
    manifest.latest = 13;
    fs.writeFileSync(path.join(root, 'weeks/manifest.json'), json(manifest));
  }
  console.log(json(metrics));
}

if (require.main === module) main();
module.exports = { build };
