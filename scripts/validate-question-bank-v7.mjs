import fs from 'node:fs';
import path from 'node:path';
const dir=path.resolve('data/question-bank-v7-parts');
const files=fs.readdirSync(dir).filter(x=>/^part-\d+\.txt$/.test(x)).sort();
if(files.length!==8)throw new Error('Expected 8 chunks, found '+files.length);
const bank=JSON.parse(files.map(x=>fs.readFileSync(path.join(dir,x),'utf8').trim()).join(''));
const items=bank.items||bank.questions||[];
if(items.length!==621)throw new Error('Expected 621 records, found '+items.length);
const seen=new Set(),errors=[];
const imagePrompt=/\b(following graphic|according to the graphic|as shown in the graphic|shown in the following|the topology|shown in the figure|graphic below|hình bên dưới|hình bên|hình vẽ|xem mô hình mạng|xem sơ đồ|sơ đồ mạng sau|mô hình mạng sau|mô hình mạng như hình)\b/i;
function exists(url){if(typeof url!=='string'||!url.startsWith('/sources/'))return false;const base=path.resolve('assets/sources'),p=path.resolve(base,url.replace(/^\/sources\//,''));return p.startsWith(base+path.sep)&&fs.existsSync(p);}
for(const q of items){
 if(!q.questionId)errors.push('Missing questionId');if(seen.has(q.questionId))errors.push('Duplicate questionId '+q.questionId);seen.add(q.questionId);
 if(!['single_choice','multiple_select','short_answer','fill_blank','drag_drop','matching'].includes(q.questionType))errors.push(q.questionId+': unsupported type '+q.questionType);
 const refs=[q.questionImageUrl,q.sourcePageImageUrl,...(q.imageIds||[])].filter(x=>typeof x==='string'&&x.startsWith('/sources/'));
 const missing=refs.some(x=>!exists(x))||(imagePrompt.test(q.questionText||'')&&!refs.some(exists));
 if(q.isActive){
  if(q.reviewStatus!=='approved'||!q.examEligible||!q.answerKeyMapped||!/^ch[1-7]$/.test(q.chapterId||'')||q.needsImageReview||missing||q.duplicateOf)errors.push(q.questionId+': approval flags invalid');
  const opts=q.options||[],labels=opts.map(o=>String(o.text||'').replace(/\s+/g,' ').trim()),ids=opts.map(o=>String(o.id||''));
  if(['single_choice','multiple_select'].includes(q.questionType)&&new Set(labels).size!==labels.length)errors.push(q.questionId+': duplicate options');
  if(q.questionType==='single_choice'&&!ids.includes(String(q.correctAnswer)))errors.push(q.questionId+': answer not mapped');
  if(q.questionType==='multiple_select'&&(!Array.isArray(q.correctAnswer)||q.correctAnswer.some(a=>!ids.includes(String(a)))))errors.push(q.questionId+': multi answer not mapped');
  if(['drag_drop','matching'].includes(q.questionType)){const left=q.matchingItems||[],choices=q.matchingChoices||[],key=q.correctAnswer||{};if(!left.length||!choices.length||!left.every(k=>Object.hasOwn(key,k)&&choices.includes(key[k])))errors.push(q.questionId+': invalid matching key');}
 }
 if(q.reviewStatus==='approved'&&!q.isActive)errors.push(q.questionId+': approved but inactive');
 if(q.duplicateOf&&(q.isActive||q.examEligible))errors.push(q.questionId+': duplicate active');
}
if(errors.length)throw new Error(errors.slice(0,40).join('\n')+'\nTotal '+errors.length);
console.log(JSON.stringify({total:items.length,active:items.filter(q=>q.isActive).length,approved:items.filter(q=>q.reviewStatus==='approved').length,needsReview:items.filter(q=>q.reviewStatus==='needs_review').length,duplicates:items.filter(q=>q.duplicateOf).length,imageLocked:items.filter(q=>q.needsImageReview).length,unassignedChapter:items.filter(q=>!/^ch[1-7]$/.test(q.chapterId||'')).length},null,2));
