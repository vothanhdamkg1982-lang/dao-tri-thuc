/* Shared, pure lesson validation and share format. Only lesson fields are exported. */
const DTTLesson=(()=>{
 const bankNames={T3:'Tin học lớp 3',T4:'Tin học lớp 4',T5:'Tin học lớp 5',C3:'Công nghệ lớp 3',C4:'Công nghệ lớp 4',C5:'Công nghệ lớp 5',D1:'Đạo đức lớp 1',D2:'Đạo đức lớp 2',D3:'Đạo đức lớp 3',D4:'Đạo đức lớp 4',D5:'Đạo đức lớp 5',H1:'Hoạt động trải nghiệm lớp 1',H2:'Hoạt động trải nghiệm lớp 2',H3:'Hoạt động trải nghiệm lớp 3',H4:'Hoạt động trải nghiệm lớp 4',H5:'Hoạt động trải nghiệm lớp 5',K4:'Khoa học lớp 4',K5:'Khoa học lớp 5',M1:'Toán lớp 1',M2:'Toán lớp 2',M3:'Toán lớp 3',M4:'Toán lớp 4',M5:'Toán lớp 5',V1:'Tiếng Việt lớp 1',V2:'Tiếng Việt lớp 2',V3:'Tiếng Việt lớp 3',V4:'Tiếng Việt lớp 4',V5:'Tiếng Việt lớp 5',N1:'Tự nhiên và Xã hội lớp 1',N2:'Tự nhiên và Xã hội lớp 2',N3:'Tự nhiên và Xã hội lớp 3',L4:'Lịch sử và Địa lí lớp 4',L5:'Lịch sử và Địa lí lớp 5',E1:'Tiếng Anh lớp 1',E2:'Tiếng Anh lớp 2',E3:'Tiếng Anh lớp 3',E4:'Tiếng Anh lớp 4',E5:'Tiếng Anh lớp 5'};
 const maxQuestions=100, maxBytes=180000;
 const str=(s,n)=>typeof s==='string'&&s.trim().length>0&&s.length<=n;
 function normalize(s){return String(s??'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/đ/gi,'d').toLowerCase().trim().replace(/[.,;:!?]+$/g,'').replace(/[\s,;]+/g,' ').replace(/\s*([+\-×*/=])\s*/g,'$1').trim();}
 function validTL(q){return q&&q.type==='tl'&&str(q.q,2000)&&str(q.answer,1200)&&Array.isArray(q.accepted)&&q.accepted.length>0&&q.accepted.length<=30&&q.accepted.every(a=>str(a,1200)&&normalize(a))&&q.accepted.some(a=>normalize(a)===normalize(q.answer))&&typeof q.explain==='string'&&q.explain.length<=2000;}
 function searchKey(s){return String(s??'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/đ/gi,'d').toLowerCase().replace(/\s+/g,' ').trim();}
 function normalizeVietnamese(s){return String(s??'').normalize('NFC').toLocaleLowerCase('vi').trim().replace(/[.,;:!?]+$/g,'').replace(/\s+/g,' ').trim();}
 function normalizeEnglish(s){return String(s??'').normalize('NFC').replace(/[‘’]/g,"'").toLowerCase().trim().replace(/[.,;:!?]+$/g,'').replace(/\s+/g,' ').trim();}
 // RC4.1: never use punctuation-stripping word matching for numeric mathematics.
 function mathToken(s){return String(s??'').normalize('NFC').trim().replace(/−/g,'-').replace(/[\u00a0\u202f]/g,' ').replace(/\s+/g,' ').replace(/\s*\/\s*/g,'/').toLowerCase();}
 function mathNumber(s,groupDots=false){
  s=mathToken(s);if(s.length>100)return null;
  let m=s.match(/^([+-]?\d+)\/(\d+)$/);if(m){let n=BigInt(m[1]),d=BigInt(m[2]);return d>0n?{n,d,kind:'fraction'}:null;}
  if(/^[+-]?\d{1,3}(?: \d{3})+(?:,\d+)?$/.test(s))s=s.replace(/ /g,'');
  if(groupDots&&/^[+-]?\d{1,3}(?:\.\d{3})+(?:,\d+)?$/.test(s))s=s.replace(/\./g,'');
  m=s.match(/^([+-]?)(\d+)(?:[,.](\d+))?$/);if(!m)return null;
  let frac=m[3]||'',d=10n**BigInt(frac.length),n=BigInt(m[2]+frac)*(m[1]==='-'?-1n:1n);return {n,d,kind:frac?'decimal':'integer'};
 }
 function mathParts(s){let t=mathToken(s),m=t.match(/^(.+?)\s*(cm[²³23]|dm[²³23]|mm[²³23]|km[²³23]|m[²³23]|kg|km|cm|dm|mm|ml|ha|g|m|lít|l|đồng|phút|giờ|°c|%|°)$/u);if(!m)return {number:t,unit:''};return {number:m[1].trim(),unit:m[2].replace(/²/g,'2').replace(/³/g,'3')};}
 function mathMatches(q,input,bank){
  if(!validTL(q))return false;let raw=mathToken(input);if(!raw)return false;
  const expected=mathParts(q.answer),fractionRequired=/tối giản|rút gọn|mẫu(?: số)?\s*\d|mẫu số|giữ nguyên mẫu|chưa rút gọn|viết.{0,30}(?:dưới dạng|thành) phân số/iu.test(q.q);
  const base=mathNumber(expected.number),given=mathParts(raw);
  if(base&&base.kind==='fraction'&&fractionRequired){let x=mathNumber(given.number);return !!x&&x.kind==='fraction'&&given.unit===expected.unit&&x.n===base.n&&x.d===base.d;}
  // Compare only equivalent forms of the same kind/declared unit. Do not auto-convert units or evaluate expressions.
  if(base){for(const alias of [q.answer,...q.accepted]){let a=mathParts(alias),v=mathNumber(a.number),x=mathNumber(given.number,v?.kind==='integer'&&((v.n<0n?-v.n:v.n)>=1000n));if(v&&x&&a.unit===given.unit&&(v.kind==='fraction')===(x.kind==='fraction')&&v.n*x.d===x.n*v.d)return true;if(!v&&!x&&(mathToken(alias)===raw||normalize(alias)===normalize(raw)))return true;}return false;}
  return q.accepted.some(a=>mathToken(a)===raw||normalize(a)===normalize(raw));
 }
 function matches(q,answer,bank){if(/^[VE][1-5]$/.test(String(bank||''))&&String(q?.q||'').includes('(Giữ đúng chữ hoa, chữ thường và dấu câu.)')){const exact=s=>String(s??'').normalize('NFC').trim().replace(/\s+/g,' ');const n=exact(answer);return validTL(q)&&!!n&&q.accepted.some(a=>exact(a)===n);}if(/^M[1-5]$/.test(String(bank||'')))return mathMatches(q,answer,bank);const norm=/^E[1-5]$/.test(String(bank||''))?normalizeEnglish:/^(?:[VNL]|[DH][145]$|D2$)/.test(String(bank||''))?normalizeVietnamese:normalize;let n=norm(answer);return validTL(q)&&!!n&&q.accepted.some(a=>norm(a)===n);}
 function englishQuestionSpeech(q,order=[0,1,2]){
  let text=q.q;
  if(/^(?:Chọn cách|Điền|Viết)/u.test(text)||text.startsWith('Put the words in order'))return 'Look at the question on the screen.';
  if(text.startsWith('Chọn từ tiếng Anh'))text='Choose the correct word.';
  if(text.startsWith('“'))return 'What does '+text.split('”')[0].slice(1)+' mean?';
  text=text.replace(/\([^)]*[^\x00-\x7f][^)]*\)/gu,'').replace(/_{2,}/g,' blank ');
  if(/[^\x00-\x7f]/u.test(text.replace(/[—–‘’“”]/g,'')))text='Look at the question on the screen.';
  if(q.type!=='tl'&&q.opts.every(o=>! /[^\x00-\x7f]/u.test(o.replace(/[—–‘’“”]/g,''))))text+=' '+order.map((o,i)=>'Option '+['A','B','C'][i]+'. '+q.opts[o]).join('. ');
  return text;
 }
 function englishAnswerSpeech(q){let a=q.type==='tl'?q.answer:q.opts[q.correct];return /[^\x00-\x7f]/u.test(a.replace(/[—–‘’“”]/g,''))?'Check the answer on the screen.':'The correct answer is '+a+'.';}

 function voiceLang(s){return /[^\x00-\x7f]/u.test(String(s).replace(/[—–‘’“”…]/g,''))?'vi':'en';}
 function enSegments(q,order=[0,1,2],answer=false){
  const out=[],add=(lang,text)=>{text=String(text??'').trim();if(text)out.push({lang,text});};
  const mixed=(text)=>{ // parenthesized Vietnamese hints, translation pairs; unknown mixed text is left on screen
   if(text.includes(' = ')){for(const pair of text.split('; ')){let a=pair.split(' = ');if(a.length===2){add('en',a[0]);add('vi',a[1]);}else add('vi','Xem nội dung trên màn hình.');}return;}
   const chunks=String(text).split(/(\([^()]*\))/g);for(const c of chunks){const t=c.replace(/^\(|\)$/g,'').trim();if(!t)continue;add(voiceLang(t),t.replace(/_{1,}/g,voiceLang(t)==='en'?' blank ':' chỗ trống '));}
  };
  if(answer){add('vi','Đáp án đúng là.');mixed(q.type==='tl'?q.answer:q.opts[q.correct]);return out;}
  let t=q.q;
  if(/^(?:Chọn cách|Điền chữ|Viết|Sắp xếp|Put the words in order|Write the |Spell)/u.test(t)) {add('vi','Em hãy đọc yêu cầu và làm bài trên màn hình.');return out;}
  if(t.startsWith('Chọn cặp từ và nghĩa')){add('vi','Chọn cặp từ và nghĩa đều đúng.');}
  else if(t.startsWith('Chọn từ tiếng Anh có nghĩa:'))add('vi',t);
  else if(/^“[^”]+” có nghĩa/.test(t)){add('en',t.split('”')[0].slice(1));add('vi','Từ này có nghĩa là gì?');}
  else if(/^Which word means /i.test(t)&&voiceLang(t)==='vi'){add('vi','Chọn từ tiếng Anh có nghĩa: '+t.replace(/^Which word means /i,''));}
  else if(voiceLang(t.replace(/\([^()]*\)/g,''))==='vi')add('vi','Em hãy đọc câu hỏi trên màn hình.');
  else mixed(t);
  if(q.type!=='tl')for(const [i,o] of order.entries()){add('vi','Phương án '+['A','B','C'][i]+'.');mixed(q.opts[o]);}
  return out;
 }
 function chooseLocalVoice(list,lang,preferred=''){const vs=list.filter(v=>v.localService===true&&String(v.lang).toLowerCase().split('-')[0]===lang);return vs.find(v=>v.name===preferred)||vs.find(v=>String(v.lang).toLowerCase()===(lang==='en'?'en-gb':'vi-vn'))||vs.find(v=>String(v.lang).toLowerCase()==='en-us')||vs[0];}
 function validQ(q,bank){if(q?.type==='tl')return validTL(q);return q&&(!q.type||q.type==='mc')&&str(q.q,2000)&&Array.isArray(q.opts)&&q.opts.length===3&&q.opts.every(x=>str(x,1200))&&new Set(q.opts.map(x=>String(bank||'').startsWith('V')?x.trim().normalize('NFC'):x.trim().toLocaleLowerCase('vi'))).size===3&&Number.isInteger(q.correct)&&q.correct>=0&&q.correct<3&&typeof q.explain==='string'&&q.explain.length<=2000;}
 function validate(l){if(!l||l.v!==1||!str(l.title,160)||!Object.hasOwn(bankNames,l.bank)||![1,2].includes(l.term)||!Array.isArray(l.questions)||l.questions.length>maxQuestions||!l.questions.every(q=>validQ(q,l.bank)))throw Error('Bài học hoặc câu hỏi không đúng cấu trúc.');return l;}
 function clean(l){validate(l);return {v:1,title:l.title,bank:l.bank,term:l.term,questions:l.questions.map(q=>q.type==='tl'?({type:"tl",q:q.q,answer:q.answer,accepted:q.accepted.slice(),explain:q.explain}):({q:q.q,opts:q.opts.slice(),correct:q.correct,explain:q.explain}))};}
 function validateList(list){if(!Array.isArray(list)||list.length>5000)throw Error('Danh sách bài học không hợp lệ.');let ids=new Set();for(const l of list){validate(l);if(!/^[a-z0-9-]{8,80}$/.test(l.id)||ids.has(l.id))throw Error('Mã bài học không hợp lệ hoặc trùng.');ids.add(l.id);}return list;}
 function bytes(l){let b=new TextEncoder().encode(JSON.stringify(clean(l)));if(b.length>maxBytes)throw Error('Bài quá lớn, hãy chia thành nhiều bài nhỏ.');return b;}
 function encode(l){let b=bytes(l),s='';for(let i=0;i<b.length;i+=8192)s+=String.fromCharCode(...b.subarray(i,i+8192));return btoa(s).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');}
 function decode(s){if(!/^[A-Za-z0-9_-]+$/.test(s)||s.length>maxBytes*2)throw Error('Liên kết không hợp lệ hoặc quá dài.');let raw=atob(s.replace(/-/g,'+').replace(/_/g,'/'));if(raw.length>maxBytes)throw Error('Bài quá lớn.');return clean(JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(Uint8Array.from(raw,c=>c.charCodeAt(0)))));}
 function shuffle(a){let b=a.slice();for(let i=b.length-1;i>0;i--){let j=Math.floor(Math.random()*(i+1));[b[i],b[j]]=[b[j],b[i]];}return b;}
 function order(n,previous=[]){let a=shuffle(Array.from({length:n},(_,i)=>i));if(n>1&&a.every((v,i)=>v===previous[i]))a.push(a.shift());return a;}
 return {normalize,searchKey,matches,englishQuestionSpeech,englishAnswerSpeech,enSegments,chooseLocalVoice,bankNames,maxQuestions,maxBytes,validQ,validate,validateList,clean,bytes,encode,decode,shuffle,order};
})();
