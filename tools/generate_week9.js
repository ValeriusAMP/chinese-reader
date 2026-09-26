const fs = require("fs");
const path = require("path");

const week = 9;
const today = "2026-09-26";
const outputDir = "weeks/week-09";
const memory = JSON.parse(fs.readFileSync("memory.json", "utf8"));
const punct = new Set(["，", "。", "：", "；", "？", "！", "“", "”", "《", "》", "、", "（", "）", "—", "…"]);

const lex = new Map();
for (let priorWeek = 1; priorWeek <= 8; priorWeek++) {
  const dir = `weeks/week-${String(priorWeek).padStart(2, "0")}`;
  const index = JSON.parse(fs.readFileSync(`${dir}/index.json`, "utf8"));
  for (const meta of index.articles) {
    const file = `${dir}/${meta.id}.json`;
    if (!fs.existsSync(file)) continue;
    const article = JSON.parse(fs.readFileSync(file, "utf8"));
    for (const token of article.tokens || []) {
      if (!token.punct && token.py && token.g && !lex.has(token.t)) lex.set(token.t, { py: token.py, g: token.g });
    }
  }
}
for (const word of [...memory.words, ...(memory.names_seen || [])]) {
  if (word.py && word.g && !lex.has(word.t)) lex.set(word.t, { py: word.py, g: word.g });
}

const additions = {
  反驳: ["fǎnbó", "refute"], 偏见: ["piānjiàn", "bias/prejudice"], 让步: ["ràngbù", "concession"],
  复利: ["fùlì", "compound interest"], 本金: ["běnjīn", "principal"], 波动: ["bōdòng", "fluctuation"],
  港口: ["gǎngkǒu", "port"], 航道: ["hángdào", "shipping lane"], 绕行: ["ràoxíng", "take a detour"],
  引力波: ["yǐnlìbō", "gravitational wave"], 碰撞: ["pèngzhuàng", "collision"], 时空: ["shíkōng", "spacetime"],
  超大型在线平台: ["chāodàxíng zàixiàn píngtái", "very large online platform (VLOP)"],
  合规: ["hégé", "compliance/compliant"], 风险评估: ["fēngxiǎn pínggū", "risk assessment"],
  运营: ["yùnyíng", "operate"], 欧盟: ["Ōuméng", "European Union"], 认定: ["rèndìng", "designate/determine"],
  上线: ["shàngxiàn", "launch/go live"], 未成年人: ["wèichéngniánrén", "minor"], 滥用: ["lànyòng", "misuse"],
  测试: ["cèshì", "test"], 资料: ["zīliào", "materials/information"],
  隐瞒: ["yǐnmán", "conceal"], 退赛: ["tuìsài", "withdraw from a competition"], 旧伤: ["jiùshāng", "old injury"],
  观点: ["guāndiǎn", "viewpoint"], 争论: ["zhēnglùn", "debate"], 对方: ["duìfāng", "the other side"],
  事实: ["shìshí", "fact"], 结论: ["jiélùn", "conclusion"], 讨论: ["tǎolùn", "discussion"],
  存款: ["cúnkuǎn", "savings"], 利息: ["lìxī", "interest"], 回报: ["huíbào", "return"],
  风险: ["fēngxiǎn", "risk"], 市场: ["shìchǎng", "market"], 长期: ["chángqī", "long term"],
  海运: ["hǎiyùn", "sea freight"], 货船: ["huòchuán", "cargo ship"], 成本: ["chéngběn", "cost"],
  路线: ["lùxiàn", "route"], 保险: ["bǎoxiǎn", "insurance"], 延误: ["yánwù", "delay"],
  黑洞: ["hēidòng", "black hole"], 探测器: ["tàncèqì", "detector"], 信号: ["xìnhào", "signal"],
  距离: ["jùlí", "distance"], 宇宙: ["yǔzhòu", "universe"], 变化: ["biànhuà", "change"],
  用户: ["yònghù", "user"], 功能: ["gōngnéng", "feature/function"], 反馈: ["fǎnkuì", "feedback"],
  团队: ["tuánduì", "team"], 产品: ["chǎnpǐn", "product"], 付费: ["fùfèi", "pay/paid"],
  父亲: ["fùqīn", "father"], 真相: ["zhēnxiàng", "truth"], 伤势: ["shāngshì", "injury condition"],
  录像: ["lùxiàng", "video recording"], 奖金: ["jiǎngjīn", "prize money"], 决定: ["juédìng", "decide"],
  林野: ["Lín Yě", "Lin Ye"], 周岚: ["Zhōu Lán", "Zhou Lan"], 陈叔: ["Chén shū", "Uncle Chen"],
};
for (const [text, [py, g]] of Object.entries(additions)) lex.set(text, { py, g });

