export const empty={revision:0,songId:'',title:'',key:'',current:-1,next:-1,sections:[],source:'',blank:false};
export const screenMode=s=>s.screenMode||(s.blank?'blank':'live');
export function reduce(old,action){const s=old||empty;let n={...s};const {type,index,song,source}=action;
if(type==='queue'||type==='present'){if(!song||!Array.isArray(song.sections)||!Number.isInteger(index)||index<0||index>=song.sections.length)return;
if(type==='queue'&&(s.songId!==song.id||s.current<0)){n.queuedSong=song;n.queuedIndex=index;}else if(type==='queue'){n.next=index;n.queuedSong=null;n.queuedIndex=-1;}else{n={...n,songId:song.id,title:song.title,key:song.key||'',sections:song.sections,current:index,next:index+1<song.sections.length?index+1:-1,queuedSong:null,queuedIndex:-1,screenMode:screenMode(s),blank:screenMode(s)==='blank'};}}
else if(type==='advance'){if(s.queuedSong)return reduce(s,{type:'present',song:s.queuedSong,index:s.queuedIndex,source});if(s.next<0)return;return reduce(s,{type:'present',song:{id:s.songId,title:s.title,key:s.key,sections:s.sections},index:s.next,source});}
else if(type==='previous'){if(s.current<=0)return;return reduce(s,{type:'present',song:{id:s.songId,title:s.title,key:s.key,sections:s.sections},index:s.current-1,source});}
else if(type==='screen'){if(!['blank','logo','live'].includes(action.value))return;n.screenMode=action.value;n.blank=action.value==='blank';}
else if(type==='end'){n={...n,current:-1,next:-1,queuedSong:null,queuedIndex:-1,screenMode:'logo',blank:false};}
else if(type==='appearance'){n.appearance={...s.appearance,[action.kind]:action.value};}
else return;return {...n,revision:(s.revision||0)+1,source};}
export const currentText=s=>s.sections?.[s.current]||'';
export const nextText=s=>s.queuedSong?.sections?.[s.queuedIndex]||s.sections?.[s.next]||'';
