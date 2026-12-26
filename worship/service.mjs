// Shared service queue. All writes use the existing revision-checked Worship transaction.
export const queueEntries=s=>(s.serviceQueue?.order||[]).map(id=>s.serviceQueue?.items?.[id]).filter(Boolean);
const validId=id=>typeof id==='string'&&/^[A-Za-z0-9_-]{1,100}$/.test(id);
export function validEntry(e){
 if(!e||!validId(e.id))return false;
 if(e.kind==='song')return validId(e.songId);
 return e.kind==='bible'&&typeof e.title==='string'&&e.title.trim()&&e.title.length<=300&&Array.isArray(e.sections)&&e.sections.length>0&&e.sections.length<=100&&e.sections.every(x=>typeof x==='string'&&x.trim()&&x.length<=5000)&&e.sections.join('\n').length<=50000;
}
export function queueChange(s,a){
 const entries=queueEntries(s),id=a.entryId;
 let list=[...entries];
 if(a.type==='service-add'){
  if(!validEntry(a.entry)||list.length>=100||list.some(x=>x.id===a.entry.id))return;
  list.push(a.entry);
 }else if(a.type==='service-remove'){
  if(!list.some(x=>x.id===id))return;
  list=list.filter(x=>x.id!==id);
 }else if(a.type==='service-move'){
  let i=list.findIndex(x=>x.id===id),j=i+a.delta;
  if(i<0||![-1,1].includes(a.delta)||j<0||j>=list.length)return;
  [list[i],list[j]]=[list[j],list[i]];
 }else if(a.type==='service-clear'){
  if(!list.length)return;
  list=[];
 }else return;
 const removePending=!!s.queuedServiceEntry&&!list.some(x=>x.id===s.queuedServiceEntry);
 return {...s,...(removePending?{queuedSong:null,queuedIndex:-1}:{}),serviceQueue:{order:list.map(x=>x.id),items:Object.fromEntries(list.map(x=>[x.id,x]))},serviceEntry:list.some(x=>x.id===s.serviceEntry)?s.serviceEntry:'',queuedServiceEntry:list.some(x=>x.id===s.queuedServiceEntry)?s.queuedServiceEntry:''};
}
export const bibleSong=e=>({id:'bible-'+e.id,title:e.title,key:'',kind:'bible',sections:e.sections,...(e.displaySlides?{displaySlides:e.displaySlides}:{})});