const articles = [
  {
    day: 1, type: "dialogue", topic: "philosophy", register: "informal", target_level: "HSK5",
    title: "赢了争论，就代表自己是对的吗？",
    stretch_words: ["反驳", "偏见", "让步"], review_words: ["立场", "证据", "固执"],
    paragraphs: [
      "小雨 跟 阿哲 争论 以后 ， 很 高兴 地 说 ： “ 对方 最后 没有 反驳 我 ， 所以 我 一定 是 对的 。 ” 阿哲 问 ： “ 他 是 同意 了 ， 还是 只是不想 再 说 ？ ”",
      "小雨 想了想 ： “ 他 可能 有点 生气 。 可是 我 的 证据 比较 多 ， 说话 也 更 清楚 。 ” 阿哲 说 ， 表达 得 好 ， 只能 证明 一个人 会 争论 ， 不能 直接 证明 结论 正确 。",
      "有时候 ， 对方 不熟悉 资料 ， 或者 没有 时间 准备 。 这时 赢得 讨论 ， 可能 只是 占了 条件 的 便宜 。 反过来 ， 一个人 说话 紧张 ， 他的 观点 也 不一定 错 。",
      "小雨 问 ： “ 那 怎么 知道 自己 有没有 偏见 ？ ” 阿哲 建议 她 先 把 对方 最强 的 理由 重新 说 一遍 。 如果 对方 认为 她 说得 公平 ， 再 检查 双方 使用 的 事实 。",
      "“ 如果 我 发现 对方 有 一部分 道理 呢 ？ ” “ 那就 让步 一部分 。 改变 立场 不等于 失败 ， 固执 地 保护 面子 才 会 让 人 离 真相 更远 。 ” 小雨 决定 第二天 继续 讨论 ， 但 先 问 对方 昨天 为什么 停下 。",
    ],
    comprehension: [
      { type: "true_false", q: "阿哲认为说话更清楚就一定代表结论正确。", answer: false },
      { type: "multiple_choice", q: "阿哲建议小雨先做什么？", options: ["重说对方最强的理由", "收集更多相同的观点", "拒绝承认任何的让步", "结束所有相关的讨论"], answer_index: 0 },
      { type: "multiple_choice", q: "文章对让步的看法是什么？", options: ["让步总会失去自己的立场", "让步一部分不等于失败", "让步说明原来的证据全错", "让步只适合正式的比赛"], answer_index: 1 },
    ],
  },
  {
    day: 2, type: "article", topic: "finance", register: "formal", target_level: "HSK5",
    title: "复利不是魔法，时间才是关键",
    stretch_words: ["复利", "本金", "波动"], review_words: ["预算", "调整", "余地"],
    paragraphs: [
      "很多人 第一次 听到 复利 ， 会 把 它 想成 一种 很快 赚钱 的 方法 。 其实 ， 复利 的 意思 很 简单 ： 存款 得到 的 利息 ， 以后 也 可以 继续 产生 利息 。",
      "假设 一个人 放入 一万元 本金 ， 每年 得到 同样 比例 的 回报 。 第一年 的 变化 不大 ， 第二年 也 不会 突然 变多 。 真正 明显 的 差别 ， 往往 要 在 很多年 以后 才 出现 。",
      "因此 ， 复利 最 需要 的 不是 聪明 的 预测 ， 而是 时间 。 如果 为了 短期 消费 常常 取出 存款 ， 或者 因为 市场 波动 就 立刻 改变 计划 ， 时间 的 作用 会 被 打断 。",
      "不过 ， 长期 投资 也 有 风险 ， 回报 从来 不是 保证 。 一个人 应该 先 留下 应急 的 钱 ， 做好 日常 预算 ， 再 根据 收入 和 目标 调整 投入 ， 给 生活 保留 余地 。",
      "复利 不是 让 人 忘记 风险 的 魔法 。 它 只是 提醒 我们 ： 小额 而 稳定 的 行动 ， 如果 能够 坚持 很久 ， 结果 可能 比 一次 很大的 决定 更 重要 。",
    ],
    comprehension: [
      { type: "true_false", q: "文章说复利能保证每个人快速获得回报。", answer: false },
      { type: "multiple_choice", q: "复利明显的差别通常何时出现？", options: ["刚放入本金的当天", "第一次调整预算以后", "坚持很多年以后", "市场停止波动以后"], answer_index: 2 },
      { type: "multiple_choice", q: "投资以前应该先做什么？", options: ["借钱增加最初的本金", "预测每次市场的变化", "取消全部日常的消费", "留下应急的钱并做预算"], answer_index: 3 },
    ],
  },
  {
    day: 3, type: "article", topic: "geopolitics", register: "formal", target_level: "HSK5",
    title: "一条航道堵住，为什么世界都会感到影响？",
    stretch_words: ["港口", "航道", "绕行"], review_words: ["供应链", "博弈", "格局"],
    paragraphs: [
      "世界 上 很多 货物 依靠 海运 。 货船 看起来 可以 在 大海 上 自由 行驶 ， 其实 常常 必须 通过 少数 狭窄 的 航道 。 这些 地方 像 海上 的 门 ， 连接 不同 的 港口 和 市场 。",
      "如果 一条 重要 航道 因为 事故 或 冲突 暂时 关闭 ， 货船 就 要 等待 或 绕行 。 更长 的 路线 会 增加 燃料 、 时间 和 保险 成本 ， 货物 到达 商店 的 日期 也 可能 延误 。",
      "影响 不只 在 海上 。 工厂 如果 等不到 一个 小 零件 ， 整条 供应链 都 可能 放慢 。 企业 为了 防止 再次 中断 ， 会 寻找 新 港口 ， 或者 把 货物 分散 到 几条 路线 。",
      "航道 也 因此 成为 国家 博弈 的 一部分 。 谁 能 保证 安全 ， 谁 能够 制定 规则 ， 都 会 影响 地区 的 贸易 格局 。 不过 ， 合作 往往 比 单独 控制 更 可靠 。",
      "一条 航道 出现 问题 ， 世界 各地 的 价格 都 可能 变化 。 这 说明 全球 贸易 虽然 庞大 ， 却 依靠 一些 很具体 的 地点 维持 运转 。",
    ],
    comprehension: [
      { type: "true_false", q: "重要航道关闭后，货船有时需要绕行。", answer: true },
      { type: "multiple_choice", q: "货船绕行会直接增加什么？", options: ["港口附近的人口", "时间和运输成本", "工厂生产的零件", "商店出售的种类"], answer_index: 1 },
      { type: "multiple_choice", q: "企业怎样减少航道中断的风险？", options: ["寻找新港口并分散路线", "停止使用所有海上运输", "只向一个市场出售货物", "等待原来航道自己恢复"], answer_index: 0 },
    ],
  },
  {
    day: 4, type: "article", topic: "astrophysics", register: "formal", target_level: "HSK5",
    title: "看不见的波，怎样告诉我们黑洞相撞？",
    stretch_words: ["引力波", "碰撞", "时空"], review_words: ["轨道", "信号", "宇宙"],
    paragraphs: [
      "两个 黑洞 围着 对方 运动 时 ， 它们 的 轨道 会 越来越 小 ， 速度 越来越 快 。 最后 ， 两个 黑洞 发生 碰撞 ， 合成 一个 更大的 黑洞 。 这个 过程 不会 发出 普通 的 光 。",
      "但是 ， 碰撞 会 让 周围 的 时空 产生 很小 的 变化 。 这种 变化 像 水面 的 波 一样 向外 传播 ， 科学家 把 它 叫作 引力波 。 它 经过 地球 时 ， 影响 比 一个 原子 还 小 。",
      "为了 找到 这样 微弱 的 信号 ， 探测器 会 比较 两条 很长 的 通道 。 如果 两边 的 距离 出现 特定 变化 ， 而且 不同 地点 同时 记录 到 相近 信号 ， 科学家 才 会 认真 分析 。",
      "信号 的 形状 能 告诉 人们 黑洞 有多重 、 距离 多远 ， 以及 碰撞 前 运动 的 速度 。 不同 的 黑洞 会 留下 不同 的 变化 ， 就像 声音 能 帮助 我们 分清 不同 乐器 。",
      "过去 ， 人类 主要 靠 光 观察 宇宙 。 引力波 提供 了 另一种 方法 ， 让 那些 不发光 的 天体 也 能 被 研究 。 我们 看不见 波 本身 ， 却 能 从 信号 了解 遥远 的 碰撞 。",
    ],
    comprehension: [
      { type: "true_false", q: "两个黑洞碰撞时会发出普通的光。", answer: false },
      { type: "multiple_choice", q: "探测器为什么比较两条长通道？", options: ["计算恒星发出的温度", "观察行星经过的周期", "判断黑洞有没有发光", "寻找极小的距离变化"], answer_index: 3 },
      { type: "multiple_choice", q: "引力波信号能提供什么信息？", options: ["每颗恒星表面的颜色", "所有行星准确的位置", "黑洞重量和碰撞距离", "宇宙未来变化的答案"], answer_index: 2 },
    ],
  },
  {
    day: 5, type: "dialogue", topic: "compliance", register: "professional", target_level: "HSK5",
    title: "新功能上线前，合规团队为什么总是先问问题？",
    stretch_words: ["超大型在线平台", "合规", "风险评估"], review_words: ["证据", "调整", "机构"],
    paragraphs: [
      "一家 来自 中国 的 大型 网络 平台 在 欧洲 运营 ， 并 被 欧盟 认定 为 超大型在线平台 。 中国 产品 团队 准备 推出 新 推荐 功能 ， 欧洲 合规 经理 李敏 请 他们 在 上线 前 开个 短会 。",
      "产品 经理 问 ： “ 功能 还 没有 完成 ， 现在 谈 合规 会不会 太早 ？ ” 李敏 回答 ： “ 我 不是 要求 大家 给出 答案 。 我们 先 了解 功能 的 目的 、 面向 哪些 用户 ， 和 推荐 方法 有 什么 变化 。 ”",
      "她 解释 ， 这类 平台 推出 重要 功能 前 ， 常要 先 做 风险评估 。 团队 要 考虑 ： 它 会不会 让 未成年人 容易 看到 不合适 的 内容 ？ 会不会 被 人 滥用 ？ 用户 是否 清楚 知道 为什么 看到 某个 推荐 ？",
      "产品 经理 担心 检查 会 延迟 上线 。 李敏 说 ： “ 越早 发现 问题 ， 调整 的 成本 越低 。 合规 团队 不是 只 会 说 不行 ， 我们 可以 找到 风险 更小 的 做法 。 ” 她 请 团队 保存 测试 结果 和 决定 的 理由 。",
      "如果 欧洲 的 机构 以后 提出 问题 ， 公司 就 能 用 这些 证据 说明 当时 怎样 判断 和 调整 。 产品 经理 点头 ： “ 那 我们 明天 先 用 一页 资料 介绍 功能 ， 你们 告诉 我们 最需要 回答 的 三个 问题 。 ”",
    ],
    comprehension: [
      { type: "true_false", q: "李敏要求产品团队在第一次短会上给出所有答案。", answer: false },
      { type: "multiple_choice", q: "李敏为什么希望尽早了解新功能？", options: ["方便更早发现并调整风险", "替产品团队决定上线日期", "马上回答机构所有的问题", "减少产品团队测试的次数"], answer_index: 0 },
      { type: "multiple_choice", q: "团队为什么要保存测试结果和决定理由？", options: ["以后可以取消风险评估", "让用户选择公司的经理", "向机构说明当时的判断", "保证新功能一定会成功"], answer_index: 2 },
    ],
  },
  {
    day: 6, type: "story", topic: "fighter/martial-artist", register: "narrative", target_level: "HSK5",
    title: "《逆风拳馆》第三章：没有说完的真相",
    stretch_words: ["隐瞒", "退赛", "旧伤"], review_words: ["报名表", "检查", "承诺"],
    names: { 林野: "Lin Ye", 周岚: "Zhou Lan", 陈叔: "Uncle Chen" },
    paragraphs: [
      "前情 ： 林野 想 参加 业余 比赛 ， 用 奖金 帮助 即将 关门 的 拳馆 。 教练 周岚 一直 反对 ， 因为 林野 的 父亲 受伤 前 ， 曾 要求 她 阻止 儿子 比赛 。 陈叔 却 说 ， 周岚 隐瞒 了 一半 真相 。",
      "陈叔 拿出 一段 旧 录像 。 画面 里 ， 林野 的 父亲 在 比赛 前 已经 捂着 肩膀 ， 周岚 要求 他 退赛 ， 他 却 说 自己 有 资格 决定 。 比赛 开始 不久 ， 旧伤 就 变得 更严重 。",
      "林野 看完 ， 问 ： “ 父亲 后来 为什么 只怪 自己 ？ ” 陈叔 说 ， 那场 比赛 的 奖金 本来 也 是 为了 救 拳馆 。 他 不是 遗憾 上台 ， 而是 遗憾 把 所有人 的 希望 都 放在 一场 比赛 上 。",
      "周岚 终于 开口 ： “ 我 没有 告诉 你 ， 是 怕 你 觉得 自己 必须 完成 他 没做完 的 事 。 ” 林野 很 生气 ， 但 没有 立刻 反驳 。 他 明白 周岚 隐瞒 真相 ， 也 明白 她 害怕 历史 重复 。",
      "第二天 ， 林野 主动 接受 肩膀 检查 ， 并 承诺 ： 如果 医生 认为 安全 ， 他 才 参加 比赛 ； 同时 ， 三个人 一起 寻找 其他 收入 。 周岚 看了 很久 ， 最后 在 报名表 上 签了 名 。",
    ],
    comprehension: [
      { type: "true_false", q: "录像显示林野的父亲比赛前肩膀已经有伤。", answer: true },
      { type: "multiple_choice", q: "父亲真正遗憾的是什么？", options: ["没有拿到比赛的资格", "把希望全放在一场比赛", "没有让周岚参加比赛", "把旧录像交给了陈叔"], answer_index: 1 },
      { type: "multiple_choice", q: "周岚最后为什么愿意签名？", options: ["林野保证一定获得奖金", "林野提出了更安全的计划", "陈叔决定代替林野比赛", "医生已经取消所有的检查"], answer_index: 1 },
    ],
  },
];

