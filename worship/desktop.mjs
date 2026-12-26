import {indexSongs,findSongs} from './song-search.mjs?v=3.3';
import {searchBible,indexVerses,makeSlides,norm} from './search.mjs?v=3.3';
import {empty,reduce,liveSong,screenMode,step,included,withMaster,masterChanges,sameMaster,songFor} from './state.mjs?v=3.3';
import {queueEntries,validEntry,bibleSong} from './service.mjs?v=3.3';
const $=id=>document.getElementById(id);let books=[],rows=[],results=[],activeResult=0,slides=[],selected=-1,liveSlides=[],liveIndex=-1,mode='dual',blank=false,searchTimer,lastQuery='',lastTap={index:-1,time:0},windows={},queue=[];

let presenter='bible',browseMode='search',contextView='passage',songId=null,songDraft=null,workspaceMemo={};
let songLibrary=[],songIndex=[],songMatches=[],songActive=0,songSearchOpen=false;
let dimensions={main:{w:1024,h:768},stage:{w:1280,h:720}};try{let d=JSON.parse(localStorage.getItem('cf-presenter-preview-screens')||'null');if(d&&['main','stage'].every(k=>validDimensions(d[k])))dimensions=d}catch{}
function validDimensions(d){return d&&Number.isInteger(d.w)&&Number.isInteger(d.h)&&d.w>=320&&d.w<=7680&&d.h>=240&&d.h<=4320}


