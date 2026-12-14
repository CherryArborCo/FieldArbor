/* ============================================================
   FieldArbor camera: shared by Quote, Lean and BTRA.
   Full-sensor photo with a stamp bar (tree/base, AEST/AEDT time, GPS, heading, tilt), lean lines,
   zoom and lens buttons, and gallery import with the same stamp.
   Looks come from theme.css (sections 3 to 6). The page decides where photos go:
     FieldCam.open({tag, count(), lean, onPhoto(blob, meta), onClose()})
     FieldCam.gallery(files, {tag, onPhoto(blob, meta)}) -> {n, bad}
     clean:true on either keeps the photo without the bar; burn() adds it at export (Tree Risk).
   ============================================================ */
(function(){
'use strict';
const $=s=>document.querySelector(s);
const MON=['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
const pad=n=>String(n).padStart(2,'0');
const toast=s=>{if(typeof window.toast==='function')window.toast(s)};
let HOST=null;
const st=document.createElement('style');st.textContent=`.cam{position:fixed;inset:0;z-index:40;background:#000;color:#fff;overflow:hidden}
.cam video{position:absolute;inset:0;width:100%;height:100%;object-fit:contain}
.cam canvas{position:absolute;left:0;top:0;width:100%;height:100%}
.cam .zoomrow{position:absolute;left:50%;transform:translateX(-50%);bottom:calc(128px + env(safe-area-inset-bottom,0px));display:flex;gap:6px;background:rgba(0,0,0,.35);border-radius:999px;padding:4px}
.cam .zbtn{min-width:46px;height:38px;border-radius:999px;border:0;background:transparent;color:#fff;font:600 14px var(--font-body);padding:0 10px}
.cam .zbtn.on{background:#fff;color:#111}
.cam #cmeta{cursor:pointer}
.cam .hud{position:absolute;left:0;right:0;top:0;padding:calc(12px + env(safe-area-inset-top,0px)) 16px 24px;background:linear-gradient(rgba(0,0,0,.6),transparent);display:flex;justify-content:space-between;gap:10px}
.cam .hud{padding-bottom:16px!important;background:linear-gradient(rgba(0,0,0,.45),transparent)!important}
.cam .tilt{background:rgba(0,0,0,var(--hud-bg,.35));border-radius:8px;padding:4px 8px;align-self:flex-start}
.cam .tilt b{display:inline;font:500 var(--hud-readout-size,14px)/1.2 var(--font-mono);margin-right:6px}
.cam .tilt span{font-size:var(--hud-label-size,11px)}
.cam .tilt.lv b{color:var(--lean-level-colour,#7DE3A6)}
.cam .meta{text-align:right;font:500 var(--hud-meta-size,10px)/1.5 var(--font-mono);white-space:nowrap;background:rgba(0,0,0,var(--hud-bg,.35));border-radius:8px;padding:4px 8px;align-self:flex-start}
.cam .camctl{position:absolute;left:0;right:0;bottom:0;padding:24px 16px calc(18px + env(safe-area-inset-bottom,0px));background:linear-gradient(transparent,rgba(0,0,0,.65));display:grid;grid-template-columns:minmax(0,1fr) auto minmax(0,1fr);align-items:center;gap:10px}
.cam .camctl .r{display:flex;gap:8px;justify-content:flex-end}
.cam .cbtn{white-space:nowrap;border:1px solid rgba(255,255,255,.55);background:rgba(0,0,0,.35);color:#fff;border-radius:999px;padding:10px 14px;font-size:15px;min-height:46px;justify-self:start}
.cam .cbtn.on{background:#fff;color:#000}
.cam .shutter{width:80px;height:80px;border-radius:50%;border:5px solid #fff;background:rgba(255,255,255,.2);transition:background .15s,box-shadow .15s}
.cam .shutter.ready{background:var(--cam-shutter-ready,var(--cherry));box-shadow:0 0 0 5px var(--cam-ready-ring,#7DE3A6)}
.cam .camcount{position:absolute;left:16px;top:calc(58px + env(safe-area-inset-top,0px));font:500 14px var(--font-mono);background:rgba(0,0,0,.5);padding:5px 11px;border-radius:999px}
.cam .leanstep{position:absolute;right:16px;bottom:calc(116px + env(safe-area-inset-bottom,0px));display:flex;align-items:center;gap:4px;background:rgba(30,42,59,.75);border:1px solid rgba(255,255,255,.25);border-radius:999px;padding:4px}
.cam .leanstep button{width:40px;height:40px;border-radius:50%;border:0;background:var(--cam-step-button,var(--cherry));color:#fff;font:500 22px/1 var(--font-body);display:grid;place-items:center}
.cam .leanstep button:active{background:var(--cherry2)}
.cam .leanstep b{min-width:46px;text-align:center;font:500 15px var(--font-mono);color:#fff}
.cam .camflash{position:absolute;inset:0;background:#fff;opacity:0;pointer-events:none}
.cam .cammsg{position:absolute;left:24px;right:24px;top:42%;text-align:center;font-size:16px;background:rgba(0,0,0,.6);padding:14px;border-radius:12px}`;document.head.insertBefore(st,document.head.firstChild);
document.body.insertAdjacentHTML('beforeend',`<div class="cam" id="cam" hidden>
<video id="vid" playsinline muted autoplay></video>
<canvas id="ov"></canvas>
<div class="hud"><div class="tilt" id="tilt"><b>—</b><span>Starting sensors…</span></div><div class="meta" id="cmeta" data-cam="gpsHelp"></div></div>
<div class="cammsg" id="cammsg" hidden></div>
<div class="camcount" id="camcount"></div>
<div class="zoomrow" id="zoomrow" hidden></div>
<div class="leanstep" id="leanstep" hidden><button data-cam="lstep" data-v="-1" aria-label="Smaller step">−</button><b id="lsv">5°</b><button data-cam="lstep" data-v="1" aria-label="Bigger step">+</button></div>
<div class="camctl"><button class="cbtn" data-cam="camClose">Done</button><button class="shutter" id="shutter" data-cam="snap" aria-label="Take photo"></button><div class="r"><button class="cbtn" id="bLines" data-cam="camLines">Lean</button><button class="cbtn" id="bAuto" data-cam="camAuto">Auto</button></div></div>
<div class="camflash" id="camflash"></div>
</div>`);
/* ---------- camera ---------- */
const vid=$('#vid'),ov=$('#ov'),rad=Math.PI/180;
const IOS=/iPhone|iPad|iPod/.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
const Cam={stream:null,geo:null,pos:null,roll:0,pitch:0,head:null,absSeen:false,hist:[],auto:false,lines:false,raf:0,got:false,opened:0,lastSnap:0,readySince:0,busy:false};
const norm=a=>((a+180)%360+360)%360-180;
const card=h=>['N','NE','E','SE','S','SW','W','NW'][Math.round(((h%360)+360)%360/45)%8];
function heading(al,be,ga){const x=(be||0)*rad,y=(ga||0)*rad,z=(al||0)*rad;const cX=Math.cos(x),cY=Math.cos(y),cZ=Math.cos(z),sX=Math.sin(x),sY=Math.sin(y),sZ=Math.sin(z);
const Vx=-cZ*sY-sZ*sX*cY,Vy=-sZ*sY+cZ*sX*cY;return (Math.atan2(Vx,Vy)/rad+360)%360}
function onMotion(e){const g=e.accelerationIncludingGravity;if(!g||g.x==null||g.y==null)return;const s=IOS?-1:1;const ax=g.x*s,ay=g.y*s,az=(g.z||0)*s;
const so=(screen.orientation&&screen.orientation.angle)||(+window.orientation||0);const r=norm(Math.atan2(-ax,ay)/rad+so);
/* time-based smoothing: --lean-smoothing seconds in theme.css (higher = steadier, slower) */
const n=performance.now(),dt=Math.min(.5,Math.max(0,(n-(Cam.lastM||n))/1000));Cam.lastM=n;const k=1-Math.exp(-dt/Math.max(.02,STY.smooth));
const pt=-Math.atan2(az,Math.hypot(ax,ay))/rad;
if(!Cam.got){Cam.roll=r;Cam.pitch=pt;Cam.got=true}else{Cam.roll=norm(Cam.roll+norm(r-Cam.roll)*k);Cam.pitch+=(pt-Cam.pitch)*k}Cam.hist.push([n,Cam.roll]);while(Cam.hist.length&&n-Cam.hist[0][0]>700)Cam.hist.shift()}
function onAbs(e){if(e.alpha==null)return;Cam.absSeen=true;Cam.head=heading(e.alpha,e.beta,e.gamma)}
function onRel(e){if(e.webkitCompassHeading!=null&&e.webkitCompassHeading>=0)Cam.head=e.webkitCompassHeading;else if(e.absolute&&!Cam.absSeen&&e.alpha!=null)Cam.head=heading(e.alpha,e.beta,e.gamma)}
function steady(){const h=Cam.hist;if(h.length<5)return false;let lo=1e9,hi=-1e9;h.forEach(p=>{lo=Math.min(lo,p[1]);hi=Math.max(hi,p[1])});return hi-lo<0.5}
function camMsg(s){const m=$('#cammsg');m.textContent=s;m.hidden=false}
function camCount(){$('#camcount').textContent=HOST&&HOST.count?HOST.count():''}
/* GPS: watch with high accuracy; if that times out or fails, also try a quick network fix. Errors are shown in the camera. */
function startGeo(){Cam.gerr=null;if(!('geolocation' in navigator)){Cam.gerr='none';return}
const ok=p=>{Cam.pos=p.coords;Cam.gerr=null},bad=e=>{if(!Cam.pos)Cam.gerr=e.code;if(e.code!==1&&!Cam.pos)navigator.geolocation.getCurrentPosition(ok,()=>{},{enableHighAccuracy:false,timeout:20000,maximumAge:120000})};
try{if(navigator.permissions)navigator.permissions.query({name:'geolocation'}).then(s=>{if(s.state==='denied')Cam.gerr=1;s.onchange=()=>{if(s.state==='granted'&&!$('#cam').hidden){Cam.gerr=null;restartGeo()}}}).catch(()=>{})}catch(e){}
Cam.geo=navigator.geolocation.watchPosition(ok,bad,{enableHighAccuracy:true,maximumAge:10000,timeout:25000})}
function restartGeo(){if(Cam.geo!=null)navigator.geolocation.clearWatch(Cam.geo);startGeo()}
function gpsText(){const p=Cam.pos;if(p)return `${p.latitude.toFixed(5)}, ${p.longitude.toFixed(5)}<br>±${Math.round(p.accuracy)} m`;
if(Cam.gerr===1)return 'GPS blocked:<br>tap here for help';if(Cam.gerr==='none')return 'No GPS on this device';if(Cam.gerr===2)return 'GPS unavailable:<br>is Location on?';
return 'GPS searching…'+(Cam.gerr===3?'<br>try moving outside':'<br>tap to retry')}
/* camera stream: full sensor (4:3) so 1x shows the whole view; zoom buttons where the phone allows; lens switch where it has several rear cameras */
function stopStream(){if(Cam.stream)Cam.stream.getTracks().forEach(t=>t.stop());Cam.stream=null;vid.srcObject=null}
async function startStream(){stopStream();const v={width:{ideal:4032},height:{ideal:3024},aspectRatio:{ideal:4/3},zoom:true};
if(Cam.lens&&Cam.lenses&&Cam.lenses[Cam.lens-1])v.deviceId={exact:Cam.lenses[Cam.lens-1]};else v.facingMode={ideal:'environment'};
try{Cam.stream=await navigator.mediaDevices.getUserMedia({audio:false,video:v})}catch(e){delete v.zoom;delete v.aspectRatio;Cam.stream=await navigator.mediaDevices.getUserMedia({audio:false,video:v})}
vid.srcObject=Cam.stream;await vid.play();
try{const ds=await navigator.mediaDevices.enumerateDevices();const back=ds.filter(d=>d.kind==='videoinput'&&!/front|user|facing front/i.test(d.label));Cam.lenses=back.map(d=>d.deviceId).filter(Boolean)}catch(e){Cam.lenses=[]}
zoomUI()}
function camTrack(){return Cam.stream&&Cam.stream.getVideoTracks()[0]}
function zoomUI(){const tr=camTrack(),row=$('#zoomrow');let html='';
const cap=tr&&tr.getCapabilities?(tr.getCapabilities().zoom||null):null;Cam.zcap=cap;
if(cap&&cap.max>cap.min){const zs=[.5,1,2,3,5].filter(z=>z>=cap.min-.01&&z<=cap.max+.01);let cur=+(tr.getSettings().zoom||1);
if(!zs.includes(1)&&cap.min<=1&&cap.max>=1)zs.unshift(1);if(Cam.zoom==null){Cam.zoom=zs.includes(1)?1:zs[0];setZoom(Cam.zoom)}cur=Cam.zoom;
html+=zs.map(z=>`<button class="zbtn${Math.abs(z-cur)<.05?' on':''}" data-cam="zoom" data-v="${z}">${z===.5?'.5':z}×</button>`).join('')}
if(Cam.lenses&&Cam.lenses.length>1&&!(cap&&cap.min<1))html+=`<button class="zbtn" data-cam="lens">Lens ${Cam.lens||1}/${Cam.lenses.length}</button>`;
row.innerHTML=html;row.hidden=!html}
function setZoom(z){const tr=camTrack();if(!tr||!tr.applyConstraints)return;Cam.zoom=z;tr.applyConstraints({advanced:[{zoom:z}]}).catch(()=>{});
$('#zoomrow').querySelectorAll('[data-cam=zoom]').forEach(b=>b.classList.toggle('on',Math.abs(+b.dataset.v-z)<.05))}
/* line the overlay up with the picture area (the preview is letterboxed so it shows the full photo) */
function fitOverlay(){const vw=vid.videoWidth,vh=vid.videoHeight,box=$('#cam');if(!vw||!vh)return;const cw=box.clientWidth,ch=box.clientHeight,sc=Math.min(cw/vw,ch/vh),w=vw*sc,h=vh*sc,l=(cw-w)/2,t=(ch-h)/2;
const k=`${l|0},${t|0},${w|0},${h|0}`;if(ov._k===k)return;ov._k=k;Object.assign(ov.style,{left:l+'px',top:t+'px',width:w+'px',height:h+'px'})}
function gpsHelp(){if(Cam.gerr===1){camMsg('Location is blocked for this site. In Chrome: ⋮ → Settings → Site settings → Location. Find cherryarborco.github.io under Blocked and set it to Allow. If you use the home-screen app: long-press its icon → App info → Permissions → Location → Allow. Then close and reopen the camera.');const m=$('#cammsg');m.onclick=()=>{m.hidden=true};return}
$('#cammsg').hidden=true;restartGeo();toast('Retrying GPS…')}

/* ---------- gallery photos: read date, GPS and heading saved in the photo, then stamp it like a camera photo ---------- */
function exifRead(buf){const v=new DataView(buf);if(v.byteLength<4||v.getUint16(0)!==0xFFD8)return{};let o=2;
while(o<v.byteLength-10){const mk=v.getUint16(o),len=v.getUint16(o+2);if(mk===0xFFE1&&v.getUint32(o+4)===0x45786966)return exifTiff(v,o+10);if((mk&0xFF00)!==0xFF00||mk===0xFFDA)break;o+=2+len}return{}}
function exifTiff(v,t){const le=v.getUint16(t)===0x4949,u16=p=>v.getUint16(p,le),u32=p=>v.getUint32(p,le),SZ={1:1,2:1,3:2,4:4,5:8,7:1,9:4,10:8};
const ifd=off=>{const m={};if(off<=0||off+2>v.byteLength)return m;const n=u16(off);for(let i=0;i<n;i++){const e=off+2+i*12;if(e+12>v.byteLength)break;const tag=u16(e),type=u16(e+2),cnt=u32(e+4),bytes=(SZ[type]||1)*cnt;m[tag]={type,cnt,vo:bytes<=4?e+8:t+u32(e+8)}}return m};
const asc=en=>{if(!en)return'';let s='';for(let i=0;i<en.cnt;i++){const c=v.getUint8(en.vo+i);if(!c)break;s+=String.fromCharCode(c)}return s.trim()};
const rat=(en,i=0)=>{if(!en)return NaN;const a=u32(en.vo+i*8),b=u32(en.vo+i*8+4);return b?a/b:NaN};
const lng=en=>en?(en.type===3?u16(en.vo):u32(en.vo)):0;
const i0=ifd(t+u32(t+4)),ex=i0[0x8769]?ifd(t+lng(i0[0x8769])):{},gp=i0[0x8825]?ifd(t+lng(i0[0x8825])):{};const r={};
const dt=asc(ex[0x9003])||asc(i0[0x0132]),off=asc(ex[0x9011]);
const m=dt.match(/^(\d{4}):(\d{2}):(\d{2}) (\d{2}):(\d{2}):(\d{2})/);if(m){r.wall=`${m[3]} ${MON[+m[2]-1]} ${m[1]} ${m[4]}:${m[5]}:${m[6]}`;
if(/^[+-]\d{2}:\d{2}$/.test(off)){const d=new Date(`${m[1]}-${m[2]}-${m[3]}T${m[4]}:${m[5]}:${m[6]}${off}`);if(!isNaN(d))r.date=d}}
const dms=en=>rat(en,0)+rat(en,1)/60+rat(en,2)/3600;
if(gp[2]&&gp[4]){let la=dms(gp[2]),lo=dms(gp[4]);if(asc(gp[1])==='S')la=-la;if(asc(gp[3])==='W')lo=-lo;if(isFinite(la)&&isFinite(lo)&&(la||lo)){r.lat=la;r.lon=lo}}
if(gp[0x11]){const h=rat(gp[0x11]);if(isFinite(h)){r.head=h;r.headRef=asc(gp[0x10])==='T'?'T':'M'}}
return r}
async function openCam(opts){HOST=opts||{};STY=readStyle();if(HOST.lean)Cam.lines=true;$('#bLines').classList.toggle('on',Cam.lines);$('#cam').hidden=false;$('#leanstep').hidden=!Cam.lines||STY.mode!=='fan';$('#bAuto').hidden=centreOn();$('#lsv').textContent=leanStep()+'°';$('#cammsg').hidden=true;Object.assign(Cam,{zoom:null,got:false,lastM:0,hist:[],head:null,absSeen:false,readySince:0,opened:performance.now()});
try{if(window.DeviceMotionEvent&&typeof DeviceMotionEvent.requestPermission==='function')await DeviceMotionEvent.requestPermission();if(window.DeviceOrientationEvent&&typeof DeviceOrientationEvent.requestPermission==='function')await DeviceOrientationEvent.requestPermission()}catch(e){}
addEventListener('devicemotion',onMotion);addEventListener('deviceorientationabsolute',onAbs);addEventListener('deviceorientation',onRel);
startGeo();
if('wakeLock' in navigator)navigator.wakeLock.request('screen').then(l=>{Cam.lock=l}).catch(()=>{});
camCount();cancelAnimationFrame(Cam.raf);Cam.raf=requestAnimationFrame(loop);
try{if(!navigator.mediaDevices||!navigator.mediaDevices.getUserMedia)throw new Error('insecure');
await startStream()}
catch(e){camMsg(location.protocol==='https:'?'Camera blocked. Allow camera access for this site in the browser settings, then try again.':'The camera needs this page opened over https, for example from GitHub Pages.')}}
function closeCam(){stopStream();$('#zoomrow').hidden=true;
if(Cam.geo!=null&&navigator.geolocation)navigator.geolocation.clearWatch(Cam.geo);Cam.geo=null;
removeEventListener('devicemotion',onMotion);removeEventListener('deviceorientationabsolute',onAbs);removeEventListener('deviceorientation',onRel);
if(Cam.lock){Cam.lock.release().catch(()=>{});Cam.lock=null}
cancelAnimationFrame(Cam.raf);$('#cam').hidden=true;const h=HOST;HOST=null;if(h&&h.onClose)h.onClose()}
function seg(x,x1,y1,x2,y2,c,w,d){x.beginPath();x.setLineDash(d);x.strokeStyle=c;x.lineWidth=w;x.moveTo(x1,y1);x.lineTo(x2,y2);x.stroke();x.setLineDash([])}
function label(x,s,px,py,fs,col,edge){if(edge){x.lineWidth=fs*.3;x.strokeStyle=edge;x.strokeText(s,px,py)}x.fillStyle=col;x.fillText(s,px,py)}
/* Lean line look comes from theme.css (read each time the camera opens) */
function readStyle(){const cs=getComputedStyle(document.documentElement),g=(n,d)=>{const v=cs.getPropertyValue(n).trim();return v||d},num=(n,d)=>{const v=parseFloat(g(n,''));return isFinite(v)?v:d};
return{smooth:Math.min(2,Math.max(0,num('--lean-smoothing',.35))),lw:num('--lean-line-width',1),fs:num('--lean-label-size',10),step:Math.min(15,Math.max(1,Math.round(num('--lean-step',5)))),count:Math.min(6,Math.max(1,Math.round(num('--lean-count',3)))),origin:Math.min(.98,Math.max(.1,num('--lean-origin',.8))),bar:Math.max(0,num('--lean-crossbar',.08)),
guide:g('--lean-guide-colour','#FF3B30'),truth:g('--lean-true-colour','#FFFFFF'),level:g('--lean-level-colour','#34C759'),labelCol:g('--lean-label-colour','#FFFFFF'),
trueW:Math.max(.5,num('--lean-true-width',1.8)),dash:Math.max(0,num('--lean-dash',4)),len:Math.min(1.5,Math.max(.1,num('--lean-length',.5))),edge:Math.min(1,Math.max(0,num('--lean-outline',0))),labelW:/bold|7|8|9/.test(g('--lean-label-weight','700'))?700:500,
mode:/fan/i.test(g('--lean-style','centre'))?'fan':'centre',centreCol:g('--lean-centre-colour','#FFFFFF'),centreW:Math.max(.5,num('--lean-centre-width',2)),
roSize:Math.max(16,num('--lean-readout-size',56)),roSub:Math.max(8,num('--lean-readout-sub-size',16)),roCol:g('--lean-readout-colour','#FFFFFF'),roEdge:g('--lean-readout-outline','#2C3E5A'),roEdgeW:Math.max(0,num('--lean-readout-outline-width',5)),roPos:Math.min(.92,Math.max(.08,num('--lean-readout-position',.8))),
stampBg:g('--stamp-bg','#1E2A3B'),stampAccent:g('--stamp-accent','#E8736A'),stampText:g('--stamp-text','#FFFFFF'),stampSize:Math.min(2,Math.max(.6,num('--stamp-size',1)))}}
let STY=readStyle();
/* Lean step: the phone's own choice (camera − +) wins over theme.css */
const leanStep=()=>{let v=0;try{v=+JSON.parse(localStorage.getItem('afq-leanstep')||'0')}catch(e){}return v>=1&&v<=15?v:STY.step};
/* solid colours by default; an optional dark edge (--lean-outline) and dashes (--lean-dash) come from theme.css */
function drawFan(x,W,H,roll,k,lv){const s=STY,lw=s.lw*k,cx=W/2,oy=H*s.origin,R=H*s.len,edge=s.edge>0?`rgba(0,0,0,${s.edge})`:'';x.save();x.lineCap='round';
const fs=Math.max(8,s.fs*k);x.font=`${s.labelW} ${fs}px "DM Sans",system-ui,sans-serif`;x.textAlign='center';x.textBaseline='middle';
const dash=s.dash>0?[lw*s.dash,lw*s.dash*.8]:[],line=(x1,y1,x2,y2,c,w,d)=>{if(edge)seg(x,x1,y1,x2,y2,edge,w+lw*1.6,d);seg(x,x1,y1,x2,y2,c,w,d)};
const st=leanStep(),angles=Array.from({length:s.count},(_,i)=>(i+1)*st).filter(a=>a<80),mx=Math.max(...angles);
angles.forEach(a0=>[-a0,a0].forEach(a=>{const t=(a-roll)*rad;line(cx,oy,cx+Math.sin(t)*R,oy-Math.cos(t)*R,s.guide,lw,dash);const d=R*(.62+a0/mx*.3);label(x,a0+'°',cx+Math.sin(t)*d,oy-Math.cos(t)*d,fs,s.labelCol,edge)}));
const t=-roll*rad,ux=Math.sin(t),uy=-Math.cos(t),px=Math.cos(t),py=Math.sin(t),col=lv?s.level:s.truth,below=Math.min(H*.12,(H-oy)*.9),tw=lw*s.trueW;
line(cx-ux*below,oy-uy*below,cx+ux*R,oy+uy*R,col,tw,[]);
const hw=Math.min(W,H)*s.bar;if(hw>0)line(cx-px*hw,oy-py*hw,cx+px*hw,oy+py*hw,col,tw,[]);
x.restore()}
/* lean from the phone's tilt: line the centre line up with the trunk. Tilted right = leaning right = 90° clockwise from where the camera faces */
function leanInfo(roll,head){const a=Math.abs(roll),side=a<.3?'plumb':(roll>0?'right':'left'),dir=side!=='plumb'&&head!=null?((head+(roll>0?90:-90))%360+360)%360:null;
return{deg:+a.toFixed(1),side,dir,text:side==='plumb'?'Plumb':`Leaning ${side}${dir!=null?` · towards ${card(dir)} (${Math.round(dir)}°M)`:''}`}}
function drawCentre(x,W,H,roll,k){const s=STY;x.save();seg(x,W/2,0,W/2,H,s.centreCol,s.centreW*k,[]);
if(Cam.got){const li=leanInfo(roll,Cam.head),y=H*s.roPos,big=s.roSize*k,sub=s.roSub*k;x.textAlign='center';x.textBaseline='middle';x.lineJoin='round';
const txt=(t,sz,yy)=>{x.font=`800 ${sz}px "DM Sans",system-ui,sans-serif`;if(s.roEdgeW>0){x.lineWidth=s.roEdgeW*k*(sz/big)**.5;x.strokeStyle=s.roEdge;x.strokeText(t,W/2,yy)}x.fillStyle=s.roCol;x.fillText(t,W/2,yy)};
txt(li.deg.toFixed(1)+'°',big,y);txt(li.text,sub,y+big*.62+sub*.2)}
x.restore()}
function drawLines(x,W,H,roll,k,lv){if(STY.mode==='fan')drawFan(x,W,H,roll,k,lv);else drawCentre(x,W,H,roll,k)}
const centreOn=()=>Cam.lines&&STY.mode!=='fan';
function hud(lv,st){$('#tilt').hidden=centreOn();const t=$('#tilt');let big,small;
if(!Cam.got){big='—';small=performance.now()-Cam.opened>2500?'No tilt sensor':'Starting sensors…'}
else{big=Math.abs(Cam.roll).toFixed(1)+'°';small=lv?(st?'Level · steady':'Level · hold steady'):(Cam.roll>0?'Rotate left':'Rotate right');if(Math.abs(Cam.pitch)>8)small+=` · pointing ${Cam.pitch>0?'up':'down'} ${Math.round(Math.abs(Cam.pitch))}°`}
const h=`<b>${big}</b><span>${small}</span>`;if(t._h!==h){t.innerHTML=h;t._h=h}t.classList.toggle('lv',lv&&Cam.got);
const m=$('#cmeta'),hd=Cam.head!=null?`${Math.round(Cam.head)}°M ${card(Cam.head)}`:'Hdg —',mh=`${gpsText()} · ${hd}`;if(m._h!==mh){m.innerHTML=mh;m._h=mh}}
function loop(){Cam.raf=requestAnimationFrame(loop);fitOverlay();const w=ov.clientWidth,h=ov.clientHeight,dpr=Math.min(2,devicePixelRatio||1);
if(ov.width!==Math.round(w*dpr)||ov.height!==Math.round(h*dpr)){ov.width=Math.round(w*dpr);ov.height=Math.round(h*dpr)}
const x=ov.getContext('2d');x.setTransform(dpr,0,0,dpr,0,0);x.clearRect(0,0,w,h);
const lv=Cam.got&&Math.abs(Cam.roll)<1,st=steady();if(Cam.lines)drawLines(x,w,h,Cam.got?Cam.roll:0,1,lv);hud(lv,st);
const ready=lv&&st&&!centreOn();$('#shutter').classList.toggle('ready',ready);
if(Cam.auto&&ready){const n=performance.now();if(!Cam.readySince)Cam.readySince=n;if(n-Cam.readySince>700&&n-Cam.lastSnap>2500)snap()}else Cam.readySince=0}
/* Photo time is always eastern Australian time (Australia/Sydney: AEST, or AEDT in daylight saving) */
function stamp(d){try{const P={};new Intl.DateTimeFormat('en-AU',{timeZone:'Australia/Sydney',day:'2-digit',month:'short',year:'numeric',hour:'2-digit',minute:'2-digit',second:'2-digit',hourCycle:'h23',timeZoneName:'short'}).formatToParts(d).forEach(p=>P[p.type]=p.value);
let z=P.timeZoneName||'';if(!/^AE[DS]T$/.test(z))z=/11/.test(z)?'AEDT':'AEST';return `${P.day} ${P.month} ${P.year} ${P.hour}:${P.minute}:${P.second} ${z}`}
catch(e){const o=-d.getTimezoneOffset(),sg=o>=0?'+':'-',a=Math.abs(o);return `${pad(d.getDate())} ${MON[d.getMonth()]} ${d.getFullYear()} ${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())} UTC${sg}${pad(Math.floor(a/60))}:${pad(a%60)}`}}
function footer(x,W,H,fs,fh,L,R){x.fillStyle=STY.stampBg;x.fillRect(0,H,W,fh);x.fillStyle=STY.stampAccent;x.fillRect(0,H,W,Math.max(3,Math.round(fs*.18)));
x.font=`500 ${fs}px "DM Mono",monospace`;x.fillStyle=STY.stampText;x.textBaseline='middle';const y1=H+fh*.4,y2=H+fh*.73;
x.textAlign='left';x.fillText(L[0],fs,y1);x.fillText(L[1],fs,y2);x.textAlign='right';x.fillText(R[0],W-fs,y1);x.fillText(R[1],W-fs,y2)}
async function snap(){if(Cam.busy||!HOST)return;const host=HOST;if(!vid.videoWidth){toast('Camera not ready');return}Cam.busy=true;Cam.lastSnap=performance.now();
try{const MAXPX=1600,sc=Math.min(1,MAXPX/Math.max(vid.videoWidth,vid.videoHeight)),W=Math.round(vid.videoWidth*sc),H=Math.round(vid.videoHeight*sc),fs=Math.max(12,Math.round(W/46*STY.stampSize)),fh=host.clean?0:Math.round(fs*3.4);const c=document.createElement('canvas');c.width=W;c.height=H+fh;const x=c.getContext('2d');
x.imageSmoothingQuality='high';x.drawImage(vid,0,0,W,H);const roll=Cam.got?Cam.roll:0;if(Cam.lines)drawLines(x,W,H,roll,W/Math.max(320,ov.clientWidth||390),Cam.got&&Math.abs(roll)<1);
const now=new Date(),p=Cam.pos;let b0=String(host.tag||'FieldArbor');if(b0.length>34)b0=b0.slice(0,33)+'…';
if(!host.clean)footer(x,W,H,fs,fh,[b0,stamp(now)],[p?`${p.latitude.toFixed(6)}, ${p.longitude.toFixed(6)} ±${Math.round(p.accuracy)} m`:'GPS: no fix',`${Cam.head!=null?'Hdg '+Math.round(Cam.head)+'°M '+card(Cam.head):'Hdg n/a'} · Cam tilt ${Cam.got?roll.toFixed(1)+'°':'n/a'}`]);
const blob=await new Promise(r=>c.toBlob(r,'image/jpeg',host.clean?.9:.8));if(!blob)throw new Error('encode');
await host.onPhoto(blob,{time:now.toISOString(),lat:p?p.latitude:null,lon:p?p.longitude:null,acc:p?p.accuracy:null,head:Cam.head,tilt:Cam.got?+roll.toFixed(1):null,lines:Cam.lines,lean:centreOn()&&Cam.got?leanInfo(roll,Cam.head):null});camCount();
const f=$('#camflash');f.style.transition='none';f.style.opacity='.85';requestAnimationFrame(()=>requestAnimationFrame(()=>{f.style.transition='opacity .35s';f.style.opacity='0'}));if(navigator.vibrate)navigator.vibrate(30)}
catch(e){toast('Photo failed to save')}finally{Cam.busy=false}}

/* gallery photos: resized, stamped like a camera photo from the data saved inside the file; o = {tag, onPhoto(blob, meta)} */
async function gallery(files,o){STY=readStyle();let n=0,bad=0;
for(const f of files){try{let ex={};try{ex=exifRead(await f.slice(0,262144).arrayBuffer())}catch(e){}
const bmp=await createImageBitmap(f);const sc=Math.min(1,1600/Math.max(bmp.width,bmp.height)),W=Math.round(bmp.width*sc),H=Math.round(bmp.height*sc),fs=Math.max(12,Math.round(W/46*STY.stampSize)),fh=o.clean?0:Math.round(fs*3.4);
const c=document.createElement('canvas');c.width=W;c.height=H+fh;const x=c.getContext('2d');x.imageSmoothingQuality='high';x.drawImage(bmp,0,0,W,H);if(bmp.close)bmp.close();
let b0=String(o.tag||'FieldArbor');if(b0.length>34)b0=b0.slice(0,33)+'…';
const when=ex.date?stamp(ex.date):(ex.wall||'Date not in photo');
if(!o.clean)footer(x,W,H,fs,fh,[b0,when],[ex.lat!=null?`${ex.lat.toFixed(6)}, ${ex.lon.toFixed(6)}`:'GPS: not in photo',`${ex.head!=null?'Hdg '+Math.round(ex.head)+'°'+ex.headRef+' '+card(ex.head):'Hdg n/a'} · From gallery`]);
const blob=await new Promise(r=>c.toBlob(r,'image/jpeg',o.clean?.9:.8));if(!blob)throw new Error('encode');
await o.onPhoto(blob,{time:(ex.date||new Date(f.lastModified||Date.now())).toISOString(),lat:ex.lat??null,lon:ex.lon??null,acc:null,head:ex.head??null,headT:ex.headRef==='T',tilt:null,lines:false,src:'gallery',nodate:!ex.date,wall:ex.date?'':(ex.wall||'')});n++}
catch(e){bad++}}
return{n,bad}}

/* ---------- stamp at export (pages that keep photos clean: open/gallery with clean:true) ----------
   stampLines(meta, tag) = the two stamp rows; burn(blob, meta, tag) = photo with the bar added below;
   unburn(blob) = {blob, ok}: finds a bar burned in by an earlier build and cuts it off;
   exif(blob, meta, desc) = JPEG with date, GPS, heading and a description written into it. */
function stampLines(m,tag){const g=m.src==='gallery';let b0=String(tag||'FieldArbor');if(b0.length>34)b0=b0.slice(0,33)+'…';
const when=g&&m.nodate?(m.wall||'Date not in photo'):stamp(new Date(m.time));
const gps=m.lat!=null?`${(+m.lat).toFixed(6)}, ${(+m.lon).toFixed(6)}${m.acc!=null?' ±'+Math.round(m.acc)+' m':''}`:(g?'GPS: not in photo':'GPS: no fix');
const hd=`${m.head!=null?'Hdg '+Math.round(m.head)+'°'+(m.headT?'T':'M')+' '+card(m.head):'Hdg n/a'} · ${g?'From gallery':'Cam tilt '+(m.tilt!=null?(+m.tilt).toFixed(1)+'°':'n/a')}`;
return{L:[b0,when],R:[gps,hd]}}
async function burn(blob,m,tag){STY=readStyle();const bmp=await createImageBitmap(blob),W=bmp.width,H=bmp.height,fs=Math.max(12,Math.round(W/46*STY.stampSize)),fh=Math.round(fs*3.4);
const c=document.createElement('canvas');c.width=W;c.height=H+fh;const x=c.getContext('2d');x.drawImage(bmp,0,0);if(bmp.close)bmp.close();
if(document.fonts&&document.fonts.load)try{await document.fonts.load(`500 ${fs}px "DM Mono"`)}catch(e){}
const l=stampLines(m,tag);footer(x,W,H,fs,fh,l.L,l.R);const out=await new Promise(r=>c.toBlob(r,'image/jpeg',.9));if(!out)throw new Error('encode');return out}
const hexRGB=h=>{h=String(h).trim().replace('#','');if(h.length===3)h=h.split('').map(c=>c+c).join('');const n=parseInt(h,16);return isFinite(n)?[n>>16,(n>>8)&255,n&255]:null};
async function unburn(blob){STY=readStyle();const bmp=await createImageBitmap(blob),W=bmp.width,T=bmp.height;
const c=document.createElement('canvas');c.width=W;c.height=T;const x=c.getContext('2d',{willReadFrequently:true});x.drawImage(bmp,0,0);if(bmp.close)bmp.close();
const acc=hexRGB(STY.stampAccent)||[232,115,106],bg=hexRGB(STY.stampBg)||[30,42,59],y0=Math.floor(T*.6),D=x.getImageData(0,y0,W,T-y0).data;
const px=(X,Y)=>{const i=((Y-y0)*W+X)*4;return[D[i],D[i+1],D[i+2]]},near=(a,b,t)=>Math.abs(a[0]-b[0])+Math.abs(a[1]-b[1])+Math.abs(a[2]-b[2])<t;
const rowIs=(Y,col,x1,x2,share)=>{let hit=0,n=0;for(let X=x1;X<=x2;X+=Math.max(1,Math.floor((x2-x1)/24))){n++;if(near(px(X,Y),col,75))hit++}return n&&hit/n>=share};
/* a bar is: one accent stripe across the full width, then background down to the bottom (text sits inside the margins) */
const barAt=H=>{const fs=(T-H)/3.4,ah=Math.max(3,Math.round(fs*.18)),m=Math.max(2,Math.floor(fs*.7));if(H<y0+2||fs<10)return false;
return rowIs(H+Math.floor(ah/2),acc,2,W-3,.9)&&rowIs(T-2,bg,2,W-3,.85)&&rowIs(H+ah+2,bg,2,m,.8)&&rowIs(H+ah+2,bg,W-m,W-3,.8)&&!rowIs(H-2,acc,2,W-3,.9)};
let H=-1;for(const s of [STY.stampSize,1]){const fs=Math.max(12,Math.round(W/46*s)),h=T-Math.round(fs*3.4);if(barAt(h)){H=h;break}}
if(H<0)for(let h=T-36;h>y0+2;h--){if(barAt(h)){H=h;break}}
if(H<0)return{blob,ok:false};
const o=document.createElement('canvas');o.width=W;o.height=H;o.getContext('2d').drawImage(c,0,0);
const out=await new Promise(r=>o.toBlob(r,'image/jpeg',.92));return out?{blob:out,ok:true,cut:T-H}:{blob,ok:false}}
/* EXIF: DateTimeOriginal (+offset), GPS position, accuracy and heading, ImageDescription. ASCII only. */
function exifTIFF(m,desc){const enc=s=>{const a=String(s).replace(/°/g,' deg').replace(/[·–—]/g,'-').replace(/±/g,'+/-').replace(/[^\x20-\x7E]/g,'');const u=new Uint8Array(a.length+1);for(let i=0;i<a.length;i++)u[i]=a.charCodeAt(i);return u};
const u16=v=>new Uint8Array([v>>8&255,v&255]),u32=v=>new Uint8Array([v>>>24&255,v>>16&255,v>>8&255,v&255]);
const rat=a=>{const u=new Uint8Array(a.length*8);a.forEach(([n,d],i)=>{u.set(u32(n),i*8);u.set(u32(d),i*8+4)});return u};
const E=(tag,type,bytes,count)=>({tag,type,bytes,count:count!=null?count:(type===5?bytes.length/8:type===3?bytes.length/2:type===4?bytes.length/4:bytes.length)});
const d=new Date(m.time),ok=!isNaN(d)&&!(m.src==='gallery'&&m.nodate),dt=ok?`${d.getFullYear()}:${pad(d.getMonth()+1)}:${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`:'';
const oz=ok?-d.getTimezoneOffset():0,off=`${oz>=0?'+':'-'}${pad(Math.floor(Math.abs(oz)/60))}:${pad(Math.abs(oz)%60)}`;
const ifd0=[E(0x010E,2,enc(desc||'')),E(0x0131,2,enc('FieldArbor'))];if(ok)ifd0.push(E(0x0132,2,enc(dt)));ifd0.push(E(0x8769,4,u32(0)));
const ex=[E(0x9000,7,enc('0232').slice(0,4))];if(ok){ex.push(E(0x9003,2,enc(dt)));ex.push(E(0x9011,2,enc(off)))}
let gp=null;if(m.lat!=null&&m.lon!=null&&isFinite(m.lat)&&isFinite(m.lon)){const dms=v=>{v=Math.abs(v);const D=Math.floor(v),M=Math.floor((v-D)*60),S=Math.round(((v-D)*60-M)*60*10000);return rat([[D,1],[M,1],[S,10000]])};
gp=[E(0,1,new Uint8Array([2,3,0,0])),E(1,2,enc(m.lat<0?'S':'N')),E(2,5,dms(m.lat)),E(3,2,enc(m.lon<0?'W':'E')),E(4,5,dms(m.lon))];
if(m.head!=null&&isFinite(m.head)){gp.push(E(0x10,2,enc(m.headT?'T':'M')));gp.push(E(0x11,5,rat([[Math.round((((+m.head)%360)+360)%360*100),100]])))}
if(m.acc!=null&&isFinite(m.acc))gp.push(E(0x1F,5,rat([[Math.round(m.acc*10),10]])));ifd0.push(E(0x8825,4,u32(0)))}
const sz=es=>2+es.length*12+4,dsz=es=>es.reduce((a,e)=>a+(e.bytes.length>4?e.bytes.length+(e.bytes.length&1):0),0);
const a0=8,aEx=a0+sz(ifd0)+dsz(ifd0),aGp=aEx+sz(ex)+dsz(ex),total=aGp+(gp?sz(gp)+dsz(gp):0);
ifd0.find(e=>e.tag===0x8769).bytes=u32(aEx);if(gp)ifd0.find(e=>e.tag===0x8825).bytes=u32(aGp);
const out=new Uint8Array(total);out.set([0x4D,0x4D,0,42,0,0,0,8]);
const put=(es,at)=>{es.sort((a,b)=>a.tag-b.tag);out.set(u16(es.length),at);let dp=at+sz(es);es.forEach((e,i)=>{const p=at+2+i*12;out.set(u16(e.tag),p);out.set(u16(e.type),p+2);out.set(u32(e.count),p+4);
if(e.bytes.length<=4)out.set(e.bytes,p+8);else{out.set(u32(dp),p+8);out.set(e.bytes,dp);dp+=e.bytes.length+(e.bytes.length&1)}});out.set(u32(0),at+sz(es)-4)};
put(ifd0,a0);put(ex,aEx);if(gp)put(gp,aGp);return out}
async function exif(blob,m,desc){const b=new Uint8Array(await blob.arrayBuffer());if(b[0]!==0xFF||b[1]!==0xD8)return blob;
let o=2;while(o+4<b.length&&b[o]===0xFF&&(b[o+1]===0xE0||b[o+1]===0xE1))o+=2+(b[o+2]<<8|b[o+3]);   // drop JFIF / old EXIF; EXIF goes first
const t=exifTIFF(m,desc),L=2+6+t.length;if(L>65535)return blob;const seg=new Uint8Array(2+L);seg.set([0xFF,0xE1,L>>8,L&255,0x45,0x78,0x69,0x66,0,0]);seg.set(t,10);
return new Blob([b.subarray(0,2),seg,b.subarray(o)],{type:'image/jpeg'})}
const ACT={camClose:()=>closeCam(),snap:()=>snap(),
lstep:v=>{const n=Math.min(15,Math.max(1,leanStep()+(+v)));try{localStorage.setItem('afq-leanstep',JSON.stringify(n))}catch(e){}$('#lsv').textContent=n+'°'},
zoom:v=>setZoom(+v),
lens:()=>{if(!Cam.lenses||!Cam.lenses.length)return;Cam.lens=((Cam.lens||1)%Cam.lenses.length)+1;Cam.zoom=null;startStream().catch(()=>toast('Could not switch lens'))},
gpsHelp:()=>gpsHelp(),
camLines:()=>{Cam.lines=!Cam.lines;$('#bLines').classList.toggle('on',Cam.lines);$('#leanstep').hidden=!Cam.lines||STY.mode!=='fan';$('#bAuto').hidden=centreOn();$('#lsv').textContent=leanStep()+'°';toast(Cam.lines?'Lean on: it appears in the photo':'Lean off')},
camAuto:()=>{Cam.auto=!Cam.auto;$('#bAuto').classList.toggle('on',Cam.auto);toast(Cam.auto?'Auto: fires when level and steady':'Auto off')}};
$('#cam').addEventListener('click',e=>{const b=e.target.closest('[data-cam]');if(!b)return;e.stopPropagation();const f=ACT[b.dataset.cam];if(f)f(b.dataset.v)});
window.FieldCam={open:openCam,close:closeCam,gallery,leanStep,style:()=>(STY=readStyle()),pos:()=>Cam.pos,setPos:p=>{Cam.pos=p},leanInfo,stamp,stampLines,burn,unburn,exif,exifRead,version:'261215-0900'};   // version: update with every upload (YYMMDD-HHMM)
})();