function tokenize(article) {
  const tokens = [];
  const firstNames = new Set();
  for (let p = 0; p < article.paragraphs.length; p++) {
    if (p > 0) tokens.push({ t: "\n", punct: true });
    for (const piece of article.paragraphs[p].trim().split(/\s+/)) {
      if ([...piece].every((char) => punct.has(char))) {
        for (const char of piece) tokens.push({ t: char, punct: true });
        continue;
      }
      const entry = lex.get(piece);
      const token = entry ? { t: piece, py: entry.py, g: entry.g } : { t: piece };
      if (article.names && article.names[piece]) {
        token.name = true;
        token.g = article.names[piece];
        if (!firstNames.has(piece)) { token.first = true; firstNames.add(piece); }
      }
      tokens.push(token);
    }
  }
  return tokens;
}

function word(text) {
  const item = memory.words.find((candidate) => candidate.t === text);
  if (!item) throw new Error(`Review word missing from memory: ${text}`);
  return { t: item.t, py: item.py, g: item.g };
}

function buildReviewDay() {
  const eligible = memory.words.filter((item) => item.first_seen < today);
  const items = [
    { format: "matching", pairs: ["立场", "预算", "恒星", "验证", "报名表"].map(word) },
    { format: "recognition_mc", word: word("固执"), prompt: "固执的意思是：", options: ["change a budget", "refuse to change one's view", "observe a distant star", "return a payment"], answer_index: 1 },
    { format: "recognition_mc", word: word("余地"), prompt: "余地的意思是：", options: ["room for adjustment", "proof of an argument", "route across the sea", "promise to a customer"], answer_index: 0 },
    { format: "recognition_mc", word: word("格局"), prompt: "格局的意思是：", options: ["temporary refund", "training qualification", "overall pattern", "traditional time period"], answer_index: 2 },
    { format: "reverse_recall_mc", word: word("预言"), prompt: "“prophecy / prediction”用中文怎么说？", options: ["遗憾", "预言", "轨道", "预算"], answer_index: 1 },
    { format: "reverse_recall_mc", word: word("博弈"), prompt: "“strategic contest / game”用中文怎么说？", options: ["波动", "承诺", "博弈", "证据"], answer_index: 2 },
    { format: "reverse_recall_mc", word: word("退款"), prompt: "“refund”用中文怎么说？", options: ["退款", "反驳", "试探", "调整"], answer_index: 0 },
    { format: "cloze", word: word("证据"), sentence: "只有观点还不够，我们还需要可靠的___。", options: ["预算", "证据", "资格", "轨道"], answer_index: 1 },
    { format: "cloze", word: word("调整"), sentence: "收入变化以后，他重新___了每月计划。", options: ["退款", "隐瞒", "调整", "碰撞"], answer_index: 2 },
    { format: "cloze", word: word("轨道"), sentence: "两颗天体沿着各自的___运动。", options: ["立场", "余地", "港口", "轨道"], answer_index: 3 },
    { format: "cloze", word: word("承诺"), sentence: "付费比口头称赞代表更真实的___。", options: ["承诺", "波动", "格局", "遗憾"], answer_index: 0 },
    { format: "cloze", word: word("延迟"), sentence: "因为没有及时接受检查，比赛只能___。", options: ["证据", "预算", "延迟", "立场"], answer_index: 2 },
    { format: "cloze", word: word("重塑"), sentence: "新的贸易路线可能___地区经济。", options: ["验证", "重塑", "反驳", "退款"], answer_index: 1 },
    { format: "flashcard_selfrate", word: word("预言"), prompt: "预言", back: `${word("预言").py} — ${word("预言").g}` },
    { format: "flashcard_selfrate", word: word("博弈"), prompt: "博弈", back: `${word("博弈").py} — ${word("博弈").g}` },
  ];
  return { id: "w9d7", week, day: 7, type: "review", title: "复习", eligible_word_count: eligible.length, items };
}