const el=(tag,text,cls)=>{let n=document.createElement(tag);if(text!==undefined)n.textContent=text;if(cls)n.className=cls;return n};
function message(s=''){$('message').textContent=s}
function titleFor(s){return s?showReference(s):'No selection'}
const bookName=(b,m=mode)=>m==='ta'?b.ta:m==='en'?b.en:b.en+' · '+b.ta;
const bookRef=(b,c,v,to=v,m=mode)=>bookName(b,m)+' '+c+(v?':'+v+(to!==v?'–'+to:''):'');
function refreshBookLabels(){if(!books.length)return;let selected=$('book').value;$('book').replaceChildren(...books.map(b=>{let o=el('option',bookName(b));o.value=b.id;return o}));$('book').value=selected||books[0].id;}
function selectMode(m){mode=m;for(let id of ['dual','ta','en'])$(id).setAttribute('aria-pressed',String(id===m));refreshBookLabels();if(slides.length)loadPassage();if(browseMode==='search'&&$('search').value)runSearch();else renderResults()}
function renderResults(){if(presenter==='song')return drawSongLibrary();if(browseMode!=='search')return drawBrowse();let list=$('results');list.replaceChildren();if(!results.length){list.append(el('p','No matches. Try a shorter reference or phrase.','empty'));return}results.forEach((r,i)=>{let b=el('button',undefined,'result'+(i===activeResult?' active':''));b.setAttribute('role','option');b.setAttribute('aria-selected',String(i===activeResult));let title=r.kind==='book'?bookName(r.book):bookRef(r.book,r.chapter,r.kind==='chapter'?null:r.verse,r.to);b.append(el('strong',title));if(r.kind==='book')b.append(el('small',r.invalid?'Check chapter or verse number':Object.keys(r.book.chapters).length+(mode==='ta'?' அதிகாரங்கள்':' chapters')));if(r.kind==='verse'){let pair=r.book.chapters[r.chapter][r.verse];b.append(el('p',mode==='ta'||(mode==='dual'&&/[\u0B80-\u0BFF]/u.test($('search').value))?pair[0]:pair[1]))}b.onclick=()=>chooseResult(r);list.append(b)})}
function runSearch(){if(!books.length||presenter!=='bible')return;browseMode='search';syncBrowseTabs();let q=$('search').value.trim();lastQuery=q;if(!q){results=books.slice(0,8).map(book=>({kind:'book',book}));}else results=searchBible(books,rows,q,10);activeResult=0;renderResults()}
function chooseResult(r){contextView='passage';$('book').value=r.book.id;$('chapter').value=r.chapter||1;$('from').value=r.verse||1;$('to').value=r.to||r.verse||1;syncLimits();loadPassage();if(r.kind==='book'){$('search').value=(mode==='ta'?r.book.ta:r.book.en)+' ';$('search').focus();$('search').setSelectionRange($('search').value.length,$('search').value.length)}else if(r.kind==='chapter'){$('search').value=(mode==='ta'?r.book.ta:r.book.en)+' '+r.chapter+':';$('search').focus()}}
function currentBook(){return books.find(b=>b.id===Number($('book').value))}
function syncLimits(){let b=currentBook();if(!b)return;$('chapter').max=Object.keys(b.chapters).length;let ch=b.chapters[$('chapter').value];if(ch){$('from').max=$('to').max=Object.keys(ch).length}}
function loadPassage(){clearTimeout(cueTimer);lastTap={index:-1,time:0};selectionEntry='';biblePlanId='bible-'+newId();try{let b=currentBook();if(!b)throw Error('Choose a book.');let c=Number($('chapter').value),f=Number($('from').value),t=Number($('to').value||f);if(!Number.isInteger(c)||!Number.isInteger(f)||!Number.isInteger(t))throw Error('Enter whole chapter and verse numbers.');slides=makeSlides(b,c,f,t,mode,mode==='dual'?210:260);selected=0;message();drawSlides();paint()}catch(e){message(e.message)}}
function drawSlides(){if(presenter==='bible'&&contextView==='chapter')return drawChapter();syncContextTabs();let list=$('slides');list.replaceChildren();$('slideCount').textContent=slides.length?slides.length+' slide'+(slides.length===1?'':'s'):'No selection';if(!slides.length)list.append(el('p',presenter==='song'?'Select a song from the library.':'Select a reference or verse from the search results.','empty'));slides.forEach((s,i)=>{let b=el('button',undefined,'slide'+(selected===i?' selected':'')+(matchesLive(s,i)?' live':'')+(s.skipped?' skipped':'')+(matchesCue(s,i)?' cued':''));if(s.kind==='song'){b.classList.add('song-slide');let label='Section '+(i+1)+(matchesLive(s,i)?' · LIVE':matchesCue(s,i)?' · NEXT':'')+(s.skipped?' · Skipped':'');b.append(el('small',label,'stanza-label'),el('p',s.lyrics,'ta'));}else b.append(el('strong',titleFor(s)));if(s.kind==='song'){}else{let dual=s.ta&&s.en;if(s.ta){if(dual)b.append(el('div','தமிழ் (BSI)','translation'));b.append(el('p',s.ta,'ta'))}if(s.en){if(dual)b.append(el('div','ENGLISH NIV','translation'));b.append(el('p',s.en,'en'))}}b.onclick=()=>{selected=i;let now=Date.now();if(lastTap.index===i&&now-lastTap.time<400){lastTap={index:-1,time:0};present();return}lastTap={index:i,time:now};drawSlides();paint();clearTimeout(cueTimer);cueTimer=setTimeout(()=>cueSelected(),420)};list.append(b)});for(let id of ['queueAdd','songQueueAdd','editSlide','goLive','prev','next'])$(id).disabled=!slides.length}
async function present(){clearTimeout(cueTimer);let plan=localPlan();if(!plan||!included(plan,selected)){message('Choose an included slide.');return}await command('present',{song:plan,index:selected,entryId:selectionEntry});}
function adjacentBible(s,delta){
 if(!s||s.kind==='song'||!s.book)return null;let b=books.find(b=>b.id===s.book),c=s.chapter,v=s.verse+delta;if(!b)return null;
 if(!b.chapters[c]?.[v]){c+=delta;if(!b.chapters[c])return null;let verses=Object.keys(b.chapters[c]).map(Number);v=delta>0?verses[0]:verses.at(-1)}
 const display=s.ta&&s.en?'dual':s.ta?'ta':'en';try{return {b,c,v,slides:makeSlides(b,c,v,v,display,display==='dual'?210:260)}}catch{return null}
}
async function advance(delta){clearTimeout(cueTimer);if(state.current<0){return present()}if(delta>0&&state.queuedSong)return command('advance');let active=liveSong(state);let i=delta>0?state.next:step(active,state.current,-1);if(i>=0)return command(delta>0?'advance':'previous');let a=adjacentBible(liveSlides[liveIndex],delta);if(!a)return;switchPresenter('bible');$('book').value=a.b.id;$('chapter').value=a.c;$('from').value=$('to').value=a.v;syncLimits();slides=a.slides;selectionEntry='';biblePlanId='bible-'+newId();selected=delta>0?0:slides.length-1;drawSlides();paint();return present()}
function renderQueue(){const box=$('queue'),scroll=box.scrollTop;box.replaceChildren();$('queueCount').textContent='('+queue.length+')';if(!queue.length)box.append(el('p','No songs or passages queued.','empty'));queue.forEach((q,i)=>{let row=el('div',undefined,'queue-item'+(q.id===state.serviceEntry&&state.current>=0?' on-air':'')+(q.id===selectionEntry?' active':'')),btn=el('button',undefined,'open');btn.append(el('strong',q.title),el('small',(q.kind==='song'?'Song':'Bible')+' · '+q.slides.length+' slides'+(q.id===state.serviceEntry&&state.current>=0?' · LIVE':'')));btn.onclick=()=>openQueue(q);row.append(btn);for(let [label,delta] of [['↑',-1],['↓',1],['×',0]]){let b=el('button',label);b.disabled=!canWrite()||(delta!==0&&(i+delta<0||i+delta>=queue.length));b.onclick=()=>command(delta===0?'service-remove':'service-move',{entryId:q.id,delta});row.append(b)}box.append(row)});box.scrollTop=scroll;}
const appearanceDefaults={
 main:{top:5,bottom:5,left:5,right:5,h:'center',v:'center',offset:0,font:56,min:28,line:1.3,colour:'#ffffff',bg:'#101a16',bg2:'#234d38',gradient:false,auto:true,transition:'fade',typeface:'system',weight:'600',ref:true,labels:true,opacity:100,mediaUrl:'',mediaType:''},
 stage:{top:3,bottom:3,left:4,right:4,h:'center',v:'top',offset:0,font:56,min:28,line:1.2,colour:'#ffffff',bg:'#090e0b',bg2:'#234d38',gradient:false,auto:true,ratio:75,gap:12,nextColour:'#79e5a1',transition:'push',typeface:'system',weight:'600',ref:true,labels:true,opacity:100,mediaUrl:'',mediaType:''}
};
const fonts={system:'system-ui, "Noto Sans Tamil", "Nirmala UI", sans-serif',noto:'"Noto Sans Tamil", "Nirmala UI", Latha, sans-serif',nirmala:'"Nirmala UI", "Noto Sans Tamil", sans-serif',latha:'Latha, "Noto Sans Tamil", sans-serif',serif:'"Noto Serif Tamil", Georgia, serif',sans:'Arial, "Noto Sans Tamil", sans-serif'};
let appearance={bible:{main:{...appearanceDefaults.main},stage:{...appearanceDefaults.stage}},song:{main:{...appearanceDefaults.main},stage:{...appearanceDefaults.stage}}},styleDraft=null,styleProfile='bible',styleTarget='main';
try{let stored=JSON.parse(localStorage.getItem('cf-presenter-appearance-v3')||'null');for(let p of ['bible','song'])for(let k of ['main','stage'])if(stored?.[p]?.[k])appearance[p][k]={...appearanceDefaults[k],...stored[p][k],mediaUrl:'',mediaType:''}}catch{}
const profileFor=s=>s?.kind==='song'?'song':'bible';
const displayCache=new WeakMap();
function displayKey(s){return s?JSON.stringify([s.kind,s.ref,s.tamilRef,s.ta,s.en,s.lyrics]):''}
function showReference(s){if(!s)return '';return s.kind==='song'?s.ref:s.ta&&!s.en?s.tamilRef:s.en&&!s.ta?s.ref:s.tamilRef+'  |  '+s.ref}
function fitBlock(box,slide,settings,dim,scale,doc,next=false){
 box.replaceChildren();if(!slide)return {overflow:false,node:null};
 const make=(cl,t)=>{const x=doc.createElement('div');x.className=cl;x.textContent=t;return x};
 const root=make('styled-text','');root.style.textAlign=settings.h;root.style.color=next?settings.nextColour:settings.colour;root.style.fontFamily=fonts[settings.typeface]||fonts.system;root.style.fontWeight=settings.weight;root.style.lineHeight=settings.line;
 if(settings.ref)root.append(make('styled-ref',slide.kind==='song'?slide.songTitle||'':showReference(slide)));
 if(slide.kind==='song')root.append(make('styled-body',slide.lyrics||''));
 else{
  const dual=!!slide.ta&&!!slide.en;
  if(slide.ta){if(dual&&settings.labels)root.append(make('styled-language','தமிழ் (BSI)'));root.append(make('styled-body',slide.ta))}
  if(slide.en){if(dual&&settings.labels)root.append(make('styled-language','English NIV'));root.append(make('styled-body',slide.en))}
 }
 box.append(root);
 const max=Math.max(8,settings.font)*scale*(next?(settings.ratio||75)/100:1),min=Math.min(settings.font,settings.min)*scale*(next?(settings.ratio||75)/100:1);
 let size=max;root.style.fontSize=size+'px';const fits=()=>root.scrollHeight<=box.clientHeight+1&&root.scrollWidth<=box.clientWidth+1;
 if(settings.auto&&box.clientHeight>0&&box.clientWidth>0){let step=Math.max(.25,scale);while(!fits()&&size>min+.01){size=Math.max(min,size-step);root.style.fontSize=size+'px'}}
 const overflow=box.clientHeight>0&&box.clientWidth>0&&!fits();return {overflow,node:root};
}
function renderCanvas(canvas,slide,upcoming,k,dim,settings,{off=false,animate=false,doc=document,host=window,warning=true}={}){
 if(!canvas)return;const w=canvas.clientWidth,h=canvas.clientHeight;if(!w||!h)return;
 let key=displayKey(slide),nextKey=displayKey(upcoming),signature=JSON.stringify([key,nextKey,k,dim,settings,off,w,h]),old=displayCache.get(canvas);
 if(old?.signature===signature)return;displayCache.set(canvas,{signature,key,nextKey});
 canvas.style.position='relative';canvas.style.overflow='hidden';canvas.style.padding='0';canvas.style.background='#000';canvas.classList?.remove('fit-warning');if(off){canvas.replaceChildren();return}
 const bgSignature=JSON.stringify([settings.bg,settings.bg2,settings.gradient,settings.opacity,settings.mediaUrl,settings.mediaType]);let bg=old?.bg;
 if(!bg||old.bgSignature!==bgSignature||bg.parentElement!==canvas){canvas.replaceChildren();bg=doc.createElement('div');bg.className='output-bg';bg.style.background=settings.gradient?'linear-gradient('+settings.bg+','+settings.bg2+')':settings.bg;bg.style.opacity=settings.opacity/100;canvas.append(bg);if(settings.mediaUrl){const media=doc.createElement(settings.mediaType==='video'?'video':'img');media.className='output-media';media.src=settings.mediaUrl;if(settings.mediaType==='video'){media.muted=true;media.loop=true;media.autoplay=true;media.playsInline=true;}else media.alt='';bg.append(media)}}else{for(const node of Array.from(canvas.children))if(node!==bg)node.remove()}
 const cache=displayCache.get(canvas);cache.bg=bg;cache.bgSignature=bgSignature;
 if(!slide)return;
 const frame=doc.createElement('div');frame.className='styled-frame';Object.assign(frame.style,{inset:settings.top+'% '+settings.right+'% '+settings.bottom+'% '+settings.left+'%',justifyContent:settings.v==='top'?'flex-start':settings.v==='bottom'?'flex-end':'center'});canvas.append(frame);
 const scale=Math.min(w/dim.w,h/dim.h);
 const current=doc.createElement('div');current.className='styled-current';frame.append(current);
 const stage=k==='stage'&&upcoming;
 let next=null,result,upResult=null;
 if(stage){
  // Compact stack: fit the text blocks into the safe area, then size each to its content.
  // The former 70/30 flex allocation permanently parked the upcoming stanza at the bottom.
  const H=frame.clientHeight,requestedGap=Math.max(0,Number(settings.gap)||0)*scale;
  let gap=Math.min(requestedGap,Math.max(0,H*.20));
  frame.style.justifyContent='flex-start';frame.style.gap=gap+'px';
  current.style.flex='0 0 auto';current.style.justifyContent='flex-start';
  next=doc.createElement('div');next.className='styled-upcoming';next.style.flex='0 0 auto';next.style.justifyContent='flex-start';frame.append(next);
  const cap=Math.max(0,Math.min(H*.32,H-gap));
  next.style.height=cap+'px';upResult=fitBlock(next,upcoming,settings,dim,scale,doc,true);
  const desiredNext=Math.min(cap,upResult.node?.scrollHeight||0);
  const reserve=Math.min(desiredNext,Math.max(0,H-gap));
  next.style.height=reserve+'px';
  current.style.height=Math.max(0,H-gap-reserve)+'px';
  result=fitBlock(current,slide,settings,dim,scale,doc);
  if(result.overflow){
   // Give the current stanza priority; keep up to two upcoming lines if it fits.
   const peek=Math.min(reserve,Math.max(0,settings.min*scale*(settings.ratio||75)/100*settings.line*2.2));
   next.style.height=peek+'px';current.style.height=Math.max(0,H-gap-peek)+'px';
   result=fitBlock(current,slide,settings,dim,scale,doc);
   if(result.overflow){next.style.height='0px';gap=0;frame.style.gap='0px';current.style.height=H+'px';result=fitBlock(current,slide,settings,dim,scale,doc)}
  }
  const currentHeight=Math.min(current.clientHeight,result.node?.scrollHeight||0);
  current.style.height=currentHeight+'px';
  // Recover available space for the upcoming stanza after current fitting.
  const remaining=Math.max(0,H-currentHeight-gap);
  next.style.height=Math.min(desiredNext,remaining)+'px';
  if(next.clientHeight>0)upResult=fitBlock(next,upcoming,settings,dim,scale,doc,true);
  if(upResult?.node)next.style.height=Math.min(next.clientHeight,upResult.node.scrollHeight)+'px';
  // Align the complete pair, preserve its exact visible gap, and clamp vertical offset.
  const spare=Math.max(0,H-currentHeight-next.clientHeight-(next.clientHeight?gap:0));
  const base=settings.v==='bottom'?spare:settings.v==='center'?spare/2:0;
  current.style.marginTop=Math.max(0,Math.min(spare,base+h*(Number(settings.offset)||0)/100))+'px';
  if(!next.clientHeight){next.style.display='none';frame.style.gap='0px'}
 }else{
  current.style.flex='1 1 auto';current.style.justifyContent=settings.v==='top'?'flex-start':settings.v==='bottom'?'flex-end':'center';
  result=fitBlock(current,slide,settings,dim,scale,doc);
  if(result.node&&settings.offset){const spare=Math.max(0,current.clientHeight-result.node.offsetHeight),base=settings.v==='top'?0:settings.v==='bottom'?spare:spare/2,desired=Math.max(0,Math.min(spare,base+h*settings.offset/100));current.style.justifyContent='flex-start';result.node.style.marginTop=desired+'px'}
 }
 if(result.overflow&&warning)canvas.classList?.add('fit-warning');
 const reduced=host.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches;
 if(animate&&old?.key&&old.key!==key&&!reduced&&settings.transition!=='instant'&&result.node?.animate){let push=k==='stage'&&settings.transition==='push'&&old.nextKey===key;result.node.animate(push?[{transform:'translateY(45%) scale(.88)',opacity:.65},{transform:'none',opacity:1}]:[{opacity:0},{opacity:1}],{duration:push?350:180,easing:'ease-out'});if(push&&next?.animate)next.animate([{transform:'translateY(100%)',opacity:0},{transform:'none',opacity:1}],350)}
}
function persistAppearance(){let copy=structuredClone(appearance);for(let p of ['bible','song'])for(let k of ['main','stage']){copy[p][k].mediaUrl='';copy[p][k].mediaType=''}try{localStorage.setItem('cf-presenter-appearance-v3',JSON.stringify(copy))}catch{}}
function appearanceValue(k,p){return appearance[p][k]}
function paintStyleSample(){if(!styleDraft)return;let sample=slides[selected],n=null;if(sample&&profileFor(sample)===styleProfile){n=matchesLive(sample,selected)?sharedNext():slides.slice(selected+1).find(x=>!x.skipped)||null}else{sample=liveSlides[liveIndex];if(sample&&profileFor(sample)===styleProfile)n=sharedNext();else sample=null}if(!sample){if(styleProfile==='bible'){let b=currentBook()||books[0];sample=b?makeSlides(b,1,1,1,mode)[0]:null}else{let list=songLibrary[0]?makeSongSlides(songLibrary[0]):[];sample=list[0];n=list[1]}}if(!n&&styleProfile==='bible')n=adjacentBible(sample,1)?.slides[0];if(n&&profileFor(n)!==styleProfile)n=null;const target=$('appearanceSample'),dim=dimensions[styleTarget];target.style.setProperty('--ratio',String(dim.w/dim.h));requestAnimationFrame(()=>renderCanvas(target,sample,n,styleTarget,dim,styleDraft))}

