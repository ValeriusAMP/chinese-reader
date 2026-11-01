const fs = require('fs');
const path = require('path');
const ROOT = path.resolve(__dirname, '..');
const read = p => JSON.parse(fs.readFileSync(path.join(ROOT,p),'utf8'));
const write = (p,v) => fs.writeFileSync(path.join(ROOT,p),JSON.stringify(v,null,2)+'\n','utf8');
const today='2026-11-01', week=10;
const memory=read('memory.json');
if (!memory.history.find(h=>h.week===9).feedback_import) throw Error('Import Week 9 first');
if (memory.history.some(h=>h.week===10)) throw Error('Week 10 already generated');
const sources=[read('tools/week10_readings_1_3.json'),read('tools/week10_readings_4_6.json')];
const articles=sources.flatMap(s=>s.articles);
const lex=new Map();
for(let n=1;n<=9;n++) for(const meta of read(`weeks/week-${String(n).padStart(2,'0')}/index.json`).articles) {
  for(const t of read(`weeks/week-${String(n).padStart(2,'0')}/${meta.id}.json`).tokens||[]) if(t.py&&t.g) lex.set(t.t,{py:t.py,g:t.g});
}
for(const w of memory.words) lex.set(w.t,{py:w.py,g:w.g});
for(const source of sources) for(const [t,[py,g]] of Object.entries(source.lexicon)) lex.set(t,{py,g});
const basic=new Set('的 了 是 在 有 我 你 他 她 它 们 这 那 也 都 不 很 就 来 去 说 看 想 要 会 能 可 但 得 过 着 让 被 把 比 对 和 还 又 才 只 用 从 里 上 下 中 大 小 多 少 好 坏 新 到 为 等 年 月 日 个 种 件 些 一 二 三 四 五 六 七 八 九 十 百 千 万 第 以 及 而 或 如 于 之 其 所 与 并 因 由 当 将 已 曾 正 再 最 更 太 非 无 没 他们 我们 你们 自己 什么 怎么 哪 哪里 哪个 这里 那里 这个 那个 这些 那些 一些 一个 有些 很多 一点 一下 一次 一样 一起 一直 一定 一共 一边 可以 应该 需要 希望 觉得 知道 认为 告诉 看到 听到 走 跑 吃 喝 睡 买 做 写 读 时候 地方 事情 人 口 手 心 头 眼 话 问题 方法 结果 因为 所以 虽然 但是 而且 如果 吗 呢 吧 嘛 呗 呀 啊 地 两 每 每个 先 再 那么 这样 那样 没有 不能 不是 还是 只是 以后 以前 现在 最后 今天 明天 昨天 后 前 周 星期六 上午 下午 周末 学校 孩子 开门 开始 时间 有空 看看 回来 时候 多少 什么时候 什么样 个人 一家 一颗 一笔 一张 一份 一条 一段 一把 一道 几层 几位 换个 有时 得到 放在 拿着 站 点头 电话 打电话 身体 本子 晚上 女孩 爸 门 打开 桌上 手机 同事 试试 重 很难 看清 看见 进来 出去 何时 下周 下月 每周 每笔 先付 只看 够 刚好 不多 很久 想不想 帮 忘 守 该 周 课 开 旧 钱 剩 线 旁边 不同 照片 明白 清楚 安静 最近 活动 增加 帮助 重要 容易 找到 准备 一部分 整理 接受 参加 比赛 医生 建议 决定 担心 检查 负责 说明 原因 经理 认真 学习 联系 取消 继续 简单 以前 别人 已经 真正 其他 可能 通常 必须 提供 发现 变化 运动 速度 影响 解释 国家 世界 服务 内容 使用 工具 要求 支持 规则 阅读 生活 工作 公司 介绍 只有 这些'.split(' '));
for(const t of '负责 决定 阅读 安静 增加 活动 变化 真正 帮助 接受 检查 参加 比赛 建议 取消 担心 说明 原因 经理 认真 学习 联系 准备 提供 发现 速度 影响 解释 国家 服务 内容 使用 工具 要求 支持 规则'.split(' ')) basic.delete(t);
for(const t of "可能 最近 周末 点头 有空 回来 开门 开始 同事 不同 一部分 身体 医生 整理 刚好".split(' ')) basic.delete(t);
for(const t of ['上午','下午','星期六']) basic.delete(t);
const missing=new Set();
const generated=articles.map(a=>{
 const targets=new Set([...a.stretch_words,...a.review_words,...(a.domain_words||[]),...Object.keys(a.names||{})]);
 const first=new Set(); const tokens=[];
 a.paragraphs.forEach((p,i)=>{if(i)tokens.push({t:'\n',punct:true}); for(const t of p.split(/\s+/)) {
  if(/^\p{P}+$/u.test(t)){for(const c of t)tokens.push({t:c,punct:true});continue;}
  let token={t}; if(!basic.has(t)||targets.has(t)){if(!lex.has(t))missing.add(t);else Object.assign(token,lex.get(t));}
  if((a.domain_words||[]).includes(t)) token.domain=true;
  if(a.names&&a.names[t]){token.name=true;token.g=a.names[t];if(!first.has(t)){token.first=true;first.add(t);}}
  tokens.push(token);
 }});
 const {paragraphs,names,domain_words,...meta}=a;
 return {id:`w10d${a.day}`,week,...meta,tokens,difficulty_design:{target_unknown_rate:0.07,new_stretch_word_budget:3,review_word_budget:3}};
});
if(missing.size)throw Error('Missing annotations: '+[...missing].join(' '));
const word=t=>{const w=memory.words.find(w=>w.t===t);if(!w||w.first_seen>=today)throw Error('Ineligible review '+t);return {t,py:w.py,g:w.g};};
const mc=(format,t,prompt,options,answer_index)=>({format,word:word(t),...(format==='cloze'?{sentence:prompt}:{prompt}),options,answer_index});
const items=[{format:'matching',pairs:['预测','机构','话语权','报名表','现金流'].map(word)},
 mc('recognition_mc','固执','固执的意思是：',['flexible','stubborn','careful','patient'],1),
 mc('recognition_mc','余地','余地的意思是：',['room to adjust','reason to leave','time to arrive','place to trade'],0),
 mc('recognition_mc','格局','格局的意思是：',['temporary delay','formal promise','overall pattern','local equipment'],2),
 mc('reverse_recall_mc','预言','“prediction”用中文怎么说？',['遗憾','轨道','预算','预言'],3),
 mc('reverse_recall_mc','博弈','“strategic contest”用中文怎么说？',['博弈','波动','维修','证据'],0),
 mc('reverse_recall_mc','承诺','“promise”用中文怎么说？',['通知','承诺','调整','依据'],1),
 mc('cloze','证据','调查人员找到了录音，为这个判断提供了新的___。',['规则','余地','证据','成本'],2),
 mc('cloze','调整','原来的桌子挡住了门，他请同事___一下位置。',['隐瞒','碰撞','观察','调整'],3),
 mc('cloze','轨道','卫星进入预定的___后，开始绕地球运行。',['轨道','预算','立场','格局'],0),
 mc('cloze','延迟','文件还没有准备好，会议只好___半小时开始。',['分担','延迟','兑现','反驳'],1),
 mc('cloze','重塑','新的铁路连接了几个城市，也逐渐___了当地的贸易格局。',['保留','隐瞒','重塑','等待'],2),
 mc('cloze','分散','为了避免把鸡蛋放在同一个篮子里，公司把订单___给几家工厂。',['争论','预测','承诺','分散'],3)];
