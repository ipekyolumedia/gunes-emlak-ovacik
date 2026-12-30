(function(){
const WA='905057951212',$=(s,k=document)=>k.querySelector(s),$$=(s,k=document)=>[...k.querySelectorAll(s)];
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const sayi=s=>+String(s||'').replace(/\D/g,'')||0,bic=n=>n.toLocaleString('tr-TR');
const waLink=m=>`https://wa.me/${WA}?text=${encodeURIComponent(m)}`;
const MAHALLE=['Ovacık','Yayla','Kanuni','Atapark','Etlik','Esertepe','Ayvalı','Sancaktepe','İncirli','Aktepe','Şenlik','Yükseltepe'];
const ODA=['1+0','1+1','2+1','3+1','4+1','5+1 ve üzeri'];
const ONCELIK={'Konut':['Asansör','Otopark','Balkon','Site içi','Krediye uygun','Ebeveyn banyosu','Ayrı mutfak','Güney cephe','Eşyalı','Toplu taşımaya yakın'],
 'İş yeri':['Cadde üstü','Geniş vitrin','Otopark','Depo alanı','Asansör','Krediye uygun','Toplu taşımaya yakın'],
 'Arsa':['Yola cepheli','Müstakil tapu','Krediye uygun','Elektrik ve su yakın','Köşe parsel']};
const f=$('#talepForm'),adimlar=$$('.adim',f),v=n=>f.elements[n]?.value||'';
const secilen=n=>$$(`input[name="${n}"]:checked`,f).map(i=>i.value);
const sec=(n,d,tip)=>`<label class="sec"><input type="${tip}" name="${n}" value="${d}"><span>${d}</span></label>`;
$('#mahalleler').innerHTML=MAHALLE.map(m=>sec('mahalle',m,'checkbox')).join('');
$('#odalar').innerHTML=ODA.map(m=>sec('oda',m,'checkbox')).join('');
$$('[data-sec]').forEach(e=>e.innerHTML=e.dataset.deger.split('|').map(d=>sec(e.dataset.sec,d,'radio')).join(''));
$$('[data-para]').forEach(i=>i.addEventListener('input',()=>{const n=sayi(i.value);i.value=n?bic(n):''}));

/* tür değişince ilgili alanlar */
let sonTur=null;
function turUygula(){
  const tur=v('tur')||'Konut';if(tur===sonTur)return;sonTur=tur;
  $$('[data-tur]',f).forEach(g=>{const ac=g.dataset.tur.includes(tur);g.hidden=!ac;if(!ac)$$('input',g).forEach(i=>i.checked=false)});
  $('#oncelikler').innerHTML=ONCELIK[tur].map((o,i)=>`<div class="onc" role="radiogroup" aria-label="${o}"><span>${o}</span><div class="uclu">${[['','Fark etmez'],['tercih','Tercihim'],['sart','Şart']].map(([d,a])=>`<label><input type="radio" name="on_${i}" data-o="${o}" value="${d}"${d?'':' checked'}><span>${a}</span></label>`).join('')}</div></div>`).join('');
}
const onc=d=>$$(`#oncelikler input[value="${d}"]:checked`).map(i=>i.dataset.o);
const aralik=(a,b,bir)=>{a=sayi(a);b=sayi(b);return a&&b?`${bic(a)} – ${bic(b)} ${bir}`:a?`en az ${bic(a)} ${bir}`:b?`en çok ${bic(b)} ${bir}`:''};
function satirlar(){
  const tur=v('tur');
  return [['Aranan',[tur,v('islem')&&(v('islem')==='Kiralama'?'kiralık':'satılık')].filter(Boolean).join(', ')],
   ['Bölge',[...secilen('mahalle'),v('bolge_diger').trim()].filter(Boolean).join(', ')],
   ['Bütçe',aralik(v('butce_min'),v('butce_max'),v('islem')==='Kiralama'?'TL/ay':'TL')],
   ['Oda',secilen('oda').join(', ')],['Tip',v('isyeri_tip')||v('arsa_tip')],
   ['Metrekare',aralik(v('m2_min'),v('m2_max'),'m²')],['Kat',v('kat')],['Bina yaşı',v('yas')],
   ['Şart',onc('sart').join(', ')],['Tercih',onc('tercih').join(', ')],['Zaman',v('zaman')]].filter(s=>s[1]);
}
function ozet(){
  turUygula();
  const s=satirlar();
  $('#ozetListe').innerHTML=s.length?s.map(([a,b])=>`<div><dt>${a}</dt><dd>${esc(b)}</dd></div>`).join(''):'<div><dd style="grid-column:1/-1">Seçtikleriniz burada toplanır.</dd></div>';
  $('#butceEtiket').textContent=v('islem')==='Kiralama'?'Aylık kira aralığı (TL)':'Bütçe aralığı (TL)';
  const o=secilen('oda'),w=[...onc('sart'),...onc('tercih')],m2=aralik(v('m2_min'),v('m2_max'),'m²');
  const p={tur:v('tur')||'Konut',oda:o.length?parseInt(o[o.length-1])-(o[o.length-1]==='1+0'?1:0):3,m2,tip:v('isyeri_tip'),
    balkon:w.includes('Balkon'),asansor:w.includes('Asansör'),otopark:w.includes('Otopark'),site:w.includes('Site içi')};
  planCiz($('#planKucuk'),p);planCiz($('#planBuyuk'),p);
  $$('#hizli input').forEach(i=>i.checked=v(i.name.slice(2))===i.value);
  eslestir();
}
/* adımlar */
let aktif=0,enUzak=0;
$('#adimlar').innerHTML=adimlar.map((a,i)=>`<li><button type="button" data-no="${i+1}">${a.dataset.ad}</button></li>`).join('');
function git(n,odak=true){
  aktif=n;enUzak=Math.max(enUzak,n);adimlar.forEach((a,i)=>a.hidden=i!==n);
  $$('#adimlar button').forEach((b,i)=>{b.disabled=i>enUzak;i===n?b.setAttribute('aria-current','step'):b.removeAttribute('aria-current')});
  $('#geri').hidden=!n;$('#ileri').textContent=n===adimlar.length-1?'WhatsApp mesajını hazırla':'Devam et';
  $('#talepHata').textContent='';$('#talepSonuc').hidden=true;
  if(odak){$('legend',adimlar[n]).focus({preventScroll:true});const y=$('#adimlar').getBoundingClientRect().top;if(y<70||y>innerHeight*.6)scrollTo({top:scrollY+y-90})}
}
$('#adimlar').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const n=b.dataset.no-1;if(n<aktif||!kontrol())git(n)});
$('#geri').onclick=()=>git(aktif-1);
const telTamam=t=>/^(?:90|0)?5\d{9}$/.test(t.replace(/\D/g,''));
const isaret=(i,h)=>i.setAttribute('aria-invalid',h?'true':'false');
function kisi(form){
  const {ad,tel,kvkk}=form.elements;isaret(ad,ad.value.trim().length<2);isaret(tel,!telTamam(tel.value));
  if(ad.value.trim().length<2){ad.focus();return 'Adınızı yazın.'}
  if(!telTamam(tel.value)){tel.focus();return 'Cep telefonunuzu 05 ile başlayacak şekilde yazın.'}
  if(!kvkk.checked){kvkk.focus();return 'Devam etmek için aydınlatma metni onayını işaretleyin.'}
  return '';
}
function kontrol(){
  const ters=(a,b)=>sayi(v(a))&&sayi(v(b))&&sayi(v(a))>sayi(v(b));let h='';
  if(aktif===0&&!v('islem'))h='Satın alma mı, kiralama mı? Birini seçin.';
  else if(aktif===0&&!v('tur'))h='Mülk türünü seçin.';
  else if(aktif===1&&ters('butce_min','butce_max'))h='En az bütçe, en çok bütçeden büyük olamaz.';
  else if(aktif===2&&ters('m2_min','m2_max'))h='En az metrekare, en çok metrekareden büyük olamaz.';
  else if(aktif===4)h=kisi(f);
  $('#talepHata').textContent=h;return h;
}
function sonuc(kutu,m){
  kutu.innerHTML=`<p><b>Mesajınız hazır.</b> WhatsApp açılmadıysa düğmeye dokunun.</p><pre></pre><div class="dugmeler"><a class="dugme mavi" target="_blank" rel="noopener">WhatsApp'ta aç</a><button type="button" class="dugme cizgi">Metni kopyala</button></div>`;
  $('pre',kutu).textContent=m;$('a',kutu).href=waLink(m);
  $('button',kutu).onclick=async e=>{try{await navigator.clipboard.writeText(m);e.target.textContent='Kopyalandı'}catch{getSelection().selectAllChildren($('pre',kutu))}};
  kutu.hidden=false;window.open(waLink(m),'_blank','noopener');kutu.scrollIntoView({block:'nearest'});
}
f.addEventListener('submit',e=>{e.preventDefault();if(kontrol())return;
  if(aktif<adimlar.length-1)return git(aktif+1);
  sonuc($('#talepSonuc'),['Merhaba, web sitenizden mülk arama talebim var.','',...satirlar().map(([a,b])=>`${a}: ${b}`),...(v('not').trim()?['Not: '+v('not').trim()]:[]),'',`Ad: ${v('ad').trim()}`,`Telefon: ${v('tel').trim()}`].join('\n'))});
