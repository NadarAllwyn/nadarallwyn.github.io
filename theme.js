(()=>{
const still=matchMedia('(prefers-reduced-motion: reduce)').matches;

/* Background only: three layered crystal sheets drifting slowly, drawn faintly behind the page header. */
function sheets(host,big){
  const c=document.createElement('canvas');c.className='bgfx';c.setAttribute('aria-hidden','true');host.prepend(c);
  const x=c.getContext('2d');let W,H,dpr;
  const R=big?7:6,L=3,pts=[];
  for(let q=-R;q<=R;q++)for(let r=-R;r<=R;r++){if(Math.abs(q+r)>R)continue;pts.push([q+r/2,r*Math.sqrt(3)/2])}
  const ions=[];for(let i=0;i<(big?10:6);i++)ions.push({p:pts[(Math.random()*pts.length)|0],l:Math.random()*(L-1),v:(Math.random()*.5+.2)*(Math.random()<.5?1:-1)});
  function size(){dpr=Math.min(devicePixelRatio||1,2);W=c.clientWidth;H=c.clientHeight;c.width=W*dpr;c.height=H*dpr;x.setTransform(dpr,0,0,dpr,0,0)}
  function draw(t){
    x.clearRect(0,0,W,H);
    const cx=W*.78,cy=H*.5,s=Math.min(W,H)*(big?.055:.05),gap=s*2.4,a=t*.00005,ca=Math.cos(a),sa=Math.sin(a);
    const P=(u,v,l)=>{const X=u*ca-v*sa,Y=u*sa+v*ca;return[cx+(X-Y)*s*1.15,cy+(X+Y)*s*.5-(l-1)*gap]};
    for(let l=0;l<L;l++){
      x.strokeStyle='rgba(150,205,220,.18)';x.lineWidth=.7;x.beginPath();
      for(const [u,v] of pts)for(const [du,dv] of [[1,0],[.5,.866],[-.5,.866]]){if(!pts.some(p=>Math.abs(p[0]-u-du)<.01&&Math.abs(p[1]-v-dv)<.01))continue;const A=P(u,v,l),B=P(u+du,v+dv,l);x.moveTo(A[0],A[1]);x.lineTo(B[0],B[1])}
      x.stroke();
      pts.forEach(([u,v],i)=>{const [px,py]=P(u,v,l);const oxy=(i+l)%3===0;x.fillStyle=oxy?'rgba(228,110,80,.55)':'rgba(190,220,235,.55)';x.beginPath();x.arc(px,py,oxy?1.5:2,0,7);x.fill()});
    }
    for(const o of ions){if(!still){o.l+=o.v*.003;if(o.l>L-1||o.l<0){o.v*=-1;o.l=Math.max(0,Math.min(L-1,o.l))}}
      const [px,py]=P(o.p[0],o.p[1],o.l);const g=x.createRadialGradient(px,py,0,px,py,10);g.addColorStop(0,'rgba(127,230,242,.6)');g.addColorStop(1,'rgba(127,230,242,0)');x.fillStyle=g;x.beginPath();x.arc(px,py,10,0,7);x.fill()}
  }
  function loop(ts){draw(ts);if(!still)requestAnimationFrame(loop)}
  const ro=new ResizeObserver(()=>{size();draw(performance.now())});ro.observe(c);size();requestAnimationFrame(loop);
}

/* Background only: a very faint periodic table along the foot of the home header, with a slow wave of light. */
function ptable(host){
  const c=document.createElement('canvas');c.className='ptable';c.setAttribute('aria-hidden','true');host.prepend(c);const x=c.getContext('2d');let W,H,dpr;
  const rows=['H,,,,,,,,,,,,,,,,,He','Li,Be,,,,,,,,,,,B,C,N,O,F,Ne','Na,Mg,,,,,,,,,,,Al,Si,P,S,Cl,Ar','K,Ca,Sc,Ti,V,Cr,Mn,Fe,Co,Ni,Cu,Zn,Ga,Ge,As,Se,Br,Kr','Rb,Sr,Y,Zr,Nb,Mo,Tc,Ru,Rh,Pd,Ag,Cd,In,Sn,Sb,Te,I,Xe','Cs,Ba,La,Hf,Ta,W,Re,Os,Ir,Pt,Au,Hg,Tl,Pb,Bi,Po,At,Rn','Fr,Ra,Ac,Rf,Db,Sg,Bh,Hs,Mt,Ds,Rg,Cn,Nh,Fl,Mc,Lv,Ts,Og'].map(r=>r.split(','));
  const mine=new Set(['Zn','O','Cu','Ni','Co','Fe','Mn','Na','C','N','B','F','V','S']);
  function size(){dpr=Math.min(devicePixelRatio||1,2);W=c.clientWidth;H=c.clientHeight;c.width=W*dpr;c.height=H*dpr;x.setTransform(dpr,0,0,dpr,0,0)}
  function draw(t){x.clearRect(0,0,W,H);const cw=Math.min(W/18.4,58),ch=cw,ox=(W-cw*18)/2,oy=H-ch*7-6;x.textAlign='center';x.textBaseline='middle';
    rows.forEach((r,i)=>r.forEach((el,j)=>{if(!el)return;const px=ox+j*cw,py=oy+i*ch,w=Math.max(0,Math.sin(t*.0006-j*.32-i*.2)),hi=mine.has(el);const al=(hi?.07:.03)+w*(hi?.09:.03);
      x.strokeStyle=hi?`rgba(228,110,80,${al+.03})`:`rgba(150,205,220,${al})`;x.lineWidth=1;x.strokeRect(px+2,py+2,cw-4,ch-4);
      x.fillStyle=hi?`rgba(240,170,150,${al+.05})`:`rgba(190,220,235,${al+.02})`;x.font=`600 ${Math.max(9,cw*.3)}px "Source Serif 4",serif`;x.fillText(el,px+cw/2,py+ch/2)}))}
  function loop(ts){draw(ts);if(!still)requestAnimationFrame(loop)}
  const ro=new ResizeObserver(()=>{size();draw(performance.now())});ro.observe(c);size();requestAnimationFrame(loop);
}

document.querySelectorAll('.cover').forEach(h=>{ptable(h);sheets(h,true)});
document.querySelectorAll('.ph').forEach(h=>sheets(h,false));

if(still||!('IntersectionObserver' in window))return;
const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}}),{rootMargin:'0px 0px -8% 0px'});
const go=()=>document.querySelectorAll('.band h2,.lead,.card,.tc,.st,.pc,.talks li,.news li,.recent li,.row,.tl li,.skl div').forEach((el,i)=>{if(el.classList.contains('rv'))return;el.classList.add('rv');el.style.transitionDelay=(i%4*70)+'ms';io.observe(el)});
go();setTimeout(go,300);
})();
