const palettes=[
['#23374b','#070c15','#18556b','#0e3549'],['#e1e6ec','#8999a7','#416395','#204977'],['#311b50','#080820','#332685','#181846'],['#14374a','#0d1729','#0870bc','#014d96'],['#f7b380','#297e96','#198981','#185869'],['#bcb8ae','#77604c','#45616b','#203c4a'],['#18103d','#130a24','#3d2262','#291742'],['#070e2b','#030412','#393964','#14174b'],['#97b294','#273e37','#436d53','#224437'],['#44322b','#120f13','#265249','#11352f']]
let W,H,scale=200,center,sa,ca,rot,co,si,follow=0,zoom=1,now=0
function project(x,y,z=0){let a=x*co-y*si,b=x*si+y*co,k=scale/(1+(b*ca-z*sa)*.245);return [center+(a-follow)*k,H*.47-(b*sa+z*ca)*k,k]}
function poly(ps,color,stroke,l=1){ctx.beginPath();ps.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));if(color){ctx.closePath();ctx.fillStyle=color;ctx.fill()}if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=l;ctx.stroke()}}
function line(a,b,c,l=1){poly([project(...a),project(...b)],null,c,l)}
function oval(x,y,r,h,c){ctx.beginPath();ctx.ellipse(x,y,Math.abs(r),Math.abs(h),0,0,Math.PI*2);ctx.fillStyle=c;ctx.fill()}
function gradient(y,h,a,b){let g=ctx.createLinearGradient(0,y,0,h);g.addColorStop(0,a);g.addColorStop(1,b);return g}
function draw(){
W=innerWidth;H=innerHeight;let ratio=Math.min(2,devicePixelRatio);if(C.width!==Math.round(W*ratio)||C.height!==Math.round(H*ratio)){C.width=Math.round(W*ratio);C.height=Math.round(H*ratio);ctx.setTransform(ratio,0,0,ratio,0,0)}
let demo=!ov.hidden&&state!=='paused',rep=state==='playback',v=demo?0:view(),th=opt.theme,[a,b,c,d]=palettes[th],snap=rep?film[Math.floor(review)]:null,ps=snap?.p||pads,bs=snap?.b||balls,w=snap?.w||width
center=demo&&W>790?W*.696:W/2
let pitch=[53,89,24,44,48,opt.pitch][v]*Math.PI/180
sa=Math.sin(pitch);ca=Math.cos(pitch);rot=rep?angle:demo?-.22:v===3?.32:mirror<0?Math.PI:0;co=Math.cos(rot);si=Math.sin(rot)
follow=v===4?bs[0].x*.12:0
scale=Math.min(W*(demo&&W>790?.272:v===3?.31:.435),H*(v===2?.55:v===3?.266:.294))*(v===5?opt.zoom*.01:1)
if(demo&&W<601)scale*=.87
ctx.fillStyle=gradient(0,H,a,b);ctx.fillRect(0,0,W,H)
if(th===2||th===7||th===6){for(let j=1;j<145;j++)oval((j*373.47)%W,(j*j*137.1)%H,j%3*.56,1,'#ffffff75')}
if(th===4||th===7||th===8){oval(W*.81,H*.18,H*.087,H*.087,th===7?'#7186cd':'#fff4c8');for(let j=0;j<20&&th!==7;j++)oval(W*j/19,H*.4,W*.09,H*.08*(1+Math.sin(j*3.6)),th===4?'#22556566':'#25563c67')}
if(th===2||th===6)for(let i=0;i<32;i++){ctx.fillStyle='#ff5bd529';ctx.fillRect(0,H*.38+H*.001*i*i,W,1);poly([[W/2,H*.28],[W*(i-16)/5,H]],null,'#35d9ff30')}
if(th===5||th===9)for(let i=0;i<40;i++){ctx.fillStyle='#ffd99212';ctx.fillRect(i*64,0,2,H)}
ctx.save();if(rep&&zoom!==1){let q=bs[0],[u,v]=project(q.x,q.y,q.z);ctx.translate(W/2,H/2);ctx.scale(zoom,zoom);ctx.translate(-u,-v)}if(demo&&W<601)ctx.translate(0,-H*.19)
const corners=z=>[[-w,-1.37],[w,-1.37],[w,1.37],[-w,1.37]].map(p=>project(...p,z))
ctx.shadowBlur=44;ctx.shadowColor='#0009';poly(corners(-.1),'#030c16');ctx.shadowBlur=0
for(let j=0;j<4;j++){let k=(j+1)%4;poly([corners(0)[j],corners(0)[k],corners(-.09)[k],corners(-.09)[j]],j%2?'#203041':'#122130')}
let stripe=th===2?'#52edfa':'#f1ffff'
poly(corners(0),gradient(0,H,c,d),stripe,scale*.012);line([0,-1.37],[0,1.37],'#ffffffa6',scale*.005)
for(let h of holes){let [x,y,k]=project(...h);oval(x,y,k*.115,k*.115*sa,b)}
if(is(5)||arc(9)){let [x,y,k]=project(...(is(5)?goal:[0,.8]));for(let j=3;j;j--)oval(x,y,k*j*.07,k*j*.07*sa,j%2?'#ff814d':'white')}
for(let p of [...ps,...bs]){let [x,y,k]=project(p.x+(p.z||.06)*.06,p.y);oval(x,y,k*(p.r||.036),k*(p.r?.047:.021),'#00111e63')}
if(!demo&&!rep&&opt.guide&&!wait){
 for(const ball of bs){
  const receiver=ps[ball.hit<0?1:0],incoming=is(8)||receiver.side===(guest?1:-1)
  if(arc(3)&&Math.abs(ball.y)<.27)continue
  const {path,landing,meet}=forecast(ball,receiver)
  if(incoming)for(const pt of path){
   const [x,y,k]=project(...pt);oval(x,y,Math.max(1.3,k*.008),Math.max(1,k*.006),'#a6f9ff88')
  }
  if(landing){
   const [x,y,k]=project(...landing)
   ctx.beginPath();ctx.ellipse(x,y,k*.077,k*.077*sa,0,0,Math.PI*2)
   ctx.strokeStyle=incoming?'#bafa6b':'#ffffffae';ctx.lineWidth=2;ctx.stroke()
   oval(x,y,2,2,ctx.strokeStyle)
  }
  if(incoming&&meet){
   const [x,y,k]=project(...meet,.115),r=k*receiver.r
   const color=Math.abs(receiver.x-meet[0])<receiver.r*.86?'#bcff75':'#67edff'
   ctx.save();ctx.lineJoin='round'
   poly([[x-r,y-r*.56],[x-r,y-r*.85],[x+r,y-r*.85],[x+r,y-r*.56]],null,color,2.4)
   poly([[x-4,y-r*.85],[x+4,y-r*.85],[x,y-r*.85+5]],color)
   ctx.restore()
  }
 }
}
function paddle(p){
 const [x,y,k]=project(p.x,p.y,.115),r=p.r*k,near=p.side*co<0
 const hand=(opt.left?-1:1)*(near?1:-1)
 const rubber=p.side<0?['#ff503d','#b3f653','#46befa','#b28afe'][opt.skin]:'#34445a'
 ctx.save();ctx.translate(x,y)
 ctx.rotate(cl((p.vx||0)*.038+p.x*.095,-.23,.23)*co)
 // Handle joins the blade at its shoulder, angled towards the player's wrist.
 ctx.save();ctx.scale(hand,near?1:-1);ctx.rotate((hand>0?W-x:x)<r*2?1.18:.57)
 const grip=[ [.55,-.26],[1.04,-.16],[1.84,-.19],[1.94,-.13],[1.94,.13],[1.84,.19],[1.04,.16],[.55,.26] ].map(([u,v])=>[u*r,v*r])
 poly(grip,gradient(-.2*r,.2*r,'#f1ce95','#946041'),'#482c20',1)
 poly([[.96*r,-.09*r],[1.87*r,-.10*r],[1.87*r,.10*r],[.96*r,.09*r]],'#283648')
 poly([[1.02*r,0],[1.84*r,0]],null,'#d7c19a',r*.045)
 ctx.restore()
 const h=r*(.45+.26*ca)
 const sign=near?1:-1
 oval(0,sign*r*.12,r*1.025,h,'#101524')
 oval(0,sign*r*.078,r*1.02,h,'#f7cf92')
 oval(0,sign*r*.032,r*1.015,h,'#462d26')
 oval(0,0,r,h,gradient(-h,h,rubber,p.side<0?['#b51c21','#579023','#156198','#6949ad'][opt.skin]:'#0d1523'))
 ctx.beginPath();ctx.ellipse(0,0,r*.98,h*.97,0,Math.PI*1.05,Math.PI*1.9);ctx.strokeStyle='#ffffff64';ctx.lineWidth=1;ctx.stroke()
 ctx.fillStyle='#ffffffca';ctx.font='italic 800 '+r*.49+'px Arial';ctx.textAlign='center'
 ctx.fillText(['S','★','◆','✦'][opt.mark],0,r*.16)
 ctx.restore()
}
paddle(ps[co>0?1:0])
let n=w+.055;poly([project(-n,0),project(n,0),project(n,0,.152),project(-n,0,.152)],'#0a162ca6')
for(let i=-n;i<n;i+=.026)line([i,0],[i,0,.152],'#cce8ff42',.7)
for(let i=.02;i<.15;i+=.02)line([-n,0,i],[n,0,i],'#ffffff40',.7)
line([-n,0,.154],[n,0,.154],stripe,scale*.014)
for(let i of [-n,n])line([i,0,-.045],[i,0,.17],'#101823',scale*.028)
paddle(ps[co>0?0:1])
for(let [idx,q] of bs.entries()){
let z=demo?.34+Math.sin(now*2)*.08:q.z,x=demo?.26:q.x,y=demo?-.48:q.y
if(!demo&&arc(3)&&Math.abs(y)<.27)continue
let [u,t,k]=project(x,y,z),r=Math.max(5,k*(demo?.058:.036))*(now-q.phase<.05?1.12:1)
if(rep&&opt.track)poly(film.slice(Math.max(0,Math.floor(review)-48),Math.floor(review)+1).map(f=>f.b[idx]).filter(Boolean).map(e=>project(e.x,e.y,e.z)),null,'#f9ff9a99',2)
if(!rep&&!demo&&opt.trail&&q.vy){q.path??=[];q.path.push([x,y,z]);if(q.path.length>9)q.path.shift();q.path.forEach((v,i)=>{let [a,b]=project(...v);oval(a,b,r*i*.09,r*i*.09,'#ffffff20')})}
let color=arc(8)&&turn>=6?'#ff7335':['#fafbff','#ff9e38','#ffef44'][opt.ball]
ctx.shadowBlur=r;ctx.shadowColor=color;oval(u,t,r,r,color);ctx.shadowBlur=0
ctx.save();ctx.translate(u,t);ctx.rotate(now*(1+q.spin*4));oval(0,0,r*.16,r*.92,'#1428394a');ctx.restore();oval(u-r*.27,t-r*.32,r*.28,r*.23,'#ffffffc0')
}
ctx.restore();if(arc(11)&&!demo&&clock%5>4.65){ctx.fillStyle='#000e';ctx.fillRect(0,0,W,H)}
}
let prev=0,acc=0,sample=0
function frame(ms){
requestAnimationFrame(frame);let dt=Math.min(.05,(ms-prev)/1000);prev=ms;now=ms*.001
if(state==='play'){acc+=dt*(is(9)?1:is(13)?opt.relaxPace/100:opt.pace/100);while(acc>=1/180&&state==='play'){step(1/180);acc-=1/180}
sample+=dt;if(sample>=1/30){sample=0;if(!wait&&!is(13)){records.push(snapshot());if(records.length>1800)records.shift()}if(is(9))syncPeer()}}
else if(state==='playback'){review+=dt*15;if(review>=film.length)finishReplay()}
draw()}
