const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');
const readings = require('./week12_readings');
const { validate, eligibleWords } = require('./validate_week12');

const root = path.resolve(__dirname, '..');
const read = file => JSON.parse(fs.readFileSync(path.join(root, file), 'utf8'));
const write = (file, value) => fs.writeFileSync(path.join(root, file), JSON.stringify(value, null, 2) + '\n', 'utf8');
const today = '2026-11-29';
const week = 12;
const directory = 'weeks/week-12';
const extraBasic = '甲 乙 点 晚 分钟 老人 回 位 办 桌子 四百 元 水 三百 另一 第二天 五十 二百八十 七十 一天 下雨 卖 辆 车 南边 长 二十四 图 第一 家里 第二 红 脸 地点 有人 两天 很快 带 雨 衣服 想到 一眼 热水 刚 左边 一滴 两 每';
const annotatedBasics = new Set('时间 还是 订 印 贴 定 每人 一共 最后 水果 装 运 商店 半天 较 两边 公司 批 帽子 颜色 图书馆 介绍 图 放到 桌上 正是 穿 热水'.split(' '));
const basic = new Set([...read('tools/week11_readings.json').basic_words, ...extraBasic.split(' '), 'Niji 8']
  .filter(t => !annotatedBasics.has(t)));

function lexicon(memory) {
  const terms = new Map();
  for (let n = 1; n < week; n++) {
    const dir = `weeks/week-${String(n).padStart(2, '0')}`;
    for (const { id } of read(`${dir}/index.json`).articles) {
      for (const { t, py, g } of read(`${dir}/${id}.json`).tokens || []) {
        if (py && g) terms.set(t, { py, g });
      }
    }
  }
  for (const { t, py, g } of memory.words) terms.set(t, { py, g });
  const additions = fs.readFileSync(path.join(root, 'tools/week12_lexicon.txt'), 'utf8');
  for (const line of additions.trim().split(/\r?\n/)) {
    const [t, py, g] = line.split('|');
    terms.set(t, { py, g });
  }
  return terms;
}

function buildReadings(terms) {
  const missing = new Set();
  const articles = readings.map(({ paragraphs, names = {}, domain_words = [], ...meta }) => {
    const targets = new Set([...meta.stretch_words, ...meta.review_words, ...domain_words, ...Object.keys(names)]);
    const seen = new Set();
    const tokens = [];
    paragraphs.forEach((paragraph, index) => {
      if (index) tokens.push({ t: '\n', punct: true });
      for (const t of paragraph.match(/Niji 8|[^ ]+/g)) {
        if (/^\p{P}$/u.test(t)) {
          tokens.push({ t, punct: true });
          continue;
        }
        const token = { t };
        if (!basic.has(t) || targets.has(t)) {
          if (!terms.has(t)) missing.add(t);
          Object.assign(token, terms.get(t));
        }
        if (domain_words.includes(t)) token.domain = true;
        if (Object.hasOwn(names, t)) {
          token.name = true;
          token.g = names[t];
          if (!seen.has(t)) token.first = true;
          seen.add(t);
        }
        tokens.push(token);
      }
    });
    return { id: `w12d${meta.day}`, week, ...meta, target_level: 'HSK5', tokens,
      difficulty_design: { target_unknown_rate: .07, new_stretch_word_budget: 3, review_word_budget: 3 } };
  });
  assert(!missing.size, 'Missing annotations: ' + [...missing].join(' '));
  return articles;
}

