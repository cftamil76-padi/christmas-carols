import {queueChange} from './service.mjs?v=3.3';
export const empty={revision:0,songId:'',title:'',key:'',current:-1,next:-1,sections:[],source:'',blank:false};
export const screenMode=s=>s.screenMode||(s.blank?'blank':'live');
export const included=(song,i)=>Number.isInteger(i)&&i>=0&&i<(song?.sections?.length||0)&&song.included?.[i]!==false;
export function step(song,i,dir=1){for(let j=i+dir;j>=0&&j<(song?.sections?.length||0);j+=dir)if(included(song,j))return j;return -1}
export const liveSong=s=>({id:s.songId,title:s.title,key:s.key,kind:s.kind||'song',sections:s.sections||[],...(s.displaySlides?{displaySlides:s.displaySlides}:{}),included:s.included||[],...(s.masterVersion?{masterVersion:s.masterVersion}:{})});
// Exact content derived from the shared catalog; a fingerprint keeps state small.
export function masterVersion(song){const text=JSON.stringify([song.title,song.key,song.sections]);let a=2166136261,b=5381;for(let i=0;i<text.length;i++){const c=text.charCodeAt(i);a=Math.imul(a^c,16777619);b=Math.imul(b,33)^c;}return text.length+':'+(a>>>0).toString(16)+':'+(b>>>0).toString(16)}
export function withMaster(song){return {...song,masterVersion:masterVersion(song)}}
export function sameMaster(plan,base){return !!plan&&(plan.masterVersion?plan.masterVersion===base.masterVersion:masterVersion(plan)===base.masterVersion)}
export function mappedIndex(old,fresh,i){
 if(i<0)return -1;
 if(old.sections[i]===fresh.sections[i])return i;
 const hits=fresh.sections.map((v,j)=>v===old.sections[i]?j:-1).filter(j=>j>=0);
 if(hits.length===1)return hits[0];
 return old.sections.length===fresh.sections.length&&i<fresh.sections.length?i:-1;
}
export function rebasePlan(plan,base){
 if(!plan)return base;
 if(sameMaster(plan,base))return {...plan,masterVersion:base.masterVersion};
 // Keep obvious skipped sections, never silently restore outdated temporary lyrics.
 let result={...base,included:base.sections.map(()=>true)};
 for(let i=0;i<plan.sections.length;i++)if(!included(plan,i)){
  let j=mappedIndex(plan,base,i);if(j>=0)result.included[j]=false;
 }
 if(!result.included.some(Boolean))result.included=result.included.map(()=>true);
 return result;
}
export function songFor(s,base){if(!base)return null;if(s.songId===base.id&&s.current>=0){let current=liveSong(s);return sameMaster(current,base)?{...current,masterVersion:base.masterVersion}:current}return rebasePlan(s.plans?.[base.id],base)}
export function masterChanges(s,library){
 const active=library[s.songId],queued=library[s.queuedSong?.id];
 const a=s.current>=0&&active&&!sameMaster(liveSong(s),active)?active:null;
 const q=queued&&!sameMaster(s.queuedSong,queued)?queued:null;
 return {active:a,queued:q};
}
export function liveNavigation(prev,next,selected){return next.current>=0&&next.songId&&(prev.songId!==next.songId||prev.current<0||!selected)?next.songId:selected}
export function reduce(old,action){const s=old||empty;let n={...s};const {type,index,song,source}=action;
if(type.startsWith('service-')){n=queueChange(s,action);if(!n)return;}
else if(type==='queue'||type==='present'){
 if(!song||!Array.isArray(song.sections)||!included(song,index))return;
 if(type==='queue'&&(s.songId!==song.id||s.current<0||(action.entryId&&action.entryId!==s.serviceEntry)||JSON.stringify(song.sections)!==JSON.stringify(s.sections))){n.queuedSong=song;n.queuedIndex=index;n.queuedServiceEntry=action.entryId||'';}
 else if(type==='queue'){n.next=index;n.queuedSong=null;n.queuedIndex=-1;n.queuedServiceEntry='';}
 else {const starting=s.current<0;const screen=starting?'live':screenMode(s);n={...n,songId:song.id,title:song.title,key:song.key||'',kind:song.kind||'song',serviceEntry:action.entryId||(s.songId===song.id?s.serviceEntry||'':''),queuedServiceEntry:'',masterVersion:song.masterVersion||masterVersion(song),sections:song.sections,displaySlides:song.displaySlides||null,included:song.sections.map((_,i)=>included(song,i)),current:index,next:step(song,index),queuedSong:null,queuedIndex:-1,screenMode:screen,blank:screen==='blank',presentationSeq:(s.presentationSeq||0)+1};}
}
else if(type==='advance'){if(s.queuedSong)return reduce(s,{type:'present',song:s.queuedSong,index:s.queuedIndex,entryId:s.queuedServiceEntry,source});if(s.next<0)return;return reduce(s,{type:'present',song:liveSong(s),index:s.next,source});}
else if(type==='previous'){let i=step(liveSong(s),s.current,-1);if(s.current<0||i<0)return;return reduce(s,{type:'present',song:liveSong(s),index:i,source});}
else if(type==='master-update'){
 let changed=false;
 if(action.active&&s.current>=0&&action.active.id===s.songId&&!sameMaster(liveSong(s),action.active)){
  const old=liveSong(s),fresh=rebasePlan(old,action.active);
  let i=mappedIndex(old,fresh,s.current);
  if(action.force&&i<0)i=Math.min(s.current,fresh.sections.length-1);
  if(action.force&&i>=0)fresh.included[i]=true;
  if(i>=0&&included(fresh,i)&&(action.force||fresh.sections[i]===old.sections[s.current])){
   let next=mappedIndex(old,fresh,s.next);
   if(!included(fresh,next))next=step(fresh,i);
   n={...n,title:fresh.title,key:fresh.key||'',sections:fresh.sections,included:fresh.included,masterVersion:fresh.masterVersion,current:i,next,plans:{...n.plans,[fresh.id]:fresh}};
   changed=true;
  }
 }
 if(action.queued&&s.queuedSong?.id===action.queued.id&&!sameMaster(s.queuedSong,action.queued)){
  const fresh=rebasePlan(s.queuedSong,action.queued);
  let i=mappedIndex(s.queuedSong,fresh,s.queuedIndex);if(!included(fresh,i))i=step(fresh,-1);
  n.queuedSong=fresh;n.queuedIndex=i;n.plans={...n.plans,[fresh.id]:fresh};changed=true;
 }
 if(!changed)return;
}
else if(type==='arrange'){
 if(!song||!song.id||!Array.isArray(song.sections)||!song.sections.length||song.sections.some(x=>typeof x!=='string'||!x.trim())||song.sections.join('\n\n').length>50000||!song.sections.some((_,i)=>included(song,i)))return;
 const plan={...song,included:song.sections.map((_,i)=>included(song,i))};
 if(s.songId===song.id&&s.current>=0){if(plan.sections.length!==s.sections.length||!included(plan,s.current)||plan.sections[s.current]!==s.sections[s.current])return;n.sections=plan.sections;n.included=plan.included;n.masterVersion=plan.masterVersion||s.masterVersion||masterVersion(liveSong(s));if(!s.queuedSong)n.next=included(plan,s.next)?s.next:step(plan,s.current);}
 if(s.queuedSong?.id===song.id){let q=included(plan,s.queuedIndex)?s.queuedIndex:step(plan,-1);n.queuedSong=plan;n.queuedIndex=q;}
 n.plans={...s.plans,[song.id]:plan};
}
else if(type==='screen'){if(!['blank','logo','live'].includes(action.value))return;n.screenMode=action.value;n.blank=action.value==='blank';}
else if(type==='end'){let plans={...s.plans};delete plans[s.songId];n={...n,plans,current:-1,next:-1,queuedSong:null,queuedIndex:-1,queuedServiceEntry:'',screenMode:'logo',blank:false};}
else if(type==='appearance'){n.appearance={...s.appearance,[action.kind]:action.value};}
else return;return {...n,revision:(s.revision||0)+1,source};}
export const currentText=s=>s.sections?.[s.current]||'';
export const nextText=s=>s.queuedSong?.sections?.[s.queuedIndex]||s.sections?.[s.next]||'';