function buildAppearanceControls(){
 const box=$('appearanceControls');box.replaceChildren();let p=styleDraft;
 const add=(label,key,type,vals,group=box)=>{
  let row=el('label',undefined,'style-field'),caption=el('span',label),input=document.createElement(type==='select'?'select':'input'),value=el('small','');row.append(caption,value);
  if(type==='select'){for(let item of vals){let [v,name]=Array.isArray(item)?item:[item,item];let o=el('option',name);o.value=v;input.append(o)}input.value=p[key]}
  else{input.type=type;if(type==='range'){[input.min,input.max,input.step]=vals;input.value=p[key];value.textContent=String(p[key])}else if(type==='checkbox'){input.checked=!!p[key];row.classList.add('style-check')}else input.value=p[key]}
  input.id='style-'+key;input.oninput=()=>{p[key]=type==='checkbox'?input.checked:type==='range'?Number(input.value):input.value;if(type==='range')value.textContent=input.value;if(key==='font'&&p.min>p.font){p.min=p.font;let m=$('style-min');if(m){m.value=p.min;m.oninput?.()}}if(key==='min'&&p.min>p.font){p.font=p.min;let m=$('style-font');if(m){m.value=p.font;m.oninput?.()}}paintStyleSample()};row.append(input);group.append(row)
 };
 const section=(name)=>{let group=el('section',undefined,'style-section');group.append(el('h3',name));let fields=el('div',undefined,'style-fields');group.append(fields);box.append(group);return fields};
 const type=section('Typography');add('Typeface','typeface','select',[['system','System / Tamil fallback'],['noto','Noto Sans Tamil'],['nirmala','Nirmala UI'],['latha','Latha'],['serif','Serif / Noto Serif Tamil'],['sans','Arial / Tamil fallback']],type);add('Weight','weight','select',[['400','Regular'],['500','Medium'],['600','Semibold'],['700','Bold']],type);add('Maximum font (px)','font','range',[18,120,1],type);add('Minimum font (px)','min','range',[12,90,1],type);add('Line spacing','line','range',[1,2,.05],type);add('Text colour','colour','color',[],type);add('Intelligent fitting','auto','checkbox',[],type);add('Show reference / title','ref','checkbox',[],type);add('Show bilingual labels','labels','checkbox',[],type);
 const layout=section('Placement & safe area');if(styleTarget==='stage'){add('Gap between stanzas (px)','gap','range',[0,120,1],layout);add('Upcoming text size (%)','ratio','range',[40,90,5],layout);add('Upcoming colour','nextColour','color',[],layout);}add('Horizontal alignment','h','select',['left','center','right'],layout);add('Vertical alignment','v','select',['top','center','bottom'],layout);add(styleTarget==='stage'?'Stanza group offset (%)':'Vertical offset (%)','offset','range',[-25,25,1],layout);for(let side of ['top','bottom','left','right'])add(side[0].toUpperCase()+side.slice(1)+' padding (%)',side,'range',[0,30,1],layout);
 const bg=section('Background');add('Background colour','bg','color',[],bg);add('Second colour','bg2','color',[],bg);add('Gradient','gradient','checkbox',[],bg);add('Background opacity (%)','opacity','range',[0,100,5],bg);
 const media=el('label',undefined,'style-field');media.append(el('span','Background image or video'));const file=document.createElement('input');file.type='file';file.accept='image/*,video/*';file.onchange=()=>{const f=file.files?.[0];if(!f)return;if(!f.type.startsWith('image/')&&!f.type.startsWith('video/'))return;p.mediaType=f.type.startsWith('video/')?'video':'image';p.mediaUrl=URL.createObjectURL(f);paintStyleSample()};media.append(file);bg.append(media);let remove=el('button','Remove media');remove.onclick=()=>{p.mediaUrl='';p.mediaType='';paintStyleSample()};bg.append(remove);bg.append(el('small','Media remains available for this browser session only.','style-note'));
 const effects=section('Presentation');add('Transition','transition','select',styleTarget==='stage'?['push','fade','instant']:['fade','instant'],effects);
 paintStyleSample()
}
function openAppearance(target){styleTarget=target;styleProfile=presenter;$('styleProfile').value=styleProfile;$('styleTarget').value=target;styleDraft={...appearance[styleProfile][styleTarget]};$('appearanceDialog').showModal();buildAppearanceControls()}
function changeAppearanceScope(){styleProfile=$('styleProfile').value;styleTarget=$('styleTarget').value;styleDraft={...appearance[styleProfile][styleTarget]};buildAppearanceControls()}
async function saveAppearance(){if(!styleDraft)return;const local={...styleDraft},shared={...local,mediaUrl:'',mediaType:''};if(!await command('appearance',{kind:'v3-'+styleProfile+'-'+styleTarget,value:shared}))return;appearance[styleProfile][styleTarget]=local;localMedia[styleProfile+'-'+styleTarget]={mediaUrl:local.mediaUrl,mediaType:local.mediaType};mediaChannel?.postMessage({type:'media',values:localMedia});persistAppearance();$('appearanceDialog').close();styleDraft=null;paint();message('Display appearance saved.')}