f.addEventListener('input',ozet);
$('#hizli').addEventListener('change',e=>{const n=e.target.name.slice(2);$$(`input[name="${n}"]`,f).forEach(i=>i.checked=i.value===e.target.value);ozet()});
$('#hizli').addEventListener('submit',e=>{e.preventDefault();git(v('islem')&&v('tur')?1:0,false);$('#talep').scrollIntoView();$('legend',adimlar[aktif]).focus({preventScroll:true})});

/* satıcı */
const s=$('#saticiForm'),se=s.elements;
se.tur.onchange=()=>{const a=se.tur.value!=='Konut';$('#saticiOda').hidden=a;if(a)se.oda.value=''};
s.addEventListener('submit',e=>{e.preventDefault();let h='';const mh=se.mahalle.value.trim();isaret(se.mahalle,!mh);
  if(!mh){h='Mülkün mahallesini yazın.';se.mahalle.focus()}else h=kisi(s);
  $('#saticiHata').textContent=h;if(h)return;
  sonuc($('#saticiSonuc'),['Merhaba, mülkümü değerlendirmek istiyorum.','',...[['Amaç',se.amac.value],['Mülk',se.tur.value],['Mahalle',mh],['Metrekare',se.m2.value&&se.m2.value+' m²'],['Oda',se.oda.value],['Durumu',se.durum.value]].filter(x=>x[1]).map(x=>x.join(': ')),'',`Ad: ${se.ad.value.trim()}`,`Telefon: ${se.tel.value.trim()}`].join('\n'))});

