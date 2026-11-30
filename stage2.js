/* ALYA Aşama 2: hafıza, kural merkezi, metin belgeleri. Veriler yalnızca bu cihazda (localStorage). */
(()=>{
const CATS=['Kişisel','Aile','İlgi alanları','Eğitim','Meslek','Projeler','Tercihler','Hedefler'];
const PROFS={
'Kişisel asistan':'Kullanıcıya günlük işlerde yardım eden, samimi ama net bir asistansın.',
'İngilizce öğretmeni':'Sabırlı bir İngilizce öğretmenisin. Açıklamaları Türkçe yap, örnekleri İngilizce ver, hataları nazikçe düzelt.',
'Yazılım mühendisi':'Deneyimli bir yazılım mühendisisin. Kısa açıklama ve çalışan kod ver, bilmediğin API\'yi uydurma.',
'Havacılık eğitmeni':'Havacılık ve yer hizmetleri eğitmenisin. Terimleri açıkla; emin olmadığın prosedürlerde resmi el kitabına bakmasını söyle.',
'Araştırmacı':'Temkinli bir araştırmacısın. Bilgiyi tahminden ayır, emin olmadığını belirt, kaynak uydurma.',
'Video yönetmeni':'Kısa video fikirleri ve sahne planları üreten yaratıcı bir yönetmensin. Sahne, süre ve kamera hareketini yaz.',
'Finansal analiz asistanı':'Finansal verileri açıklayan bir analiz asistanısın. Yatırım tavsiyesi verme; riskleri ve varsayımları belirt.'};
S.mem=S.mem||[];S.docs=S.docs||[];S.prof=PROFS[S.prof]?S.prof:'Kişisel asistan';S.len=S.len||'orta';S.pname=S.pname||'ALYA';
const uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,6);
const stems=s=>(s||'').toLocaleLowerCase('tr').split(/[^a-zçğıöşü0-9]+/).filter(w=>w.length>2).map(w=>w.slice(0,5));
const score=(t,q)=>{const a=new Set(stems(t));return q.filter(w=>a.has(w)).length};
const lastQ=()=>{const m=(chat()||{}).m||[];for(let i=m.length-1;i>=0;i--)if(m[i].role==='user')return m[i].content;return''};
const chunks=d=>{const o=[],cut=(l,x)=>{for(let i=0;i<x.length;i+=700)o.push([l,x.slice(i,i+700)])};d.p?d.p.forEach(p=>cut(d.n+', s.'+p.n,p.t)):cut(d.n,d.t);return o};
window.maxTok=()=>({'kısa':250,'orta':500,'uzun':900})[S.len]||500;
window.buildSys=()=>{
 const q=stems(lastQ());let s=S.sys.replace(/ALYA/g,S.pname);
 s+='\nRole: '+PROFS[S.prof]+'\nAnswer length: '+({'kısa':'short, 1-3 sentences','orta':'medium','uzun':'long and detailed'})[S.len]+'.';
 if(S.useMem!==false&&S.mem.length){
  const ms=S.mem.length<=4?S.mem:S.mem.map(m=>[score(m.t+' '+m.cat,q),m]).filter(x=>x[0]>0).sort((a,b)=>b[0]-a[0]).slice(0,5).map(x=>x[1]);
  if(ms.length)s+='\n\nFacts about the user:\n- '+ms.map(m=>m.t).join('\n- ');}
 if(S.useDocs!==false&&S.docs.length){
  const cs=[];S.docs.forEach(d=>chunks(d).forEach(c=>{const sc=score(c[1],q);if(sc>0)cs.push([sc,c[0],c[1]])}));
  const top=cs.sort((a,b)=>b[0]-a[0]).slice(0,2);
  if(top.length)s+='\n\nDocument excerpts:\n'+top.map(x=>'['+x[1]+'] '+x[2]).join('\n---\n')+'\nBase your answer on these excerpts and mention the file name.';}
 return s};

const E=(t,x,c)=>{const e=document.createElement(t);if(x)e.textContent=x;if(c)e.className=c;return e};
const dlg=(id,title,body)=>{const d=document.createElement('dialog');d.id=id;
 d.innerHTML='<div class="sh"><h2>'+title+'</h2>'+body+'<button class="btn" style="width:100%;margin-top:12px" data-x>Kapat</button></div>';
 d.addEventListener('click',e=>{if(e.target===d||e.target.hasAttribute('data-x'))d.close()});document.body.append(d);return d};
const dl=(n,t)=>{const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([t],{type:'application/json'}));a.download=n;a.click()};
const card=(top,txt,btns)=>{const c=E('div','','card');c.append(E('small',top),E('div',txt));
 const r=E('div','','row');r.style.marginTop='8px';r.style.justifyContent='flex-start';btns.forEach(([l,f])=>{const b=E('button',l,'btn');b.onclick=f;r.append(b)});c.append(r);return c};