function gcd(a,b){while(b){let t=b;b=a%b;a=t}return a}
function dimensionLabel(d){const g=gcd(d.w,d.h);let a=d.w/g,b=d.h/g;return d.w+'×'+d.h+' · '+a+':'+b}
function applyCanvasRatios(){for(const [id,k] of [['preview','main'],['mainOut','main'],['stageOut','stage']]){$(id).style.setProperty('--ratio',String(dimensions[k].w/dimensions[k].h))}$('previewDim').textContent=dimensionLabel(dimensions.main);$('mainDim').textContent=dimensionLabel(dimensions.main);$('stageDim').textContent=dimensionLabel(dimensions.stage)}
function paint(){let live=liveSlides[liveIndex],n=sharedNext(),p=slides[selected],screen=screenMode(state);blank=screen==='blank';if(outputMode){paintExternal(live,n,screen);return}$('previewLabel').textContent=titleFor(p);$('liveLabel').textContent=screen==='blank'?'Blank':screen==='logo'?'Logo':live?titleFor(live):'Off air';renderCanvas($('preview'),p,null,'main',dimensions.main,appearance[p?profileFor(p):presenter].main);drawOutput($('mainOut'),live,null,'main',screen);drawOutput($('stageOut'),live,n,'stage','live');$('blank').textContent=blank?'Restore live':'Blank screen';$('logoScreen').textContent=screen==='logo'?'Restore live':'Logo';}
function launch(type){const d=dimensions[type],url=new URL(location.href);url.searchParams.set('mode',type);let win=window.open(url.href,'cf-presenter-'+type,'popup,width='+Math.min(1400,d.w)+',height='+Math.min(900,d.h));if(!win){message('Allow pop-ups to open display windows.');return}windows[type]=win;win.focus();}
const presets=[[1024,768,'4:3 · 1024 × 768'],[1280,960,'4:3 · 1280 × 960'],[1280,940,'1280 × 940'],[1280,720,'16:9 · 1280 × 720'],[1920,1080,'16:9 · 1920 × 1080'],[1280,800,'16:10 · 1280 × 800'],[0,0,'Custom']];
function setupDimensionControls(k){let select=$(k+'Preset');select.replaceChildren(...presets.map(([w,h,label])=>{let o=el('option',label);o.value=w?h+'x'+w:'custom';return o}));select.onchange=()=>{if(select.value==='custom')return;let [h,w]=select.value.split('x').map(Number);$(k+'Width').value=w;$(k+'Height').value=h};for(let field of ['Width','Height'])$(k+field).oninput=()=>{let w=+$(k+'Width').value,h=+$(k+'Height').value;select.value=presets.some(([a,b])=>a===w&&b===h)?h+'x'+w:'custom'}}
function openDimensions(){for(let k of ['main','stage']){let d=dimensions[k];$(k+'Width').value=d.w;$(k+'Height').value=d.h;$(k+'Width').oninput()}$('dimensionError').textContent='';$('screenDialog').showModal()}
async function saveDimensions(){const d=Object.fromEntries(['main','stage'].map(k=>[k,{w:+$(k+'Width').value,h:+$(k+'Height').value}]));if(!Object.values(d).every(validDimensions)){$('dimensionError').textContent='Enter valid dimensions (320–7680 wide, 240–4320 high).';return}if(!await command('appearance',{kind:'v3-dimensions',value:d}))return;dimensions=d;try{localStorage.setItem('cf-presenter-preview-screens',JSON.stringify(d))}catch{}applyCanvasRatios();$('screenDialog').close();requestAnimationFrame(paint)}
function syncBrowseTabs(){for(let [id,mode] of [['navSearch','search'],['navBooks','books'],['navChapters','chapters'],['navVerses','verses']])$(id).setAttribute('aria-pressed',String(browseMode===mode))}
function switchBrowse(mode){browseMode=mode;syncBrowseTabs();renderResults()}
const groups=[[1,5,'Law'],[6,17,'History'],[18,22,'Poetry & wisdom'],[23,39,'Prophets'],[40,43,'Gospels'],[44,44,'Acts'],[45,65,'Letters'],[66,66,'Revelation']];
function drawBrowse(){let box=$('results');box.replaceChildren();if(!books.length){box.append(el('p','Loading Bible…','empty'));return}
 if(browseMode==='books'){for(let [a,z,name] of groups){let g=el('section',undefined,'book-group');g.append(el('h3',name));let grid=el('div',undefined,'book-grid');for(let b of books.filter(x=>x.id>=a&&x.id<=z)){let btn=el('button',undefined,b.id===+ $('book').value?'active':'');btn.append(el('strong',mode==='ta'?b.ta:b.en));if(mode==='dual')btn.append(el('small',b.ta));btn.onclick=()=>{$('book').value=b.id;$('chapter').value=$('from').value=$('to').value=1;syncLimits();switchBrowse('chapters')};grid.append(btn)}g.append(grid);box.append(g)}return}
 let b=currentBook();if(!b){switchBrowse('books');return}let header=el('div',undefined,'chapter-navigation'),back=el('button',browseMode==='chapters'?'‹ Books':'‹ Chapters');back.onclick=()=>switchBrowse(browseMode==='chapters'?'books':'chapters');header.append(back,el('small',bookName(b)+(browseMode==='verses'?' '+$('chapter').value:'')));box.append(header);let grid=el('div',undefined,'number-grid'),chapter=+$('chapter').value;
 let values=browseMode==='chapters'?Object.keys(b.chapters):Object.keys(b.chapters[chapter]||{});for(let v of values){let btn=el('button',v,Number(v)===(browseMode==='chapters'?chapter:+$('from').value)?'active':'');btn.onclick=()=>{if(browseMode==='chapters'){$('chapter').value=v;$('from').value=$('to').value=1;syncLimits();switchBrowse('verses')}else{$('from').value=$('to').value=v;contextView='chapter';loadPassage();scrollToVerse(+v);renderResults()}};grid.append(btn)}box.append(grid)
}
function syncContextTabs(){$('showPassage').setAttribute('aria-pressed',String(contextView==='passage'));$('showChapter').setAttribute('aria-pressed',String(contextView==='chapter'))}
function scrollToVerse(v){requestAnimationFrame(()=>document.querySelector('[data-verse="'+v+'"]')?.scrollIntoView({block:'nearest'}))}
function drawChapter(){syncContextTabs();let b=currentBook(),box=$('slides');if(!b||!b.chapters[$('chapter').value]){contextView='passage';drawSlides();return}let y=box.scrollTop;box.replaceChildren();let c=+$('chapter').value;let head=el('div',undefined,'chapter-navigation'),prev=el('button','‹ Chapter'),next=el('button','Chapter ›');head.append(prev,el('small',bookName(b)+' '+c),next);prev.disabled=!b.chapters[c-1];next.disabled=!b.chapters[c+1];for(let [btn,delta] of [[prev,-1],[next,1]])btn.onclick=()=>{$('chapter').value=c+delta;$('from').value=$('to').value=1;syncLimits();loadPassage();box.scrollTop=0};box.append(head);
 for(let [v,pair] of Object.entries(b.chapters[c])){let n=+v,active=n>=+$('from').value&&n<=+$('to').value,live=liveSlides[liveIndex]?.kind!=='song'&&liveSlides[liveIndex]?.book===b.id&&liveSlides[liveIndex]?.chapter===c&&liveSlides[liveIndex]?.verse===n;let card=el('button',undefined,'slide chapter-verse'+(active?' selected':'')+(live?' live':''));card.dataset.verse=v;card.append(el('strong',bookRef(b,c,v,v)));if(mode!=='en')card.append(el('p',pair[0],'ta'));if(mode!=='ta')card.append(el('p',pair[1],'en'));card.onclick=e=>{let target=n,stamp=Date.now(),tapKey=b.id+':'+c+':'+n,isDouble=chapterTap.key===tapKey&&stamp-chapterTap.time<420&&!e.shiftKey;if(e.shiftKey){let a=+$('from').value;$('from').value=Math.min(a,target);$('to').value=Math.max(a,target)}else $('from').value=$('to').value=n;loadPassage();scrollToVerse(n);chapterTap={key:tapKey,time:stamp};if(isDouble){chapterTap={key:'',time:0};present()}else if(!e.shiftKey)cueTimer=setTimeout(()=>cueSelected(),440)};box.append(card)}
 box.scrollTop=y;$('slideCount').textContent=slides.length+' selected slide'+(slides.length===1?'':'s');for(let id of ['queueAdd','editSlide','goLive','prev','next'])$(id).disabled=!slides.length
}
function closeSongSearch(){songSearchOpen=false;const box=$('songResults'),input=$('songSearch');if(!box||!input)return;box.hidden=true;input.setAttribute('aria-expanded','false');input.removeAttribute('aria-activedescendant')}
function chooseSongResult(i){let item=songMatches[i];if(!item)return;closeSongSearch();openSong(item.id)}
function drawSongLibrary(){const box=$('songResults'),input=$('songSearch');box.replaceChildren();let q=input.value.trim();if(presenter!=='song'||!q||!songSearchOpen){closeSongSearch();return}songMatches=findSongs(songIndex,q,20);songActive=Math.max(0,Math.min(songActive,songMatches.length-1));box.hidden=false;input.setAttribute('aria-expanded','true');if(!songMatches.length){input.removeAttribute('aria-activedescendant');box.append(el('p',catalogReady?'No matching songs.':'Loading song library…','empty'));return}songMatches.forEach((item,i)=>{let btn=el('button',undefined,'result song-library-item');btn.id='song-option-'+i;btn.setAttribute('role','option');btn.setAttribute('aria-selected',String(i===songActive));btn.append(el('strong',item.title));if(item.english)btn.append(el('small',item.english));if(item.key)btn.append(el('small','Key: '+item.key));btn.onclick=()=>chooseSongResult(i);box.append(btn)});input.setAttribute('aria-activedescendant','song-option-'+songActive)}

