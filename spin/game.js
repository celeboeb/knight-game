'use strict'
const $=s=>document.getElementById(s),C=$('court'),ctx=C.getContext('2d'),hud=$('hud'),ov=$('overlay'),panel=$('panel'),msg=$('msg'),score=$('score'),cl=(v,a,b)=>Math.max(a,Math.min(v,b)),rand=()=>Math.random()-.5,day=Math.floor(Date.now()/86400000)
const modes='Быстрая игра|Карьера|Чемпионат мира|Выживание|Длинный розыгрыш|Снайпер|Тренировка|Робот|Вдвоём|Онлайн|Испытание дня|Зеркало|Аркада|Пенсионерский'.split('|'),bots=['Джорджо','Кенджи','Ганс','Лукас','Луи','Артур','Несси'],themes='Midnight|Минимал|Неоновый Токио|Спорт|Ривьера|Нордик|Ретро|Орбита|Дзен|Клуб'.split('|'),cams='Спортивная|Сверху|От первого лица|Трансляция|Динамическая|Свободная'.split('|'),mods='Два мяча|Узкая ракетка|Узкий стол|Невидимка|Ветер|Луна|Хрупкий стол|Порталы|Огненный мяч|Бонусы|Смена сторон|Затмение|Один шанс'.split('|')
let opt={relaxPace:48,guide:true,pace:82,mode:0,bot:0,level:1,theme:0,mod:0,cam:0,wideCam:0,pitch:55,zoom:100,x:110,y:100,mass:35,spin:100,power:100,size:100,left:false,gyro:false,dual:false,land:false,auto:true,hap:75,sound:true,crowd:true,voice:false,steps:false,trail:true,slow:true,track:true,skin:0,ball:0,bat:0,coach:1,feed:100,curve:0,aim:0,target:5,mark:0},db={wins:0,rank:1000,stage:0,round:0,best:0,history:[],profiles:{}}
try{Object.assign(opt,JSON.parse(localStorage.spinOptions));Object.assign(db,JSON.parse(localStorage.spinData))}catch{}
const save=()=>{try{localStorage.spinOptions=JSON.stringify(opt);localStorage.spinData=JSON.stringify(db)}catch{}}
for(const name of ['contextmenu','selectstart','dragstart','touchstart','touchmove','gesturestart']){
 C.addEventListener(name,e=>{if(e.cancelable)e.preventDefault()},{passive:false})
}
C.draggable=false
let state='menu',pts=[0,0],balls=[],pads=[],stats,clock=0,wait=0,serv=0,records=[],best=[],last=[],review=0,angle=0,level=0,enemy=0,holes=[],width=.7625,bonus=0,mirror=1,goal=[0,.85],keys={},touch=new Map(),tilt=0,ac,video,turn=0
const is=i=>opt.mode===i,arc=i=>(is(12)&&opt.mod===i)||(is(10)&&day%13===i),wide=()=>innerWidth>innerHeight,camKey=()=>wide()?'wideCam':'cam',view=()=>opt[camKey()]
function show(html){hud.hidden=true;ov.hidden=false;panel.innerHTML=html;panel.scrollTop=0;touch.clear();keys={}}
function sel(k,t,items){return '<label>'+t+'<select onchange="opt[\''+k+'\']=+this.value;save();if(state===\'menu\')menu()">'+items.map((n,i)=>'<option '+(opt[k]===i?'selected':'')+' value="'+i+'">'+n+'</option>').join('')+'</select></label>'}
function range(k,t,a=0,b=200){return '<label>'+t+' <output>'+opt[k]+'</output><input type=range min="'+a+'" max="'+b+'" value="'+opt[k]+'" oninput="opt[\''+k+'\']=+value;previousElementSibling.value=value;save()"></label>'}
function check(k,t){return '<label>'+t+'<input type=checkbox '+(opt[k]?'checked':'')+' onchange="opt[\''+k+'\']=checked;save()"></label>'}
function menu(){state='menu';mirror=1;width=.7625;holes=[];pads=[pad(-1),pad(1)];balls=[ball(-1)];show('<small>SPIN 1.4 · '+db.rank+'</small><h1>SPIN<i>.</i></h1>'+sel('mode','Режим',modes)+(!is(13)&&!is(8)&&!is(9)?sel('level','Уровень',['Легко','Нормально','Сложно']):'')+(is(13)?'<p>Играем без лимита очков. Взмах вбок закручивает мяч, движение назад гасит удар.</p>'+range('relaxPace','Темп, %',30,70):is(12)?sel('mod','Правило',mods):is(1)?'<p>Этап '+(db.stage+1)+' · '+bots[db.stage]+'</p>':is(2)?'<p>¼ финала → ½ финала → Финал<br>Раунд '+(db.round+1)+' · '+bots[2+2*db.round]+'</p>':is(10)?'<p>Сегодня · '+mods[day%13]+' против '+bots[day%7]+'</p>':is(8)?'<p>Каждый управляет со своей половины экрана.</p>':is(9)?'<p>Прямое соединение по приглашению.</p>':is(7)?range('feed','Скорость',50,160)+range('curve','Вращение',-100,100)+sel('aim','Направление',['Случайно','Влево','По центру','Вправо']):sel('bot','Соперник',bots))+'<button class="go" onclick="start()">Играть  ↗</button>'+(is(13)?'':'<button style="width:100%;margin-top:8px;color:#bcfa69" onclick="opt.mode=13;save();start()">∞　Пенсионерский</button>')+'<div class="row"><button onclick="settings()">Настройки</button><button onclick="historyPage()">Прогресс</button><button onclick="full()">⛶ Экран</button></div><div class="row"><button onclick="help()">Как играть</button><a href="classic.html">Классика</a></div>')}
function help(){show('<h2>Как играть</h2><p>Ты у ближнего края. Веди пальцем или мышью в любом месте. Стрелки или WASD тоже работают. Для подачи коснись поля или нажми пробел.</p><p>Кольцо показывает отскок, бирюзовая скобка — где встретить мяч на линии ракетки. Совмести с ней середину ракетки. Центр отправляет мяч прямо, края — по сторонам. Удар вперёд ускоряет, назад — гасит. Взмах вбок закручивает мяч. Ближе к краю ракетки угол острее. При коротком мяче подойди к сетке.</p><p>Вдвоём — WASD у дальнего края, стрелки у ближнего. Второй палец меняет угол при включённом режиме. Геймпад — левый стик и A. ◈ меняет камеру.</p><button class="go" onclick="menu()">Понятно</button>')}
function settings(){state=state==='paused'?'options':'settings';show('<button class="go" onclick="done()">Готово</button><h2>Настройки</h2>'+sel('level','Уровень',['Легко','Нормально','Сложно'])+check('guide','Отскок и точка приёма')+(is(13)?range('relaxPace','Темп отдыха, %',30,70):range('pace','Темп, %',60,110)+range('target','До очков',3,21))+
'<details open><summary>Отдача и звук</summary>'+range('hap','Тактильность',0,100)+'<p>'+(window.webkit?.messageHandlers?.taptic?'Core Haptics':navigator.vibrate?'Вибрация устройства':'Для Taptic Engine на iPhone нужна версия для Xcode')+'</p><div class="row"><button onclick="pulse(.25,.3)">Гашение</button><button onclick="pulse(1,1)">Смеш</button></div>'+check('sound','Удары')+check('voice','Судья')+check('steps','Шаги')+check('crowd','Трибуны')+'</details><details><summary>Управление</summary>'+range('x','По X',30,250)+range('y','По Y',30,250)+range('mass','Инерция',0,100)+range('spin','Подкрутка')+range('power','Сила',40,180)+range('size','Размер',65,155)+check('left','Левша · зеркальная подрезка')+check('dual','Второй палец для угла')+check('gyro','Наклон телефона')+check('auto','Автоподача')+check('land','Горизонтально при полном экране')+[1,2].map(n=>'<div class="row"><button onclick="db.profiles['+n+']={...opt};save();this.textContent=\'Готово\'">Записать '+n+'</button><button onclick="loadProfile('+n+')">Профиль '+n+'</button></div>').join('')+'</details><details><summary>Вид и камера</summary>'+sel('theme','Арена',themes)+sel(camKey(),'Камера',cams)+range('pitch','Наклон',15,89)+range('zoom','Масштаб',65,135)+check('trail','След мяча')+check('track','Траектория в повторе')+check('slow','Автоповтор в конце матча')+'</details><details><summary>Инвентарь и тренер</summary>'+sel('bat','Накладка',['Универсал','Карбон · скорость','Каучук · вращение','Дерево · контроль'])+sel('skin','Ракетка',['Коралл','Лайм','Голубая','Сирень'])+sel('ball','Мяч',['Белый','Оранжевый','Лимонный'])+sel('mark','Эмблема',['S','★','◆','✦'])+sel('coach','Несси',['Профи','Дружеская','Язвительная','Без тормозов'])+'</details>')}
function loadProfile(n){let p=db.profiles[n];if(p)for(let k of 'x y mass spin power size left dual gyro auto land'.split(' '))opt[k]=p[k];save();let pauseMode=state==='options';if(pauseMode)state='paused';settings()}
async function done(){if(!opt.gyro)tilt=0;if(opt.gyro)try{await DeviceOrientationEvent.requestPermission?.()}catch{}if(state==='options')pause();else menu()}
addEventListener('deviceorientation',e=>{if(opt.gyro)tilt=cl((wide()?e.beta:e.gamma)/40,-1,1)})
async function full(){try{if(window.webkit?.messageHandlers?.taptic)return;if(document.fullscreenElement)return document.exitFullscreen();await document.documentElement.requestFullscreen();if(opt.land)await screen.orientation.lock('landscape')}catch{if(!document.fullscreenElement)alert('Для полного экрана на iPhone добавь игру на экран «Домой» через меню «Поделиться».')}}
function camera(){if(state==='playback'){zoom=zoom===1?1.65:1;return}opt[camKey()]=(view()+1)%cams.length;save();msg.textContent=cams[view()];setTimeout(()=>{if(msg.textContent===cams[view()])msg.textContent=''},1200)}
function pulse(v,s,n=1){let a=cl(v*opt.hap/100,0,1);if(!a)return;try{let h=window.webkit?.messageHandlers?.taptic;if(h)h.postMessage({a,s,n});else navigator.vibrate?.(Array.from({length:2*n-1},(_,i)=>i%2?34:Math.ceil(a*32/(1+i/3))))}catch{}}
function tone(f,d=.055,v=.12,x=0,type='sine'){if(!ac)return;let o=ac.createOscillator(),g=ac.createGain(),p=ac.createStereoPanner();p.pan.value=cl(x,-1,1);o.type=type;o.frequency.value=f;o.frequency.exponentialRampToValueAtTime(f*.52,ac.currentTime+d);g.gain.value=v;g.gain.exponentialRampToValueAtTime(.0001,ac.currentTime+d);o.connect(g).connect(p).connect(ac.destination);o.start();o.stop(ac.currentTime+d)}
function pad(side){return {side,x:0,y:side*1.22,tx:0,ty:side*1.22,vx:0,vy:0,r:.19,next:0}}
function ball(side){return {x:0,y:side*1.05,z:.22,vx:0,vy:0,vz:0,spin:0,roll:0,hit:side,b:0,path:[],phase:0}}
function start(rematch=false,linked=false){
if(opt.land&&!wide()&&!document.fullscreenElement&&document.documentElement.requestFullscreen)full()
try{ac??=new AudioContext();ac.resume()}catch{}
if(is(9)&&!linked)return lobby()
if(!rematch){enemy=is(1)?db.stage:is(2)?2+db.round*2:is(10)?day%7:opt.bot;level=opt.level}
pts=[0,0];clock=0;stats={hits:0,miss:0,max:0,spin:0,edge:0,long:0,land:[],reaction:[],serves:0,won:0,targets:0};best=[];last=[];turn=0;resetPoint();resume()}
function resetPoint(){serv=is(13)||is(7)?1:is(5)||is(6)?-1:Math.floor((pts[0]+pts[1])/2)%2?1:-1;wait=is(13)?1.7*opt.relaxPace/100:1.6;records=[];pads=[pad(-1),pad(1)];balls=[ball(serv)];if(arc(0))balls.push(ball(serv));holes=[];bonus=0;mirror=1;width=.7625;turn=0;goal=[rand()*1.08,.38+Math.random()*.78];msg.textContent=is(13)?'Спокойно, сейчас подам…':serv<0?'Твоя подача · коснись поля':'Подача соперника';updateScore()}
function updateScore(){score.textContent=is(13)?pts.join(' : ')+' · Серия '+turn:(is(5)?'◎ '+stats.targets+'   ':is(3)?'Ур. '+(level+1)+'   ':'')+pts.join('   :   ')}
function resume(){state='play';ov.hidden=true;hud.hidden=false}
function pause(){if(state==='playback'){finishReplay();return}state='paused';show('<h2>Пауза</h2><p>'+(is(13)?pts.join(' : ')+' · Лучшая серия '+stats.long:pts.join(' : '))+'</p><button class="go" onclick="resume()">Продолжить</button><div class="row"><button onclick="settings()">Настройки</button><button onclick="restart()">Заново</button><button onclick="leave()">Меню</button></div>')}
function restart(){if(is(9))leave();else start(true)}
function serve(){if(guest||!wait||state!=='play')return;wait=0;msg.textContent='';let p=pads[serv<0?0:1];balls.forEach((b,i)=>{b.x=p.x;b.y=p.y;b.z=.24;let dest=is(7)&&opt.aim?(opt.aim-2)*.48:rand()*.84;strike(b,p,true,i?.49:balls.length>1?-.49:serv>0?dest:undefined);if(is(7)){b.spin=opt.curve*.05;b.vy*=opt.feed/100;b.vx*=opt.feed/100;b.vz=launch(b,1.05)}})}
// world units metres, positive y towards far player
const gravity=()=>arc(5)?5.3:9.81
function launch(b,depth){let t=(Math.abs(b.y)+depth)/Math.abs(b.vy);return (.02-b.z)/t+gravity()*t/2}
function strike(b,p,serveShot=false,dest){
let human=p.side<0||is(8)||is(9),off=cl((b.x-p.x)/p.r,-1,1),push=-p.side*p.vy,cut=p.vx,bat=human?opt.bat:0,edge=Math.abs(off)>.8
let speed=cl((serveShot?3.45:3.85)+push*.72+(bat===1?.55:0)+(b.z>.31?.55:0),2.6,7.4)*(human?opt.power/100:1)
// Aim at a landing point. Offset steers, a deliberate swipe adds spin.
if(serveShot&&(is(8)||is(9))&&Math.abs(b.x)<.001&&Math.abs(cut)<.001)dest=.09*p.side;let target=dest??(human?b.x+off*.41+cl(cut*.058,-.23,.23)+tilt*.3:
  enemy===6?-.78*pads[0].x+rand()*.36:rand()*(enemy===3?1.28:.96))
if(is(13)){
 speed=human?3.45+cl(push*.36,-.75,.65):3.45
 target=human?cl(target,-.48,.48):cl(pads[0].x*.60+.24*Math.sin(turn*.93+clock*.37),-.46,.46)
}
target=cl(target,-width+.075,width-.075)
let depth=is(13)?(human?cl(.8+push*.15,.38,1.02):cl(Math.abs(pads[0].y)-.36,.40,.83)):cl(.84+push*.12+(enemy===4&&!human?-.24:0),.46,1.08)
b.hit=p.side;b.b=0;b.path=[]
let distance=Math.abs(b.y),span=distance+depth,g=gravity()
let netFraction=distance/span
let lift=.201-(b.z*(1-netFraction)+.02*netFraction)
let clearTime=Math.sqrt(Math.max(0,2*lift)/(g*Math.max(.001,netFraction*(1-netFraction))))
let flight=Math.max(span/cl(speed,2.7,6.6),clearTime)
b.vy=-p.side*span/flight
b.spin=cl(cut*(human?opt.spin/100:1)*(bat===2?1.15:.72)*(opt.left&&human?-1:1),-3.2,3.2)
if(is(13)&&!human)b.spin=0
let drift=b.spin*(flight/.68+(Math.exp(-.68*flight)-1)/(.68*.68))
b.vx=(target-b.x-drift)/flight
b.roll=is(13)&&!human?0:cl(push,-2.5,2.5);b.vz=launch(b,depth)+g/360
if(p.side<0&&!is(8)&&!is(9)&&!is(13)){
 const cpu=pads[1],tier=Math.min(2,level)
 const stretch=Math.abs(cpu.x-target)
 const pressure=cl((stretch-.25)*.12+Math.abs(b.spin)*.025+Math.max(0,speed-4)*.03,0,.19)
 const late=Math.random()<[.32,.19,.055][tier]+pressure
 cpu.next=clock+[.26,.205,.135][tier]+(late?.095:0)
 cpu.tx=cpu.x
 // One imperfect read per shot. A late defender tends to undershoot wide balls.
 const direction=Math.abs(target)>.15?-Math.sign(target):Math.sign(rand())
 cpu.bias=late?direction*(.28+Math.random()*.115):rand()*([.31,.23,.14][tier]+Math.min(.36,turn*.024))*(enemy===2?.82:1)
 cpu.readUntil=clock+flight*.84
}
b.phase=clock;if(p.side>0)stats.pending=clock;turn++;stats.long=Math.max(stats.long,turn)
if(is(13)){updateScore();if(human){const partner=pads[1]
 const difficulty=Math.abs(b.spin)*.075+Math.max(0,-push)*.06+Math.min(turn*.008,.14)
 const misread=Math.random()<Math.min(.59,.12+difficulty)
 partner.bias=misread?(.29+Math.random()*.09)*(target>0?-1:1):0
 partner.next=clock+.14
 partner.tx=partner.x}}
if(human){stats.hits++;stats.spin+=+(Math.abs(b.spin)>1);stats.edge+=+edge;stats.max=Math.max(stats.max,Math.hypot(b.vx,b.vy,b.vz)*3.6);if(!is(9)||p.side<0)pulse(edge?.65:cl(speed/6.5,.18,1),edge?1:push<-.5?.18:.65,edge?2:Math.abs(b.spin)>2?3:1)}
if(opt.sound){tone(edge?1050:push<-.5?295:510+speed*37,.072,.15,b.x);if(Math.abs(b.spin)>2)tone(1600,.1,.036,b.x,'triangle')}
}
function ai(p){let b=balls.find(b=>b.vy>0)||balls[0],me=pads[0];if(is(13)){
 if(clock<p.next)return
 p.next=clock+.105
 p.ty=b.vy>0&&b.b&&b.y<.56?.83:1.17
 if(b.vy<=0)p.tx=0
 else if(b.y<.68)p.tx=b.x+b.vx*Math.max(0,(p.ty-b.y)/b.vy)+rand()*.1+(p.bias||0)
 return
}
if(clock<p.next)return
let pressure=pts[0]>=opt.target-1?.05:0,fatigue=Math.min(.09,turn*.003),delay=cl(.14-level*.035+fatigue+pressure-(enemy===1?.04:0),.045,.28)
p.next=clock+delay
if(is(11)){p.tx=-me.x;p.ty=-me.y;return}
if(b.vy>0&&clock>p.readUntil&&p.tracked===b.phase)return
if(b.vy>0)p.tracked=b.phase
let t=b.vy>0?cl((1.17-b.y)/b.vy,0,.65):0
let error=(enemy===2?.1:.26)*Math.max(.35,1.3-level*.35)+pressure+fatigue
p.tx=b.vy>0?b.x+b.vx*t+b.spin*t*t*.4+(p.bias||0)+rand()*error*.5:0
p.ty=b.vy>0&&b.b&&b.y>.69?(enemy===1?.81:enemy===5?1.31:1.04):1.23
if(enemy===0&&b.y>.92)p.tx+=rand()*.21
if(enemy===6&&stats.land.length>2&&b.vy<0)p.tx=stats.land.slice(-5).reduce((a,v)=>a+v[0],0)/5
}
function move(p,dt,i){
let aiPad=i&&!is(8)&&!is(9);if(aiPad)ai(p);if(!is(13)&&!i&&stats.pending&&Math.hypot(p.tx-p.x,p.ty-p.y)>.035){stats.reaction.push((clock-stats.pending)*1000);stats.pending=0}
p.r=is(13)?(aiPad?.205:.26*opt.size/100):.19*(aiPad?1:opt.size/100*(is(8)||is(9)?1:level===0?1.18:level===1?1.08:1))*(arc(1)?Math.max(.42,1-turn*.04):1)*(bonus>clock?1.55:1)*(!aiPad&&opt.bat===3?1.12:1)
p.tx=cl(p.tx,-width+.035,width-.035);p.ty=p.side*cl(p.side*p.ty,.14,1.32)
let limit=is(13)?(aiPad?2.45:7):aiPad?Math.min(4,1.14+level*.39+(enemy===1?.45:0)):4.9,k=is(13)?(aiPad?14:32):aiPad?15:1/(.012+opt.mass*.001)
p.vx=cl((p.tx-p.x)*k,-limit,limit);p.vy=cl((p.ty-p.y)*k,-limit,limit)
p.x+=p.vx*dt;p.y+=p.vy*dt
if(opt.steps&&aiPad&&Math.abs(p.vx)>1&&Math.floor(clock*4)!==Math.floor((clock-dt)*4))tone(90,.12,.038,p.x)
}
function advance(b,dt,time){
 b.vx+=(b.spin+(arc(4)?Math.sin(time*4)*4:0))*dt
 b.spin*=1-.68*dt;b.vz-=gravity()*dt
 b.x+=b.vx*dt;b.y+=b.vy*dt;b.z+=b.vz*dt
}
function bounceBall(b){
 b.b++;b.z=.02;b.vz=-b.vz*.86;b.vx+=b.spin*.085
 b.vy*=cl(1+(b.roll||0)*.085,.74,1.2)
}
function forecast(ball,p){
 const b={...ball},path=[],dt=1/180
 let landing,meet
 for(let j=1;j<=270;j++){
  const prev=b.y
  advance(b,dt,clock+j*dt)
  if(prev*b.y<=0&&b.z<.174)break
  if(b.z<=.02&&b.vz<0){
   if(b.b||Math.abs(b.x)>width||Math.abs(b.y)>1.37||holes.some(h=>Math.hypot(b.x-h[0],b.y-h[1])<.115))break
   landing=[b.x,b.y];bounceBall(b);if(arc(7))b.x=-b.x
  }
  if(j%8===0)path.push([b.x,b.y])
  if(b.b&&p.side*(b.y-p.y)>=0&&b.z<=.52){meet=[b.x,p.y];break}
 }
 return {path,landing,meet}
}
function step(dt){
clock+=dt
if(guest){control(pads[1],dt,0);return}
control(pads[0],dt,0);if(is(8))control(pads[1],dt,1)
pads.forEach((p,i)=>move(p,dt,i))
if(wait){balls.forEach(b=>{let p=pads[serv<0?0:1];b.x=p.x;b.y=p.y;b.z=.24});if(opt.auto||serv>0&&!is(8)&&!is(9)){wait-=dt;if(wait<=0)serve()}return}
width=arc(2)?Math.max(.38,.7625-turn*.016):.7625
mirror=arc(10)&&turn%6>=3?-1:1
for(let b of balls){
let old=b.y;advance(b,dt,clock)
if(old*b.y<=0&&Math.abs(b.x)<width+.05&&b.z<.174){pulse(.24,.4,3);if(opt.sound)tone(145,.15,.11,b.x,'triangle');if(b.z<.146)return point(-b.hit);b.vy*=.48;b.vz=.62;b.z=.18}
if(b.z<=.02&&b.vz<0){
if(Math.abs(b.x)>width||Math.abs(b.y)>1.37||holes.some(h=>Math.hypot(b.x-h[0],b.y-h[1])<.115))return point(b.b?b.hit:-b.hit)
if(b.b)return point(b.hit)
if(b.y*b.hit>0)return point(-b.hit)
bounceBall(b)
if(!is(13)&&b.hit<0){stats.land.push([b.x,b.y]);if(is(5)&&Math.hypot(b.x-goal[0],b.y-goal[1])<.21){stats.targets++;goal=[rand()*1.04,.4+Math.random()*.77];updateScore();tone(1200)}}
stats.margin=Math.min(stats.margin??10,Math.abs(width-Math.abs(b.x)),Math.abs(1.37-Math.abs(b.y)));if(opt.sound)tone(380,.048,.095,b.x)
if(arc(6))holes.push([b.x,b.y]);if(arc(7))b.x=-b.x;if(arc(9)&&Math.abs(b.x)<.22)bonus=clock+3
}
let p=pads[b.hit<0?1:0]
if(b.b&&b.vy*b.hit<0&&Math.abs(b.y-p.y)<.10&&Math.abs(b.x-p.x)<p.r+.02&&b.z<.52){
 strike(b,p)
}
if(Math.abs(b.y)>1.62||Math.abs(b.x)>1.5)return point(b.b?b.hit:-b.hit)
}
}
function snapshot(){return {p:pads.map(({x,y,r,side})=>({x,y,r,side})),b:balls.map(({x,y,z,spin,hit,vy})=>({x,y,z,spin,hit,vy})),w:width}}
function point(side){
if(is(13)){
 pts[side<0?0:1]++
 const me=pads[0]
 resetPoint()
 pads[0]=me
 return
}
let k=side<0?0:1;pts[k]++;if(k)stats.miss++;if(serv<0){stats.serves++;if(!k)stats.won++}
if(!k)pulse(.6,.65,2);if(opt.crowd){for(let j=0;j<7;j++)tone(230+Math.random()*240,.35+Math.random()*.5,.014,rand(),'triangle')}
if(opt.voice&&window.speechSynthesis){let u=new SpeechSynthesisUtterance(pts.join(' — '));u.lang='ru-RU';speechSynthesis.speak(u)}
last=records;if(last.length>best.length)best=last;db.best=Math.max(db.best,turn)
if(is(3)&&!k)level++
let over=is(3)?k:is(4)||arc(12)?true:is(6)||is(7)?false:is(5)?stats.targets>=opt.target:Math.max(...pts)>=opt.target
if(!over){resetPoint();if(is(9))syncPeer();return}
updateScore();let win=!k||is(5);if(win)db.wins++;if(!is(8)&&!is(4))db.rank+=win?14:-9
if(is(1)&&win)db.stage=(enemy+1)%7;if(is(2))db.round=win?(db.round+1)%3:0
db.history.unshift([opt.mode,...pts,stats.long]);db.history.length=Math.min(20,db.history.length);save()
if(is(9))syncPeer()
if(opt.slow&&last.length>4)replay(false,false,true);else results()
}
function results(){
state='end';let s=stats,win=pts[0]>pts[1],hint=s.edge>s.hits*.24?'Чаще встречай мяч центром ракетки.':s.land.length&&Math.abs(s.land.reduce((a,b)=>a+b[0],0)/s.land.length)>.22?'Меняй направление, соперник уже ждёт в этом углу.':s.spin<s.hits*.15?'Попробуй взмах вбок в момент удара.':'Чередуй короткие удары со смешами.'
let cells=Array(12).fill(0);for(let [x,y] of s.land)cells[cl(2-Math.floor(y/1.37*3),0,2)*4+cl(Math.floor((x+.7625)/1.525*4),0,3)]++
show('<small>'+modes[opt.mode]+'</small><h2>'+pts.join(' : ')+' · '+(is(8)||is(9)?'Матч окончен':is(2)&&enemy===6&&win?'Чемпион!':is(5)?'Цели взяты':win?'Победа':'Матч окончен')+'</h2><button class="go" onclick="restart()">'+(is(9)?'Выйти':'Реванш')+'</button><div class="row"><button onclick="replay(true)">Лучший</button><button onclick="replay(false)">Последний</button><button onclick="leave()">Меню</button></div><p>Пик '+s.max.toFixed(1)+' км/ч · Серия '+s.long+'<br>Подкрутки '+s.spin+' · Краем '+s.edge+' · Потери '+s.miss+'<br>Ближайший отскок к краю '+(s.margin!=null?(s.margin*1000).toFixed(1)+' мм':'—')+'<br>Реакция '+(s.reaction.length?Math.round(s.reaction.reduce((a,b)=>a+b)/s.reaction.length)+' мс':'—')+'<br>На стол '+Math.round(s.land.length/Math.max(1,s.hits)*100)+'% · Свои подачи '+s.won+'/'+s.serves+' · '+Math.floor(clock/60)+':'+String(Math.floor(clock%60)).padStart(2,'0')+'</p><small>Карта попаданий</small><div class="grid">'+cells.map(v=>'<span style="background:rgba(143,240,74,'+(.07+.58*v/Math.max(1,...cells))+')">'+v+'</span>').join('')+'</div><p>Несси · '+['Рекомендация. ','Слушай, есть идея! ','Ну что, маэстро? ','Давай устроим им ад! '][opt.coach]+hint+'</p>'+(window.MediaRecorder&&C.captureStream?'<button onclick="replay(true,true)">Записать лучший розыгрыш</button>':'')+'<div id="clip"></div>')
}
function historyPage(){show('<small>Рейтинг '+db.rank+'</small><h2>'+db.wins+' побед · Серия '+db.best+'</h2><p>'+(db.wins?'★ Первая победа ':'')+(db.best>=10?'◆ Десять ударов ':'')+(db.wins>=10?'✦ Ветеран':'')+'</p><button class="go" onclick="menu()">Меню</button><p>'+db.history.map(([m,a,b,r])=>modes[m]+' · '+a+' : '+b+' · серия '+r).join('<br>')+'</p><div class="row"><button onclick="exportData()">Экспорт</button><button onclick="$(\'file\').click()">Импорт</button></div><input hidden type=file id="file" accept=".json" onchange="importData(this)">')}
function exportData(){let a=document.createElement('a');a.download='spin.json';a.href=URL.createObjectURL(new Blob([JSON.stringify(db)]));a.click()}
async function importData(f){try{let d=JSON.parse(await f.files[0].text());if(![d.rank,d.best,d.wins,d.stage,d.round].every(Number.isSafeInteger)||d.stage<0||d.stage>6||d.round<0||d.round>2||!d.history.every(r=>Array.isArray(r)&&r.length===4&&r.every(Number.isSafeInteger)))throw Error();for(let k of ['rank','best','wins','stage','round','history'])db[k]=d[k];save();historyPage()}catch{alert('Не удалось прочитать прогресс')}}
let film=[],autoReplay=false
function replay(long,record=false,auto=false){film=long?best:last;if(!film.length)return results();review=auto?Math.max(0,film.length-40):0;angle=0;zoom=1;autoReplay=auto;state='playback';ov.hidden=true;hud.hidden=false;msg.textContent='Повтор × 0,5 · веди для поворота'
if(record)try{let chunks=[],rec=new MediaRecorder(C.captureStream(30));video=rec;rec.ondataavailable=e=>chunks.push(e.data);rec.onstop=()=>{rec.stream.getTracks().forEach(t=>t.stop());let b=new Blob(chunks,{type:rec.mimeType}),a=document.createElement('a');a.href=URL.createObjectURL(b);a.download='spin.'+(b.type.includes('mp4')?'mp4':'webm');a.textContent='Сохранить видео';$('clip')?.append(a);let file=new File([b],a.download,{type:b.type});if(navigator.canShare?.({files:[file]})){let sh=document.createElement('button');sh.textContent='Поделиться';sh.onclick=()=>navigator.share({files:[file]});$('clip')?.append(sh)}};rec.start()}catch{alert('Запись недоступна')}}
function finishReplay(){zoom=1;if(video){video.stop();video=null}results()}
function control(p,dt,i){
let wasd=i||!is(8),a=wasd&&keys.KeyA,d=wasd&&keys.KeyD,w=wasd&&keys.KeyW,s=wasd&&keys.KeyS,g=navigator.getGamepads?.()[i]
p.tx+=dt*2.15*((+(!!d||!i&&!!keys.ArrowRight)-+(!!a||!i&&!!keys.ArrowLeft))+(Math.abs(g?.axes[0])>.15?g.axes[0]:0))*mirror
p.ty+=dt*2.15*((+(!!w||!i&&!!keys.ArrowUp)-+(!!s||!i&&!!keys.ArrowDown))-(Math.abs(g?.axes[1])>.15?g.axes[1]:0))*mirror
if(g?.buttons[0]?.pressed)serve()
}
addEventListener('keydown',e=>{keys[e.code]=1;if(state==='play'){if(e.code==='Escape')pause();if(e.code==='Space'){e.preventDefault();serve()}}})
addEventListener('keyup',e=>delete keys[e.code])
C.onpointerdown=e=>{C.setPointerCapture(e.pointerId);let i=guest?1:is(8)&&e.clientY<innerHeight/2?1:0;touch.set(e.pointerId,[e.clientX,e.clientY,i,opt.dual&&touch.size>0&&!is(8)]);if(state==='play'&&pads[i].side===serv){if(guest)send({serve:true});else serve()}}
C.onpointermove=e=>{let t=touch.get(e.pointerId),dx=e.clientX-(t?.[0]??e.clientX),dy=e.clientY-(t?.[1]??e.clientY);if(!t)return;t[0]=e.clientX;t[1]=e.clientY;if(state==='playback'){angle+=dx*.012;return}if(t[3]){tilt=cl(tilt+dx*.012,-1,1);return}let p=pads[t[2]],k=project(p.x,p.y,.115)[2]
p.tx+=dx/k*opt.x*.01*mirror;p.ty-=dy/k*opt.y*.012*mirror}
C.onpointercancel=C.onpointerup=e=>{if(touch.get(e.pointerId)?.[3])tilt=0;touch.delete(e.pointerId)}
document.addEventListener('visibilitychange',()=>{if(document.hidden&&state==='play')pause()})