const selected=[...items.flatMap(i=>i.pairs||[i.word])];
const weakest=selected.map(w=>memory.words.find(x=>x.t===w.t)).sort((a,b)=>b.lapses-a.lapses).slice(0,2);
for(const w of weakest)items.push({format:'flashcard_selfrate',word:word(w.t),prompt:w.t,back:`${w.py} — ${w.g}`});
const eligible=new Set(memory.words.filter(w=>w.first_seen<today&&!(memory.names_seen||[]).some(n=>n.t===w.t)).map(w=>w.t));
const review={id:'w10d7',week,day:7,type:'review',title:'复习',eligible_word_count:eligible.size,items};
fs.mkdirSync(path.join(ROOT,'weeks/week-10'),{recursive:true});
for(const a of [...generated,review])write(`weeks/week-10/${a.id}.json`,a);
write('weeks/week-10/index.json',{week,articles:[...generated.map(({id,day,type,topic,title,target_level})=>({id,day,type,topic,title,target_level})),{id:review.id,day:7,type:'review',title:review.title}]});
for(const a of articles){const t=memory.topics.find(t=>t.name===a.topic);if(t)t.shown++;}
const finished={...memory.story.current,current_chapter:4,chapters_completed:4,completed_at:today,synopsis:'林野遵守安全承诺取消比赛，与周岚和陈叔开办周末课程，共同经营拳馆。拳馆迎来转机，新学员敲门。'};
memory.story.completed.push(finished);
memory.story.genre_rotation.push(memory.story.genre_rotation.shift());
memory.story.current={title:'《雨夜驿站》',genre:memory.story.genre_rotation[0],total_chapters:4,current_chapter:1,target_level:'HSK5',synopsis:''};
memory.profile.last_updated=today;
memory.history.push({week,generated_at:today,mode:memory.profile.status,difficulty_policy:'Keep controlled HSK5 and 7% target; 270–340 Han characters. Reactivate vocabulary after inconsistent use without lowering difficulty.',articles:[...generated,review].map(a=>({day:a.day,id:a.id,type:a.type,topic:a.topic||null,register:a.register,target_level:a.target_level,feedback:null}))});
memory.calibration_notes.week10_generation={generated_at:today,target_unknown_rate:0.07,user_context:'Past three weeks of inconsistent practice; current level explicitly confirmed correct.',review_policy:'Re-expose all nine missed Week 9 review words across readings and review; keep new Week 9 vocabulary in reading before retrieval tests.'};
write('memory.json',memory);
const manifest=read('weeks/manifest.json');manifest.weeks.push(10);manifest.latest=10;write('weeks/manifest.json',manifest);
console.log('Generated Week 10');
