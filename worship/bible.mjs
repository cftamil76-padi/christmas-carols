// Translation files are supplied/authorised by the operator; nothing is downloaded from a third party.
export function normaliseBible(data,name){
 const rows=Array.isArray(data)?data:data?.verses;
 if(!Array.isArray(rows)||!rows.length||rows.length>50000)throw Error('Use a JSON verse array or Zefania XML file.');
 const verses=Object.create(null),books=[];
 for(const r of rows){
  const book=String(r.book||'').trim(),c=Number(r.chapter),v=Number(r.verse),text=String(r.text||'').trim();
  if(!book||book.length>100||!Number.isInteger(c)||c<1||!Number.isInteger(v)||v<1||!text||text.length>15000)throw Error('Each verse needs book, chapter, verse and text.');
  if(!Object.hasOwn(verses,book)){verses[book]=Object.create(null);books.push(book)}
  verses[book][c]??=Object.create(null);
  if(Object.hasOwn(verses[book][c],v))throw Error('Duplicate verse: '+book+' '+c+':'+v);
  verses[book][c][v]=text;
 }
 const label=String(name||data?.name||'Imported Bible').trim().slice(0,100);
 return {name:label,books,verses};
}
const canonical='Genesis|Exodus|Leviticus|Numbers|Deuteronomy|Joshua|Judges|Ruth|1 Samuel|2 Samuel|1 Kings|2 Kings|1 Chronicles|2 Chronicles|Ezra|Nehemiah|Esther|Job|Psalms|Proverbs|Ecclesiastes|Song of Solomon|Isaiah|Jeremiah|Lamentations|Ezekiel|Daniel|Hosea|Joel|Amos|Obadiah|Jonah|Micah|Nahum|Habakkuk|Zephaniah|Haggai|Zechariah|Malachi|Matthew|Mark|Luke|John|Acts|Romans|1 Corinthians|2 Corinthians|Galatians|Ephesians|Philippians|Colossians|1 Thessalonians|2 Thessalonians|1 Timothy|2 Timothy|Titus|Philemon|Hebrews|James|1 Peter|2 Peter|1 John|2 John|3 John|Jude|Revelation'.split('|');
export function parseBible(raw,filename,label){
 if(raw.trimStart().startsWith('<')){
  const doc=new DOMParser().parseFromString(raw,'application/xml');if(doc.querySelector('parsererror'))throw Error('Invalid XML.');
  const rows=[];for(const b of doc.querySelectorAll('BIBLEBOOK')){
   const book=canonical[Number(b.getAttribute('bnumber'))-1]||b.getAttribute('bname')||b.getAttribute('bsname');
   for(const c of b.querySelectorAll('CHAPTER'))for(const v of c.querySelectorAll('VERS'))rows.push({book,chapter:c.getAttribute('cnumber'),verse:v.getAttribute('vnumber'),text:v.textContent});
  }
  if(!rows.length)throw Error('This XML is not supported. Use Zefania XML or JSON verse records.');
  return normaliseBible(rows,label||doc.documentElement.getAttribute('biblename')||filename);
 }
 const data=JSON.parse(raw);return normaliseBible(data,label||data.name||filename);
}
// Prefer punctuation, then a word boundary; never cut a Tamil grapheme or a word.
export function splitPassage(text,limit=180){
 const words=String(text||'').trim().split(/\s+/u).filter(Boolean),parts=[];
 while(words.length){
  let count=0,len=0,preferred=0;
  for(const w of words){const n=Array.from(w).length+(count?1:0);if(count&&len+n>limit)break;len+=n;count++;if(/[.!?;:।…]["'”’)]?$/u.test(w)&&len>=limit*.45)preferred=count}
  let take=preferred&&count<words.length?preferred:count||1;
  parts.push(words.splice(0,take).join(' '));
 }
 return parts;
}
export function buildSlides(reference,translations){
 const valid=translations.filter(t=>t.text?.trim());
 if(!reference.trim()||!valid.length)throw Error('Enter a Bible reference and at least one translation.');
 const lists=valid.map(t=>({name:t.name.trim(),parts:splitPassage(t.text,valid.length>1?145:240)}));
 const n=Math.max(...lists.map(t=>t.parts.length));
 return Array.from({length:n},(_,i)=>reference+(n>1?' · '+String.fromCharCode(65+i):'')+'\n'+lists.filter(t=>t.parts[i]).map(t=>(t.name?t.name+'\n':'')+t.parts[i]).join('\n\n'));
}
export function lookupSlides(a,b,book,chapter,from,to){
 if(!a||!Number.isInteger(chapter)||chapter<1||!Number.isInteger(from)||!Number.isInteger(to)||from<1||to<from||to-from>49)throw Error('Choose a valid range of up to 50 verses.');
 const slides=[];for(let v=from;v<=to;v++){
  const text=a.verses[book]?.[chapter]?.[v],second=b?.verses[book]?.[chapter]?.[v];
  if(!text||(b&&!second))throw Error('Missing verse in selected translation: '+book+' '+chapter+':'+v);
  slides.push(...buildSlides(book+' '+chapter+':'+v,[{name:a.name,text},{name:b?.name||'',text:second}]));
 }
 return slides;
}
function database(){
 return new Promise((resolve,reject)=>{const req=indexedDB.open('cf-worship-bibles',1);req.onupgradeneeded=()=>req.result.createObjectStore('translations',{keyPath:'name'});req.onsuccess=()=>resolve(req.result);req.onerror=()=>reject(req.error)});
}
async function dbAction(mode,work){const db=await database();try{return await new Promise((resolve,reject)=>{const tx=db.transaction('translations',mode),req=work(tx.objectStore('translations'));tx.oncomplete=()=>resolve(req.result);tx.onerror=()=>reject(tx.error);tx.onabort=()=>reject(tx.error)})}finally{db.close()}}
export const loadBibles=()=>dbAction('readonly',store=>store.getAll());
export const saveBible=b=>dbAction('readwrite',store=>store.put(b));