function chineseCharCount(tokens) {
  return tokens.reduce((sum, token) => sum + [...token.t].filter((char) => /\p{Script=Han}/u.test(char)).length, 0);
}

fs.mkdirSync(outputDir, { recursive: true });
const summaries = [];
for (const article of articles) {
  const tokens = tokenize(article);
  const file = {
    id: `w9d${article.day}`, week, day: article.day, type: article.type, topic: article.topic,
    register: article.register, target_level: article.target_level, title: article.title, tokens,
    stretch_words: article.stretch_words, review_words: article.review_words,
    difficulty_design: { target_unknown_rate: 0.07, new_stretch_word_budget: 3, review_word_budget: 3 },
    comprehension: article.comprehension,
  };
  fs.writeFileSync(path.join(outputDir, `${file.id}.json`), `${JSON.stringify(file, null, 2)}\n`, "utf8");
  const meaningful = tokens.filter((token) => !token.punct);
  const tappable = meaningful.filter((token) => token.py && token.g);
  summaries.push({
    id: file.id, title: file.title, chars: chineseCharCount(tokens), meaningful: meaningful.length,
    tappable: tappable.length, coverage: +(tappable.length / meaningful.length).toFixed(3),
    plain: [...new Set(meaningful.filter((token) => !token.py).map((token) => token.t))],
  });
}

