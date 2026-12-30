// シール：元のPDF（この端末の中だけに置く）の上に、名称・原材料名・内容量・賞味期限・▼の名前だけを重ねる。QRやほかは変えない
(()=>{
const A=window.cakeApp,{uid,say,drop,save,now,day,nm,esc}=A;
const V0=document.getElementById('ve'),H=595.276,MM=72/25.4,K=2950/2324,X=x=>(1550+x*K)*.045,Y=y=>(1380+y*K)*.045;
let pdf=null,meta=[],ready=false,wrong=false,out=null,busy=false,talk='';
// ── 元のPDFの置き場（iPhoneの中） ──
const db=f=>new Promise((ok,ng)=>{const r=indexedDB.open('cake-seal',1);r.onupgradeneeded=()=>r.result.createObjectStore('f');r.onerror=()=>ng(r.error);r.onsuccess=()=>{const t=r.result.transaction('f','readwrite'),q=f(t.objectStore('f'));t.oncomplete=()=>{r.result.close();ok(q?.result)};t.onerror=t.onabort=()=>{r.result.close();ng(t.error)}}});
const js=u=>new Promise((ok,ng)=>{const s=document.createElement('script');s.src=u;s.onload=ok;s.onerror=()=>{s.remove();ng(Error('load'))};document.head.append(s)});
let font;const lib=async()=>{if(!window.PDFLib)await js('pdf-lib.min.js');if(!window.opentype)await js('opentype.min.js');if(!font){const r=await fetch('ipagp.ttf');if(!r.ok)throw Error('font');font=opentype.parse(await r.arrayBuffer())}};
const cur=()=>A.S.seals?.find(x=>x.id===A.S.sc)||A.S.seals?.[0],org=x=>meta[x.p]||{};
const seedS=()=>{if(meta.length&&A.S.seals){if(wrong)A.S.seals=A.S.seals.filter(s=>s.n);A.S.seals.forEach(s=>{if(!meta[s.p])s.p=0});for(const [i,m] of meta.entries())if(m.n&&wrong&&!A.S.seals.some(s=>s.n===m.n))A.S.seals.push({id:uid(),p:i,n:m.n,m:m.m||'',t:m.n,q:'',d:''});if(meta.length)wrong=false}if(!A.S.seals?.length&&meta.length)A.S.seals=meta.map((m,i)=>({id:uid(),p:i,n:m.n||'',m:m.m||'',t:m.n||'',q:'',d:''}))};
const label=x=>x.n||`${x.p+1}枚目のシール`;
// ── 話した言葉から、日付と内容量を読む ──
const KJ='〇一二三四五六七八九',kan=s=>{if(!/[十百]/.test(s))return [...s].map(c=>KJ.indexOf(c)).join('');let t=0,n=0;for(const c of s){if(c==='百'){t+=(n||1)*100;n=0}else if(c==='十'){t+=(n||1)*10;n=0}else n=KJ.indexOf(c)}return String(t+n)};
const iso=(y,m,d)=>{const t=new Date(y,m-1,d);return t.getFullYear()===y&&t.getMonth()===m-1&&t.getDate()===d?`${y}-${String(m).padStart(2,'0')}-${String(d).padStart(2,'0')}`:null};
const hear=(txt,today=now().slice(0,10))=>{const s=txt.normalize('NFKC').replace(/[〇一二三四五六七八九十百]+(?=\s*(?:年|月|日|個|こ|枚|本|粒|袋|週|か月|カ月|ヶ月|ヵ月|ケ月|グラム))/g,kan).replace(/(\d)\s+(?=\d)/g,'$1、').replace(/\s+/g,'').toLowerCase();
 const [Ty,Tm,Td]=today.split('-').map(Number),plus=(d,m=0)=>{if(m){const l=new Date(Ty,Tm+m,0);return iso(l.getFullYear(),l.getMonth()+1,Math.min(Td,l.getDate()))}const t=new Date(Ty,Tm-1,Td+d);return iso(t.getFullYear(),t.getMonth()+1,t.getDate())};
 const next=(m,d)=>{for(let y=Ty;y<Ty+5;y++){const r=iso(y,m,d);if(r&&r>=today)return r}return null};let a,d,seen=true;
 if(a=/(\d{4})[年\/.\-](\d{1,2})[月\/.\-](\d{1,2})/.exec(s))d=iso(+a[1],+a[2],+a[3]);
 else if(a=/令和(\d+|元)年(\d{1,2})月(\d{1,2})/.exec(s))d=iso(2018+(a[1]==='元'?1:+a[1]),+a[2],+a[3]);
 else if(a=/(再来年|来年|今年)の?(\d{1,2})月(\d{1,2})/.exec(s))d=iso(Ty+{今年:0,来年:1,再来年:2}[a[1]],+a[2],+a[3]);
 else if(a=/(\d{1,2})月(\d{1,2})|(?:^|[^\d])(\d{1,2})\/(\d{1,2})(?!\d)/.exec(s))d=next(+(a[1]||a[3]),+(a[2]||a[4]));
 else if(a=/(再来月|来月|今月)の?(\d{1,2})日/.exec(s)){const t=new Date(Ty,Tm-1+{今月:0,来月:1,再来月:2}[a[1]],1);d=iso(t.getFullYear(),t.getMonth()+1,+a[2])}
 else if(a=/(\d+)(?:か|カ|ヶ|ヵ|ケ|箇)月/.exec(s))d=plus(0,+a[1]);
 else if(a=/(\d+)週/.exec(s))d=plus(7*a[1]);
 else if((a=/(\d+)日(?:後|間|先)/.exec(s))||(a=/(?:から|より|あと)(\d+)日/.exec(s)))d=plus(+a[1]);
 else if(/あさって|明後日/.test(s))d=plus(2);else if(/明日|あした/.test(s))d=plus(1);
 else if(a=/(\d{1,2})日/.exec(s)){for(let i=0;i<3&&!d;i++){const t=new Date(Ty,Tm-1+i,1),r=iso(t.getFullYear(),t.getMonth()+1,+a[1]);if(r&&r>=today)d=r}}
 else if(/今日|本日/.test(s))d=today;else seen=false;
 const c=/(\d+(?:\.\d+)?)(個|こ|コ|ケ(?!月)|枚|本|粒|袋|切れ|キログラム|グラム|kg|g|ml)/.exec(s);
 return {d:d||null,ng:seen&&!d,q:c?c[1]+({こ:'個',コ:'個',ケ:'個',グラム:'g',キログラム:'kg'}[c[2]]||c[2]):null}};
// ── 文字を線の形にして重ねる ──
const EM=5.8306,LINE=.0815; // LINE＝線の太さ（字の大きさに対する割合）。元の「年・月・日」に合わせ、どの字も近い太さにする。画数の多い字は黒くつぶれるので、太らせるのは.009まで
const thin=new Map(),stem=c=>{if(thin.has(c))return thin.get(c); // その字のもとの線の太さを、面積と輪郭の長さから出す
 let A=0,P=0,x=0,y=0,sx=0,sy=0;const ln=(a,b)=>{A+=x*b-a*y;P+=Math.hypot(a-x,b-y);x=a;y=b};
 for(const o of font.charToGlyph(c).getPath(0,0,1000).commands){if(o.type==='M'){x=sx=o.x;y=sy=o.y}else if(o.type==='L')ln(o.x,o.y);else if(o.type==='Z')ln(sx,sy);else{const a=x,b=y;for(let i=1;i<=8;i++){const t=i/8,u=1-t;o.type==='Q'?ln(u*u*a+2*u*t*o.x1+t*t*o.x,u*u*b+2*u*t*o.y1+t*t*o.y):ln(u*u*u*a+3*u*u*t*o.x1+3*u*t*t*o.x2+t*t*t*o.x,u*u*u*b+3*u*u*t*o.y1+3*u*t*t*o.y2+t*t*t*o.y)}}}
 A=Math.abs(A/2);const w=P?(P/2-Math.sqrt(Math.max(0,P*P/4-4*A)))/2/1000:LINE;thin.set(c,w);return w};
const adv=c=>c==='、'?.55:font.charToGlyph(c).advanceWidth/font.unitsPerEm,wide=(t,em)=>[...t].reduce((a,c)=>a+adv(c)*em,0);
const foot=(y,c,em)=>y-font.charToGlyph(c).getPath(0,0,em).getBoundingBox().y2; // 元の字の下の端にそろえる
const pen=()=>{const g=new Map();return {g,t(s,x,y,em){for(const c of s){const w=em*Math.min(.009,Math.max(.002,LINE-stem(c))),k=w.toFixed(4);g.set(k,(g.get(k)||'')+font.charToGlyph(c).getPath(x,y,em).toPathData(3));x+=adv(c)*em}return x}}};
const wrap=(t,em,room)=>{const L=[];for(const part of t.split('\n').map(x=>x.trim()).filter(Boolean)){let l='';for(const w of part.match(/[^、]+、?|、/g)||[]){if(l&&wide(l+w.replace(/、$/,''),em)>room){L.push(l);l=''}for(const c of w){if(l&&c!=='、'&&wide(l+c,em)>room){L.push(l);l=''}l+=c}}L.push(l)}return L};
const layout=x=>{const o=org(x),P=pen(),boxes=[],L=X(566),R=X(2230);let small=null;
 const bad=[...new Set([...(x.n+x.m+x.t+x.q).replace(/\s/g,'')])].filter(c=>font.charToGlyphIndex(c)===0);if(bad.length)throw Object.assign(Error('glyph'),{bad});
 const fit=(t,room)=>{const em=Math.min(EM,EM*room/wide(t,EM));if(em<5.5)small=Math.min(small??9,em);return em};
 if(x.n&&x.n!==o.n){boxes.push([L,Y(42),R,Y(180)]);const em=fit(x.n,R-X(600));P.t(x.n,X(600),foot(Y(158),'粉',em),em)}
 if(x.m&&x.m!==o.m){boxes.push([L,Y(202),R,Y(545)]);const room=X(2228)-X(605);let em=EM,l,lh;for(;;em*=.97){l=wrap(x.m,em,room);lh=l.length<3?Math.max(131*K*.045,em*1.2):em*1.13;if(em*.95+(l.length-1)*lh<=Y(541)-Y(206)||em<2)break}if(em<5.5)small=Math.min(small??9,em);
  const mid=(Y(206)+Y(541))/2,h=em*.93+(l.length-1)*lh;l.forEach((s,i)=>P.t(s,X(605),l.length<3?foot(Y(l.length<2?418:352),'粉',em)+i*lh:mid-h/2+em*.82+i*lh,em))}
 if(x.q){boxes.push([L,Y(562),R,Y(701)]);const y=foot(Y(677),'個',EM),a=/^([\d.]+)(.*)$/.exec(x.q.normalize('NFKC').trim());if(a&&wide(a[1],EM)<X(880)-X(600)&&wide(a[2],EM)<R-X(890)){P.t(a[1],X(880)-wide(a[1],EM),y,EM);P.t(a[2],X(888),y,EM)}else P.t(x.q,X(605),y,fit(x.q,R-X(610)))}
 if(x.d)[[566,1064],[1168,1436],[1528,1812]].forEach(([a,b])=>boxes.push([X(a),Y(717),X(b),Y(855)]));
 if(x.d){const y=foot(Y(835),'日',EM),[a,b,c]=x.d.split('-').map(v=>String(+v));[[a,1062],[b,1432],[c,1805]].forEach(([t,p])=>P.t(t,X(p)-wide(t,EM),y,EM))}
 return {P,boxes,small}};
const make=async x0=>{const x={...x0,m:x0.m.replace(/[、\s]+$/,'')}; // 打ちかけの最後の「、」は出さない
 await lib();const {PDFDocument,cmyk}=PDFLib,src=await PDFDocument.load(pdf.slice()),d=await PDFDocument.create(),[pg]=await d.copyPages(src,[x.p]);d.addPage(pg);d.setTitle(label(x));
 const {P,boxes,small}=layout(x),ink=cmyk(0,0,0,1),paint=(g,dx,dy)=>{for(const [w,p] of g)pg.drawSvgPath(p,{x:dx,y:H-dy,color:ink,borderColor:ink,borderWidth:+w})},box=([a,b,c,e],dx,dy)=>pg.drawRectangle({x:a+dx,y:H-e-dy,width:c-a,height:e-b,color:cmyk(0,0,0,0)});
 for(let r=0;r<5;r++)for(let q=0;q<5;q++){boxes.forEach(b=>box(b,q*50*MM,r*35*MM));paint(P.g,q*50*MM,r*35*MM)}
 if(x.t&&x.t!==org(x).n){box([87.2,24,800,54],0,0);const T=pen(),em=Math.min(20.1,20.1*690/wide(x.t,20.1));T.t(x.t,88.4,45,em);paint(T.g,0,0)}
 return {bytes:await d.save(),small}};
// ── ▼で選ぶ中身 ──
const G='薄力粉、強力粉、バター、グラニュー糖、きび砂糖、黒糖、粉糖、卵、卵黄、牛乳、生クリーム、チョコレート、ココアパウダー、アーモンドパウダー、米油、塩、コーンスターチ、ベーキングパウダー'.split('、');
const mats=t=>String(t||'').split(/[、\n]+/).map(v=>v.trim()).filter(Boolean),opt=(t,l)=>`<option value="">${t}</option>`+l.map(([v,n])=>`<option value="${esc(v)}">${esc(n??v)}</option>`).join('');
const matList=x=>{const has=new Set(mats(x.m));return [...new Set([...A.S.seals.flatMap(s=>mats(s.m)),...A.S.cakes.flatMap(c=>c.items.filter(i=>!i.g).map(i=>nm(i.n))),...G])].filter(v=>v&&!has.has(v)).map(v=>[v])};
const TERM=[['3日後','3日後'],['5日後','5日後'],['1週間後','1週間後'],['10日後','10日後'],['2週間後','2週間後'],['3週間後','3週間後'],['1か月後','1か月後'],['2か月後','2か月後'],['3か月後','3か月後']];
const cnts=()=>[...new Set([...A.S.seals.map(s=>s.q).filter(Boolean),...[1,2,3,4,5,6,7,8,9,10,12,15,20].map(n=>n+'個')])].sort((a,b)=>parseFloat(a)-parseFloat(b)).map(v=>[v]);
// ── 画面 ──
const wk=d=>'日月火水木金土'[new Date(d+'T00:00').getDay()],far=d=>Math.round((new Date(d+'T00:00')-new Date(now().slice(0,10)+'T00:00'))/864e5);
const res=()=>{const x=cur(),e=document.getElementById('sres');if(!x||!e)return;const n=x.d?far(x.d):0;e.textContent=!x.d?'日付を入れないと、手で書く空欄のまま出ます。':n<0?'もう過ぎた日付です。確かめてください。':n===0?'今日の日付です。確かめてください。':`${wk(x.d)}曜日、今日から${n}日後です。`;e.classList.toggle('bad',!!x.d&&n<=0);
 document.getElementById('sout').innerHTML=out?`<p class="ok">できました。${out.small?`字が${out.small.toFixed(1)}ポイントまで小さくなりました。5.5ポイントより小さいと、食品の表示として小さすぎることがあります。原材料を短くできないか確かめてください。`:''}</p><button id="sshare">プリント・保存・送る</button><p>プリントするときは「実際のサイズ（100%）」で刷ってください。</p>`:''};
const draw1=()=>{seedS();const x=cur();
 if(!ready){V0.innerHTML='<h2>シール</h2><p>読み込んでいます。</p>';return}
 const pick='<label class="add f" for="sfile" style="display:block;padding:10px;border-radius:10px;text-align:center;cursor:pointer">元のシール（PDF）を選ぶ</label><input id="sfile" type="file" accept="application/pdf,.pdf" hidden>';
 if(!pdf||!x){V0.innerHTML=`<h2>シール</h2>${wrong?'<p class="ok"><b>前に選んだPDFは、枠の位置が違うので、字がずれて重なっていました。</b>合言葉を入れると直ります。打った名前や原材料は残っています。</p>':''}<p>最初に1回だけ、もらった合言葉（数字12けた）を入れてください。PDFを選ぶ必要はありません。</p><label for="scode" style="font-weight:700">合言葉</label><input id="scode" inputmode="numeric" autocomplete="off" placeholder="0000-0000-0000" style="font-size:24px;min-height:54px;margin-top:4px"><button id="sopen" class="big2">始める</button>`;return}
 V0.innerHTML=`<h2>シール</h2><div id="stabs">${A.S.seals.map(s=>`<button data-si="${esc(s.id)}" aria-pressed="${s===x}">${esc(label(s))}</button>`).join('')}<button id="snew">＋ 増やす</button></div>
<div class="sin"><label>賞味期限<input id="sd" type="date" data-sk="d" value="${esc(x.d)}"></label><label>内容量<input id="sq" data-sk="q" value="${esc(x.q)}" placeholder="例：8個" autocomplete="off"></label><select id="pd" class="sp" aria-label="賞味期限を選ぶ">${opt('▼ 今日から選ぶ',TERM)}</select><select id="pq" class="sp" aria-label="内容量を選ぶ">${opt('▼ 選ぶ',cnts())}</select></div><p id="sres" role="status"></p>
<details id="stk"${voice?' open':''}><summary>話して入れる</summary><label for="stalk">欄を押して、キーボードのマイクで話すと、上の欄に入ります</label><input id="stalk" autocomplete="off" placeholder="例：1月20日、8個" value="${esc(talk)}"></details>
<details id="smore"${more?' open':''}><summary>名前と原材料を変える</summary><label for="sn">名称</label><input id="sn" data-sk="n" value="${esc(x.n)}" placeholder="空なら元のまま" autocomplete="off"><label for="st">紙の一番上の名前（▼の横）</label><input id="st" data-sk="t" value="${esc(x.t)}" placeholder="空なら元のまま" autocomplete="off"><label for="sm">原材料名</label><textarea id="sm" data-sk="m" rows="3" placeholder="空なら元のまま">${esc(x.m)}</textarea><select id="pm" class="sp" aria-label="原材料を選んで足す">${opt('▼ 原材料を選んで足す',matList(x))}</select><button id="mback" style="width:100%;margin-top:8px">− 最後の1つを消す</button><p>原材料を変えたら、小麦・乳・卵・落花生など、アレルギーの表示も確かめてください。</p><button class="x" id="sdel" style="min-height:44px">このお菓子のシールを消す</button></details>
<button id="smake"${busy?' disabled':''}>${busy?'作っています':'シールを作る（25枚分）'}</button><div id="sout"></div>
<details style="margin-top:24px"><summary>元のシールを入れ替える</summary><p>新しいPDFをもらったときだけ使います。</p>${pick}</details>`;const t=document.getElementById('stabs'),o=t.querySelector('[aria-pressed=true]');if(o)t.scrollLeft=o.offsetLeft-t.offsetLeft-20;res()};
let more=false,voice=false;window.drawSeal=()=>{if(A.view==='e')draw1()};
const open=async code=>{const r=await fetch('seal.dat');if(!r.ok)throw Error('load');const d=new Uint8Array(await r.arrayBuffer()),c=crypto.subtle,k=await c.deriveKey({name:'PBKDF2',hash:'SHA-256',salt:d.slice(0,16),iterations:600000},await c.importKey('raw',new TextEncoder().encode(code),'PBKDF2',false,['deriveKey']),{name:'AES-GCM',length:256},false,['decrypt']);
 let b;try{b=new Uint8Array(await c.decrypt({name:'AES-GCM',iv:d.slice(16,28)},k,d.slice(28)))}catch{throw Error('code')}
 const n=new DataView(b.buffer).getUint32(0),m=JSON.parse(new TextDecoder().decode(b.slice(4,4+n))),f=b.slice(4+n);pdf=f;meta=m;try{await db(s=>s.put({b:f.buffer,meta:m},'pdf'));navigator.storage?.persist?.()}catch{return '入りましたが、iPhoneに残せませんでした。次に開いたとき、もう一度合言葉がいります'}};
const load=async()=>{try{const f=await db(s=>s.get('pdf'));if(f?.meta?.[0]?.n){pdf=new Uint8Array(f.b);meta=f.meta}else wrong=!!f}catch{}ready=true;window.drawSeal()};
const on=(t,f)=>V0.addEventListener(t,e=>{e.stopPropagation();f(e)});
on('input',e=>{const x=cur(),t=e.target;if(t.id==='stalk'){talk=t.value;const h=hear(talk),n=A.S.seals.filter(s=>s.n&&nm(talk).includes(nm(s.n))).sort((a,b)=>b.n.length-a.n.length)[0];if(n&&n!==x){A.S.sc=n.id;const at=t.selectionStart;out=null;draw1();const k=document.getElementById('stalk');k.focus();k.setSelectionRange(at,at)}const y=cur();if(h.d){y.d=h.d;document.getElementById('sd').value=h.d}if(h.q){y.q=h.q;document.getElementById('sq').value=h.q}if(h.ng)say('その日付はありません。もう一度お願いします');out=null;save();res();return}
 const k=t.dataset.sk;if(!k)return;if(k==='n'&&x.t===x.n){x.t=t.value;document.getElementById('st').value=t.value}x[k]=t.value;out=null;save();if(k==='n'){const b=V0.querySelector('#stabs [aria-pressed=true]');if(b)b.textContent=label(x)}res()});
const setK=(k,id,v)=>{const x=cur();x[k]=v;document.getElementById(id).value=v;out=null;save();res()};
const setM=v=>{setK('m','sm',v);document.getElementById('pm').innerHTML=opt('▼ 原材料を選んで足す',matList(cur()))};
on('change',async e=>{const t=e.target,v=t.value;
 if(t.id==='pd'||t.id==='pq'||t.id==='pm'){t.value='';if(!v)return;if(t.id==='pd')setK('d','sd',hear(v).d);else if(t.id==='pq')setK('q','sq',v);else{const m=cur().m.replace(/[、\s]+$/,'');setM(m?m+'、'+v:v)}return}
 if(t.id==='sm'){setM(v);return}
 if(t.id!=='sfile')return;const f=e.target.files[0];e.target.value='';if(!f)return;say('読み込んでいます');
 try{await lib();const b=new Uint8Array(await f.arrayBuffer()),d=await PDFLib.PDFDocument.load(b.slice()),p=d.getPages();if(!p.every(q=>Math.abs(q.getWidth()-841.89)<2&&Math.abs(q.getHeight()-H)<2)){say('このPDFは形が違うので使えません。もらった「元のシール.pdf」を選んでください');return}
  let m=null;try{const j=JSON.parse(d.getSubject()||'');if(j.app==='cake-seal'&&Array.isArray(j.pages)&&j.pages[0]?.n&&j.pages.length===p.length)m=j.pages}catch{}if(!m){say('このPDFは枠の位置が違うので使えません。もらった「元のシール.pdf」を選んでください');return}
  await db(s=>s.put({b:b.buffer,meta:m},'pdf'));navigator.storage?.persist?.();pdf=b;meta=m;out=null;seedS();save();draw1();say('元のシールを入れました')}
 catch(err){say(err.message==='load'||err.message==='font'?'電波のあるところで、もう一度お願いします':'読み込めませんでした。PDFのファイルか確かめてください')}});
on('click',async e=>{const b=e.target.closest('button');if(!b)return;const x=cur();
 if(b.dataset.si){A.S.sc=b.dataset.si;talk='';out=null;save();draw1()}
 else if(b.id==='snew')drop('新しいお菓子を足しました。名前と原材料を入れてください',()=>{const y={id:uid(),p:x.p,n:'新しいお菓子',m:'',t:'新しいお菓子',q:'',d:''};A.S.seals.push(y);A.S.sc=y.id;talk='';out=null;more=true});
 else if(b.id==='sdel'){if(A.S.seals.length<2)return say('最後の1つは消せません');drop(`「${label(x)}」のシールを消しました`,()=>{A.S.seals=A.S.seals.filter(s=>s!==x);A.S.sc=A.S.seals[0].id;talk='';out=null})}
 else if(b.id==='sopen'){if(busy)return;const code=document.getElementById('scode').value.normalize('NFKC').replace(/\D/g,'');if(code.length!==12)return say(`数字は12けたです（今は${code.length}けた）`);busy=true;b.textContent='開いています';let msg='できました。お菓子を選んでください';
  try{msg=await open(code)||msg;seedS();save();out=null}catch(err){msg=err.message==='code'?'合言葉が違うようです。もう一度確かめてください':'電波のあるところで、もう一度押してください'}
  busy=false;if(pdf)draw1();else b.textContent='始める';say(msg)}
 else if(b.id==='mback')setM(x.m.replace(/[、\s]+$/,'').replace(/(^|[、\n]+)[^、\n]*$/,''));
 else if(b.id==='smake'){if(busy)return;if(x.n&&x.n==='新しいお菓子')return say('名前と原材料を入れてください');
  if(x.n!==org(x).n&&!mats(x.m).length){more=true;document.getElementById('smore').open=true;document.getElementById('sm').scrollIntoView({block:'center'});return say('原材料名が空です。▼から選ぶか、打ってください')}
  busy=true;b.disabled=true;b.textContent='作っています';const key=JSON.stringify(x);let msg='';
  try{const r=await make(x);if(JSON.stringify(cur())===key)out={small:r.small,f:new File([r.bytes],`シール_${label(x).replace(/[\\/:*?"<>|\n]/g,'')}${x.d?'_'+x.d:''}.pdf`,{type:'application/pdf'})}}
  catch(err){msg=err.bad?`この字は入れられません：${err.bad.join(' ')}`:err.message==='load'||err.message==='font'||err instanceof TypeError&&!navigator.onLine?'最初の1回は、電波のあるところで作ってください':'作れませんでした。もう一度押してください'}
  busy=false;b.disabled=false;b.textContent='シールを作る（25枚分）';res();if(msg)say(msg);else if(out)document.getElementById('sshare').scrollIntoView({block:'center'})}
 else if(b.id==='sshare'){const f=out.f;if(navigator.canShare?.({files:[f]})){try{await navigator.share({files:[f]})}catch(err){if(err.name!=='AbortError')say('開けませんでした。もう一度押してください')}}else{const a=document.createElement('a');a.href=URL.createObjectURL(f);a.download=f.name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),9e3)}}});
V0.addEventListener('toggle',e=>{if(e.target.id==='smore')more=e.target.open;if(e.target.id==='stk')voice=e.target.open},true);
window.sealBusy=()=>!!(talk||out||busy);window.hearSeal=hear;load();
})();
