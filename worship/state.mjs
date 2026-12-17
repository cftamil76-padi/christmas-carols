export const empty={revision:0,songId:'',title:'',key:'',current:-1,next:-1,sections:[],source:'',blank:false};
export const screenMode=s=>s.screenMode||(s.blank?'blank':'live');
export const included=(song,i)=>Number.isInteger(i)&&i>=0&&i<(song?.sections?.length||0)&&song.included?.[i]!==false;
export function step(song,i,dir=1){for(let j=i+dir;j>=0&&j<(song?.sections?.length||0);j+=dir)if(included(song,j))return j;return -1}
export const liveSong=s=>({id:s.songId,title:s.title,key:s.key,sections:s.sections||[],included:s.included||[]});
export function songFor(s,base){if(!base)return null;if(s.songId===base.id&&s.current>=0)return liveSong(s);return s.plans?.[base.id]||base}
export function liveNavigation(prev,next,selected){return next.current>=0&&next.songId&&(prev.songId!==next.songId||prev.current<0||!selected)?next.songId:selected}
export function reduce(old,action){const s=old||empty;let n={...s};const {type,index,song,source}=action;
if(type==='queue'||type==='present'){
 if(!song||!Array.isArray(song.sections)||!included(song,index))return;
 if(type==='queue'&&(s.songId!==song.id||s.current<0)){n.queuedSong=song;n.queuedIndex=index;}
 else if(type==='queue'){n.next=index;n.queuedSong=null;n.queuedIndex=-1;}
 else {const starting=s.current<0;const screen=starting?'live':screenMode(s);n={...n,songId:song.id,title:song.title,key:song.key||'',sections:song.sections,included:song.sections.map((_,i)=>included(song,i)),current:index,next:step(song,index),queuedSong:null,queuedIndex:-1,screenMode:screen,blank:screen==='blank',presentationSeq:(s.presentationSeq||0)+1};}
}
else if(type==='advance'){if(s.queuedSong)return reduce(s,{type:'present',song:s.queuedSong,index:s.queuedIndex,source});if(s.next<0)return;return reduce(s,{type:'present',song:liveSong(s),index:s.next,source});}
else if(type==='previous'){let i=step(liveSong(s),s.current,-1);if(s.current<0||i<0)return;return reduce(s,{type:'present',song:liveSong(s),index:i,source});}
else if(type==='arrange'){
 if(!song||!song.id||!Array.isArray(song.sections)||!song.sections.length||song.sections.some(x=>typeof x!=='string'||!x.trim())||song.sections.join('\n\n').length>50000||!song.sections.some((_,i)=>included(song,i)))return;
 const plan={...song,included:song.sections.map((_,i)=>included(song,i))};
 if(s.songId===song.id&&s.current>=0){if(plan.sections.length!==s.sections.length||!included(plan,s.current)||plan.sections[s.current]!==s.sections[s.current])return;n.sections=plan.sections;n.included=plan.included;if(!s.queuedSong)n.next=included(plan,s.next)?s.next:step(plan,s.current);}
 if(s.queuedSong?.id===song.id){let q=included(plan,s.queuedIndex)?s.queuedIndex:step(plan,-1);n.queuedSong=plan;n.queuedIndex=q;}
 n.plans={...s.plans,[song.id]:plan};
}
else if(type==='screen'){if(!['blank','logo','live'].includes(action.value))return;n.screenMode=action.value;n.blank=action.value==='blank';}
else if(type==='end'){n={...n,current:-1,next:-1,queuedSong:null,queuedIndex:-1,screenMode:'logo',blank:false};}
else if(type==='appearance'){n.appearance={...s.appearance,[action.kind]:action.value};}
else return;return {...n,revision:(s.revision||0)+1,source};}
export const currentText=s=>s.sections?.[s.current]||'';
export const nextText=s=>s.queuedSong?.sections?.[s.queuedIndex]||s.sections?.[s.next]||'';