/* ilanlar: tek kaynak data/ilanlar.csv */
let ILAN=[];
function csv(m){
  const sat=[];let a=[],h='',q=false;m=m.replace(/^\uFEFF/,'');
  for(let i=0;i<m.length;i++){const c=m[i];if(q){if(c==='"'){if(m[i+1]==='"'){h+='"';i++}else q=false}else h+=c}
    else if(c==='"')q=true;else if(c===';'){a.push(h);h=''}else if(c==='\n'){a.push(h);sat.push(a);a=[];h=''}else if(c!=='\r')h+=c}
  if(h||a.length){a.push(h);sat.push(a)}
  const b=(sat.shift()||[]).map(x=>x.trim());
  return sat.filter(x=>x.some(y=>y.trim())).map(x=>Object.fromEntries(b.map((k,i)=>[k,(x[i]||'').trim()])));
}
const guvenli=u=>/^https:\/\//.test(u)?u:'';
const kisa=i=>[i.mahalle,i.oda,i.m2_brut&&i.m2_brut+' m²'].filter(Boolean).join(', ');
const fiyat=i=>sayi(i.fiyat)?bic(sayi(i.fiyat))+' TL'+(i.durum==='Kiralık'?'/ay':''):'Fiyat için sorun';
function eslestir(){
  const k=$('#eslesen');if(!ILAN.length||!v('islem')||!v('tur')){k.innerHTML='';return}
  const d=v('islem')==='Kiralama'?'Kiralık':'Satılık',mh=secilen('mahalle'),od=secilen('oda'),mn=sayi(v('butce_min')),mx=sayi(v('butce_max')),a=sayi(v('m2_min')),b=sayi(v('m2_max'));
  const odaUy=o=>od.some(x=>x===o||(x.startsWith('5+1')&&parseInt(o)>=5));
  const u=ILAN.filter(i=>{const p=sayi(i.fiyat),m=sayi(i.m2_brut);return i.durum===d&&i.tur===v('tur')&&(!mh.length&&!v('bolge_diger')||mh.includes(i.mahalle)||(v('bolge_diger')&&v('bolge_diger').toLocaleLowerCase('tr').includes(i.mahalle.toLocaleLowerCase('tr'))))&&(!od.length||odaUy(i.oda))&&(!mx||!p||p<=mx)&&(!mn||!p||p>=mn)&&(!a||!m||m>=a)&&(!b||!m||m<=b)});
  k.innerHTML=u.length?`<p>Bu tarife uyan ${u.length} ilanımız var:</p>`+u.slice(0,3).map(i=>`<button type="button" data-ilan="${esc(i.ilan_no)}">${esc(kisa(i))}<br>${fiyat(i)}</button>`).join(''):'<p>Sitedeki ilanlarda bu tarife uyan yok. Talebinizi gönderin, birlikte bakalım.</p>';
}
function listele(){
  const e=$('#filtre').elements,mx=sayi(e.max.value);
  const u=ILAN.filter(i=>(!e.durum.value||i.durum===e.durum.value)&&(!e.tur.value||i.tur===e.tur.value)&&(!e.mahalle.value||i.mahalle===e.mahalle.value)&&(!e.oda.value||i.oda===e.oda.value)&&(!mx||(sayi(i.fiyat)&&sayi(i.fiyat)<=mx)));
  $('#ilanSayac').textContent=u.length?`${u.length} ilan`:'Bu filtreye uyan ilan yok. Formdan tarif edin, birlikte bakalım.';
  $('#ilanListe').innerHTML=u.map(i=>`<article class="ilan">${i.fotograf?`<img src="img/ilan/${encodeURIComponent(i.fotograf)}" loading="lazy" alt="${esc(i.baslik)}">`:''}<div class="ic-b"><p class="fiyat">${fiyat(i)}</p><h3>${esc(i.baslik)}</h3><p>${esc(i.durum)}, ${esc(kisa(i))}</p><p class="ince">Bilgi tarihi: ${esc(i.bilgi_tarihi)}</p><button type="button" class="dugme cizgi" data-ilan="${esc(i.ilan_no)}">Ayrıntılar</button></div></article>`).join('');
}
const dl=$('#ilanDetay');
document.addEventListener('click',e=>{const b=e.target.closest('[data-ilan]');if(!b)return;const i=ILAN.find(x=>x.ilan_no===b.dataset.ilan);if(!i)return;
  const src=guvenli(i.kaynak_linki);
  dl.innerHTML=`<h3>${esc(i.baslik)}</h3><dl>${[['Fiyat',fiyat(i)],['Durum',i.durum],['Mahalle',i.mahalle],['Oda',i.oda],['Brüt / net',[i.m2_brut,i.m2_net].filter(Boolean).join(' / ')+' m²'],['Kat',i.kat],['Bina yaşı',i.bina_yasi],['Özellikler',i.ozellikler.replace(/\s*\|\s*/g,', ')],['İlan no',i.ilan_no],['Bilgi tarihi',i.bilgi_tarihi]].filter(x=>x[1]&&x[1]!==' m²').map(x=>`<div><dt>${x[0]}</dt><dd>${esc(x[1])}</dd></div>`).join('')}</dl><p>${esc(i.aciklama)}</p><div class="dugmeler"><a class="dugme mavi" target="_blank" rel="noopener" href="${waLink(`Merhaba, ${i.ilan_no} numaralı ilan hakkında bilgi almak istiyorum: ${i.baslik}, ${fiyat(i)}`)}">WhatsApp'tan sor</a>${src?`<a class="dugme cizgi" target="_blank" rel="noopener" href="${esc(src)}">Kaynak ilan</a>`:''}<button type="button" class="dugme cizgi" data-kapat>Kapat</button></div>`;
  dl.showModal()});
