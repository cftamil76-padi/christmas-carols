// Common spoken Tamil book names in Latin script, including regional spellings.
const tanglishAliases=[
'aathiyagamam,aathiyakamam,athiyagamam,adiyagamam,athiyakamam,aadhi',
'yaathiragamam,yaathirakamam,yathiragamam,yathragamam,yathira',
'leviyaragamam,leviyarakaman,leviyagamam,leviyar',
'ennagamam,ennakamam,ennagaamam,ennaagamam',
'ubagamam,upagamam,ubaagamam,upaagamam',
'yosuva,yoshuva,yoshua,yosuvaa,yoshva',
'niyayathibathigal,niyaayathipathigal,niyayathipathikal,niyayathibathi',
'rooth,ruth,ruthu,roothu',
'1 samuel,1 samuvel,1 saamuvel,1 samuvael,mudhal samuvel,i samuvel',
'2 samuel,2 samuvel,2 saamuvel,2 samuvael,irandaam samuvel,ii samuvel',
'1 rajakkal,1 rajakal,1 irajakkal,1 raajakkal,1 raja,i rajakkal',
'2 rajakkal,2 rajakal,2 irajakkal,2 raajakkal,2 raja,ii rajakkal',
'1 naalagamam,1 nalagamam,1 naalaagamam,1 naalakamam,i naalagamam',
'2 naalagamam,2 nalagamam,2 naalaagamam,2 naalakamam,ii naalagamam',
'esra,ezra,esraa',
'negemiya,nehemiya,negeemiya,nehemiyaa',
'esthar,esther,estharu',
'yobu,yobu,yoobu,yob',
'sangeetham,sangetham,sankeetham,sangitham,sangheedham,sangeedham,sangitam,sangee',
'neethimozhigal,nithimozhigal,neethimozhikal,neethimoligal,needhimozhigal',
'pirasangi,prasaangi,prasangi,pirasanghi,pirasangki',
'unnathapattu,unnadha paattu,unnathapaattu,unnatha pattu',
'esaya,esaaya,esaayaa,esayah,yesaya,yesaaya',
'eremiya,eremiyaa,yeremiya,yereemiya',
'pulambal,pulampal,pulambals',
'esekkiyel,esekiel,eseckiyel,esekkiyael,esechiel',
'thaaniyel,thaniyel,daniyel,thaaniel,thaniyel',
'osiya,oseeya,osiyaa,oseya,hosiya',
'yovel,yowel,yoel,yoovel',
'aamos,amos,aamose',
'obathiya,obadiya,obathiyaa,opathiya',
'yona,yonaa,yoona',
'meeha,miha,meeka,mika,meega,miga,meehah,mihah,meekaa,meegaa,meeh,meek,meeg',
'naagoom,nagum,naahoom,nahoom',
'aabakook,abacuk,abakuk,aabagook,abagook,aabakuuk',
'seppaniya,cheppaniya,sepaniya,seppaniyaa',
'aagai,aagay,agai,aakaai',
'sagariya,sakariya,zakariya,sagaria,chakariya',
'malkiya,malkia,malgiya,malkiyaa',
'matheyu,maththeyu,matheyou,matteyu,mattheyu,maththeyou',
'maarku,marku,maarkoo,maarkku',
'looka,luka,luuka,lookka,lookaa',
'yovan,yoovan,yovaan,yohaan,yohaaan,yohan',
'apposthalar,aposthalar,apposthalarudaiya nadapadigal,aposthalar nadapadigal,nadapadigal,nadavadigal',
'romar,roomar,romer,roamar',
'1 korinthiyar,1 korindhiyar,1 korinthiar,1 korinthiyer,i korinthiyar',
'2 korinthiyar,2 korindhiyar,2 korinthiar,2 korinthiyer,ii korinthiyar',
'kalathiyar,kalaathiyar,galathiyar,kalaththiyar',
'ebesiyar,ephesiyar,epesiyar,ebeesiyar',
'pilippiyar,philippiyar,filippiyar,pilipiyar',
'koloseyar,koloseiyar,coloseyar,kolosear,koloseiyer',
'1 thesalonikkeyar,1 thesalonikeyar,1 thesaloni,1 tesaloni,i thesalonikkeyar',
'2 thesalonikkeyar,2 thesalonikeyar,2 thesaloni,2 tesaloni,ii thesalonikkeyar',
'1 theemotheyu,1 thimotheyu,1 timotheyu,1 theemotheyoo,i theemotheyu',
'2 theemotheyu,2 thimotheyu,2 timotheyu,2 theemotheyoo,ii theemotheyu',
'theethu,thithu,titu,teethu',
'pilemon,pilemoon,philemon,philemoon,filimon',
'ebireyar,ebireiyar,ebireiyer,ebirayar,ebireyar',
'yaakobu,yakobu,yaacobu,yacob,yaakob',
'1 pethuru,1 pedhuru,1 pethur,1 pethuru,i pethuru',
'2 pethuru,2 pedhuru,2 pethur,2 pethuru,ii pethuru',
'1 yovan,1 yovaan,1 yohan,i yovan',
'2 yovan,2 yovaan,2 yohan,ii yovan',
'3 yovan,3 yovaan,3 yohan,iii yovan',
'yutha,yoodha,yudha,yoodhaa',
'velippaduthal,velipaduthal,velippaduththina visesham,velipaduthina visesham,velippaduthina visesham,velippaduthina,velipadu,velippaduth'
];
const vowelMap={'அ':'a','ஆ':'aa','இ':'i','ஈ':'ii','உ':'u','ஊ':'uu','எ':'e','ஏ':'ee','ஐ':'ai','ஒ':'o','ஓ':'oo','ஔ':'au'};
const consonantMap={'க':'k','ங':'ng','ச':'s','ஞ':'nj','ட':'t','ண':'n','த':'th','ந':'n','ப':'p','ம':'m','ய':'y','ர':'r','ல':'l','வ':'v','ழ':'zh','ள':'l','ற':'r','ன':'n','ஜ':'j','ஷ':'sh','ஸ':'s','ஹ':'h','ஶ':'sh'};
const signMap={'ா':'aa','ி':'i','ீ':'ii','ு':'u','ூ':'uu','ெ':'e','ே':'ee','ை':'ai','ொ':'o','ோ':'oo','ௌ':'au','்':''};
export function romanTamil(text){const chars=Array.from(String(text).normalize('NFC'));let out='';for(let i=0;i<chars.length;i++){let c=chars[i];if(vowelMap[c])out+=vowelMap[c];else if(consonantMap[c]){out+=consonantMap[c];let n=chars[i+1];if(Object.hasOwn(signMap,n)){out+=signMap[n];i++}else out+='a'}else out+=c}return out}
function phonetic(text){return norm(text).replace(/zh/g,'l').replace(/sh|ch/g,'s').replace(/th|dh/g,'t').replace(/ph|bh/g,'p').replace(/[bgdw]/g,c=>({b:'p',g:'k',d:'t',w:'v'})[c]).replace(/aa/g,'a').replace(/ee|ii/g,'i').replace(/oo|uu/g,'u').replace(/(.)\1+/g,'$1').replace(/\biyesi?u\b/g,'yesu')}
const aliasText='gen,gn,aathi|exod,ex,yathira|lev,le,leviyar|num,nu|deut,dt|josh,jos|judg,jdg|ru|1sam,1sa|2sam,2sa|1kgs,1ki|2kgs,2ki|1chr,1ch|2chr,2ch|ezr|neh|est|jb|ps,psa,psalm,sangeetham|prov,pr|ecc,ec|song,sos,canticles|isa,is,esaya|jer,je|lam|ezek,eze|dan,da|hos|joel,jl|am|obad,ob|jon|mic|nah|hab|zeph|hag|zech|mal|matt,mt,maththeyu|mark,mk|luke,lk,looka|john,jn,yovan,yoovan|acts,ac,aposthalar|rom,ro,romar|1cor,1co|2cor,2co|gal,ga|eph,ep|phil,php|col|1thess,1th|2thess,2th|1tim,1ti|2tim,2ti|tit|philem,phm|heb,he|jas,jam|1pet,1pe|2pet,2pe|1jn,1joh|2jn,2joh|3jn,3joh|jud|rev,re,velippaduthal'.split('|');
export const norm=s=>String(s||'').normalize('NFKC').toLowerCase().replace(/[௦-௯]/g,c=>String(c.charCodeAt(0)-0xbe6)).replace(/[^\p{L}\p{M}\p{N}]+/gu,' ').trim();
const compact=s=>norm(s).replace(/\s+/g,'');
export function distance(a,b){const x=Array.from(a),y=Array.from(b);let prior=Array.from({length:y.length+1},(_,i)=>i),older=null;for(let i=1;i<=x.length;i++){let row=[i];for(let j=1;j<=y.length;j++){let d=Math.min(row[j-1]+1,prior[j]+1,prior[j-1]+(x[i-1]===y[j-1]?0:1));if(older&&i>1&&j>1&&x[i-1]===y[j-2]&&x[i-2]===y[j-1])d=Math.min(d,older[j-2]+1);row[j]=d}older=prior;prior=row}return prior[y.length]}
function score(q,name){let b=compact(name);if(!b)return 0;if(q===b)return 100;if(b.startsWith(q))return 80-Math.min(15,b.length-q.length);if(q.length<3)return 0;const max=q.length>=7?2:1;let d=distance(q,b);if(d<=max)return 55-d*8;let prefix=b.slice(0,q.length);if(q.length>=4&&distance(q,prefix)<=1)return 35;return 0}
export function bookMatches(books,query){let q=compact(query.replace(/^iii\s+/i,'3 ').replace(/^ii\s+/i,'2 ').replace(/^i\s+/i,'1 '));if(!q)return [];return books.map(b=>({book:b,score:Math.max(score(q,b.en),score(q,b.ta),score(q,b.ta.replace(/^III /,'3 ').replace(/^II /,'2 ').replace(/^I /,'1 ')),...(aliasText[b.id-1]||'').split(',').map(n=>{let x=score(q,n);return x<70?Math.max(0,x-12):x}),...(tanglishAliases[b.id-1]||'').split(',').concat(romanTamil(b.ta)).map(n=>{let exact=score(q,n),f=score(compact(phonetic(q)),phonetic(n));return Math.max(exact,f>0?f-14:0)}))})).filter(x=>x.score>0).sort((a,b)=>b.score-a.score||a.book.id-b.book.id)}
export function parseReference(raw){let q=String(raw||'').normalize('NFKC').replace(/[௦-௯]/g,c=>String(c.charCodeAt(0)-0xbe6)).trim();let m=q.match(/^(.+?)[ .]*([0-9]+)(?:\s*[:. ]\s*([0-9]*)(?:\s*[-–]\s*([0-9]*))?)?$/u);if(!m||!/[\p{L}\p{M}]/u.test(m[1]))return null;return {book:m[1].trim(),chapter:Number(m[2]),from:m[3]?Number(m[3]):null,to:m[4]?Number(m[4]):null}}
export function refLabel(b,c,v,to=v){return b.en+' '+c+':'+v+(to!==v?'–'+to:'')}
export function indexVerses(books){let rows=[];for(const b of books)for(const [c,vs] of Object.entries(b.chapters))for(const [v,pair] of Object.entries(vs))rows.push({book:b,chapter:+c,verse:+v,n:pair.map(norm),pair});return rows}
export function searchBible(books,rows,q,limit=8){
 const query=norm(q);if(!query)return [];
 const p=parseReference(q),bookResults=bookMatches(books,p?p.book:q);
 if(p&&bookResults.length){
  let context=bookResults.filter(x=>bookResults[0].score-x.score<=12).slice(0,4);
  let result=[];for(const {book:b} of context){const chapter=b.chapters[p.chapter];if(!chapter)continue;
   if(!p.from){result.push({kind:'chapter',book:b,chapter:p.chapter,verse:1,to:1});continue}
   const to=p.to||p.from;if(chapter[p.from]&&chapter[to]&&to>=p.from&&to-p.from<50)result.push({kind:'verse',book:b,chapter:p.chapter,verse:p.from,to});
  }
  if(result.length)return result.slice(0,limit);
  return context.map(({book})=>({kind:'book',book,invalid:true})).slice(0,limit);
 }
 if(bookResults.length&&bookResults[0].score>=35&&query.split(' ').length<=3)return bookResults.slice(0,limit).map(({book})=>({kind:'book',book}));
 if(query.length<3)return [];
 const terms=query.split(' ').filter(Boolean),out=[],seen=new Set();
 function add(r){let key=r.book.id+':'+r.chapter+':'+r.verse;if(seen.has(key))return;seen.add(key);out.push({kind:'verse',book:r.book,chapter:r.chapter,verse:r.verse,to:r.verse})}
 for(const r of rows){if(r.n.some(t=>t.includes(query)))add(r);if(out.length>=limit)return out}
 // Rank consecutive phrases before scattered matches. Typo tolerance is
 // limited to longer terms, to avoid matching unrelated short words.
 if(terms.length>1&&terms.some(t=>t.length>=4)){
  const anchors=terms.filter(t=>t.length>=3);
  let fuzzy=[];
  for(const r of rows){let best=Infinity;for(const t of r.n){if(!anchors.some(a=>t.includes(a)))continue;const words=t.split(' ');for(let i=0;i+terms.length<=words.length;i++){let cost=0;for(let j=0;j<terms.length;j++){let term=terms[j],word=words[i+j];if(word===term||(j===terms.length-1&&word.startsWith(term)))continue;if(term.length<4||Math.abs(word.length-term.length)>1||distance(word,term)>1){cost=Infinity;break}cost++}if(cost<best)best=cost;}}if(best<Infinity)fuzzy.push({r,best})}
  fuzzy.sort((a,b)=>a.best-b.best);for(const {r} of fuzzy){add(r);if(out.length>=limit)return out}
 }
 // Search Tamil verse text through a phonetic Roman-script index, only when the query uses Latin script.
 if(!out.length&&/^[a-z0-9 ]+$/u.test(query)&&query.length>=4){
  const roman=phonetic(query);let picked=[];
  for(const r of rows){if(!r.roman)r.roman=phonetic(romanTamil(r.pair[0]));if(r.roman.includes(roman))picked.push(r);if(picked.length>=limit)break}
  for(const r of picked){add(r);if(out.length>=limit)return out}
 }
 if(terms.length>1){for(const r of rows){if(r.n.some(t=>terms.every(word=>t.includes(word))))add(r);if(out.length>=limit)return out}}
 return out;
}
export function balancedParts(text,n){
 const words=String(text).trim().split(/\s+/u);if(n<=1)return [words.join(' ')];let parts=[],remaining=[...words];
 for(let p=0;p<n-1;p++){if(remaining.length<=n-p){parts.push(remaining.shift()||'');continue}
 const ideal=remaining.join(' ').length/(n-p),max=remaining.length-(n-p-1);let best=1,bestCost=Infinity,len=0;
 for(let i=1;i<=max;i++){len+=remaining[i-1].length+(i>1?1:0);let cost=Math.abs(len-ideal)-(/[.!?;:…]["'”’)]?$/u.test(remaining[i-1])?ideal*.18:0);if(cost<bestCost){best=i;bestCost=cost}if(len>ideal*1.7)break}
 parts.push(remaining.splice(0,best).join(' '))}
 parts.push(remaining.join(' '));return parts;
}
export function makeSlides(book,chapter,from,to,mode='dual',limit=210){
 const rows=book.chapters[chapter];if(!rows||!rows[from]||!rows[to]||to<from||to-from>49)throw Error('Choose a valid range of up to 50 verses.');
 let slides=[];for(let v=from;v<=to;v++){const pair=rows[v];if(!pair)throw Error('Verse not found: '+v);let langs=mode==='dual'?[0,1]:mode==='ta'?[0]:[1];let n=Math.max(...langs.map(i=>Math.ceil(pair[i].length/limit)),1);const split=langs.map(i=>balancedParts(pair[i],n));for(let i=0;i<n;i++){slides.push({book:book.id,chapter,verse:v,ref:refLabel(book,chapter,v)+(n>1?' · '+String.fromCharCode(65+i):''),tamilRef:book.ta+' '+chapter+':'+v+(n>1?' · '+String.fromCharCode(65+i):''),ta:langs.includes(0)?split[langs.indexOf(0)][i]:'',en:langs.includes(1)?split[langs.indexOf(1)][i]:''})}}
 return slides;
}
