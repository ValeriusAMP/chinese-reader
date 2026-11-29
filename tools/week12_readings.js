module.exports = [
  {
    day: 1, type: 'dialogue', topic: 'philosophy', register: 'informal',
    title: '别人迟到，你会怎么想？',
    stretch_words: ['克制', '体谅', '反省'],
    review_words: ['证据', '调整', '立场'],
    paragraphs: [
      '甲 ： 昨天 我 和 同事 约好 六 点 见面 。 他 迟到 了 二十 分钟 ， 也 没 发 消息 。 我 当时 就 想 ， 他 根本 不 在乎 我 的 时间 。',
      '乙 ： 等 得 生气 很 正常 。 不过 ， 迟到 的 原因 很多 。 你 手里 有 什么 证据 ， 能 说明 他 真的 不 在乎 你 呢 ？',
      '甲 ： 后来 我 才 知道 ， 他 在 路上 帮 一位 老人 找回 了 手机 。 不过 ， 我 还是 觉得 他 应该 提前 通知 我 。 要 我 完全 不 生气 ， 也 太 难 了 吧 ？',
      '乙 ： 当然 。 你 可以 体谅 他 的 难处 ， 同时 讲清 自己 的 要求 。 先 克制 一下 怒气 ， 再 问 ： 下次 要是 会 迟到 ， 能 不能 提前 发 个 消息 ？',
      '甲 ： 这样 我 就 能 调整 自己 的 判断 ， 也 能 说明 我 的 立场 。 我 可以 反省 自己 为什么 急着 下结论 ， 同时 请 他 下次 提前 联系 我 。',
      '乙 ： 对 啊 。 一 开口 就 指责 对方 ， 他 可能 只顾 为 自己 解释 。 先 讲清 等 了 多久 ， 再 谈 下次 怎么 联系 ， 两个人 比较 容易 商量 。 定 见面 的 时间 是 双方 的 事 ， 总得 互相 考虑 。'
    ],
    comprehension: [
      { type: 'true_false', q: '甲的同事迟到了二十分钟。', answer: true },
      { type: 'multiple_choice', q: '同事在路上帮老人做了什么？', options: ['找回手机', '叫了一辆车', '提起行李', '找到座位'], answer_index: 0 },
      { type: 'multiple_choice', q: '乙建议甲请同事下次怎么做？', options: ['请老人帮忙', '迟到前发消息', '把地点换近些', '见面前先道歉'], answer_index: 1 }
    ]
  },
  {
    day: 2, type: 'article', topic: 'finance', register: 'formal',
    title: '四个人一起办活动，费用怎么分？',
    stretch_words: ['预留', '超支', '分摊'],
    review_words: ['预算', '余地', '支出'],
    paragraphs: [
      '四 位 朋友 打算 在 社区 办 一场 旧书 交换 活动 。 场地 和 桌子 都 能 免费 使用 ， 但 他们 要 买 饮用水 ， 还 要 印 一些 海报 。 大家 先 定 了 四百 元 的 预算 ， 约好 平均 分摊 ， 每人 最多 出 一百 元 。',
      '负责 订 水 的 人 问 ： 既然 有 四百 元 ， 为什么 只 安排 三百 元 的 支出 ？ 另一 位 朋友 说 ， 如果 到场 的 人 比 预计 的 多 ， 可能 要 临时 买 水 。 预留 一百 元 ， 到时候 就 有 余地 ， 不用 当场 找 人 加 钱 。',
      '第二天 ， 印 海报 的 店 报价 比 原来 贵 了 五十 元 。 大家 没有 马上 动用 留 下来 的 钱 ， 而是 先 问 能 不能 少 印 一些 。 他们 最后 决定 只 在 社区 门口 贴 纸 海报 ， 其余 的 消息 发 到 群 里 。 这样 一来 ， 活动 就 没有 超支 。',
      '活动 结束 后 ， 大家 把 实际 花 的 钱 加 起来 ， 发现 一共 只 花 了 二百八十 元 。 每人 最后 出 了 七十 元 。 他们 把 这 次 的 花费 记 了 下来 ， 下次 办 同样 的 活动 时 ， 就 有 数字 可以 参考 了 。'
    ],
    comprehension: [
      { type: 'true_false', q: '朋友们需要付钱租桌子。', answer: false },
      { type: 'multiple_choice', q: '朋友们最初预留了多少钱？', options: ['五十元', '七十元', '一百元', '二百元'], answer_index: 2 },
      { type: 'multiple_choice', q: '海报涨价后，他们最后决定怎么做？', options: ['另找一个场地', '请来客多带水', '请朋友多出钱', '少印一些海报'], answer_index: 3 }
    ]
  },
  {
    day: 3, type: 'article', topic: 'geopolitics', register: 'formal',
    title: '边境通道临时关闭以后',
    stretch_words: ['封闭', '改道', '中断'],
    review_words: ['分散', '延迟', '依赖'],
    scenario_note: 'Fictional cross-border trade scenario involving two unnamed neighboring countries.',
    paragraphs: [
      '两个 邻国 之间 有 一条 公路 ， 平时 货车 都 从 北边 的 通道 过境 。 一天 ， 连续 下雨 使 路面 受损 ， 北边 通道 临时 封闭 。 一家 卖 水果 的 公司 接到 消息 时 ， 两 辆 装 好 货 的 车 已经 在 路上 了 。',
      '公司 让 一 辆 车 改道 ， 改 从 南边 过境 。 南边 的 路 较 长 ， 到货 会 延迟 半天 ， 不过 那 辆 车 上 的 水果 可以 多 放 几 天 。 另一 辆 车 运 的 是 容易 坏 的 水果 ， 公司 把 那 批 货 先 卖 给 了 附近 的 商店 。',
      '当地 商会 后来 解释 ， 通道 中断 影响 的 不 只是 卖 水果 的 人 。 市场 的 摊主 要 临时 换 货 ， 司机 也 得 改 休息 时间 。 两国 的 工作 人员 开始 每天 交换 消息 ， 让 大家 提前 知道 哪 条 路 能 走 。',
      '对 那 家 公司 来说 ， 多 一条 路 可以 分散 风险 ， 但 每 次 都 走 远路 ， 成本 也 会 增加 。 因此 ， 公司 计划 平时 仍 走 北边 ， 每月 让 一 辆 车 走 一次 南边 。 司机 熟悉 了 两边 的 路 ， 碰到 问题 时 ， 就 不必 只 依赖 一条 通道 。'
    ],
    comprehension: [
      { type: 'true_false', q: '北边的通道因路面受损而临时关闭。', answer: true },
      { type: 'multiple_choice', q: '公司把容易坏的水果卖给了谁？', options: ['附近的商店', '修路的工人', '南边的司机', '外国的游客'], answer_index: 0 },
      { type: 'multiple_choice', q: '公司计划多久让一辆车走一次南边？', options: ['每隔一天', '每个月', '每个星期', '每到年底'], answer_index: 1 }
    ]
  },
  {
    day: 4, type: 'dialogue', topic: 'AI', register: 'informal',
    title: '同一个漫画角色，换个地方还能认出来吗？',
    stretch_words: ['提示词', '一致性', '参照'],
    review_words: ['场景', '预测', '调整'],
    domain_words: ['提示词', '一致性', '模型'],
    news_date: '2026-11-24', news_checked_at: '2026-11-29',
    sources: [{ title: 'Welcome to Niji 8!', url: 'https://nijijourney.com/blog/niji-8', published_at: '2026-11-24', accessed_at: '2026-11-29' }],
    source_note: 'The announcement shows how its edit feature uses reference images for character consistency. The school-comic example is fictional.',
    conversation_phrases: ['我想保留这个角色，只换背景。', '可以用这张图做参照吗？', '先看看效果，再调整吧。'],
    paragraphs: [
      '甲 ： 十一 月 二十四 日 ， Niji 8 发布 了 。 官方 介绍 说 ， 这个 画 漫画 的 模型 支持 修改 已有 的 图片 。 我 想 试试 ， 给 学校 的 漫画 画 两 张 图 。',
      '乙 ： 比如 第一 张 是 一个 女孩 在 家里 ， 第二 张 是 她 走进 图书馆 ？ 你 可以 先 写 一句 描述 ， 比如 “ 一个 戴 红 帽子 的 女孩 ” 。 这种 用来 告诉 模型 你 想 画 什么 的 文字 ， 就 叫 提示词 。',
      '甲 ： 可 我 用 同 一句 话 画 第二 张 ， 也 难 预测 她 的 脸 会 不会 变 。 读者 要是 认 不 出 她 ， 可能 会 以为 是 另 一个 人 。',
      '乙 ： 这 就 是 角色 的 一致性 ： 场景 换 了 ， 读者 仍然 能 认 出 她 。 你 可以 用 第一 张 图 做 参照 ， 再 告诉 模型 ： 我 想 保留 这个 角色 ， 只 换 背景 。 这样 模型 就 有 一张 图 可以 参考 。',
      '甲 ： 原来 文字 负责 说明 想 改 什么 ， 图片 可以 帮忙 说明 哪些 特点 要 留 下来 。 那 我 先 画 好 第一 张 ， 再 试着 换 地方 。',
      '乙 ： 对 ， 先 看看 效果 ， 再 调整 吧 。 要是 帽子 的 颜色 变 了 ， 你 就 补 一句 ： 请 保持 帽子 原来 的 颜色 。'
    ],
    comprehension: [
      { type: 'true_false', q: '甲想为学校的漫画画两张图。', answer: true },
      { type: 'multiple_choice', q: '乙举的例子里，第二张图画在哪里？', options: ['教室里', '家里', '图书馆里', '操场上'], answer_index: 2 },
      { type: 'multiple_choice', q: '乙建议用什么做参照？', options: ['一本旧漫画', '一顶红帽子', '一张学校地图', '第一张角色图'], answer_index: 3 }
    ]
  },
  {
    day: 5, type: 'article', topic: 'compliance', register: 'professional',
    title: '发出资料以前，再看一眼',
    stretch_words: ['剔除', '归档', '签收'],
    review_words: ['依据', '规则', '保存'],
    scenario_note: 'Fictional company workflow for sending a draft to an external design firm.',
    paragraphs: [
      '一家 公司 准备 请 外部 的 设计 团队 做 一张 活动 海报 。 负责 联系 的 员工 原本 要 把 整个 活动 文件夹 发 过去 ， 但 同事 提醒 她 ， 里面 还有 报名 人 的 电话 和 住址 。 做 海报 只 需要 活动 的 名称 、 日期 和 地点 。',
      '她 先 复制 了 一份 单独 的 文件 ， 再 从 副本 里 剔除 对方 不 需要 的 信息 。 她 没 改 原件 ， 因为 公司 还 要 保存 报名 记录 。 接着 ， 她 请 同事 再 检查 一遍 ， 确认 发出去 的 那 一份 只 有 海报 需要 的 内容 。',
      '按 公司 的 规则 ， 员工 发出 资料 以后 ， 要 把 发出 的 文件 和 日期 一起 归档 。 设计 团队 下载 文件 后 ， 也 要 回信 签收 。 这样 ， 日后 如果 有人 问 对方 当时 收到 了 什么 ， 公司 就 有 记录 可以 作为 依据 。',
      '两天 后 ， 设计 团队 发来 第一 版 海报 。 员工 发现 海报 上 的 地点 写 错 了 。 她 打开 当时 保存 的 副本 ， 确认 发出 的 地点 是 对 的 ， 就 请 对方 改 了 海报 。 因为 留 有 记录 ， 两边 很快 就 找到 了 问题 。'
    ],
    comprehension: [
      { type: 'true_false', q: '员工直接在原件里删掉了报名信息。', answer: false },
      { type: 'multiple_choice', q: '员工发出资料前请同事做了什么？', options: ['再检查副本', '修改活动日期', '联系报名的人', '设计一张海报'], answer_index: 0 },
      { type: 'multiple_choice', q: '第一版海报上哪项信息写错了？', options: ['活动名称', '活动地点', '活动时间', '公司名称'], answer_index: 1 }
    ]
  },
  {
    day: 6, type: 'story', topic: 'history', register: 'narrative',
    title: '《雨夜驿站》第二章：灯下的名字',
    stretch_words: ['字迹', '夹层', '叮嘱'],
    review_words: ['线索', '模糊', '印章'],
    domain_words: ['驿站', '印章'],
    names: { 沈宁: 'young courier', 许伯: 'station keeper' },
    setting_note: 'A fictional chapter set at a Ming-dynasty relay station. Historical background is documented in Chapter 1.',
    paragraphs: [
      '【 前情提要 】 雨夜 里 沈宁 带 信 到 了 驿站 桥 被 冲坏 信 上 多 了 一个 印章 门外 有人 叫 他 别 把 信 送出去',
      '沈宁 没有 开门 。 他 问 门外 的 人 是 谁 ， 却 只 听到 脚步声 越 来 越 远 。 许伯 把 灯 放到 桌上 ， 劝 他 等 天亮 再 出去 查看 。',
      '他 借 着 灯光 又 看 了 一遍 。 收信人 的 名字 已经 有些 模糊 ， 但 两 个 印章 还 看 得 清 。 他 记得 出门 前 ， 母亲 叮嘱 他 带上 一件 旧 外衣 。 当时 他 嫌 衣服 太 厚 ， 母亲 却 让 他 一定 穿上 。',
      '想到 这里 ， 沈宁 摸 了 摸 衣服 ， 发现 衣服 的 夹层 里 有 一张 小 纸条 。 纸 上 的 字迹 他 很 熟悉 ， 正是 母亲 写 的 ： 要是 有人 让 你 夜里 走 北边 的 路 ， 先 看看 那 人 的 左手 。',
      '沈宁 心里 一紧 。 刚才 明明 是 许伯 叫 他 走 北边 的 路 。 难道 母亲 早就 知道 他 会 来 这里 ？ 他 把 纸条 放 回 衣服 里 ， 装作 什么 也 没 发现 。 这 条 线索 来 得 突然 ， 他 还 想 多 看 一眼 。',
      '许伯 转过身 来 ， 问 沈宁 要 不要 喝 点 热水 。 他 用 右手 提起 水壶 ， 左手 一直 藏 在 袖子 里 。 沈宁 刚 想 开口 ， 就 注意到 许伯 的 左边 袖口 慢慢 滴 下 一滴 墨 。'
    ],
    comprehension: [
      { type: 'true_false', q: '沈宁一开始没有打开门。', answer: true },
      { type: 'multiple_choice', q: '沈宁在哪里找到母亲写的纸条？', options: ['水壶底下', '门外地上', '外衣夹层里', '桌子的抽屉里'], answer_index: 2 },
      { type: 'multiple_choice', q: '母亲让沈宁留意什么？', options: ['信上的名字', '对方的右手', '灯下的桌子', '对方的左手'], answer_index: 3 }
    ]
  }
];