dl.addEventListener('click',e=>{if(e.target===dl||e.target.closest('[data-kapat]'))dl.close()});
fetch('data/ilanlar.csv').then(r=>r.ok?r.arrayBuffer():Promise.reject()).then(b=>{
  let m;try{m=new TextDecoder('utf-8',{fatal:true}).decode(b)}catch{m=new TextDecoder('windows-1254').decode(b)}
  ILAN=csv(m).filter(i=>i.ilan_no&&/^evet$/i.test(i.yayinda));if(!ILAN.length)return;
  const e=$('#filtre').elements,tek=k=>[...new Set(ILAN.map(i=>i[k]).filter(Boolean))].sort((a,b)=>a.localeCompare(b,'tr'));
  ['mahalle','oda'].forEach(k=>tek(k).forEach(d=>e[k].add(new Option(d,d))));
  $('#ilanCanli').hidden=false;$('#ilanAlt').textContent='Her ilanda bilgi tarihi yazar. Güncel durumu WhatsApp\'tan sorabilirsiniz.';
  $('#filtre').addEventListener('input',listele);$('#filtre').addEventListener('submit',x=>x.preventDefault());listele();ozet();
}).catch(()=>{});

/* yorumlar, harita, sabit çubuk */
const ys=$('#yorumSerit'),kay=y=>ys.scrollBy({left:y*(ys.firstElementChild.offsetWidth+56),behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth'});
$('#yOnce').onclick=()=>kay(-1);$('#ySonra').onclick=()=>kay(1);
$('#haritaAc').onclick=()=>{const h=$('#harita');h.classList.add('acik');h.innerHTML='<iframe title="Güneş Emlak Ovacık konumu" loading="lazy" referrerpolicy="no-referrer-when-downgrade" src="https://www.google.com/maps?q=39.9984886,32.8381076&z=17&hl=tr&output=embed"></iframe>'};
const gor=new Set(),io=new IntersectionObserver(es=>{es.forEach(e=>e.isIntersecting?gor.add(e.target):gor.delete(e.target));$('#sabit').classList.toggle('gizli',gor.size>0)});
[$('#hizli'),f,s].forEach(x=>io.observe(x));
git(0,false);ozet();
})();