const review = buildReviewDay();
fs.writeFileSync(path.join(outputDir, "w9d7.json"), `${JSON.stringify(review, null, 2)}\n`, "utf8");
const index = {
  week,
  articles: [
    ...articles.map((article) => ({ id: `w9d${article.day}`, day: article.day, type: article.type, topic: article.topic, title: article.title, target_level: article.target_level })),
    { id: "w9d7", day: 7, type: "review", title: "复习" },
  ],
};
fs.writeFileSync(path.join(outputDir, "index.json"), `${JSON.stringify(index, null, 2)}\n`, "utf8");

const alreadyRecorded = memory.history.some((entry) => entry.week === week);
if (!memory.topics.some((topic) => topic.name === "compliance")) {
  memory.topics.push({
    name: "compliance",
    register: "professional",
    preference: 0,
    shown: 0,
    liked: 0,
    note: "Practical China–Europe VLOP compliance and government-relations communication. Introduce only a few technical terms at a time and favor language useful with Chinese product and operations colleagues.",
  });
}
memory.domain_vocab.compliance ||= { learning: 0, known: 0 };
if (!alreadyRecorded) {
  for (const article of articles) {
    const topic = memory.topics.find((candidate) => candidate.name === article.topic);
    if (topic) topic.shown += 1;
  }
}
memory.story.current = {
  title: "《逆风拳馆》", genre: "fighter/martial-artist", total_chapters: 4, current_chapter: 4,
  target_level: "HSK5",
  synopsis: "林野从旧录像得知父亲带伤参赛，是为了用奖金救拳馆；父亲真正遗憾的是把所有希望压在一场比赛上。林野提出先接受检查并寻找其他收入，周岚终于签下报名表。",
};
memory.profile.last_updated = today;
memory.history = memory.history.filter((entry) => entry.week !== week);
memory.history.push({
  week, generated_at: today, mode: memory.profile.status,
  difficulty_policy: "Stable HSK5: 270–340 Han characters, short concrete sentences, three new stretch words and three review words per reading, broad annotation, target tap rate 7%.",
  question_policy: "Correct-option positions are balanced; story questions are literal and supported by an opening recap.",
  articles: [
    ...articles.map((article) => ({ day: article.day, id: `w9d${article.day}`, type: article.type, topic: article.topic, register: article.register, target_level: article.target_level, feedback: null })),
    { day: 7, id: "w9d7", type: "review", topic: null, feedback: null },
  ],
});
memory.calibration_notes.week9_generation = {
  generated_at: today, target_unknown_rate: 0.07, han_character_target: "270–340 per reading",
  vocabulary_budget: "3 new stretch words + 3 review words per reading.",
  content_policy: "Favor Week 8 liked topics; replace the weaker venture-capital slot with one introductory China–Europe VLOP compliance dialogue; retain two professional readings and three intellectual readings; recap the serialized story before Chapter 3.",
};
fs.writeFileSync("memory.json", `${JSON.stringify(memory, null, 2)}\n`, "utf8");

const manifest = JSON.parse(fs.readFileSync("weeks/manifest.json", "utf8"));
if (!manifest.weeks.includes(week)) manifest.weeks.push(week);
manifest.weeks.sort((a, b) => a - b);
manifest.latest = week;
fs.writeFileSync("weeks/manifest.json", `${JSON.stringify(manifest, null, 2)}\n`, "utf8");
console.log(JSON.stringify({ summaries, reviewItems: review.items.length }, null, 2));
