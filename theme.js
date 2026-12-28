(()=>{
const still=matchMedia('(prefers-reduced-motion: reduce)').matches;
function canvasIn(host,cls){const c=document.createElement('canvas');c.className=cls;c.setAttribute('aria-hidden','true');host.prepend(c);
  const x=c.getContext('2d');const st={c,x,W:0,H:0};
  st.size=()=>{const d=Math.min(devicePixelRatio||1,2);st.W=c.clientWidth;st.H=c.clientHeight;c.width=st.W*d;c.height=st.H*d;x.setTransform(d,0,0,d,0,0)};
  return st}
function run(st,draw){const loop=ts=>{draw(ts);if(!still)requestAnimationFrame(loop)};const ro=new ResizeObserver(()=>{st.size();draw(performance.now())});ro.observe(st.c);st.size();requestAnimationFrame(loop)}

/* Home header: three layered crystal sheets drifting slowly, with ions between them. */
function sheets(host){
  const st=canvasIn(host,'bgfx'),x=st.x;const R=7,L=3,pts=[];
  for(let q=-R;q<=R;q++)for(let r=-R;r<=R;r++){if(Math.abs(q+r)>R)continue;pts.push([q+r/2,r*Math.sqrt(3)/2])}
  const ions=[];for(let i=0;i<10;i++)ions.push({p:pts[(Math.random()*pts.length)|0],l:Math.random()*(L-1),v:(Math.random()*.5+.2)*(Math.random()<.5?1:-1)});
  run(st,t=>{const {W,H}=st;x.clearRect(0,0,W,H);
    const cx=W*.78,cy=H*.5,s=Math.min(W,H)*.055,gap=s*2.4,a=t*.00005,ca=Math.cos(a),sa=Math.sin(a);
    const P=(u,v,l)=>{const X=u*ca-v*sa,Y=u*sa+v*ca;return[cx+(X-Y)*s*1.15,cy+(X+Y)*s*.5-(l-1)*gap]};
    for(let l=0;l<L;l++){x.strokeStyle='rgba(150,205,220,.18)';x.lineWidth=.7;x.beginPath();
      for(const [u,v] of pts)for(const [du,dv] of [[1,0],[.5,.866],[-.5,.866]]){if(!pts.some(p=>Math.abs(p[0]-u-du)<.01&&Math.abs(p[1]-v-dv)<.01))continue;const A=P(u,v,l),B=P(u+du,v+dv,l);x.moveTo(A[0],A[1]);x.lineTo(B[0],B[1])}
      x.stroke();
      pts.forEach(([u,v],i)=>{const [px,py]=P(u,v,l);const o=(i+l)%3===0;x.fillStyle=o?'rgba(228,110,80,.55)':'rgba(190,220,235,.55)';x.beginPath();x.arc(px,py,o?1.5:2,0,7);x.fill()})}
    for(const o of ions){if(!still){o.l+=o.v*.003;if(o.l>L-1||o.l<0){o.v*=-1;o.l=Math.max(0,Math.min(L-1,o.l))}}
      const [px,py]=P(o.p[0],o.p[1],o.l);const g=x.createRadialGradient(px,py,0,px,py,10);g.addColorStop(0,'rgba(127,230,242,.6)');g.addColorStop(1,'rgba(127,230,242,0)');x.fillStyle=g;x.beginPath();x.arc(px,py,10,0,7);x.fill()}
  })}

/* Latest news: a 3D periodic table in a dark display panel. The 118 tiles move between the
   table, a helix and a sphere, turning slowly. */
function ptable(host){
  const wrap=document.createElement('div');wrap.className='pt3d';wrap.setAttribute('aria-hidden','true');host.appendChild(wrap);
  const st=canvasIn(wrap,'pt3dc'),x=st.x;
  const S='H He Li Be B C N O F Ne Na Mg Al Si P S Cl Ar K Ca Sc Ti V Cr Mn Fe Co Ni Cu Zn Ga Ge As Se Br Kr Rb Sr Y Zr Nb Mo Tc Ru Rh Pd Ag Cd In Sn Sb Te I Xe Cs Ba La Ce Pr Nd Pm Sm Eu Gd Tb Dy Ho Er Tm Yb Lu Hf Ta W Re Os Ir Pt Au Hg Tl Pb Bi Po At Rn Fr Ra Ac Th Pa U Np Pu Am Cm Bk Cf Es Fm Md No Lr Rf Db Sg Bh Hs Mt Ds Rg Cn Nh Fl Mc Lv Ts Og'.split(' ');
  const mine=new Set(['Zn','O','Cu','Ni','Co','Fe','Mn','Na','C','N','B','F','V','S']);
  function cell(z){ // [col,row] in the standard layout, f-block in rows 8 and 9
    if(z===1)return[0,0];if(z===2)return[17,0];
    const P=[[3,10,1],[11,18,2],[19,36,3],[37,54,4],[55,86,5],[87,118,6]];
    if(z>=57&&z<=71)return[z-57+2,8.4];if(z>=89&&z<=103)return[z-89+2,9.4];
    for(const [a,b,r] of P)if(z>=a&&z<=b){let k=z-a;if(r<=2)return[k<2?k:k+10,r];if(r<=4)return[k,r];if(k<2)return[k,r];return[k-14,r]}
  }
  const n=S.length,T=[],H=[],Sp=[];
  for(let i=0;i<n;i++){const [c,r]=cell(i+1);T.push([(c-8.5)*1.1,(r-4.7)*1.25,0]);
    const th=i*.175+Math.PI;H.push([Math.sin(th)*7,(i*.11)-6.5,Math.cos(th)*7]);
    const ph=Math.acos(-1+2*i/n),tt=Math.sqrt(n*Math.PI)*ph;Sp.push([7*Math.cos(tt)*Math.sin(ph),7*Math.cos(ph),7*Math.sin(tt)*Math.sin(ph)])}
  const shapes=[T,H,Sp,T],hold=2800,move=1700,cyc=hold+move;
  const ease=u=>u<.5?4*u*u*u:1-Math.pow(-2*u+2,3)/2;
  run(st,t=>{const {W,H:Hh}=st;x.clearRect(0,0,W,Hh);
    const tt=still?0:t,k=Math.floor(tt/cyc)%3,ph=(tt%cyc),u=ph<hold?0:ease((ph-hold)/move),A=shapes[k],B=shapes[k+1];
    const tableness=(k===0?1-u:0)+(k===2?u:0);
    const rot=(1-tableness)*(tt*.0004)+tableness*Math.sin(tt*.0004)*.25,tilt=.18;
    const sc=Math.min(W/23.5,Hh/15)*(1-.12*tableness),cx=W/2,cy=Hh/2,cr=Math.cos(rot),sr=Math.sin(rot),ct=Math.cos(tilt),stt=Math.sin(tilt);
    const items=[];
    for(let i=0;i<n;i++){const a=A[i],b=B[i];let X=a[0]+(b[0]-a[0])*u,Y=a[1]+(b[1]-a[1])*u,Z=a[2]+(b[2]-a[2])*u;
      const x1=X*cr+Z*sr,z1=-X*sr+Z*cr,y1=Y*ct-z1*stt,z2=Y*stt+z1*ct;const f=24/(24+z2);
      const face=tableness>.5?1:Math.max(.35,Math.abs(Math.cos(Math.atan2(x1,z1+.0001))));items.push({i,px:cx+x1*sc*f,py:cy+y1*sc*f,f,z:z2,face})}
    items.sort((a,b)=>b.z-a.z);
    x.textAlign='center';x.textBaseline='middle';
    for(const it of items){const w=sc*.95*it.f*it.face,h=sc*1.15*it.f,al=Math.max(.25,Math.min(1,.55+(-it.z)/14));const el=S[it.i],hi=mine.has(el);
      const hu=it.px/W;const c1=[Math.round(10+40*hu),Math.round(124+40*hu),Math.round(140+60*hu)];
      const g=x.createLinearGradient(it.px,it.py-h/2,it.px+w*.4,it.py+h/2);g.addColorStop(0,`rgba(${c1},${(hi?.75:.48)*al})`);g.addColorStop(1,`rgba(140,220,232,${(hi?.42:.24)*al})`);
      x.fillStyle=g;x.strokeStyle=`rgba(${c1},${.6*al})`;x.lineWidth=1;
      x.beginPath();x.roundRect?x.roundRect(it.px-w/2,it.py-h/2,w,h,2):x.rect(it.px-w/2,it.py-h/2,w,h);x.fill();x.stroke();
      if(h>9){x.fillStyle=`rgba(5,55,70,${.95*al})`;x.font=`600 ${Math.max(6,h*.42)}px "Source Serif 4",serif`;x.fillText(el,it.px,it.py+h*.06);
        if(h>18){x.font=`500 ${Math.max(5,h*.17)}px Inter,sans-serif`;x.fillStyle=`rgba(10,100,115,${.55*al})`;x.fillText(String(it.i+1),it.px-w*.28,it.py-h*.33)}}}
  })}

/* Page headers: one quiet charge-storage drawing per page, on the right, redrawn in a slow loop. */
function art(host,kind){
  const st=canvasIn(host,'bgfx'),x=st.x;
  const line=(al)=>`rgba(170,215,228,${al})`,acc=(al)=>`rgba(127,230,242,${al})`,hot=(al)=>`rgba(228,110,80,${al})`;
  function frame(X0,Y0,w,h){x.strokeStyle=line(.22);x.lineWidth=1;x.beginPath();x.moveTo(X0,Y0);x.lineTo(X0,Y0+h);x.lineTo(X0+w,Y0+h);x.stroke()}
  function partial(pts,f,style,lw){const n=Math.max(2,Math.floor(pts.length*f));x.strokeStyle=style;x.lineWidth=lw;x.beginPath();for(let i=0;i<n;i++){const [a,b]=pts[i];i?x.lineTo(a,b):x.moveTo(a,b)}x.stroke();return pts[n-1]}
  function dot(p,c){const g=x.createRadialGradient(p[0],p[1],0,p[0],p[1],9);g.addColorStop(0,c(.8));g.addColorStop(1,c(0));x.fillStyle=g;x.beginPath();x.arc(p[0],p[1],9,0,7);x.fill()}
  run(st,t=>{const {W,H}=st;x.clearRect(0,0,W,H);
    const X0=W*(W>760?.6:.15),w=W*(W>760?.32:.7),Y0=H*.2,h=H*.6,f=still?1:((t*.00011)%1.15);const prog=Math.min(1,f);
    if(kind==='About'){ // galvanostatic charge-discharge cycles
      frame(X0,Y0,w,h);const pts=[];const n=4;
      for(let i=0;i<=400;i++){const u=i/400*n,c=u%1,ch=c<.5,k=ch?c*2:(c-.5)*2;const v=ch?.22+.42*k+.12*(1-Math.exp(-k*18)):.76-.42*k-.12*(1-Math.exp(-k*18));pts.push([X0+i/400*w,Y0+h-v*h])}
      dot(partial(pts,prog,acc(.55),1.4),acc)}
    if(kind==='Research'){ // ions slipping between host layers
      const layers=5,gap=h/(layers);for(let l=0;l<layers;l++){const y=Y0+l*gap;x.strokeStyle=line(.25);x.lineWidth=1.2;x.beginPath();x.moveTo(X0,y);x.lineTo(X0+w,y);x.stroke();
        for(let k=0;k<=12;k++){x.fillStyle=(k+l)%3?line(.45):hot(.5);x.beginPath();x.arc(X0+k*w/12,y,2,0,7);x.fill()}}
      for(let l=0;l<layers-1;l++)for(let k=0;k<3;k++){const ph=((t*.0001+k/3+l*.17)%1);const u=ph<.5?ph*2:2-ph*2;const p=[X0+w*(1.08-u*(0.95-k*.15)),Y0+(l+.5)*gap];dot(p,acc);x.fillStyle='rgba(235,250,252,.9)';x.beginPath();x.arc(p[0],p[1],2.2,0,7);x.fill()}}
    if(kind==='Publications'){ // cyclic voltammograms at rising scan rates
      frame(X0,Y0,w,h);for(let s=1;s<=4;s++){const pts=[];const amp=s/4;
        for(let i=0;i<=240;i++){const th=i/240*Math.PI*2;const E=.5-.45*Math.cos(th);const dir=Math.sin(th)>=0?1:-1;const I=dir*(.06+.05*amp)+(dir>0?.22:-.2)*amp*Math.exp(-((E-(dir>0?.62:.52))**2)/.006)+.05*(E-.5);pts.push([X0+E*w,Y0+h/2-I*h])}
        const fp=Math.max(0,Math.min(1,f*1.6-(s-1)*.18));if(fp>0)partial(pts,fp,s===4?acc(.6):line(.16+s*.07),s===4?1.5:1.1)}}
    if(kind==='Activities'){ // impedance: Nyquist arc and diffusion tail
      frame(X0,Y0,w,h);const pts=[];const R0=.1,R=.5;
      for(let i=0;i<=200;i++){const a=Math.PI*(1-i/200);pts.push([X0+(R0+R/2+R/2*Math.cos(a))*w,Y0+h-(R/2*Math.sin(a))*w*.9])}
      for(let i=1;i<=80;i++){const u=i/80;pts.push([X0+(R0+R+u*.32)*w,Y0+h-u*.32*w*.9])}
      dot(partial(pts,prog,acc(.55),1.4),acc)}
    if(kind==='Contact'){ // a cell charging and discharging
      const bw=Math.min(w*.55,240),bh=bw*.46,bx=X0+(w-bw)/2,by=Y0+h/2-bh/2,ph=(t*.00013)%2,lvl=ph<1?ph:2-ph;
      x.strokeStyle=line(.4);x.lineWidth=1.5;x.strokeRect(bx,by,bw,bh);x.fillStyle=line(.4);x.fillRect(bx+bw,by+bh*.32,bw*.05,bh*.36);
      const seg=6;for(let i=0;i<seg;i++){const on=(i+1)/seg<=lvl+.001;x.fillStyle=on?acc(.35):line(.06);x.fillRect(bx+6+i*(bw-12)/seg,by+6,(bw-12)/seg-5,bh-12)}
      for(let k=0;k<4;k++){const u=((t*.0002+k/4)%1);const px=bx-40+u*30;x.fillStyle=ph<1?acc(.5*(1-u)):hot(.4*(1-u));x.beginPath();x.arc(ph<1?bx-12-u*40:bx+bw*1.05+12+u*40,by+bh/2,2.4,0,7);x.fill()}}
  })}

const page=(document.querySelector('nav a[aria-current=page]')||{}).textContent||'';
document.querySelectorAll('.cover').forEach(h=>sheets(h));
document.querySelectorAll('.ph').forEach(h=>art(h,page.trim()));
const news=document.getElementById('news');if(news)ptable(news);

if(still||!('IntersectionObserver' in window))return;
const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}}),{rootMargin:'0px 0px -8% 0px'});
const go=()=>document.querySelectorAll('.band h2,.lead,.card,.tc,.st,.pc,.talks li,.news li,.recent li,.row,.tl li,.skl div').forEach((el,i)=>{if(el.classList.contains('rv'))return;el.classList.add('rv');el.style.transitionDelay=(i%4*70)+'ms';io.observe(el)});
go();setTimeout(go,300);
})();