function makeSongSlides(s){return (s.verses||[]).filter(x=>x.trim()).map((lyrics,i)=>({kind:'song',songId:s.id,songTitle:s.title,ref:s.title+' · '+(i+1),lyrics}))}
function updateSongSelection(){let s=songLibrary.find(x=>String(x.id)===String(songId));$('songTitle').textContent=s?.title||slides[0]?.songTitle||'Choose a song';$('songMeta').textContent=[s?.english,s?.key?'Key: '+s.key:'',slides.length+' sections'].filter(Boolean).join(' · ');$('editSong').disabled=!s}
function openSong(id){closeSongSearch();clearTimeout(cueTimer);lastTap={index:-1,time:0};selectionEntry='';let s=songLibrary.find(x=>String(x.id)===String(id));if(!s)return;songId=s.id;const plan=songFor(state,master(s.id));slides=plan?decodeSlides(plan):makeSongSlides(s);selected=Math.max(0,slides.findIndex(x=>!x.skipped));updateSongSelection();drawSongLibrary();drawSlides();paint()}
function switchPresenter(next){if(presenter===next)return;clearTimeout(cueTimer);lastTap={index:-1,time:0};workspaceMemo[presenter]={slides,selected,contextView,songId,selectionEntry,biblePlanId};presenter=next;closeSongSearch();document.body.classList.toggle('song-workspace',next==='song');$('queueHeading').textContent=next==='song'?'Queued items':'Service queue';let memo=workspaceMemo[next];slides=memo?.slides||[];selected=memo?.selected??-1;contextView=memo?.contextView||'passage';selectionEntry=memo?.selectionEntry||'';biblePlanId=memo?.biblePlanId||'bible-'+newId();if(next==='song')songId=memo?.songId||null;for(let id of ['bibleFinder','bibleSelection'])$(id).hidden=next!=='bible';for(let id of ['songFinder','songSelection'])$(id).hidden=next!=='song';$('modeBible').setAttribute('aria-pressed',String(next==='bible'));$('modeSong').setAttribute('aria-pressed',String(next==='song'));$('finderTitle').textContent=next==='song'?'Service queue':'Find Scripture';$('finderLabel').textContent='Tamil / English';$('selectionHeading').textContent=next==='song'?'Song':'Passage';message();if(next==='song'){drawSongLibrary();updateSongSelection()}else renderResults();drawSlides();paint()}
function openSongEditor(id){let s=songLibrary.find(x=>String(x.id)===String(id));songDraft=s?.id??null;draftOriginal=s?structuredClone(catalog[s.id]):null;$('songEditHeading').textContent=s?'Edit song':'Add song';$('songEditTitle').value=s?.title||'';$('songEditEnglish').value=s?.english||'';$('songEditKey').value=s?.key||'';$('songEditLyrics').value=(s?.verses||[]).join('\n\n');$('songEditError').textContent='';$('songEditor').showModal()}
async function saveSongEditor(){let title=$('songEditTitle').value.trim(),lyrics=$('songEditLyrics').value.trim(),english=$('songEditEnglish').value.trim(),key=$('songEditKey').value.trim();if(!title||!lyrics||title.length>300||english.length>300||key.length>100||lyrics.length>50000){$('songEditError').textContent='Enter a valid title and lyrics within library limits.';return}let id=songDraft??'s'+newId();if(!songDraft&&songLibrary.some(x=>norm(x.title)===norm(title))&&!confirm('A song with this title exists. Save another?'))return;if(!canWrite()||!catalogReady){$('songEditError').textContent='Connect as a leader before saving.';return}const b=$('songEditSave');b.disabled=true;try{await writeSong(id,{title,english,key,lyrics},draftOriginal);$('songEditor').close();switchPresenter('song');openSong(id);message('Saved to global song library.')}catch(e){$('songEditError').textContent=e.message}finally{b.disabled=false}}
async function queueCurrent(){let plan=localPlan();if(!plan)return;let id=newId(),entry=presenter==='song'?{kind:'song',id,songId:plan.id}:{kind:'bible',id,title:plan.title,sections:plan.sections,displaySlides:plan.displaySlides};if(!validEntry(entry)){message('This passage is too long for the shared queue. Use a smaller range.');return}if(await command('service-add',{entry})){selectionEntry=id;if(presenter==='bible')biblePlanId='bible-'+id;renderQueue();message('Added to shared service queue.')}}
// Live backend adapter for the approved V3 workspace.
const newId=()=>crypto.randomUUID().replaceAll('-','');
const allowed=['r0OppsRbMOV8NvZX10jPw01yDSp1','YOW3uVOJd8RADOzZd8tg06RJA083','hCt77z9TCCYkQS2YYvEI7d6WU103','DbbExgt0AvgKG1qQTp60jljKY2C3'];
let state=empty,catalog={},catalogReady=false,authorised=false,connected=false,ready=false,writing=false,selectionEntry='',biblePlanId='bible-'+newId(),draftOriginal=null,cueTimer,chapterTap={key:'',time:0},masterTimer,db,D,auth,A,unsubs=[],generation=0;
const modeParam=new URLSearchParams(location.search).get('mode'),outputMode=['main','stage'].includes(modeParam)?modeParam:'';
const canWrite=()=>authorised&&connected&&ready&&!writing&&!outputMode;
const mediaChannel=typeof BroadcastChannel==='function'?new BroadcastChannel('cf-worship-v3-media'):null;
let localMedia={};
if(mediaChannel){mediaChannel.onmessage=e=>{if(e.data?.type==='request'){if(Object.keys(localMedia).length)mediaChannel.postMessage({type:'media',values:localMedia})}else if(e.data?.type==='media'){localMedia=e.data.values||{};applySharedAppearance();paint()}};mediaChannel.postMessage({type:'request'})}
const sectionsOf=s=>String(s?.lyrics||'').trim().split(/\n[ \t]*\n+/).filter(x=>x.trim());
const master=id=>catalog[id]?withMaster({id,title:catalog[id].title,key:catalog[id].key||'',sections:sectionsOf(catalog[id]),kind:'song'}):null;
const asText=x=>x.kind==='song'?x.lyrics:[showReference(x),x.ta,x.en].filter(Boolean).join('\n');
function decodeSlides(plan){
 if(!plan)return [];
 return (plan.sections||[]).map((text,i)=>{
  if(plan.kind!=='bible')return {kind:'song',songId:plan.id,songTitle:plan.title,ref:plan.title+' · '+(i+1),lyrics:text,skipped:plan.included?.[i]===false};
  const stored=plan.displaySlides?.[i];
  if(stored&&asText(stored)===text)return {...stored,kind:'bible',skipped:plan.included?.[i]===false};
  let [ref,...body]=text.split('\n'),tamil=/[\u0B80-\u0BFF]/u.test(ref);return {kind:'bible',tamilRef:tamil?ref:'',ref,ta:tamil?body.join('\n')||ref:'',en:tamil?'':body.join('\n')||ref,skipped:plan.included?.[i]===false};
 });
}
function localPlan(){
 if(!slides.length)return null;
 const sections=slides.map(asText),flags=slides.map(x=>!x.skipped);
 if(sections.some(x=>!x.trim())||sections.join('\n').length>50000||!flags.some(Boolean))return null;
 if(presenter==='song'){let base=master(songId);if(!base)return null;return {...base,sections,included:flags}}
 // The entire selection is saved as a single, structured passage.
 return {id:biblePlanId,title:showReference(slides[0]),kind:'bible',key:'',sections,included:flags,displaySlides:slides.map(({skipped,...x})=>({...x,kind:'bible'}))};
}
function selectedPlanId(){return presenter==='song'?songId:biblePlanId}
function matchesLive(s,i){return state.songId===selectedPlanId()&&state.current===i&&(!selectionEntry||state.serviceEntry===selectionEntry)}
function matchesCue(s,i){return state.queuedSong?state.queuedSong.id===selectedPlanId()&&state.queuedIndex===i:state.songId===selectedPlanId()&&state.next===i}
function sharedNext(){let q=state.queuedSong;if(q)return decodeSlides(q)[state.queuedIndex];return liveSlides[state.next]||adjacentBible(liveSlides[liveIndex],1)?.slides[0]}
function openQueue(q){
 clearTimeout(cueTimer);switchPresenter(q.kind==='song'?'song':'bible');selectionEntry=q.id;contextView='passage';slides=structuredClone(q.slides);selected=slides.findIndex(x=>!x.skipped);
 if(q.kind==='song'){songId=q.songId;updateSongSelection();drawSongLibrary()}
 else{biblePlanId='bible-'+q.id;syncBibleFields(slides)}
 drawSlides();renderQueue();paint();
}
function syncBibleFields(list){
 let x=list[0];if(!x?.book||!books.length)return;mode=x.ta&&x.en?'dual':x.ta?'ta':'en';
 for(let k of ['dual','ta','en'])$(k).setAttribute('aria-pressed',String(k===mode));
 refreshBookLabels();$('book').value=x.book;$('chapter').value=x.chapter;$('from').value=x.verse;$('to').value=list.at(-1)?.chapter===x.chapter?list.at(-1).verse:x.verse;syncLimits();
}
function refreshQueue(){
 queue=queueEntries(state).map(entry=>{
 let plan=entry.kind==='song'?songFor({...state,current:-1},master(entry.songId)):bibleSong(entry);
 return {...entry,title:entry.kind==='song'?(plan?.title||'Song unavailable'):entry.title,slides:decodeSlides(plan)};
 });
}
function followLive(force=false){
 if(state.current<0)return;
 const p=liveSong(state);switchPresenter(p.kind==='bible'?'bible':'song');selectionEntry=state.serviceEntry||'';
 if(p.kind==='song'){songId=p.id;updateSongSelection();drawSongLibrary()}else biblePlanId=p.id;
 slides=decodeSlides(p);selected=state.current;contextView='passage';if(p.kind==='bible')syncBibleFields(slides);else updateSongSelection();
 drawSlides();renderQueue();paint();
 if(force)requestAnimationFrame(()=>document.querySelector('#slides .live')?.scrollIntoView({block:'nearest'}));
}
async function cueSelected(){
 clearTimeout(cueTimer);if(!canWrite())return;
 let p=localPlan();if(!p||!included(p,selected))return;
 // Same-song cue changes upcoming index only; other items are prepared without changing congregation.
 return command('queue',{song:p,index:selected,entryId:selectionEntry});
}
function connectionUI(){
 document.body.classList.toggle('connection-off',!canWrite()&&!outputMode);
 const s=$('connectionStatus');if(s){s.textContent=!authorised?'Leader login required':!connected?'Disconnected':!ready?'Synchronising…':'Connected';s.style.color=connected&&ready&&authorised?'#82dba5':'#e5bc80'}
 const out=$('outStatus');if(out)out.textContent=!authorised?'Leader login required':!connected?'Disconnected':!ready?'Synchronising…':'';
}
async function command(type,fields={}){
 if(!canWrite()){message('Connect as a leader before changing the live presentation.');return false}
 writing=true;connectionUI();const rev=state.revision||0,g=generation;
 try{
 const tx=await D.runTransaction(D.ref(db,'worshipPrototype'),old=>{if((old?.revision||0)!==rev)return;return reduce(old,{type,...fields,source:'desktop'})},{applyLocally:false});
 if(!tx.committed)throw Error('Another controller updated the presentation, or the action is no longer valid. Try again.');
 if(g===generation&&tx.snapshot?.val)acceptState(tx.snapshot.val());if(['advance','previous'].includes(type)&&state.current>=0)followLive();return true;
 }catch(e){message(e.message);return false}finally{writing=false;connectionUI();if(!outputMode)renderQueue()}
}
function applySharedAppearance(){
 let a=state.appearance||{};
 for(let p of ['bible','song'])for(let k of ['main','stage']){
  let next=a['v3-'+p+'-'+k],legacy=a[p+'-'+k]||a[k];
  if(next)appearance[p][k]={...appearanceDefaults[k],...next,...(localMedia[p+'-'+k]||{})};
  else if(legacy){let {typeface,minFont,media,mediaOpacity,...rest}=legacy;appearance[p][k]={...appearanceDefaults[k],...rest,min:minFont||28,mediaUrl:media||'',mediaType:legacy.mediaType||'',...localMedia[p+'-'+k]}}
 }
 if(a['v3-dimensions']&&['main','stage'].every(k=>validDimensions(a['v3-dimensions'][k])))dimensions=a['v3-dimensions'];
 if(!outputMode)applyCanvasRatios()
}
function acceptState(value){
 const prev=state;state=value||empty;ready=true;
 liveSlides=decodeSlides(liveSong(state));liveIndex=state.current;
 applySharedAppearance();connectionUI();
 if(outputMode){paint();return}
 refreshQueue();renderQueue();
 // A pulpit presentation changes the workspace immediately. Local preview remains separate.
 let changed=prev.songId!==state.songId||prev.current!==state.current||prev.presentationSeq!==state.presentationSeq||prev.masterVersion!==state.masterVersion;
 if(state.current>=0&&changed&&(!writing||state.source==='pulpit')&&(prev.current<0||state.source!=='desktop'||selectedPlanId()!==state.songId||prev.presentationSeq!==state.presentationSeq))followLive();
 else {drawSlides();paint()}
 scheduleMasterSync();
}
function onCatalog(value){
 const prev=catalog;catalog=value?.library||{};catalogReady=!!value;
 songLibrary=Object.entries(catalog).map(([id,s])=>({id,title:s.title||id,english:s.english||'',key:s.key||'',verses:sectionsOf(s)}));songIndex=indexSongs(songLibrary);
 if(presenter==='song'){
   if(songId&&catalog[songId]&&JSON.stringify(prev[songId])!==JSON.stringify(catalog[songId])){let i=selected,entry=selectionEntry;openSong(songId);selectionEntry=entry;selected=Math.max(0,Math.min(i,slides.length-1))}
   else if(songId&&!catalog[songId]){songId=null;slides=[];selected=-1;updateSongSelection()}
   drawSongLibrary();
 }
 refreshQueue();renderQueue();drawSlides();paint();scheduleMasterSync();
}
function scheduleMasterSync(){
 if(outputMode||!canWrite())return;clearTimeout(masterTimer);masterTimer=setTimeout(async()=>{
  if(!canWrite())return;const masters={};for(let id of [state.songId,state.queuedSong?.id])if(id&&master(id))masters[id]=master(id);
  const c=masterChanges(state,masters);if(c.active||c.queued)await command('master-update',{...c,force:!!c.active})
 },200)
}
async function writeSong(id,value,original){
 const fields=x=>x?JSON.stringify([x.title,x.english,x.key,x.lyrics]):'null';
 const tx=await D.runTransaction(D.ref(db,'catalog'),old=>{if(!old||fields(old.library?.[id])!==fields(original))return;return {...old,library:{...old.library,[id]:value}}},{applyLocally:false});
 if(!tx.committed)throw Error('Library changed. Reopen the editor and try again.');
 if(tx.snapshot?.val)onCatalog(tx.snapshot.val());
}
function drawOutput(canvas,live,next,k,screen){
 const p=appearance[profileFor(live)][k],dim=dimensions[k];
 if(screen==='logo'){if(canvas.dataset.mode!=='logo'){canvas.replaceChildren();let box=el('div',undefined,'logo-fill'),img=el('img');img.src='../church-logo.svg';img.alt='Christian Fellowship';box.append(img);canvas.append(box);displayCache.delete(canvas)}canvas.dataset.mode='logo';return}
 if(canvas.dataset.mode==='logo')displayCache.delete(canvas);
 canvas.dataset.mode=screen;renderCanvas(canvas,live,next,k,dim,p,{off:screen==='blank',animate:true,warning:!outputMode});
}
function paintExternal(live,n,screen){
 const canvas=$('projection');if(!canvas)return;
 const d=dimensions[outputMode],scale=Math.min(innerWidth/d.w,innerHeight/d.h);
 canvas.style.width=(d.w*scale)+'px';canvas.style.height=(d.h*scale)+'px';
 drawOutput(canvas,live,outputMode==='stage'?n:null,outputMode,outputMode==='main'?screen:'live');
}
async function initialise(){
 if(outputMode){document.body.className='output-only';document.body.innerHTML='<div id="projection"></div><button id="full">Full screen</button><span id="outStatus" style="position:fixed;top:8px;left:8px;font-size:12px"></span>';$('full').onclick=()=>document.documentElement.requestFullscreen?.()}
 else loadBibles();
 if(outputMode==='stage')fetch('./bibles.json').then(r=>{if(!r.ok)throw Error(r.status);return r.json()}).then(b=>{books=b;paint()}).catch(()=>{});
 try{
 const base='https://www.gstatic.com/firebasejs/10.14.1/';
 let F;[F,A,D]=await Promise.all([import(base+'firebase-app.js'),import(base+'firebase-auth.js'),import(base+'firebase-database.js')]);
 const app=F.initializeApp(CAROL_CONFIG);auth=A.getAuth(app);db=D.getDatabase(app);await auth.authStateReady();
 A.onAuthStateChanged(auth,user=>{
  generation++;unsubs.forEach(f=>f());unsubs=[];authorised=allowed.includes(user?.uid);connected=ready=false;state=empty;liveSlides=[];liveIndex=-1;connectionUI();paint();
  if(!authorised){if(!outputMode)message('Sign in as a Song Leader in the Digital Songbook, then reopen Worship.');return}
  unsubs.push(D.onValue(D.ref(db,'.info/connected'),s=>{connected=s.val()===true;connectionUI();if(connected)scheduleMasterSync()}));
  unsubs.push(D.onValue(D.ref(db,'worshipPrototype'),s=>acceptState(s.val()||empty),e=>{ready=false;connectionUI();if(!outputMode)message('Presentation access denied: '+e.message)}));
  if(!outputMode)unsubs.push(D.onValue(D.ref(db,'catalog'),s=>onCatalog(s.val()),e=>message(e.message)));
 });
 }catch(e){connectionUI();if(!outputMode)message('Cannot connect: '+e.message)}
}

