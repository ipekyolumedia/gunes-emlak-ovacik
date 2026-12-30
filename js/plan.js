/* Seçimlere göre temsilî plan çizer. Güneş sağ üstte, ışık camlardan içeri düşer. */
(function(){
const X0=50,Y0=110,W=440,H=290,KY=Y0+H*.53;
const r=(x,y,w,h,c)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" class="${c}"/>`;
const l=(x1,y1,x2,y2,c)=>`<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" class="${c}"/>`;
const t=(x,y,s,c='')=>`<text x="${x}" y="${y}" class="${c}">${s}</text>`;
const gunes=()=>{let s='<g class="gunes-g"><circle cx="508" cy="42" r="30" class="gunes-d"/>';
  for(let i=0;i<9;i++){const a=(75+i*28)*Math.PI/180;s+=`<line x1="${508+Math.cos(a)*39}" y1="${42+Math.sin(a)*39}" x2="${508+Math.cos(a)*53}" y2="${42+Math.sin(a)*53}" stroke="#FFC526" stroke-width="5" stroke-linecap="round"/>`}
  return s+'</g>'};
// camdan zemine düşen ışık: sola kayan paralelkenar, oda sınırında kesilir
const isik=(x,w,cx,cw,d,i)=>{const y=Y0+5,k=Math.min(d*.34,cx-x-6);return `<polygon class="isik" style="animation-delay:${i*90}ms" points="${cx},${y} ${cx+cw},${y} ${cx+cw-k},${y+d} ${cx-k},${y+d}"/>`};
const esyaCiz=(ad,x,w,y,h)=>{const b=y+h-12;
  if(ad==='Salon'||ad==='Stüdyo')return r(x+22,b-30,w*.46,24,'ince-c')+l(x+22,b-12,x+22+w*.46,b-12,'ince-c')+`<circle cx="${x+w*.76}" cy="${b-20}" r="13" class="ince-c"/>`;
  if(ad==='Mutfak')return l(x+14,b-14,x+w-18,b-14,'ince-c')+`<circle cx="${x+w*.36}" cy="${b-3}" r="4" class="ince-c"/><circle cx="${x+w*.52}" cy="${b-3}" r="4" class="ince-c"/>`;
  if(ad==='Banyo')return `<rect x="${x+12}" y="${b-20}" width="${w-26}" height="20" rx="9" class="ince-c"/>`;
  if(ad==='Giriş')return `<path d="M${x+w*.25} ${b+12}v-${w*.42}a${w*.42} ${w*.42} 0 0 1 ${w*.42} ${w*.42}" class="ince-c"/>`;
  const g=Math.min(58,w-24);return r(x+12,b-32,g,32,'ince-c')+r(x+17,b-27,12,22,'ince-c')};
function arsa(o){
  const p='92,150 420,118 470,338 150,392';
  let s=gunes()+`<polygon points="${p}" class="isik"/><polygon points="${p}" class="duvar"/>`;
  s+=l(20,157,92,150,'kesik')+l(420,118,540,106,'kesik')+l(470,338,540,326,'kesik')+l(150,392,134,440,'kesik')+l(470,338,490,430,'kesik');
  return s+t(282,262,o.m2||'Arsa','usta')+t(300,432,'Yol','not');
}
function dukkan(o){
  let s=gunes()+r(X0,Y0,W,H,'zemin');
  s+=isik(X0,300,130,210,170,0)+l(X0+310,Y0,X0+310,Y0+H,'ic')+l(X0+310,Y0+150,X0+W,Y0+150,'ic');
  s+=r(X0,Y0,W,H,'duvar')+l(120,Y0,340,Y0,'cam')+r(84,330,150,34,'ince-c');
  return s+t(205,215,o.tip||'İş yeri','usta')+t(159,353,'Tezgâh','not')+t(425,190,'Depo')+t(425,338,'WC')+(o.m2?t(270,430,o.m2,'not'):'');
}
function konut(o){
  const n=o.oda; // yatak odası sayısı; 0 = stüdyo
  const ust=n?[['Salon',1.55]]:[['Stüdyo',1]],alt=[['Mutfak',1.15],['Banyo',.8],['Giriş',.8]];
  const ustN=Math.ceil(n/2);
  for(let i=1;i<=n;i++)(i<=ustN?ust:alt).push(['Oda '+i,1]);
  let s=gunes();
  if(o.site)s+=r(14,Y0-52,532,H+100,'kesik')+[30,64,500].map(x=>`<circle cx="${x}" cy="${Y0+H+28}" r="11" class="ince-c"/>`).join('');
  s+=r(X0,Y0,W,H,'zemin');
  const sira=(d,y,h,cam)=>{const top=d.reduce((a,b)=>a+b[1],0);let x=X0,c='',is='',tx='',cm='',esya='';
    d.forEach(([ad,p],i)=>{const w=W*p/top,cw=w*.52,cx=x+w*.38;
      if(cam){is+=isik(x,w,cx,cw,h*.66,i);cm+=l(cx,y,cx+cw,y,'cam');}
      if(i)c+=l(x,y,x,y+h*.62,'ic');
      esya+=esyaCiz(ad,x,w,y,h);
      tx+=t(x+w/2-(cam?w*.03:0),y+h*(cam?.42:.42),w<74?ad.replace('Oda ','O'):ad,cam?'usta':'');x+=w;});
    return is+esya+c+cm+'¦'+tx;};
  const u=sira(ust,Y0,KY-Y0,1).split('¦'),a=sira(alt,KY,Y0+H-KY,0).split('¦');
  s+=u[0]+l(X0,KY,X0+W*.4,KY,'ic')+l(X0+W*.5,KY,X0+W,KY,'ic')+a[0]+r(X0,Y0,W,H,'duvar');
  s+=u[0].match(/<line[^>]*class="cam"\/>/g).join('')+u[1]+a[1];
  if(o.balkon)s+=r(X0+20,Y0-38,150,38,'ince-c')+t(X0+95,Y0-13,'Balkon','not');
  if(o.asansor)s+=r(X0+W-62,Y0+H,58,44,'ince-c')+l(X0+W-33,Y0+H,X0+W-33,Y0+H+44,'ince-c')+t(X0+W-100,Y0+H+28,'Asansör','not');
  if(o.otopark)s+=r(X0+60,Y0+H+8,96,38,'ince-c')+t(X0+108,Y0+H+33,'Otopark','not');
  if(o.m2)s+=t(270,Y0+H+30,o.m2,'not');
  return s;
}
window.planCiz=(svg,o)=>{if(!svg)return;const h=o.tur==='Arsa'?arsa(o):o.tur==='İş yeri'?dukkan(o):konut(o);if(svg._h!==h){if(svg._h)svg.classList.add('sakin');svg.innerHTML=svg._h=h}};
})();