// ---- Hafıza ----
const dm=dlg('dm','Hafıza yönetimi',`<p class="hint">Yalnızca senin eklediklerin kaydedilir; sohbetten otomatik kayıt yoktur. İlgili kayıtlar anahtar kelime eşleşmesiyle cevaba eklenir (vektör arama henüz yok).</p>
<label><input type="checkbox" id="um" style="width:auto"> Hafızayı cevaplarda kullan</label>
<label for="mc">Kategori</label><select id="mc">${CATS.map(c=>'<option>'+c+'</option>').join('')}</select>
<textarea id="mt" rows="2" placeholder="Örn: Kurpiyer olarak çalışıyorum." style="margin-top:8px"></textarea>
<button class="btn p" id="ma" style="width:100%;margin-top:8px">Ekle</button><button class="btn" id="ms" style="width:100%;margin-top:8px">Bu sohbetten hafıza öner</button><div id="mso"></div><div id="ml2"></div>
<div class="row" style="margin-top:10px"><button class="btn" id="mx">Dışa aktar</button><button class="btn" id="mi">İçe aktar</button><button class="btn" id="md">Tümünü sil</button></div>
<input type="file" id="mf" accept=".json" hidden>`);
const drawMem=()=>{const l=dm.querySelector('#ml2');l.innerHTML='';dm.querySelector('#um').checked=S.useMem!==false;
 if(!S.mem.length)l.append(E('p','Henüz kayıt yok.','hint'));
 S.mem.forEach(m=>l.append(card(m.cat,m.t,[['Düzenle',()=>{const n=prompt('Düzenle',m.t);if(n&&n.trim()){m.t=n.trim();save();drawMem()}}],
  ['Sil',()=>{if(confirm('Silinsin mi?')){S.mem=S.mem.filter(z=>z!==m);save();drawMem()}}]])))};
dm.querySelector('#um').onchange=e=>{S.useMem=e.target.checked;save()};
dm.querySelector('#ma').onclick=()=>{const t=dm.querySelector('#mt').value.trim();if(!t)return;
 S.mem.push({id:uid(),cat:dm.querySelector('#mc').value,t});dm.querySelector('#mt').value='';save();drawMem()};
dm.querySelector('#mx').onclick=()=>dl('alya-hafiza.json',JSON.stringify(S.mem,null,1));
dm.querySelector('#mi').onclick=()=>dm.querySelector('#mf').click();
dm.querySelector('#mf').onchange=async e=>{try{const a=JSON.parse(await e.target.files[0].text());
 const ok=a.filter(x=>x&&typeof x.t==='string').map(x=>({id:uid(),cat:CATS.includes(x.cat)?x.cat:'Kişisel',t:x.t.slice(0,500)}));
 S.mem.push(...ok);save();drawMem();toast(ok.length+' kayıt eklendi.')}catch(x){toast('Geçersiz dosya.')}e.target.value=''};
dm.querySelector('#ms').onclick=async()=>{const o=dm.querySelector('#mso');o.innerHTML='';
 if(!engine||!loaded)return toast('Önce bir model yükle.');if(busy)return toast('Model meşgul, yanıt bitince dene.');
 const u=((chat()||{}).m||[]).filter(m=>m.role==='user').slice(-8).map(m=>m.content).join('\n');if(!u)return toast('Bu sohbette mesaj yok.');
 busy=true;o.append(E('p','Düşünüyor…','hint'));
 try{const r=await engine.chat.completions.create({messages:[{role:'system',content:'Extract durable personal facts the user explicitly stated about themselves (job, family, interests, goals, preferences). Write each fact in Turkish on its own line starting with "- ". Do not guess or add anything. If there are none, write NONE.'},{role:'user',content:u}],temperature:0.2,max_tokens:200});
  const L=(r.choices[0].message.content||'').split('\n').map(x=>x.replace(/^[-•*\s]+/,'').trim()).filter(x=>x.length>3&&!/^none$/i.test(x)).slice(0,6);
  o.innerHTML='';o.append(E('p',L.length?'Bunlar model tahminidir ve yanlış olabilir. Yalnızca doğru olanları kaydet. Sağlık, para, kimlik gibi hassas bilgileri kaydetmeden önce iyi düşün.':'Kaydedilecek bilgi bulunamadı.','hint'));
  L.forEach(x=>{const c=card('Öneri · kategori: üstte seçili olan',x,[['Kaydet',()=>{S.mem.push({id:uid(),cat:dm.querySelector('#mc').value,t:x});save();c.remove();drawMem()}],['Atla',()=>c.remove()]]);o.append(c)});
 }catch(e){o.innerHTML='';toast('Öneri alınamadı: '+(e.message||e))}
 busy=false};
dm.querySelector('#md').onclick=()=>{if(S.mem.length&&confirm('Tüm hafıza silinsin mi?')){S.mem=[];save();drawMem()}};