$('search').addEventListener('input',()=>{clearTimeout(searchTimer);searchTimer=setTimeout(runSearch,100)});$('search').onkeydown=e=>{if(e.key==='ArrowDown'||e.key==='ArrowUp'){e.preventDefault();activeResult=Math.max(0,Math.min(results.length-1,activeResult+(e.key==='ArrowDown'?1:-1)));renderResults();$('results').children[activeResult]?.scrollIntoView({block:'nearest'})}else if(e.key==='Enter'){e.preventDefault();clearTimeout(searchTimer);if(lastQuery!==$('search').value.trim())runSearch();if(results[activeResult])chooseResult(results[activeResult])}};
for(let m of ['dual','ta','en'])$(m).onclick=()=>selectMode(m);$('book').onchange=()=>{$('chapter').value=1;$('from').value=1;$('to').value=1;syncLimits();loadPassage()};$('chapter').onchange=()=>{$('from').value=1;$('to').value=1;syncLimits()};$('from').onchange=()=>{if(+$('to').value<+$('from').value)$('to').value=$('from').value};$('loadPassage').onclick=loadPassage;$('queueAdd').onclick=$('songQueueAdd').onclick=queueCurrent;$('clearQueue').onclick=()=>{if(confirm('Clear the shared service queue? The current live screen is unchanged.'))command('service-clear')};$('goLive').onclick=present;$('prev').onclick=()=>advance(-1);$('next').onclick=()=>advance(1);$('blank').onclick=()=>command('screen',{value:screenMode(state)==='blank'?'live':'blank'});$('logoScreen').onclick=()=>command('screen',{value:screenMode(state)==='logo'?'live':'logo'});$('endLive').onclick=()=>command('end');$('cue').onclick=cueSelected;$('returnLive').onclick=()=>followLive(true);$('launchMain').onclick=()=>launch('main');$('launchStage').onclick=()=>launch('stage');$('editSlide').onclick=()=>{let s=slides[selected];if(!s)return;let isSong=s.kind==='song';$('editLyricsRow').hidden=!isSong;$('editTamilRefRow').hidden=isSong||!(s.ta&&s.en);$('editTa').parentElement.hidden=isSong||!s.ta;$('editEn').parentElement.hidden=isSong||!s.en;$('editRef').value=isSong?s.songTitle:s.ta&&!s.en?s.tamilRef:s.ref;$('editTamilRef').value=s.tamilRef||'';$('editLyrics').value=s.lyrics||'';$('editTa').value=s.ta||'';$('editEn').value=s.en||'';$('editor').showModal()};$('cancelEdit').onclick=()=>$('editor').close();$('saveEdit').onclick=()=>{let s=slides[selected];if(!s)return;const ref=$('editRef').value.trim();if(!ref){message('Enter a reference or title.');return}if(s.kind==='song'){const lyrics=$('editLyrics').value.trim();if(!lyrics){message('Enter slide lyrics.');return}s.songTitle=ref;s.lyrics=lyrics;}else{const ta=s.ta?$('editTa').value:'',en=s.en?$('editEn').value:'';if((s.ta&&!ta.trim())||(s.en&&!en.trim())){message('Enter verse text for the selected translations.');return}if(s.ta&&!s.en)s.tamilRef=ref;else s.ref=ref;if(s.ta&&s.en)s.tamilRef=$('editTamilRef').value.trim()||s.tamilRef;s.ta=ta;s.en=en;}$('editor').close();drawSlides();paint()};
$('modeBible').onclick=()=>switchPresenter('bible');$('modeSong').onclick=()=>switchPresenter('song');
$('navSearch').onclick=()=>{switchBrowse('search');$('search').focus()};$('navBooks').onclick=()=>switchBrowse('books');$('navChapters').onclick=()=>switchBrowse('chapters');$('navVerses').onclick=()=>switchBrowse('verses');
$('showChapter').onclick=()=>{contextView='chapter';drawSlides();scrollToVerse(+$('from').value)};$('showPassage').onclick=()=>{contextView='passage';drawSlides()};
$('songSearch').oninput=()=>{songActive=0;songSearchOpen=true;drawSongLibrary()};$('songSearch').onfocus=()=>{songSearchOpen=true;drawSongLibrary()};$('songSearch').onkeydown=e=>{if(e.key==='Escape'){closeSongSearch();return}if(e.key==='ArrowDown'||e.key==='ArrowUp'){e.preventDefault();songSearchOpen=true;songActive=Math.max(0,Math.min(songMatches.length-1,songActive+(e.key==='ArrowDown'?1:-1)));drawSongLibrary();$('song-option-'+songActive)?.scrollIntoView({block:'nearest'})}else if(e.key==='Enter'&&songSearchOpen){e.preventDefault();chooseSongResult(songActive)}};document.addEventListener('click',e=>{if(!$('songFinder')?.contains(e.target))closeSongSearch()});$('newSong').onclick=()=>openSongEditor(null);$('editSong').onclick=()=>openSongEditor(songId);$('songEditCancel').onclick=()=>$('songEditor').close();$('songEditSave').onclick=saveSongEditor;
$('previewAppearance').onclick=$('mainAppearance').onclick=()=>openAppearance('main');$('stageAppearance').onclick=()=>openAppearance('stage');$('styleProfile').onchange=$('styleTarget').onchange=changeAppearanceScope;$('cancelAppearance').onclick=()=>{$('appearanceDialog').close();styleDraft=null};$('saveAppearance').onclick=saveAppearance;$('styleDefaults').onclick=()=>{styleDraft={...appearanceDefaults[styleTarget]};buildAppearanceControls()};
for(let k of ['main','stage'])setupDimensionControls(k);$('displaySettings').onclick=openDimensions;$('cancelDimensions').onclick=()=>$('screenDialog').close();$('applyDimensions').onclick=saveDimensions;applyCanvasRatios();
window.addEventListener('resize',paint);if('ResizeObserver'in window){let observer=new ResizeObserver(()=>requestAnimationFrame(paint));document.querySelectorAll('.monitor-holder').forEach(x=>observer.observe(x))}renderQueue();drawSlides();
async function loadBibles(){try{let res=await fetch('./bibles.json');if(!res.ok)throw Error('HTTP '+res.status);books=await res.json();rows=indexVerses(books);refreshBookLabels();$('search').disabled=$('book').disabled=false;$('loadStatus').textContent='Tamil BSI + NIV · 66 books';if(presenter==='bible'&&!slides.length){runSearch()}paint()}catch(e){$('loadStatus').textContent='Bible data unavailable';message('Could not load Bibles: '+e.message)}}

initialise();
