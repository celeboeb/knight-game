let pc,chan,guest=false
function leave(){chan?.close();pc?.close();pc=chan=null;guest=false;menu()}
function lobby(){state='lobby';show('<h2>Игра по сети</h2><p>Лучше всего работает в одной Wi-Fi сети. Создай приглашение и перешли ссылку другу. Он вернёт код ответа. Вставь его сюда. Для прямой связи устройства обмениваются сетевыми адресами.</p><button class="go" onclick="connectPeer(false)">Создать приглашение</button><p id="linkStatus"></p><textarea id="code" style="width:100%;height:62px" placeholder="Приглашение или ответ"></textarea><div class="row"><button onclick="copyCode()">Скопировать</button><button onclick="acceptPeer()">Принять</button><button onclick="leave()">Выйти</button></div>');if(location.hash.startsWith('#join='))$('code').value=location.hash.slice(6)}
async function copyCode(){try{await navigator.clipboard.writeText($('code').value);$('code').value='';$('linkStatus').textContent='Скопировано'}catch{$('code').select()}}
async function acceptPeer(){try{let desc=JSON.parse(atob($('code').value.trim().split('#join=').pop()));if(desc.type==='offer')return connectPeer(true,desc);if(desc.type==='answer'&&pc)await pc.setRemoteDescription(desc);else throw Error();$('linkStatus').textContent='Соединение…'}catch{$('linkStatus').textContent='Проверь код и повтори'}}
async function connectPeer(g,offer){try{guest=g;pc=new RTCPeerConnection({iceServers:[]});pc.onicecandidate=e=>{if(!e.candidate&&$('code')){$('code').value=(g?'':location.href.split('#')[0]+'#join=')+btoa(JSON.stringify(pc.localDescription));$('linkStatus').textContent=g?'Отправь ответ другу':'Отправь приглашение другу'}}
pc.onconnectionstatechange=()=>{if(pc?.connectionState==='failed'&&$('linkStatus'))$('linkStatus').textContent='Нет связи. Попробуйте одну Wi-Fi сеть.'}
if(g){pc.ondatachannel=e=>bind(e.channel);await pc.setRemoteDescription(offer);await pc.setLocalDescription(await pc.createAnswer())}
else{bind(pc.createDataChannel('spin'));await pc.setLocalDescription(await pc.createOffer())}
}catch{$('linkStatus').textContent='Соединение недоступно'}}
function send(o){if(chan?.readyState==='open'&&chan.bufferedAmount<64000)chan.send(JSON.stringify(o))}
function bind(ch){chan=ch;ch.onopen=()=>start(false,true);ch.onclose=()=>{if(chan===ch){guest=false;chan=null;menu()}}
ch.onmessage=e=>{try{let m=JSON.parse(e.data)
if(!guest){if(Number.isFinite(m.x)&&Number.isFinite(m.y)){pads[1].tx=cl(m.x,-.86,.86);pads[1].ty=cl(m.y,.09,1.45)}if(m.serve&&serv===1)serve();return}
if(![m.x,m.y,m.a,m.b,m.wait,m.serv,...m.ball].every(Number.isFinite)||m.ball.length!==8)return
Object.assign(pads[0],{x:m.x,y:m.y});Object.assign(pads[1],{x:pads[1].tx,y:pads[1].ty});pts=[m.a,m.b];wait=m.wait;serv=m.serv;msg.textContent=wait?'Подача · ты сверху':'';updateScore()
let [x,y,z,spin,hit,vy,b,roll]=m.ball;if(hit===1&&balls[0].hit!==1)pulse(.6,.65);Object.assign(balls[0],{x,y,z,spin,hit,vy,b,roll});if(m.end&&state==='play'){best=last=records;results()}
}catch{}}}
function syncPeer(){let q=balls[0];send(guest?{x:pads[1].tx,y:pads[1].ty}:{x:pads[0].x,y:pads[0].y,a:pts[0],b:pts[1],wait,serv,ball:[q.x,q.y,q.z,q.spin,q.hit,q.vy,q.b,q.roll||0],end:state!=='play'})}
if(location.hash.startsWith('#join=')){opt.mode=9;setTimeout(lobby,50)}
