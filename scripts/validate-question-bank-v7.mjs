import fs from 'node:fs';
import path from 'node:path';

const partsDir=path.resolve('data/question-bank-v7-parts');
const names=fs.readdirSync(partsDir)
  .filter(name=>/^part-\\d+\\.txt$/.test(name))
  .sort();
if(names.length!==8) throw new Error('Expected 8 V7 chunks; found '+names.length);
const raw=names.map(name=>fs.readFileSync(path.join(partsDir,name),'utf8').trim()).join('');
const bank=JSON.parse(raw);
const items=bank.items||bank.questions||[];
if(items.length!==621) throw new Error('Expected 621 source records; found '+items.length);
const ids=new Set();
const errors=[];
for(const q of items){
  if(!q.questionId) errors.push('Record without questionId');
  if(ids.has(q.questionId)) errors.push('Duplicate questionId '+q.questionId);
  ids.add(q.questionId);
  if(!['single_choice','multiple_select','short_answer','fill_blank','drag_drop'].includes(q.questionType))
    errors.push(q.questionId+': unsupported questionType '+q.questionType);
  if(q.isActive && (!q.examEligible || !q.answerKeyMapped || !/^ch[1-7]$/.test(q.chapterId||'') || q.needsImageReview || q.duplicateOf))
    errors.push(q.questionId+': active item violates eligibility rules');
  if(q.reviewStatus==='approved' && !q.isActive)
    errors.push(q.questionId+': approved item is not active');
  if(q.duplicateOf && (q.isActive || q.examEligible))
    errors.push(q.questionId+': duplicate must be inactive');
}
if(errors.length) throw new Error(errors.slice(0,30).join('\\n')+'\\nTotal errors: '+errors.length);
const stats={
  sourceRecords:items.length,
  active:items.filter(q=>q.isActive).length,
  approved:items.filter(q=>q.reviewStatus==='approved').length,
  needsReview:items.filter(q=>q.reviewStatus==='needs_review').length,
  duplicates:items.filter(q=>q.duplicateOf).length,
  missingImages:items.filter(q=>q.needsImageReview).length,
  unassignedChapter:items.filter(q=>!q.chapterId).length,
  unmappedAnswers:items.filter(q=>!q.answerKeyMapped).length,
  chapter4CrossVerified:items.filter(q=>(q.crossSourceVerifications||[]).length).length
};
console.log(JSON.stringify(stats,null,2));
