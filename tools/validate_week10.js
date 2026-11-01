const fs=require('fs'),path=require('path'),assert=require('assert/strict');
const root=path.resolve(__dirname,'..');
const read=p=>JSON.parse(fs.readFileSync(path.join(root,p),'utf8'));
const index=read('weeks/week-10/index.json'),positions=[0,0,0,0],report=[];
let longest=0;
assert.equal(index.articles.length,7);
assert.equal(index.articles.filter(a=>a.type==='dialogue').length,2);
assert.equal(index.articles.filter(a=>a.type==='story').length,1);
for(let day=1;day<=6;day++){
 const a=read(`weeks/week-10/w10d${day}.json`);
 assert.equal(a.id,`w10d${day}`);assert.equal(a.week,10);assert.equal(a.day,day);assert.equal(a.target_level,'HSK5');
 const body=a.tokens.map(t=>t.t).join('').split('\n').slice(a.recap_paragraphs||0).join('');
 const chars=(body.match(/\p{Script=Han}/gu)||[]).length;
 assert(chars>=270&&chars<=340,`${a.id}: ${chars} chars`);
 const words=a.tokens.filter(t=>!t.punct),coverage=words.filter(t=>t.py&&t.g).length/words.length;
 assert(coverage>=.45,`${a.id}: coverage ${coverage}`);
 assert.equal(a.stretch_words.length,3);assert.equal(a.review_words.length,3);
 for(const t of [...a.stretch_words,...a.review_words])assert(a.tokens.some(w=>w.t===t&&w.py&&w.g),`${a.id}: missing ${t}`);
 assert(new Set(a.tokens.filter(t=>t.domain).map(t=>t.t)).size<=5);
 for(const t of words)assert(Boolean(t.py)===Boolean(t.g),`${a.id}: incomplete annotation`);
 assert.equal(a.comprehension.length,3);assert.equal(a.comprehension[0].type,'true_false');assert.equal(typeof a.comprehension[0].answer,'boolean');
 for(const q of a.comprehension.slice(1)){
  assert.equal(q.type,'multiple_choice');assert.equal(q.options.length,4);assert(q.answer_index>=0&&q.answer_index<4);
  positions[q.answer_index]++;const sizes=q.options.map(s=>[...s].length),max=Math.max(...sizes);
  assert(max-Math.min(...sizes)<=6);if(sizes[q.answer_index]===max&&sizes.filter(n=>n===max).length===1)longest++;
 }
 report.push({id:a.id,chars,coverage:+coverage.toFixed(3)});
}
assert(positions.every(n=>n===3));assert(longest<=3,`Longest-answer cues: ${longest}`);
const review=read('weeks/week-10/w10d7.json');assert.equal(review.items.length,15);
const counts={};for(const item of review.items){counts[item.format]=(counts[item.format]||0)+1;if(item.options){assert(item.answer_index>=0&&item.answer_index<item.options.length);assert.equal(item.options.length,4);if(item.format==='cloze'){assert.equal((item.sentence.match(/___/g)||[]).length,1);assert.equal(item.options[item.answer_index],item.word.t);}if(item.format==='reverse_recall_mc')assert.equal(item.options[item.answer_index],item.word.t);}}
assert.deepEqual(counts,{matching:1,recognition_mc:3,reverse_recall_mc:3,cloze:6,flashcard_selfrate:2});assert.equal(review.items[0].pairs.length,5);
const words=new Set(review.items.flatMap(i=>i.pairs||[i.word]).map(w=>w.t));
for(const t of ['固执','余地','证据','调整','轨道','承诺','延迟','重塑','预言'])assert(words.has(t));
const manifest=read('weeks/manifest.json');assert.equal(manifest.latest,10);assert.equal(manifest.weeks.filter(n=>n===10).length,1);
if(fs.existsSync(path.join(root,'memory.json'))){const m=read('memory.json');assert.equal(m.history.filter(h=>h.week===10).length,1);assert(m.history.find(h=>h.week===9).articles.every(a=>a.feedback));assert.equal(m.profile.level_estimate,'HSK5');assert.equal(m.profile.target_unknown_word_rate,.07);assert(m.story.completed.some(s=>s.title==='《逆风拳馆》'&&s.chapters_completed===4));assert.equal(m.story.current.genre,'historical');for(const t of words){const w=m.words.find(w=>w.t===t);assert(w&&w.first_seen<'2026-11-01');assert(!m.names_seen.some(n=>n.t===t));}}
console.log(JSON.stringify({ok:true,report,positions,longest,reviewFormats:counts,reviewWords:words.size},null,2));