function buildReview(memory, terms) {
  const eligible = eligibleWords(memory, today);
  const word = t => {
    assert(eligible.some(w => w.t === t), 'Ineligible review word: ' + t);
    return { t, ...terms.get(t) };
  };
  const mc = (format, t, prompt, options, answer_index) => ({ format, word: word(t),
    [format === 'cloze' ? 'sentence' : 'prompt']: prompt, options, answer_index });
  const recognition = 'recognition_mc', recall = 'reverse_recall_mc', cloze = 'cloze';
  const items = [
    { format: 'matching', pairs: ['将', '机构', '格局', '话语权', '货物'].map(word) },
    mc(recognition, '预言', '预言的意思是？', ['excuse', 'prophecy', 'evidence', 'agreement'], 1),
    mc(recognition, '博弈', '博弈的意思是？', ['work schedule', 'public statement', 'strategic contest', 'written request'], 2),
    mc(recognition, '庞大', '庞大的意思是？', ['enormous', 'fragile', 'narrow', 'ordinary'], 0),
    mc(recall, '重塑', '“reshape”用中文怎么说？', ['回顾', '维持', '推迟', '重塑'], 3),
    mc(recall, '预测', '“predict”用中文怎么说？', ['预测', '预约', '预付', '预留'], 0),
    mc(recall, '维持', '“maintain”用中文怎么说？', ['改道', '维持', '辨认', '延迟'], 1),
    mc(cloze, '证据', '这张收据显示她已经付过钱，可以作为___。', ['承诺', '预算', '证据', '提议'], 2),
    mc(cloze, '调整', '从九点改到十点以后，请记得___日历上的会议时间。', ['分散', '签收', '预测', '调整'], 3),
    mc(cloze, '分散', '入口太挤了，老师请大家___到操场的各个角落。', ['分散', '剔除', '留痕', '调高'], 0),
    mc(cloze, '轨道', '地铁列车沿着两根钢轨铺成的___向前行驶。', ['线索', '轨道', '场景', '仓库'], 1),
    mc(cloze, '延迟', '因为大雪，原定八点起飞的航班___到十点才起飞。', ['分散', '核实', '延迟', '归档'], 2),
    mc(cloze, '预算', '我们最多能花两千元装修。这笔钱就是这次装修的___。', ['证据', '余地', '轨道', '预算'], 3),
    ...['预言', '重塑'].map(t => {
      const annotated = word(t);
      return { format: 'flashcard_selfrate', word: annotated, prompt: t, back: `${annotated.py} — ${annotated.g}` };
    })
  ];
  return { id: 'w12d7', week, day: 7, type: 'review', title: '复习', eligible_word_count: eligible.length,
    selection_policy: 'Revisit all six missed cloze words in new sentences, include the 13 highest lapse/due priorities and three older words, and use new taps first in reading.', items };
}

function buildBatch(memory) {
  const terms = lexicon(memory);
  return { articles: buildReadings(terms), review: buildReview(memory, terms) };
}

function main() {
  const memory = read('memory.json');
  const manifest = read('weeks/manifest.json');
  assert(memory.history.find(h => h.week === 11)?.feedback_import, 'Import Week 11 feedback first');
  assert(manifest.latest === 11 && !manifest.weeks.includes(week), 'Expected Week 11 to be the latest week');
  assert(!memory.history.some(h => h.week === week) && !fs.existsSync(path.join(root, directory)), 'Week 12 already exists');
  assert.equal(memory.story.current.title, '《雨夜驿站》');
  assert.equal(memory.story.current.current_chapter, 2);

  const { articles, review } = buildBatch(memory);
  const entries = [...articles, review];
  const index = { week, articles: [...articles.map(({ id, day, type, topic, title, target_level }) =>
    ({ id, day, type, topic, title, target_level })), { id: review.id, day: 7, type: 'review', title: review.title }] };

  memory.story.current.current_chapter = 3;
  memory.story.current.synopsis += ' 第二章，沈宁在外衣夹层发现母亲留下的纸条，提醒他留意指北路之人的左手。许伯把左手藏在袖中，袖口滴下了墨。';
  for (const { topic } of articles) memory.topics.find(t => t.name === topic).shown++;
  memory.profile.last_updated = today;
  memory.history.push({ week, generated_at: today, mode: memory.profile.status,
    difficulty_policy: 'Controlled HSK5, 7% unknown-word design target, and fewer period terms in the historical chapter.',
    articles: entries.map(({ id, day, type, topic, register, target_level }) =>
      ({ id, day, type, topic: topic || null, register, target_level, feedback: null })) });
  memory.calibration_notes.week12_generation = { generated_at: today, target_unknown_rate: .07,
    vocabulary_policy: review.selection_policy, news_source_date: articles[3].news_date };
  manifest.weeks.push(week);
  manifest.latest = week;

  const report = validate({ articles, review, index, manifest, memory, basic, today });
  fs.mkdirSync(path.join(root, directory));
  for (const a of entries) write(`${directory}/${a.id}.json`, a);
  write(`${directory}/index.json`, index);
  write('memory.json', memory);
  write('weeks/manifest.json', manifest);
  console.log(JSON.stringify(report, null, 2));
  return report;
}

module.exports = { basic, buildBatch, main, today };
if (require.main === module) main();