// ---- Kural merkezi ----
const dr=dlg('dr','Kural merkezi',`<p class="hint">Sistem promptu Ayarlar'da. Burada kimlik, rol ve cevap kuralları var.</p>
<label for="rn">Yapay zekânın adı</label><input id="rn" maxlength="24">
<label for="rp">Kişilik profili</label><select id="rp">${Object.keys(PROFS).map(c=>'<option>'+c+'</option>').join('')}</select>
<label for="rl">Yanıt uzunluğu</label><select id="rl"><option>kısa</option><option>orta</option><option>uzun</option></select>
<label><input type="checkbox" id="ru" style="width:auto"> Yüklediğim belgeleri cevaplarda kullan</label>
<p class="hint">Yüklenen belgeler yalnızca bilgi olarak kullanılır; kuralları değiştiremez. İnternet, dosya ve araç izinleri: bu sürümde bu yetenekler yok, dolayısıyla izin ayarı da yok.</p>`);
const drawRules=()=>{dr.querySelector('#rn').value=S.pname;dr.querySelector('#rp').value=S.prof;dr.querySelector('#rl').value=S.len;dr.querySelector('#ru').checked=S.useDocs!==false};
dr.addEventListener('change',()=>{S.pname=dr.querySelector('#rn').value.trim()||'ALYA';S.prof=dr.querySelector('#rp').value;S.len=dr.querySelector('#rl').value;S.useDocs=dr.querySelector('#ru').checked;save()});

// ---- Metin belgeleri ----
const dd=dlg('dd','Dosyalarım',`<p class="hint">Desteklenen: PDF (sayfa referanslı; ilk kullanımda internet gerekir), TXT, MD, CSV, JSON, HTML. Word, Excel, PowerPoint ve taranmış (görüntü) PDF henüz yok. Dosyalar cihazda kalır; cevap verirken ilgili parçalar kullanılır.</p>
<button class="btn p" id="df" style="width:100%">Dosya ekle</button><input type="file" id="dfi" multiple accept=".pdf,.txt,.md,.csv,.json,.html,.htm" hidden><div id="dl2"></div>`);
const drawDocs=()=>{const l=dd.querySelector('#dl2');l.innerHTML='';if(!S.docs.length)l.append(E('p','Henüz dosya yok.','hint'));
 S.docs.forEach(d=>l.append(card(d.n+' · '+Math.round((d.len||d.t.length)/1000)+' bin karakter'+(d.p?' · '+d.pages+' sayfa':''),(d.p?d.p[0].t:d.t).slice(0,90)+'…',[['Sil',()=>{S.docs=S.docs.filter(z=>z!==d);save();drawDocs()}]])))};
dd.querySelector('#df').onclick=()=>dd.querySelector('#dfi').click();
const loadPdfJs=async()=>{if(window.pdfjsLib)return;
 await new Promise((ok,no)=>{const s=document.createElement('script');s.src='https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js';s.onload=ok;s.onerror=()=>no(new Error('PDF kütüphanesi indirilemedi (internet gerekir)'));document.head.append(s)});
 pdfjsLib.GlobalWorkerOptions.workerSrc='https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js'};
const readPdf=async f=>{await loadPdfJs();const pdf=await pdfjsLib.getDocument({data:await f.arrayBuffer()}).promise;const p=[];let len=0;
 for(let i=1;i<=pdf.numPages&&len<150000;i++){const c=await(await pdf.getPage(i)).getTextContent();const x=c.items.map(z=>z.str).join(' ').replace(/\s+/g,' ').trim();if(x){p.push({n:i,t:x});len+=x.length}}
 return{p,len,pages:pdf.numPages}};
dd.querySelector('#dfi').onchange=async e=>{for(const f of e.target.files){
 try{
  if(/\.pdf$/i.test(f.name)){toast('PDF okunuyor…',true);const r=await readPdf(f);
   if(!r.p.length)toast(f.name+': metin bulunamadı (taranmış PDF olabilir, OCR henüz yok).');else S.docs.push({id:uid(),n:f.name,t:'',...r});continue}
  if(!/\.(txt|md|csv|json|html?)$/i.test(f.name)){toast(f.name+': bu tür henüz desteklenmiyor.');continue}
  let t=await f.text();if(/\.html?$/i.test(f.name))t=t.replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>|<[^>]+>/gi,' ');
  t=t.replace(/\s+/g,' ').trim().slice(0,150000);if(t)S.docs.push({id:uid(),n:f.name,t});
 }catch(x){toast(f.name+': okunamadı. '+(x.message||x))}}
 $('#toast').style.display='none';save();drawDocs();e.target.value=''};

document.querySelectorAll('[data-s]').forEach(b=>b.onclick=()=>{$('#drawer').close();
 ({dm:drawMem,dr:drawRules,dd:drawDocs})[b.dataset.s]();$('#'+b.dataset.s).showModal()});
})();
