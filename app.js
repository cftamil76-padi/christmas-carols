'use strict';
const navIcons={"sun": "<svg aria-hidden=\"true\" focusable=\"false\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><circle cx=\"12\" cy=\"12\" r=\"4\"/><path d=\"M12 2v2m0 16v2M2 12h2m16 0h2M5 5l2 2m10 10 2 2M19 5l-2 2M7 17l-2 2\"/></svg>", "moon": "<svg aria-hidden=\"true\" focusable=\"false\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M20 15A9 9 0 0 1 9 4a9 9 0 1 0 11 11Z\"/></svg>", "login": "<svg aria-hidden=\"true\" focusable=\"false\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M14 4h6v16h-6M3 12h12m-5-5 5 5-5 5\"/></svg>", "dashboard": "<svg aria-hidden=\"true\" focusable=\"false\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><rect x=\"3\" y=\"3\" width=\"7\" height=\"7\" rx=\"1\"/><rect x=\"14\" y=\"3\" width=\"7\" height=\"7\" rx=\"1\"/><rect x=\"3\" y=\"14\" width=\"7\" height=\"7\" rx=\"1\"/><rect x=\"14\" y=\"14\" width=\"7\" height=\"7\" rx=\"1\"/></svg>"};function navIcon(id,k,label=""){let b=$(id);if(b.dataset.icon===k)return;b.dataset.icon=k;b.innerHTML=navIcons[k];if(label){let s=document.createElement("span");s.textContent=label;b.append(s)}}
const $=id=>document.getElementById(id), leaders={'r0OppsRbMOV8NvZX10jPw01yDSp1':'Music Team','YOW3uVOJd8RADOzZd8tg06RJA083':'Choir Sub-leader 02','hCt77z9TCCYkQS2YYvEI7d6WU103':'Choir Sub-leader 01','DbbExgt0AvgKG1qQTp60jljKY2C3':'Choir Leader'};
const seed={library:Object.fromEntries(SEED.map(s=>['s'+s.id,{title:s.title,english:s.english||'',key:s.key||'',lyrics:s.verses.join('\n\n')} ])),collections:{christmas:{name:'Christmas Carols',title:'கிறிஸ்துமஸ் கேரால் பாடல்கள்',subtitle:'Christmas Carol Songbook',index:'Carol Songs',welcome:'கிறிஸ்தவ ஐக்கிய சபை',color:'#153c30',order:SEED.map(s=>'s'+s.id).join(',')}}};
function load(k,d){try{return JSON.parse(localStorage.getItem(k))??d}catch{return d}}function save(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch{}}
let catalog=cachedCatalog(), live=cachedSession(), current='',following=true,size=load('cf8-size',22),lock,uid='',leader=false,connected=false,ready=false,offset=0,attendanceReady=false,rows={},mine=null,unsubs=[],generation=0,busy=false,A,D,auth,db,editId='',collectionId='',members=[],draftRevision=null,songRevision=null;
// Keep navigation independent of authentication and live connectivity.
let displayedContent='', view='index', returnView='index', dashboardSection='', sessionSeen=false, startupTimer;
function cachedCatalog(){try{return validateBackup(load('cf8-catalog',seed))}catch{return structuredClone(seed)}}
function cachedSession(){let v=load('cf8-live',null);return v&&typeof v.collection==='string'&&typeof v.song==='string'&&typeof v.controller==='string'&&(v.arrangement===undefined||typeof v.arrangement==='string')?v:{collection:'christmas',song:'',controller:''}}
function rememberLeader(){if(!leader||!uid)return;try{sessionStorage.setItem('cf823-nav',JSON.stringify({uid,view,current,following,returnView,y:scrollY}))}catch{}}
function restoreLeader(){let n;try{n=JSON.parse(sessionStorage.getItem('cf823-nav'))}catch{}if(!n||n.uid!==uid||!['reader','index','dashboard'].includes(n.view))return false;view=n.view;current=n.current||'';following=!!n.following;returnView=n.returnView==='reader'?'reader':'index';dashboardSection='';if(view==='reader'&&!active().includes(current)){view='index';current='';following=false}if(view==='index')following=false;applyView();if(view==='reader')show(current,false);requestAnimationFrame(()=>scrollTo(0,Number(n.y)||0));return true}
window.addEventListener('pagehide',rememberLeader);
function applyView(){
 if(view==='dashboard')$('readerNotice').hidden=true;
 $('leaderPanel').hidden=view!=='dashboard';$('home').hidden=view!=='index';$('reader').hidden=view!=='reader';
 document.body.classList.toggle('reader-view',view==='reader');
 $('liveStatus').hidden=view==='reader';$('followLive').hidden=following||view!=='index';
 for(let id of ['broadcastTools','libraryTools','collectionTools','backupTools','liveStats'])$(id).hidden=!leader||dashboardSection!==id;
 $('dashboardTitle').textContent=leader?'Song Leader’s Dashboard':'Leader login';
 $('leaderWelcome').textContent='Welcome, '+(leaders[uid]||'Song Leader');
}
function selectDashboard(id='') {dashboardSection=id;applyView();if(id&&$(id).tagName==='DETAILS')$(id).open=true;}
// Every session snapshot refreshes following readers, including same-song changes.
// Existing server 'updated' and the content signature avoid incompatible new rule fields.
function acceptSession(value){
 const previous=live;live=value||{collection:'christmas',song:'',controller:''};if(arrangementRepair&&(arrangementRepair.id!==live.song||arrangementRepair.old!==live.arrangement||arrangementRepair.updated!==live.updated))arrangementRepair=null;
 // An initial cached owner is not evidence that this tab has just lost control.
 const lost=sessionSeen&&leader&&previous.controller===uid&&live.controller!==uid;
 sessionSeen=true;save('cf8-live',live);
 if(lost||previous.collection!==live.collection){following=true;$('followLive').hidden=true;if(lost){error('Control transferred. You are on standby and following the live broadcast.');}}
}
// Roles are derived from trusted account IDs and the controller, never new attendance fields.
function participation(){let entries=Object.entries(rows).filter(([,x])=>x&&typeof x.updated==='number'&&Date.now()+offset-x.updated<45000&&Date.now()+offset>=x.updated-60000);return {list:entries.map(([,x])=>x),active:entries.filter(([id])=>leaders[id]&&id===live.controller).length,standby:entries.filter(([id])=>leaders[id]&&id!==live.controller).length,singers:entries.filter(([id])=>!leaders[id]).length};}
function liveConnection(){return !navigator.onLine?'Offline':!connected||!ready?'Reconnecting…':!following?'Manual Mode':live.song?'● Live · Connected':'Waiting for broadcast'}
const sections=t=>t.trim().split(/\n[ \t]*\n+/).filter(v=>v.trim());
const normalLyrics=t=>sections(t||'').map(x=>x.trim()).join('\n\n');
function rebaseArrangement(arrangement,before,after){
 if(!arrangement||normalLyrics(arrangement)===normalLyrics(before))return '';
 if(normalLyrics(before)===normalLyrics(after))return arrangement;
 const a=sections(before||''),b=sections(after||'');
 return sections(arrangement).map(v=>{
  const hits=a.map((x,i)=>x.trim()===v.trim()?i:-1).filter(i=>i>=0);
  if(hits.length!==1)return v;
  const i=hits[0];if(b.some(x=>x.trim()===v.trim()))return v;
  return a.length===b.length?b[i]:v;
 }).join('\n\n');
}
let arrangementRepair=null,arrangementRepairBusy=false;
function observeMasterEdit(previous,next){
 let id=live.song,old=previous.library?.[id],fresh=next.library?.[id];
 if(!id||!live.arrangement||!old||!fresh||old.lyrics===fresh.lyrics)return;
 let revised=rebaseArrangement(effectiveArrangement(),old.lyrics,fresh.lyrics);
 if(revised===live.arrangement){arrangementRepair=null;return;}
 arrangementRepair={id,old:live.arrangement,revised,updated:live.updated};
 // Show the new lyrics immediately, even on standby; the active leader commits the same update.
}
function effectiveArrangement(){return arrangementRepair&&arrangementRepair.id===live.song&&arrangementRepair.old===live.arrangement&&arrangementRepair.updated===live.updated?arrangementRepair.revised:live.arrangement||''}
async function persistArrangementRepair(){
 if(arrangementRepairBusy||!arrangementRepair||!leader||!connected||!ready||live.controller!==uid)return;
 const task=arrangementRepair,me=uid;arrangementRepairBusy=true;
 try{await D.runTransaction(D.ref(db,'session'),old=>{
  if(!old||old.controller!==me||old.song!==task.id||old.updated!==task.updated||old.arrangement!==task.old)return;
  return {...old,arrangement:task.revised,updated:D.serverTimestamp()};
 },{applyLocally:false});}catch(e){connectionError=e.code||e.message}finally{arrangementRepairBusy=false}
}
const collection=()=>catalog.collections?.[live.collection]||catalog.collections?.christmas||seed.collections.christmas;
const ids=c=>(c?.order||'').split(',').filter(id=>catalog.library?.[id]);const active=()=>ids(collection());const song=id=>catalog.library?.[id];const error=t=>{$('leaderError').textContent=t;if($('leaderPanel').hidden){$('readerNotice').hidden=!t;$('readerNotice').textContent=t}};
function color(hex){let rgb=(/^#[0-9a-f]{6}$/i.test(hex)?hex:'#153c30').slice(1).match(/../g).map(x=>parseInt(x,16));let max=Math.max(...rgb);if(max>100)rgb=rgb.map(x=>Math.round(x*100/max));document.body.style.setProperty('--collection-bg',`rgb(${rgb.join(',')})`);document.body.style.setProperty('--collection-panel',`rgb(${rgb.map(x=>Math.min(125,x+20)).join(',')})`)}
function render(){let c=collection();$('heroTitle').textContent=c.title;$('heroSubtitle').textContent=c.subtitle;$('heroWelcome').textContent=c.welcome;$('indexHeading').textContent=c.index;document.title=c.title+' · CF';color(c.color);let q=$('search').value.toLowerCase().trim(), a=active();$('list').replaceChildren();for(let id of a){let s=song(id),n=a.indexOf(id)+1;if(!(s.title+' '+s.english+' '+n).toLowerCase().includes(q))continue;let b=document.createElement('button');b.className='song'+(id===live.song?' is-live':'');for(let [cl,t] of [['num',String(n).padStart(2,'0')],['name',s.title],['key',s.key||'—']]){let el=document.createElement('span');el.className=cl;el.textContent=t;if(cl==='name'){let sm=document.createElement('small');sm.textContent=(s.english||'')+(id===live.song?' · LIVE':'');el.append(sm)}b.append(el)}b.onclick=()=>manual(id);$('list').append(b)}$('count').textContent=$('list').children.length+' songs';let last=load('cf8-last','');$('resume').hidden=!a.includes(last);$('resume').textContent='↪ Resume: '+(song(last)?.title||'');$('resume').onclick=()=>manual(last);}
function show(id,reset=true){let a=active(),s=song(id);if(!s||!a.includes(id)){document.body.classList.remove('focus-mode');$('focusToggle').textContent='Focus';current='';if(view!=='dashboard')view='index';applyView();render();if(reset)scrollTo(0,0);return}current=id;save('cf8-last',id);if(view!=='dashboard')view='reader';applyView();$('number').textContent='SONG '+String(a.indexOf(id)+1).padStart(2,'0');$('title').textContent=s.title;$('english').textContent=s.english;$('key').textContent=s.key?'Key: '+s.key:'';let content=following&&id===live.song&&effectiveArrangement()?effectiveArrangement():s.lyrics;let signature=JSON.stringify([id,content]);if(signature!==displayedContent){let y=window.scrollY;$('lyrics').replaceChildren(...sections(following&&id===live.song&&effectiveArrangement()?effectiveArrangement():s.lyrics).map(v=>{let d=document.createElement('div');d.className='verse';d.textContent=v;return d}));displayedContent=signature;if(!reset)scrollTo(0,y)}$('lyrics').style.fontSize=size+'px';let i=a.indexOf(id);$('position').textContent=(i+1)+' / '+a.length;$('prev').disabled=i===0;$('next').disabled=i===a.length-1;$('prev').onclick=()=>manual(a[i-1]);$('next').onclick=()=>manual(a[i+1]);if(reset)scrollTo(0,0)}
function manual(id){document.body.classList.remove('focus-mode');$('focusToggle').textContent='Focus';view=id?'reader':'index';$('leaderPanel').hidden=true;following=false;$('followLive').hidden=false;show(id);draw();report()}function sync(force=false){if(view==='dashboard'){report();return}let target=following?live.song:current;if(target!==current||force)show(target,target!==current);report()}
$('back').onclick=$('bottomHome').onclick=()=>manual('');$('search').oninput=render;$('followLive').onclick=()=>{view='reader';$('leaderPanel').hidden=true;following=true;$('followLive').hidden=true;sync(true)};$('readerConnection').onclick=()=>$('followLive').onclick();$('theme').onclick=()=>{document.body.classList.toggle('light');save('cf8-light',document.body.classList.contains('light'));updateThemeIcon()};document.body.classList.toggle('light',load('cf8-light',false));function updateThemeIcon(){let light=document.body.classList.contains('light');navIcon('theme',light?'moon':'sun');$('theme').setAttribute('aria-label',light?'Switch to night mode':'Switch to day mode')}updateThemeIcon();for(let [id,n] of [['minus',-2],['plus',2]])$(id).onclick=()=>{size=Math.max(16,Math.min(48,size+n));save('cf8-size',size);$('lyrics').style.fontSize=size+'px'};let awakeWanted=load('cf823-awake',false),awakePending=false;async function recoverAwake(){if(!awakeWanted||awakePending||document.hidden||!navigator.wakeLock||lock&&!lock.released)return;awakePending=true;try{lock=await navigator.wakeLock.request('screen');if(!awakeWanted)await lock.release();lock.addEventListener('release',()=>draw())}catch{}finally{awakePending=false;draw()}}$('awake').onclick=async()=>{awakeWanted=!awakeWanted;save('cf823-awake',awakeWanted);if(!awakeWanted&&lock&&!lock.released)await lock.release();else if(awakeWanted)await recoverAwake();draw()};document.addEventListener('visibilitychange',recoverAwake);function openLeader(section=''){if(view!=='dashboard')returnView=view;view='dashboard';document.body.classList.remove('focus-mode');$('focusToggle').textContent='Focus';selectDashboard(section);scrollTo(0,0);report()}
function closeLeader(){view=returnView;applyView();if(view==='reader')show(current,false);draw();report()}
$('leaderToggle').onclick=()=>openLeader();$('closeLeader').onclick=closeLeader;
$('topIndex').onclick=$('dashboardIndex').onclick=()=>{manual('');$('indexHeading').scrollIntoView({block:'start'})};
for(let button of document.querySelectorAll('[data-section]'))button.onclick=()=>selectDashboard(button.dataset.section);
$('topEdit').onclick=$('bottomEdit').onclick=()=>{if(!leader||!song(current))return;$('broadcastSelect').value=current;resetArrangement();openLeader('broadcastTools')};
$('directBroadcast').onclick=$('bottomBroadcast').onclick=()=>{if(song(current))changeLive('song',current,current===live.song?effectiveArrangement():'')};
function report(){rememberLeader();if(mine&&connected)D.set(mine,{song:view==='reader'?current:'',visible:!document.hidden,following,updated:D.serverTimestamp()}).catch(()=>{})}
function options(el,entries){let old=el.value;el.replaceChildren(...entries.map(([id,t])=>new Option(t,id)));if(entries.some(([id])=>id===old))el.value=old}
function draw(){let control=leader&&live.controller===uid,ok=connected&&ready&&!busy;for(let id of ['directBroadcast','bottomBroadcast']){$(id).hidden=!leader;$(id).disabled=!control||!ok||!song(current)}$('readerLeaderActions').hidden=!leader;draw82(control,ok);$('topEdit').hidden=!leader||!current;$('bottomEdit').disabled=!song(current);navIcon('leaderToggle',leader?'dashboard':'login',leader?'Dashboard':'Login');$('leaderToggle').title=leader?'Leader dashboard':'Leader login';$('leaderToggle').setAttribute('aria-label',$('leaderToggle').title);$('controllerName').textContent='Controller: '+(leaders[live.controller]||'None')+(control?' (you)':'');$('takeControl').disabled=!leader||!ok||control;$('broadcast').disabled=!control||!ok||!song($('broadcastSelect').value);$('stopLive').disabled=!control||!ok;$('activateCollection').disabled=!control||!ok||!collectionId;$('saveSong').disabled=!leader||!ok;$('saveCollection').disabled=!leader||!ok;$('broadcastNow').textContent=live.song?'Broadcasting: '+(song(live.song)?.title||'Loading song'):'Waiting for song';let participationCounts=participation(),list=participationCounts.list,v=list.filter(x=>x.visible&&live.song&&x.song===live.song).length,b=list.filter(x=>!x.visible).length;$('totalCount').textContent=list.length;$('viewCount').textContent=v;$('bgCount').textContent=b;$('otherCount').textContent=list.length-v-b;$('reachCount').textContent=list.length&&live.song?Math.round(v/list.length*100)+'%':'—';$('readerLiveStats').hidden=!leader;if(!leader)$('readerLiveStats').open=false;let statsReady=leader&&connected&&ready&&attendanceReady;for(let [id,value] of [['Total',list.length],['View',v],['Other',list.length-v-b],['Bg',b],['Reach',list.length&&live.song?Math.round(v/list.length*100)+'%':'—']])$('reader'+id).textContent=statsReady?value:'—';$('readerStatsConnection').textContent=statsReady?'Live participation':connected?'Waiting for participation data…':'Offline · Live statistics unavailable';$('dashboardRoles').textContent=$('readerRoles').textContent='Active leaders: '+participationCounts.active+' · Standby leaders: '+participationCounts.standby+' · Singers: '+participationCounts.singers;applyView();$('readerConnection').textContent=liveConnection()+(!following?' · Return to Live':'');$('readerConnection').disabled=following;$('liveStatus').textContent=!connected?'Offline / connecting · Manual songs available':!ready?'Connecting…':live.song?'Live · '+(song(live.song)?.title||'Loading song'):'Live · Waiting for leader'}
let arranged=[],arrangeId='';function resetArrangement(){arrangeId=$('broadcastSelect').value;arranged=sections(arrangeId===live.song&&effectiveArrangement()?effectiveArrangement():song(arrangeId)?.lyrics||'').map(text=>({text,on:true}));drawArrangement()}function drawArrangement(){$('arrangement').replaceChildren();arranged.forEach((v,i)=>{let box=document.createElement('div'),check=document.createElement('input');check.type='checkbox';check.checked=v.on;check.onchange=()=>v.on=check.checked;let label=document.createElement('label');label.append(check,document.createTextNode(' Section '+(i+1)));let t=document.createElement('textarea');t.value=v.text;t.oninput=()=>v.text=t.value;box.append(label,t);for(let [name,fn] of [['↑',()=>{if(i>0)[arranged[i-1],arranged[i]]=[arranged[i],arranged[i-1]]}],['↓',()=>{if(i+1<arranged.length)[arranged[i+1],arranged[i]]=[arranged[i],arranged[i+1]]}],['Repeat',()=>arranged.splice(i+1,0,{...v})]]){let b=document.createElement('button');b.type='button';b.textContent=name;b.onclick=()=>{fn();drawArrangement()};box.append(b)}$('arrangement').append(box)})} $('broadcastSelect').onchange=()=>{resetArrangement();draw()};$('allVerses').onclick=()=>{arrangeId=$('broadcastSelect').value;arranged=sections(song(arrangeId)?.lyrics||'').map(text=>({text,on:true}));drawArrangement()};function refresh(){render();sync(true);options($('broadcastSelect'),[['','Choose a song'],...active().map(id=>[id,song(id).title])]);if(arrangeId!==$('broadcastSelect').value)resetArrangement();options($('editSong'),[['','Select song'],...Object.entries(catalog.library||{}).map(([id,s])=>[id,s.title])]);options($('editCollection'),[['','Select collection'],...Object.entries(catalog.collections||{}).map(([id,c])=>[id,c.name])]);draw()}
function editSong(id){editId=id;let s=song(id)||{};songRevision=song(id)||null;$('songTitle').value=s.title||'';$('songEnglish').value=s.english||'';$('songKey').value=s.key||'';$('songLyrics').value=s.lyrics||'';sectionCount();$('addToCollection').checked=!id;}
function drawMembers(){let q=$('memberSearch').value.toLowerCase();$('members').replaceChildren();let all=[...members,...Object.keys(catalog.library||{}).filter(id=>!members.includes(id))];for(let id of all){let s=song(id);if(!s||!(s.title+' '+s.english).toLowerCase().includes(q))continue;let l=document.createElement('label'),c=document.createElement('input');c.type='checkbox';c.checked=members.includes(id);c.onchange=()=>{members=c.checked?[...members,id]:members.filter(x=>x!==id);drawMembers()};l.append(c,document.createTextNode(s.title));if(c.checked){for(let delta of [-1,1]){let b=document.createElement('button');b.textContent=delta<0?'↑':'↓';let i=members.indexOf(id);b.disabled=!members[i+delta];b.onclick=()=>{[members[i],members[i+delta]]=[members[i+delta],members[i]];drawMembers()};l.append(b)}}$('members').append(l)}}
function editCollection(id){collectionId=id;let c=catalog.collections?.[id]||{};draftRevision=catalog.collections?.[id]||null;for(let [field,k] of [['Name','name'],['Title','title'],['Subtitle','subtitle'],['Index','index'],['Welcome','welcome'],['Color','color']])$('collection'+field).value=c[k]??(k==='color'?'#153c30':'');members=ids(c);drawMembers();draw()}
$('editSong').onchange=()=>editSong($('editSong').value);$('newSong').onclick=()=>{$('editSong').value='';editSong('')};$('editCollection').onchange=()=>editCollection($('editCollection').value);$('newCollection').onclick=()=>{$('editCollection').value='';editCollection('')};$('memberSearch').oninput=drawMembers;
async function action(fn){if(!leader||!connected||!ready||busy)return;busy=true;draw();error('');try{await fn();error('Saved successfully.')}catch(e){error(e.message)}finally{busy=false;draw()}}
function same(a,b){return JSON.stringify(a??null,Object.keys(a||{}).sort())===JSON.stringify(b??null,Object.keys(b||{}).sort())}
async function catalogWrite(fn){let r=await D.runTransaction(D.ref(db,'catalog'),old=>{let c=old||structuredClone(seed);return fn(c)},{applyLocally:false});if(!r.committed)throw Error('Another administrator changed this item. Reopen it and try again.')}
$('saveSong').onclick=()=>action(async()=>{let id=editId||D.push(D.ref(db,'catalog/library')).key,s={title:$('songTitle').value.trim(),english:$('songEnglish').value.trim(),key:$('songKey').value.trim(),lyrics:$('songLyrics').value.trim()};if(!s.title||!s.lyrics)throw Error('Title and lyrics are required');if(!editId&&Object.values(catalog.library||{}).some(x=>x.title.trim().toLowerCase()===s.title.toLowerCase())&&!confirm('A song with this title already exists. Create another?'))throw Error('Cancelled');let target=live.collection,add=$('addToCollection').checked,rev=songRevision;await catalogWrite(c=>{if(!same(c.library?.[id],rev))return;c.library??={};c.library[id]=s;if(add&&c.collections?.[target]){let a=(c.collections[target].order||'').split(',').filter(Boolean);if(!a.includes(id))a.push(id);c.collections[target].order=a.join(',')}return c});editId=id;songRevision=s;await persistArrangementRepair();});
$('saveCollection').onclick=()=>action(async()=>{let id=collectionId||D.push(D.ref(db,'catalog/collections')).key,c={name:$('collectionName').value.trim(),title:$('collectionTitle').value.trim(),subtitle:$('collectionSubtitle').value.trim(),index:$('collectionIndex').value.trim(),welcome:$('collectionWelcome').value.trim(),color:$('collectionColor').value,order:members.join(',')};if(!c.name||!c.title||!c.index)throw Error('Name, heading and index title are required');let rev=draftRevision;await catalogWrite(old=>{if(!same(old.collections?.[id],rev))return;old.collections??={};old.collections[id]=c;return old});collectionId=id;draftRevision=c;draw()});
async function changeLive(kind,value,arrangement=""){if(kind==='song'&&value&&normalLyrics(arrangement)===normalLyrics(song(value)?.lyrics))arrangement='';await action(async()=>{if(kind==='take')await catalogWrite(c=>c);let me=uid,r=await D.runTransaction(D.ref(db,'session'),old=>{old=old||{collection:'christmas',song:'',controller:''};if(kind==='take')return {...old,controller:me,updated:D.serverTimestamp()};if(old.controller!==me)return;if(kind==='collection')return {collection:value,song:'',arrangement:'',controller:me,updated:D.serverTimestamp()};return {...old,song:value,arrangement,updated:D.serverTimestamp()}},{applyLocally:false});if(!r.committed)throw Error('Control changed. Take over first.');if(kind==='song'&&value&&live.controller===me){view='reader';following=true;$('followLive').hidden=true;$('leaderPanel').hidden=true;show(value,current!==value);report();$('readerNotice').hidden=false;$('readerNotice').textContent='Song broadcast successfully.'}})}
$('takeControl').onclick=()=>{if(confirm('Take over song control?'))changeLive('take')};$('broadcast').onclick=()=>{let text=arranged.filter(x=>x.on).map(x=>x.text.trim()).filter(Boolean).join('\n\n');if(!song($('broadcastSelect').value)||!text)return error('Choose a song and select at least one section');changeLive('song',$('broadcastSelect').value,text)};$('stopLive').onclick=()=>{if(confirm('End the current broadcast?'))changeLive('song','')};$('activateCollection').onclick=()=>{if(collectionId&&catalog.collections?.[collectionId]&&confirm('Activate this collection and end the current song?'))changeLive('collection',collectionId)};

let restoreCandidate=null, installPrompt=null, waitingWorker=null;
function draw82(control,ok){let isLive=!!current&&current===live.song&&ready&&connected;for(let id of ['directBroadcast','bottomBroadcast']){let b=$(id);b.textContent=isLive?'Live':'Broadcast';b.disabled=isLive||!control||!ok||!song(current);b.setAttribute('aria-label',isLive?'Currently live':'Broadcast song')} $('resendLive').hidden=!leader||!isLive;$('resendLive').disabled=!control||!ok;$('endReaderLive').hidden=!leader||!live.song;$('endReaderLive').disabled=!control||!ok;$('activeLeaderReader').hidden=!leader;$('activeLeaderReader').textContent='Active leader: '+(leaders[live.controller]||'None')+(control?' (you)':' · Standby');$('exportCatalog').disabled=!leader||!ready;$('restoreCatalog').disabled=!restoreCandidate||!control||!ok||!!live.song;$('connectionState').textContent=connected&&ready?'Connected':navigator.onLine?'Reconnecting…':'Offline';}
$('resendLive').onclick=()=>{if(current===live.song&&live.song)changeLive('song',live.song,effectiveArrangement())};
$('endReaderLive').onclick=()=>{if(confirm('End the current broadcast?'))changeLive('song','')};
$('focusToggle').onclick=()=>{let on=document.body.classList.toggle('focus-mode');$('focusToggle').textContent=on?'Exit focus':'Focus'};
function downloadBackup(data){let u=URL.createObjectURL(new Blob([JSON.stringify({format:'cf-songbook-backup-1',catalog:data},null,2)],{type:'application/json'}));let a=document.createElement('a');a.href=u;a.download='CF-songbook-backup-'+new Date().toISOString().slice(0,10)+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(u),1000)}
$('exportCatalog').onclick=()=>{if(leader&&ready)downloadBackup(catalog)};
function validateBackup(c){let obj=x=>x&&typeof x==='object'&&!Array.isArray(x),id=x=>/^[A-Za-z0-9_-]+$/.test(x)&&!['__proto__','constructor','prototype'].includes(x),fields=(x,limits)=>obj(x)&&Object.keys(x).length===Object.keys(limits).length&&Object.entries(limits).every(([k,n])=>typeof x[k]==='string'&&x[k].length<=n);if(!obj(c)||Object.keys(c).length!==2||!obj(c.library)||!obj(c.collections)||!c.collections.christmas)throw Error('Invalid backup structure');for(let [k,s] of Object.entries(c.library))if(!id(k)||!fields(s,{title:300,english:300,key:100,lyrics:50000})||!s.title.trim()||!s.lyrics.trim())throw Error('Invalid song');for(let [k,v] of Object.entries(c.collections))if(!id(k)||!fields(v,{name:300,title:300,subtitle:300,index:300,welcome:500,color:7,order:50000})||!/^#[0-9a-f]{6}$/i.test(v.color)||v.order.split(',').filter(Boolean).some(x=>!Object.hasOwn(c.library,x)))throw Error('Invalid collection');return c}
$('restoreFile').onchange=async()=>{restoreCandidate=null;try{let f=$('restoreFile').files[0];if(!f||f.size>10000000)throw Error('Choose a backup under 10 MB');let b=JSON.parse(await f.text());if(b.format!=='cf-songbook-backup-1')throw Error('Unknown backup format');restoreCandidate=validateBackup(b.catalog);$('restorePreview').textContent=Object.keys(restoreCandidate.library).length+' songs, '+Object.keys(restoreCandidate.collections).length+' collections. Restoration replaces the library; end broadcast first.'}catch(e){$('restorePreview').textContent=e.message}draw()};
$('restoreCatalog').onclick=()=>{if(!restoreCandidate||live.song||live.controller!==uid||!restoreCandidate.collections[live.collection])return error('End broadcast and ensure active collection exists in backup.');if(!confirm('Replace the entire library and collections? A backup of the current library will download first.'))return;let candidate=restoreCandidate, baseline=JSON.stringify(catalog);downloadBackup(catalog);action(async()=>{await catalogWrite(old=>JSON.stringify(old)===baseline?candidate:undefined);restoreCandidate=null;$('restorePreview').textContent='Restored';})};
window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();installPrompt=e;$('installApp').hidden=false});$('installApp').onclick=async()=>{if(installPrompt){await installPrompt.prompt();installPrompt=null;$('installApp').hidden=true}};
$('issueReport').onclick=()=>{let t='CF Digital Songbook 8.2.5\nDevice/browser: '+navigator.userAgent+'\nScreen: '+screen.width+' × '+screen.height+'\nOnline: '+navigator.onLine+'\nAuthenticated: '+!!auth?.currentUser+'\nDatabase connected: '+connected+'\nSession ready: '+ready+'\nLast session: '+(lastSession?new Date(lastSession).toISOString():'none')+'\nConnection error: '+(connectionError||'none')+'\nIssue: ';prompt('Copy this report and send it to your songbook administrator.',t)};
if('serviceWorker' in navigator){navigator.serviceWorker.ready.then(reg=>{function offer(){if(reg.waiting&&navigator.serviceWorker.controller){waitingWorker=reg.waiting;$('applyUpdate').hidden=false}}offer();reg.addEventListener('updatefound',()=>reg.installing?.addEventListener('statechange',offer));reg.update().catch(()=>{})});$('applyUpdate').onclick=()=>{if(waitingWorker&&confirm('Reload the songbook now?')){navigator.serviceWorker.addEventListener('controllerchange',()=>location.reload(),{once:true});waitingWorker.postMessage('ACTIVATE')}}}

function sectionCount(){$('sectionCount').textContent=sections($('songLyrics').value).length+' sections detected'}$('songLyrics').oninput=sectionCount;const shareURL='https://cftamil76-padi.github.io/christmas-carols/';$('shareOpen').onclick=()=>$('shareDialog').showModal();$('shareClose').onclick=()=>$('shareDialog').close();$('shareLink').onclick=async()=>{try{if(navigator.share)await navigator.share({title:'CF Digital Songbook',url:shareURL});else{await navigator.clipboard.writeText(shareURL);alert('Link copied')}}catch(e){if(e.name!=='AbortError')prompt('Copy link',shareURL)}};$('shareQR').onclick=async()=>{try{let f=new File([await (await fetch('qr.png')).blob()],'CF-songbook-QR.png',{type:'image/png'});if(navigator.canShare?.({files:[f]}))await navigator.share({files:[f]});else alert('Use Save QR to share the image')}catch(e){if(e.name!=='AbortError')alert('Use Save QR to share the image')}};refresh();window.CF_BOOT_READY=true;document.addEventListener('visibilitychange',()=>{if(!document.hidden)sync();report()});setInterval(()=>{report();draw()},15000);setInterval(draw,3000);
// Firebase is optional for local reading; bound startup and handle storage restrictions.
let recoveryRunning=false, lastRecovery=0, lastSession=0, connectionError="", authUnsub, starting=false, sdkReady=false;
const deadline=(p,label,ms=12000)=>{let timer;return Promise.race([p,new Promise((_,reject)=>timer=setTimeout(()=>reject(Error(label+' timed out')),ms))]).finally(()=>clearTimeout(timer))};
const invalidAnonymous=e=>['auth/user-token-expired','auth/invalid-user-token','auth/user-disabled','auth/user-not-found'].includes(e?.code);
async function ensureIdentity(force=false){
 let user=auth.currentUser;
 if(!user)return deadline(A.signInAnonymously(auth),'Anonymous sign-in');
 if(!force)return user;
 try{return await deadline(user.getIdToken(true),'Authentication refresh')}
 catch(e){if(user.isAnonymous&&invalidAnonymous(e)){await deadline(A.signOut(auth),'Reset anonymous session');return deadline(A.signInAnonymously(auth),'Anonymous reconnect')}throw e}
}

async function startFirebase(){
 if(starting)return; starting=true;
 try{
 clearTimeout(startupTimer);
 startupTimer=setTimeout(()=>{if(!ready){$('startupState').textContent='Live connection is taking longer than expected. Local songs and navigation are available.';draw()}},12000);
 if(typeof CAROL_CONFIG==='undefined'){window.addEventListener('cf-config-ready',()=>startFirebase(),{once:true});return}
 try{
  let base='https://www.gstatic.com/firebasejs/10.14.1/',F;
  [F,A,D]=await deadline(Promise.all([import(base+'firebase-app.js'),import(base+'firebase-auth.js'),import(base+'firebase-database.js')]),'Firebase modules',20000);
  let app=F.getApps().length?F.getApp():F.initializeApp(CAROL_CONFIG);auth=A.getAuth(app);db=D.getDatabase(app);
  if(!sdkReady){try{await deadline(A.setPersistence(auth,A.browserLocalPersistence),'Local authentication storage')}catch{await deadline(A.setPersistence(auth,A.inMemoryPersistence),'Temporary authentication storage')}await deadline(auth.authStateReady(),'Authentication startup');sdkReady=true;}
  if(authUnsub)authUnsub();
  authUnsub=A.onAuthStateChanged(auth,user=>{
   let g=++generation;unsubs.forEach(f=>f());unsubs=[];mine=null;connected=false;ready=false;attendanceReady=false;rows={};sessionSeen=false;lastSession=0;connectionError="";
   uid=user?.uid||'';leader=!!leaders[uid];$('leaderLogin').hidden=leader;$('leaderControls').hidden=!leader;
   if(leader){if(!restoreLeader()){current='';following=true;returnView='index';openLeader()}}
   else if(view==='dashboard')selectDashboard('');
   draw();if(!user)return;
   let catalogReady=false,sessionReady=false;
   function check(){ready=catalogReady&&sessionReady;if(ready){clearTimeout(startupTimer);connectionError='';$('startupState').textContent=''}refresh()}
   unsubs.push(D.onValue(D.ref(db,'catalog'),snapshot=>{
    try{const next=snapshot.exists()?validateBackup(snapshot.val()):structuredClone(seed);observeMasterEdit(catalog,next);catalog=next;save('cf8-catalog',catalog);catalogReady=true;check();persistArrangementRepair()}
    catch(e){error('Library data could not be read: '+e.message)}
   },e=>{catalogReady=false;connectionError=e.code||e.message;ready=false;error(e.message);draw()}));
   unsubs.push(D.onValue(D.ref(db,'session'),snapshot=>{acceptSession(snapshot.val());lastSession=Date.now();sessionReady=true;check();persistArrangementRepair()},e=>{sessionReady=false;connectionError=e.code||e.message;ready=false;error(e.message);draw()}));
   unsubs.push(D.onValue(D.ref(db,'.info/serverTimeOffset'),snapshot=>offset=snapshot.val()||0));
   unsubs.push(D.onValue(D.ref(db,'.info/connected'),async snapshot=>{
    if(g!==generation)return;connected=snapshot.val()===true;mine=null;draw();
    if(connected){persistArrangementRepair();let r=D.push(D.ref(db,'attendance/'+uid));
     try{await D.onDisconnect(r).remove();if(g!==generation||!connected)return;mine=r;report()}
     catch(e){error('Participation unavailable: '+e.message)}
    }
   }));
   if(leader)unsubs.push(D.onValue(D.ref(db,'attendance'),snapshot=>{
    attendanceReady=true;rows=Object.fromEntries(Object.entries(snapshot.val()||{}).map(([id,entries])=>[id,Object.values(entries||{}).filter(Boolean).sort((a,b)=>b.updated-a.updated)[0]]));draw()
   },e=>error(e.message)));
  });
  $('loginForm').onsubmit=async e=>{
   e.preventDefault();error('');try{
    if(mine){await D.remove(mine);await D.onDisconnect(mine).cancel();mine=null}
    try{sessionStorage.removeItem('cf823-nav')}catch{};let r=await A.signInWithEmailAndPassword(auth,$('leaderEmail').value,$('leaderPassword').value);$('leaderPassword').value='';
    if(!leaders[r.user.uid]){await A.signOut(auth);await A.signInAnonymously(auth);throw Error('Not an authorised leader')}
   }catch(e){error(e.message)}
  };
  $('leaderLogout').onclick=async()=>{try{
   if(mine){await D.remove(mine);await D.onDisconnect(mine).cancel();mine=null}
   try{sessionStorage.removeItem('cf823-nav')}catch{};view='index';current='';following=true;await A.signOut(auth);await A.signInAnonymously(auth);applyView()
  }catch(e){error(e.message)}};
  if(!auth.currentUser)await ensureIdentity();
 }catch(e){clearTimeout(startupTimer);error('Live unavailable: '+e.message);$('startupState').textContent='Local songs and navigation are available. Repair & Reload can retry startup.';$('liveStatus').textContent='Live unavailable · Manual songs available';connectionError=e.code||e.message}
 }finally{starting=false}
}
startFirebase();
async function recoverConnection(manual=false){
 if(recoveryRunning||starting||busy||!navigator.onLine)return;
 if(!manual&&Date.now()-lastRecovery<30000)return;
 recoveryRunning=true;lastRecovery=Date.now();
 try{
  if(!db||!auth||!authUnsub){await startFirebase();return}
  if(manual||!connected||!ready){
   // Restart transport even when a token refresh fails. Do not sign out a leader.
   D.goOffline(db);await new Promise(r=>setTimeout(r,250));D.goOnline(db);
   let identityError=null;
   try{await ensureIdentity(manual||!!connectionError||!ready)}catch(e){identityError=e}
   if(!ready||connectionError)await startFirebase();
   if(identityError)throw identityError;
  }
 }catch(e){connectionError=e.code||e.message;error('Connection repair: '+e.message)}
 finally{recoveryRunning=false;draw()}
}
$('repairConnection').onclick=()=>recoverConnection(true);
$('connectionDiagnostics').onclick=()=>prompt('Copy connection diagnostics',JSON.stringify({version:'8.2.5',online:navigator.onLine,authenticated:!!auth?.currentUser,connected,ready,lastSession:lastSession?new Date(lastSession).toISOString():null,error:connectionError||null,serviceWorker:!!navigator.serviceWorker?.controller},null,2));
setInterval(()=>{if(!document.hidden&&(!connected||!ready))recoverConnection()},15000);
// A server read complements the realtime listener on resumed installed apps.
let liveProbeBusy=false;
async function probeLive(){
 if(liveProbeBusy||document.hidden||!navigator.onLine||!db||!auth?.currentUser||!ready||!connected)return;
 liveProbeBusy=true;const g=generation;
 try{const snap=await deadline(D.get(D.ref(db,'session')),'Live session verification',9000);if(g!==generation)return;const value=snap.val();if(value&&Number(value.updated||0)>=Number(live.updated||0)){acceptSession(value);lastSession=Date.now();refresh()} }
 catch(e){connectionError=e.code||e.message;recoverConnection(true)}
 finally{liveProbeBusy=false}
}
setInterval(probeLive,20000);
window.addEventListener('online',()=>{recoverConnection(true);draw()});
document.addEventListener('visibilitychange',()=>{if(!document.hidden){if(!connected||!ready)recoverConnection(true);else probeLive();navigator.serviceWorker?.getRegistration().then(r=>r?.update()).catch(()=>{})}});window.addEventListener('offline',()=>{connected=false;draw()});
if('serviceWorker'in navigator&&location.protocol==='https:'){
 const originallyControlled=!!navigator.serviceWorker.controller;let reloading=false;
 navigator.serviceWorker.addEventListener('controllerchange',()=>{if(originallyControlled&&!reloading){reloading=true;rememberLeader();location.reload()}});
 navigator.serviceWorker.register('sw.js',{updateViaCache:'none'}).then(r=>r.update()).catch(()=>{});
 window.addEventListener('pageshow',()=>{navigator.serviceWorker.getRegistration().then(r=>r?.update()).catch(()=>{});if(!connected||!ready)recoverConnection(true);else probeLive()});
}
