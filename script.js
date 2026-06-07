
'use strict';
// ============================================================
//  KHO WANG EXPLORER
//  อำเภอค้อวัง จ.ยโสธร
// ============================================================

// --- MAP / ZONE ---
const YASOTHON_LAT = 15.38130, YASOTHON_LNG = 104.35592;
const ZONE_RADIUS_KM = 50;
const MAP_W = 700, MAP_H = 560;
const BOUNDS = { minLat:15.65, maxLat:15.90, minLng:104.10, maxLng:104.35 };

// --- EXP ---
const EXP_TABLE = [0,100,250,500,900,1500,2500,4000,6000,9000];
const RANKS = ['นักเดินทางมือใหม่','นักท่องเที่ยวหน้าใหม่','ผู้สำรวจค้อวัง','วีรบุรุษแห่งค้อวัง','ตำนานค้อวัง'];

// ============================================================
// OUTFIT CATALOG
// id       — อ้างอิงใน P.outfit
// name     — ชื่อแสดง
// emoji    — emoji แทนชุด (TODO: เปลี่ยนเป็น sprite)
// price    — 0=ฟรี, >0=ซื้อด้วยเหรียญ
// reqLevel — เลเวลขั้นต่ำ (0=ไม่จำกัด)
// rarity   — 1=ธรรมดา, 2=ปกติ, 3=หายาก (สำหรับระบบสุ่ม)
//
// TODO: เพิ่มชุด — copy block แล้วเปลี่ยนค่า
//       เพิ่ม sprite: 'images/char_ID.png' เมื่อมีรูปจริง
// ============================================================
const OUTFITS = [
  { id:'farmer',   name:'ชาวนา',      emoji:'🧑‍🌾', price:0,    reqLevel:0, rarity:1, desc:'ชุดเริ่มต้น ฟรี' },
  { id:'ranger',   name:'เรนเจอร์',   emoji:'🕵️',  price:150,  reqLevel:0, rarity:2, desc:'ชุดนักสืบ ดูเท่' },
  { id:'explorer', name:'นักสำรวจ',   emoji:'🧗',  price:300,  reqLevel:2, rarity:2, desc:'ต้องถึง Lv.2' },
  { id:'local',    name:'ชาวค้อวัง',  emoji:'👘',  price:0,    reqLevel:3, rarity:1, desc:'ปลดล็อก Lv.3 ฟรี' },
  { id:'hero',     name:'วีรบุรุษ',   emoji:'🦸',  price:800,  reqLevel:4, rarity:3, desc:'Lv.4 + ซื้อ' },
  { id:'legend',   name:'ตำนาน',      emoji:'👑',  price:2000, reqLevel:5, rarity:3, desc:'Lv.5 + ซื้อ' },
  { id:'monk',     name:'นักบวช',     emoji:'🧘',  price:0,    reqLevel:0, rarity:2, desc:'สุ่มได้เท่านั้น', gachaOnly:true },
  { id:'samurai',  name:'ซามูไร',     emoji:'⚔️',  price:0,    reqLevel:0, rarity:3, desc:'สุ่มได้เท่านั้น', gachaOnly:true },
  { id:'witch',    name:'แม่มด',      emoji:'🧙',  price:0,    reqLevel:0, rarity:3, desc:'สุ่มได้เท่านั้น', gachaOnly:true },
  { id:'robot',    name:'หุ่นยนต์',   emoji:'🤖',  price:0,    reqLevel:0, rarity:2, desc:'สุ่มได้เท่านั้น', gachaOnly:true },
  /*
    TODO: เพิ่มชุดใหม่ได้ที่นี่
    { id:'...', name:'...', emoji:'...', price:X, reqLevel:X, rarity:X, desc:'...' }
  */
];

// ============================================================
// GACHA POOL — ชุดที่สุ่มได้และอัตราสุ่ม
// weight: ยิ่งมากยิ่งออกบ่อย
// rarity 1=40%, 2=45%, 3=15% (รวมจาก weight ด้านล่าง)
// ============================================================
const GACHA_POOL = [
  // rarity 1 — ธรรมดา (weight 40 รวม)
  { id:'farmer',  weight:20 },
  { id:'local',   weight:20 },
  // rarity 2 — ปกติ (weight 45 รวม)
  { id:'ranger',  weight:15 },
  { id:'explorer',weight:15 },
  { id:'monk',    weight:8  },
  { id:'robot',   weight:7  },
  // rarity 3 — หายาก (weight 15 รวม)
  { id:'hero',    weight:5  },
  { id:'samurai', weight:5  },
  { id:'witch',   weight:3  },
  { id:'legend',  weight:2  },
  /*
    TODO: เพิ่มชุดในพูลสุ่มได้ที่นี่
    { id:'your_id', weight:X }
  */
];
const GACHA_COST_1  = 50;
const GACHA_COST_10 = 450;
const GACHA_DUPE_COINS = 25; // เหรียญคืนเมื่อได้ชุดซ้ำ

// ============================================================
// BADGE CATALOG
// id       — อ้างอิงใน P.badge
// name     — ชื่อยศแสดงใต้ชื่อ
// icon     — emoji
// cond     — คำอธิบายเงื่อนไข
// unlockFn — function(P) => boolean
//
// TODO: เพิ่มยศใหม่ได้โดย copy block + เขียน unlockFn ใหม่
// ============================================================
const BADGES = [
  { id:'newcomer',    name:'🌱 มือใหม่',         icon:'🌱', cond:'ได้ตั้งแต่เริ่มเกม',           unlockFn:()=>true },
  { id:'walker',      name:'🚶 นักเดิน',          icon:'🚶', cond:'เดินครบ 200 เมตร',             unlockFn:p=>(p.totalDist||0)>=200 },
  { id:'tourist',     name:'📸 นักท่องเที่ยว',    icon:'📸', cond:'ค้นพบ 3 สถานที่',              unlockFn:p=>(p.placesVisited||[]).length>=3 },
  { id:'questmaster', name:'📋 นักล่าเควส',       icon:'📋', cond:'ทำเควสสำเร็จ 3 เควส',          unlockFn:p=>(p.questsDone||[]).length>=3 },
  { id:'explorer',    name:'🗺 ผู้สำรวจ',          icon:'🗺', cond:'เดินครบ 1 กิโลเมตร',           unlockFn:p=>(p.totalDist||0)>=1000 },
  { id:'rich',        name:'💰 เศรษฐีค้อวัง',     icon:'💰', cond:'สะสมเหรียญ 500',               unlockFn:p=>(p.coins||0)>=500 },
  { id:'gacha_fan',   name:'🎰 นักสุ่ม',          icon:'🎰', cond:'สุ่มชุดครบ 10 ครั้ง',          unlockFn:p=>(p.gachaPulls||0)>=10 },
  { id:'collector',   name:'🎭 นักสะสม',          icon:'🎭', cond:'มีชุดครบ 5 ชุด',               unlockFn:p=>(p.ownedOutfits||[]).length>=5 },
  { id:'hero',        name:'⚔ วีรบุรุษ',          icon:'⚔', cond:'ทำเควสสำเร็จทั้งหมด',          unlockFn:p=>typeof QUEST_DEFS!=='undefined'&&(p.questsDone||[]).length>=QUEST_DEFS.length },
  { id:'legend',      name:'👑 ตำนานค้อวัง',      icon:'👑', cond:'ถึงเลเวล 5',                   unlockFn:p=>(p.level||1)>=5 },
  /*
    TODO: เพิ่มยศใหม่ที่นี่
    { id:'night_owl', name:'🦉 นกฮูก', icon:'🦉', cond:'เล่นหลัง 22:00', unlockFn:p=>new Date().getHours()>=22 },
  */
];

// ============================================================
// PLACES
// lat/lng — พิกัดจริงของค้อวัง (ตัวอย่าง ปรับได้)
// TODO: เพิ่มสถานที่ — copy block แล้วเปลี่ยนค่า
//       ใส่ img:'images/place_ID.jpg' เมื่อมีรูปจริง
// ============================================================
const PLACES = [
  {
    id:'wat_phon', name:'วัดพนมไพร', icon:'🛕', emoji:'🛕',
    lat:15.785, lng:104.225, type:'วัด / สถานที่ศักดิ์สิทธิ์',
    hours:'06:00 – 18:00', openH:6, closeH:18,
    desc:'วัดเก่าแก่สำคัญของอำเภอค้อวัง มีพระพุทธรูปองค์ใหญ่เป็นที่เคารพของชาวบ้าน\n\n— TODO: เพิ่มรายละเอียดจริง —',
    /* img:'images/wat_phon.jpg' */
  },
  {
    id:'market_kw', name:'ตลาดค้อวัง', icon:'🏪', emoji:'🏪',
    lat:15.783, lng:104.220, type:'ตลาด / ร้านค้า',
    hours:'05:00 – 12:00', openH:5, closeH:12,
    desc:'ตลาดเช้าประจำอำเภอ มีของสดและอาหารท้องถิ่น\n\n— TODO: เพิ่มรายละเอียดจริง —',
  },
  {
    id:'school_kw', name:'โรงเรียนค้อวังวิทยาคม', icon:'🏫', emoji:'🏫',
    lat:15.781, lng:104.218, type:'โรงเรียน',
    hours:'07:30 – 16:30', openH:7.5, closeH:16.5,
    isSchool:true, schoolOutTime:{start:15.5,end:17.0},
    desc:'โรงเรียนมัธยมประจำอำเภอค้อวัง\n⚠ ช่วง 15:30–17:00 นักเรียนเลิก ขับขี่ระมัดระวัง\n\n— TODO: เพิ่มรายละเอียดจริง —',
  },
  {
    id:'park_kw', name:'สวนสาธารณะค้อวัง', icon:'🌳', emoji:'🌳',
    lat:15.786, lng:104.222, type:'สวนสาธารณะ',
    hours:'05:00 – 20:00', openH:5, closeH:20,
    desc:'พื้นที่พักผ่อนหย่อนใจ เหมาะออกกำลังกายยามเช้าและเย็น\n\n— TODO: เพิ่มรายละเอียดจริง —',
  },
  {
    id:'health_kw', name:'โรงพยาบาลค้อวัง', icon:'🏥', emoji:'🏥',
    lat:15.782, lng:104.223, type:'สถานพยาบาล',
    hours:'24 ชั่วโมง', openH:0, closeH:24,
    desc:'โรงพยาบาลชุมชนอำเภอค้อวัง ให้บริการตลอด 24 ชั่วโมง\n\n— TODO: เพิ่มรายละเอียดจริง —',
  },
  /*
    TODO: เพิ่มสถานที่ท่องเที่ยวใหม่ที่นี่
    { id:'...', name:'...', icon:'...', emoji:'...', lat:XX, lng:10X,
      type:'...', hours:'...', openH:X, closeH:X, desc:'...' }
  */
];

// ============================================================
// QUESTS
// TODO: เพิ่มเควสใหม่ได้ที่นี่
// ============================================================
const QUEST_DEFS = [
  { id:'q_200m',      name:'🚶 เดินทาง 200 เมตร',    desc:'เดินสำรวจ 200 เมตร',              type:'distance',    goal:200,  reward:{coins:30,exp:50}  },
  { id:'q_1km',       name:'🏃 เดินทาง 1 กิโลเมตร',  desc:'สำรวจให้ได้ 1 กิโลเมตร',         type:'distance',    goal:1000, reward:{coins:80,exp:120} },
  { id:'q_visit3',    name:'🗺 เยี่ยมชม 3 สถานที่',   desc:'เดินไปใกล้สถานที่ 3 แห่ง',       type:'visit',       goal:3,    reward:{coins:60,exp:90}  },
  { id:'q_visit_wat', name:'🛕 เยี่ยมวัดพนมไพร',     desc:'เดินไปที่วัดพนมไพร (ห่าง<100ม.)',type:'visit_place', placeId:'wat_phon', goal:1, reward:{coins:50,exp:80} },
];

// --- RANDOM NAMES ---
const RANDOM_NAMES = ['นักสำรวจ','ผู้กล้า','เจ้าค้อวัง','วีรบุรุษยโสธร','เด็กค้อวัง','นักเดินทาง','ผู้พิทักษ์','นักผจญภัย','ผู้บุกเบิก'];
const BAD_WORDS    = ['ไอสัตว์','สัตว์','ระยำ','เหี้ย','ควาย','โง่','ชาติหมา','แม่ง'];

// ============================================================
// PLAYER STATE
// ============================================================
let P = {
  name:'', coins:9999999999999, exp:9999999999999999, level:999999999, totalDist:0,
  placesVisited:[], questProgress:{}, questsDone:[],
  theme:'hot',
  outfit:'farmer', ownedOutfits:['farmer'],
  badge:'newcomer', unlockedBadges:['newcomer'],
  gachaPulls:0, gachaHistory:[],
  lastLat:null, lastLng:null,
};

// --- RUNTIME ---
let watchId=null, playerMapX=MAP_W/2, playerMapY=MAP_H/2;
let outOfZone=false, canvas, ctx, drawerOpen=false, currentDTab='quest';

// ============================================================
// UTILS
// ============================================================
function haversineKm(a,b,c,d){
  const R=6371,dL=(c-a)*Math.PI/180,dG=(d-b)*Math.PI/180;
  const x=Math.sin(dL/2)**2+Math.cos(a*Math.PI/180)*Math.cos(c*Math.PI/180)*Math.sin(dG/2)**2;
  return R*2*Math.atan2(Math.sqrt(x),Math.sqrt(1-x));
}
function latLngToCanvas(lat,lng){
  return {
    x:Math.max(0,Math.min(MAP_W,(lng-BOUNDS.minLng)/(BOUNDS.maxLng-BOUNDS.minLng)*MAP_W)),
    y:Math.max(0,Math.min(MAP_H,(1-(lat-BOUNDS.minLat)/(BOUNDS.maxLat-BOUNDS.minLat))*MAP_H)),
  };
}
function isOpen(pl){
  const h=new Date().getHours()+new Date().getMinutes()/60;
  if(pl.openH===0&&pl.closeH===24)return true;
  return h>=pl.openH&&h<pl.closeH;
}
function isSchoolOut(){
  const h=new Date().getHours()+new Date().getMinutes()/60;
  return PLACES.some(p=>p.isSchool&&p.schoolOutTime&&h>=p.schoolOutTime.start&&h<=p.schoolOutTime.end);
}
function saveP(){ localStorage.setItem('kw_save_'+P.name,JSON.stringify(P)); }
function loadP(name){
  const s=localStorage.getItem('kw_save_'+name);
  if(s){ try{ Object.assign(P,JSON.parse(s)); }catch{} }
  if(!P.outfit)          P.outfit='farmer';
  if(!P.ownedOutfits)    P.ownedOutfits=['farmer'];
  if(!P.badge)           P.badge='newcomer';
  if(!P.unlockedBadges)  P.unlockedBadges=['newcomer'];
  if(!P.gachaPulls)      P.gachaPulls=0;
  if(!P.gachaHistory)    P.gachaHistory=[];
}
function getRegistered(){ return JSON.parse(localStorage.getItem('kw_reg')||'[]'); }
function registerName(n){ const l=getRegistered(); if(!l.includes(n)){ l.push(n); localStorage.setItem('kw_reg',JSON.stringify(l)); } }

// ============================================================
// TOAST
// ============================================================
function toast(msg,type='',dur=3200){
  const a=document.getElementById('toast-area');
  const el=document.createElement('div');
  el.className='toast '+type; el.textContent=msg; a.appendChild(el);
  setTimeout(()=>{ el.style.opacity='0'; setTimeout(()=>el.remove(),300); },dur);
}

// ============================================================
// MODAL
// ============================================================
function openModal(id){
  document.querySelectorAll('.modal-bg').forEach(m=>m.classList.remove('open'));
  document.getElementById(id).classList.add('open');
  if(id==='modal-settings') fillSettings();
  if(id==='modal-char'){ checkBadgeUnlocks(); fillChar(); }
  if(id==='modal-gacha') renderGachaHistory();
}
function closeModal(id){ document.getElementById(id).classList.remove('open'); }
document.querySelectorAll('.modal-bg').forEach(mb=>{
  mb.addEventListener('click',e=>{ if(e.target===mb) mb.classList.remove('open'); });
});

// ============================================================
// DRAWER
// ============================================================
function toggleDrawer(){ drawerOpen ? closeDrawer() : openDrawerFn(); }
function openDrawerFn(){
  drawerOpen=true;
  document.getElementById('drawer').classList.add('open');
  document.getElementById('drawer-backdrop').classList.add('open');
  document.getElementById('fab').textContent='✕';
  if(currentDTab==='places') renderPlaceList();
}
function closeDrawer(){
  drawerOpen=false;
  document.getElementById('drawer').classList.remove('open');
  document.getElementById('drawer-backdrop').classList.remove('open');
  document.getElementById('fab').textContent='☰';
}
function switchDTab(tab){
  currentDTab=tab;
  document.querySelectorAll('.dtab').forEach(t=>t.classList.remove('active'));
  document.querySelectorAll('.drawer-body').forEach(b=>b.style.display='none');
  const idx=['quest','places','gps'].indexOf(tab);
  document.querySelectorAll('.dtab')[idx]?.classList.add('active');
  document.getElementById('dtab-'+tab).style.display='';
  if(tab==='places') renderPlaceList();
}

// ============================================================
// INTRO
// ============================================================
function randomName(){
  const base=RANDOM_NAMES[Math.floor(Math.random()*RANDOM_NAMES.length)];
  document.getElementById('name-input').value=base+(Math.floor(Math.random()*900)+100);
  document.getElementById('name-error').textContent='';
}
function startPlay(){
  const raw=document.getElementById('name-input').value.trim();
  const err=document.getElementById('name-error');
  if(!raw){ err.textContent='⚠ ตั้งชื่อก่อน'; return; }
  for(const w of BAD_WORDS){ if(raw.toLowerCase().includes(w)){ err.textContent='⚠ ชื่อนี้ไม่สุภาพ'; return; } }
  const reg=getRegistered();
  if(!reg.includes(raw)) registerName(raw);
  P.name=raw; loadP(raw); P.name=raw;
  if(!P.outfit) P.outfit='farmer';
  if(!P.ownedOutfits) P.ownedOutfits=['farmer'];
  if(!P.badge) P.badge='newcomer';
  if(!P.unlockedBadges) P.unlockedBadges=['newcomer'];
  for(const q of QUEST_DEFS){ if(P.questProgress[q.id]===undefined) P.questProgress[q.id]=0; }
  saveP(); requestGPS();
}

// ============================================================
// GPS
// ============================================================
function requestGPS(){
  showScreen('screen-gps');
  if(!navigator.geolocation){ document.getElementById('gps-status').textContent='เบราว์เซอร์นี้ไม่รองรับ GPS'; return; }
  document.getElementById('gps-status').textContent='กำลังขอสัญญาณ...';
  navigator.geolocation.getCurrentPosition(onFirstGPS, onGPSError, {enableHighAccuracy:true,timeout:15000});
}
function onFirstGPS(pos){
  P.lastLat=pos.coords.latitude; P.lastLng=pos.coords.longitude;
  showScreen('screen-game'); initGame();
  watchId=navigator.geolocation.watchPosition(onGPSUpdate,onGPSError,{enableHighAccuracy:true,maximumAge:5000,timeout:30000});
}
function onGPSError(err){
  document.getElementById('gps-status').textContent='❌ '+err.message;
  toast('❌ GPS: '+err.message,'err',6000);
}
function onGPSUpdate(pos){
  const lat=pos.coords.latitude, lng=pos.coords.longitude, acc=pos.coords.accuracy;
  document.getElementById('coord-box').textContent=`Lat: ${lat.toFixed(5)}\nLng: ${lng.toFixed(5)}\nAcc: ±${Math.round(acc)}ม.`;
  document.getElementById('gps-acc-val').textContent=`±${Math.round(acc)}ม.`;

  const distY=haversineKm(lat,lng,YASOTHON_LAT,YASOTHON_LNG);
  document.getElementById('gps-dist-val').textContent=distY.toFixed(1)+' กม.';

  if(distY>ZONE_RADIUS_KM){
    if(!outOfZone){
      outOfZone=true;
      document.getElementById('zone-warn').classList.add('active');
      document.getElementById('zone-badge').classList.add('active');
      toast('⚠ ไม่ได้อยู่ในเขตยโสธร (ห่าง '+distY.toFixed(0)+' กม.)','warn',8000);
      setTimeout(()=>document.getElementById('zone-badge').classList.remove('active'),5000);
    }
  } else {
    if(outOfZone){ outOfZone=false; document.getElementById('zone-warn').classList.remove('active'); toast('✅ กลับเข้าเขตแล้ว!','good'); }
  }

  if(P.lastLat!==null&&P.lastLng!==null){
    const moved=haversineKm(P.lastLat,P.lastLng,lat,lng)*1000;
    if(moved<500){ P.totalDist+=moved; updateQuestDistProgress(moved); }
  }
  P.lastLat=lat; P.lastLng=lng;

  const p2d=latLngToCanvas(lat,lng);
  playerMapX=p2d.x; playerMapY=p2d.y;
  document.getElementById('map-x-val').textContent=Math.round(p2d.x);
  document.getElementById('map-y-val').textContent=Math.round(p2d.y);

  updatePlayerDot();
  checkVisitQuests(lat,lng);
  checkBadgeUnlocks();
  updateQuestList();
  updateTopbar();
  checkSchoolWarn();
  saveP();
}

// ============================================================
// GAME INIT
// ============================================================
function initGame(){
  canvas=document.getElementById('map-canvas');
  ctx=canvas.getContext('2d');
  canvas.width=MAP_W; canvas.height=MAP_H;
  fitCanvas(); window.addEventListener('resize',fitCanvas);
  drawMap(); placePOIs();
  renderQuestList(); renderPlaceList();
  updateTopbar(); updatePlayerDot();
  checkSchoolWarn(); applyThemeVFX(P.theme||'hot');

  const co=OUTFITS.find(o=>o.id===(P.outfit||'farmer'))||OUTFITS[0];
  const dl=document.getElementById('player-dot-label');
  if(dl) dl.textContent=co.emoji;
  checkBadgeUnlocks();

  setInterval(()=>{ renderPlaceList(); checkSchoolWarn(); checkBadgeUnlocks(); },60000);
}
function fitCanvas(){
  const wrap=document.getElementById('map-wrap');
  const ww=wrap.clientWidth, wh=wrap.clientHeight;
  const scale=Math.min(ww/MAP_W, wh/MAP_H);
  canvas.style.width=(MAP_W*scale)+'px'; canvas.style.height=(MAP_H*scale)+'px';
  canvas.style.left=((ww-MAP_W*scale)/2)+'px'; canvas.style.top=((wh-MAP_H*scale)/2)+'px';
  updatePlayerDot(); repositionPOIs();
}

// ============================================================
// MAP DRAW
// ============================================================
function drawMap(){
  /*
    TODO: แทนที่ทั้งฟังก์ชันนี้ด้วยรูปภาพแผนที่จริง
    const img=new Image();
    img.src='images/khowang_map.png';
    img.onload=()=>ctx.drawImage(img,0,0,MAP_W,MAP_H);
    แล้ว return ออกได้เลย
  */
  const cold=document.body.classList.contains('theme-cold');
  const rain=document.body.classList.contains('theme-rain');
  ctx.fillStyle=cold?'#d0e8f5':rain?'#b0c8c0':'#f5e6c8';
  ctx.fillRect(0,0,MAP_W,MAP_H);

  const grass=cold?'#7dbf9a':rain?'#3a6a40':'#8fc060';
  ctx.fillStyle=grass;
  [[20,20,220,110],[320,30,170,90],[510,40,110,130],[35,220,130,150],[400,190,190,110],[520,310,90,130],[20,380,170,110],[260,380,110,90],[460,400,140,90]].forEach(([x,y,w,h])=>{
    ctx.fillRect(x,y,w,h);
    ctx.strokeStyle='rgba(0,0,0,.06)'; ctx.lineWidth=.8;
    for(let gx=x;gx<x+w;gx+=20){ctx.beginPath();ctx.moveTo(gx,y);ctx.lineTo(gx,y+h);ctx.stroke();}
    for(let gy=y;gy<y+h;gy+=20){ctx.beginPath();ctx.moveTo(x,gy);ctx.lineTo(x+w,gy);ctx.stroke();}
  });

  ctx.fillStyle=cold?'#5a8aaa':rain?'#3a6a88':'#5b9bd5';
  ctx.beginPath();ctx.moveTo(0,165);ctx.lineTo(700,145);ctx.lineTo(700,170);ctx.lineTo(0,190);ctx.closePath();ctx.fill();
  ctx.fillRect(175,0,32,165);

  const road=cold?'#a8c0d0':rain?'#707870':'#d4b060';
  ctx.fillStyle=road;
  ctx.fillRect(0,230,MAP_W,20); ctx.fillRect(0,340,MAP_W,15);
  ctx.fillRect(110,0,15,MAP_H); ctx.fillRect(300,0,13,MAP_H); ctx.fillRect(470,0,13,MAP_H);
  ctx.setLineDash([12,10]); ctx.strokeStyle='rgba(255,255,255,.5)'; ctx.lineWidth=1.5;
  ctx.beginPath();ctx.moveTo(0,240);ctx.lineTo(MAP_W,240);ctx.stroke();
  ctx.beginPath();ctx.moveTo(0,348);ctx.lineTo(MAP_W,348);ctx.stroke();
  ctx.setLineDash([]);

  const tree=cold?'#2a6a5a':rain?'#1a4a28':'#2d7a2d';
  [[55,65],[75,44],[265,55],[370,65],[580,75],[600,55],[55,285],[215,285],[560,285],[35,430],[195,440],[530,420]].forEach(([tx,ty])=>{
    ctx.fillStyle=tree; ctx.beginPath();ctx.arc(tx,ty,11,0,Math.PI*2);ctx.fill();
    ctx.fillStyle='rgba(0,0,0,.15)'; ctx.beginPath();ctx.ellipse(tx+3,ty+15,9,3,0,0,Math.PI*2);ctx.fill();
    ctx.fillStyle='#5a3a10'; ctx.fillRect(tx-2,ty+9,4,9);
  });

  ctx.font='bold 14px Sarabun,sans-serif';
  ctx.fillStyle='rgba(61,38,0,.3)'; ctx.textAlign='center';
  ctx.fillText('อำเภอค้อวัง จ.ยโสธร',MAP_W/2,MAP_H-14);
  ctx.font='bold 12px serif'; ctx.fillStyle='rgba(61,38,0,.5)'; ctx.textAlign='left';
  ctx.fillText('N ↑',8,22);
  ctx.fillStyle='rgba(61,38,0,.4)'; ctx.fillRect(MAP_W-95,MAP_H-20,85,3);
  ctx.font='9px Sarabun'; ctx.textAlign='right'; ctx.fillText('~5 กม.',MAP_W-7,MAP_H-10);
}

// ============================================================
// POI
// ============================================================
function placePOIs(){
  const layer=document.getElementById('poi-layer'); layer.innerHTML='';
  for(const pl of PLACES){
    const el=document.createElement('div');
    el.className='poi-marker'; el.id='poi-'+pl.id;
    el.innerHTML=`<div class="poi-pin">${pl.icon}</div><div class="poi-stem"></div>`;
    el.style.pointerEvents='all';
    el.onclick=()=>showPlaceDetail(pl.id);
    layer.appendChild(el);
  }
  repositionPOIs();
}
function repositionPOIs(){
  const cr=canvas.getBoundingClientRect();
  const wr=document.getElementById('map-wrap').getBoundingClientRect();
  const sx=cr.width/MAP_W, sy=cr.height/MAP_H;
  for(const pl of PLACES){
    const p2=latLngToCanvas(pl.lat,pl.lng);
    const el=document.getElementById('poi-'+pl.id); if(!el) continue;
    el.style.left=((cr.left-wr.left)+p2.x*sx)+'px';
    el.style.top=((cr.top-wr.top)+p2.y*sy)+'px';
    el.querySelector('.poi-pin').classList.toggle('visited',P.placesVisited.includes(pl.id));
  }
}
function updatePlayerDot(){
  const cr=canvas.getBoundingClientRect();
  const wr=document.getElementById('map-wrap').getBoundingClientRect();
  const dot=document.getElementById('player-dot');
  dot.style.left=((cr.left-wr.left)+playerMapX*(cr.width/MAP_W))+'px';
  dot.style.top=((cr.top-wr.top)+playerMapY*(cr.height/MAP_H))+'px';
}

// ============================================================
// QUESTS
// ============================================================
function updateQuestDistProgress(m){
  for(const q of QUEST_DEFS){
    if(P.questsDone.includes(q.id)) continue;
    if(q.type==='distance'){ P.questProgress[q.id]=(P.questProgress[q.id]||0)+m; checkQuestComplete(q); }
  }
}
function checkVisitQuests(lat,lng){
  for(const pl of PLACES){
    const dist=haversineKm(lat,lng,pl.lat,pl.lng)*1000;
    if(dist<80&&!P.placesVisited.includes(pl.id)){
      P.placesVisited.push(pl.id); toast('📍 ค้นพบ: '+pl.name+'!','good');
      repositionPOIs();
      for(const q of QUEST_DEFS){
        if(P.questsDone.includes(q.id)) continue;
        if(q.type==='visit'){ P.questProgress[q.id]=(P.questProgress[q.id]||0)+1; checkQuestComplete(q); }
        if(q.type==='visit_place'&&q.placeId===pl.id){ P.questProgress[q.id]=1; checkQuestComplete(q); }
      }
    }
  }
}
function checkQuestComplete(q){
  if(P.questsDone.includes(q.id)) return;
  if((P.questProgress[q.id]||0)>=q.goal){
    P.questsDone.push(q.id); P.coins+=q.reward.coins; gainExp(q.reward.exp);
    toast(`🎉 "${q.name}" สำเร็จ! +🪙${q.reward.coins} +⭐${q.reward.exp}`,'good',5000);
    updateTopbar();
  }
}
function gainExp(amount){
  P.exp+=amount;
  const need=EXP_TABLE[Math.min(P.level,EXP_TABLE.length-1)];
  if(P.exp>=need&&P.level<EXP_TABLE.length){
    P.level++; P.exp-=need; toast('🆙 เลเวลอัป! เลเวล '+P.level,'good',4000);
    checkBadgeUnlocks(); _notifyNewOutfitUnlock();
  }
  updateTopbar();
}
function _notifyNewOutfitUnlock(){
  for(const o of OUTFITS){
    if(o.reqLevel>0&&P.level>=o.reqLevel&&!P.ownedOutfits.includes(o.id)){
      if(o.price===0){ P.ownedOutfits.push(o.id); toast(`🎽 ปลดล็อกชุดใหม่: "${o.name}" ${o.emoji}!`,'good',4000); }
      else toast(`🔓 ชุด "${o.name}" พร้อมซื้อแล้ว! (🪙${o.price})`,'',3000);
    }
  }
}
function renderQuestList(){
  const el=document.getElementById('quest-list');
  el.innerHTML=QUEST_DEFS.map(q=>{
    const done=P.questsDone.includes(q.id);
    const prog=P.questProgress[q.id]||0;
    const pct=Math.min(100,prog/q.goal*100);
    let pt='';
    if(q.type==='distance') pt=`${Math.round(prog)} / ${q.goal} ม.`;
    else if(q.type==='visit') pt=`${prog} / ${q.goal} สถานที่`;
    else pt=done?'สำเร็จแล้ว':'ยังไม่เสร็จ';
    return `<div class="quest-item ${done?'done':''}">
      <div class="quest-name">${done?'✅ ':''} ${q.name}</div>
      <div class="quest-prog">${q.desc}</div>
      ${!done?`<div class="quest-prog">${pt}</div><div class="pbar"><div class="pbar-fill" style="width:${pct}%"></div></div>`:''}
      <div class="quest-prog" style="margin-top:3px">รางวัล: 🪙${q.reward.coins} · ⭐${q.reward.exp}</div>
    </div>`;
  }).join('');
}
function updateQuestList(){ renderQuestList(); }

// ============================================================
// PLACES
// ============================================================
function renderPlaceList(){
  const el=document.getElementById('place-list');
  el.innerHTML=PLACES.map(pl=>{
    const open=isOpen(pl);
    return `<div class="place-item" onclick="showPlaceDetail('${pl.id}')">
      <span class="place-ico">${pl.icon}</span>
      <div>
        <div class="place-name">${pl.name}</div>
        <div class="place-hrs">${pl.hours} &nbsp;<span class="${open?'open':'closed'}">${open?'● เปิด':'○ ปิด'}</span></div>
      </div>
    </div>`;
  }).join('');
}
function showPlaceDetail(id){
  const pl=PLACES.find(p=>p.id===id); if(!pl) return;
  const open=isOpen(pl);
  document.getElementById('pd-title').textContent=pl.name;
  document.getElementById('pd-img').textContent=pl.emoji;
  document.getElementById('pd-type').textContent=pl.type;
  document.getElementById('pd-status').innerHTML=`<span class="${open?'open':'closed'}">${open?'● เปิด':'○ ปิด'}</span>`;
  document.getElementById('pd-hours').textContent=pl.hours;
  document.getElementById('pd-desc').textContent=pl.desc;
  openModal('modal-place');
}

// ============================================================
// SCHOOL WARN
// ============================================================
function checkSchoolWarn(){
  document.getElementById('school-warn').classList.toggle('visible',isSchoolOut());
}

// ============================================================
// TOPBAR
// ============================================================
function updateTopbar(){
  document.getElementById('tb-name').textContent=P.name.toUpperCase();
  const cb=BADGES.find(b=>b.id===(P.badge||'newcomer'));
  document.getElementById('tb-rank').textContent=cb?cb.name:RANKS[Math.min(P.level-1,RANKS.length-1)];
  document.getElementById('tb-coins').textContent='🪙 '+Math.floor(P.coins);
  const need=EXP_TABLE[Math.min(P.level,EXP_TABLE.length-1)];
  document.getElementById('tb-exp').textContent=`⭐ ${Math.floor(P.exp)}/${need}`;
  const bar=document.getElementById('tb-expbar');
  if(bar) bar.style.width=(need>0?Math.min(100,P.exp/need*100):100)+'%';
  document.getElementById('tb-lv').textContent='Lv.'+P.level;
  const co=OUTFITS.find(o=>o.id===(P.outfit||'farmer'))||OUTFITS[0];
  const dl=document.getElementById('player-dot-label');
  if(dl) dl.textContent=co.emoji;
}

// ============================================================
// SETTINGS
// ============================================================
function fillSettings(){
  const co=OUTFITS.find(o=>o.id===(P.outfit||'farmer'))||OUTFITS[0];
  const cb=BADGES.find(b=>b.id===(P.badge||'newcomer'))||BADGES[0];
  document.getElementById('s-name').textContent=P.name;
  document.getElementById('s-lv').textContent=P.level;
  document.getElementById('s-coins').textContent=Math.floor(P.coins)+' เหรียญ';
  document.getElementById('s-exp').textContent=Math.floor(P.exp)+' EXP';
  document.getElementById('s-quest').textContent=P.questsDone.length+' เควส';
  document.getElementById('s-outfit').textContent=co.emoji+' '+co.name;
  document.getElementById('s-badge').textContent=cb.icon+' '+cb.name;
  ['hot','cold','rain'].forEach(t=>document.getElementById('btn-'+t)?.classList.toggle('active',(P.theme||'hot')===t));
}
function setTheme(t){
  P.theme=t; applyThemeVFX(t); saveP(); fillSettings(); drawMap(); repositionPOIs();
}
function applyThemeVFX(t){
  document.body.className='theme-'+(t==='hot'?'hot':t==='cold'?'cold':'rain');
  clearFX();
  if(t==='cold') buildSnow();
  if(t==='rain') buildRain();
  ['hot','cold','rain'].forEach(th=>document.getElementById('btn-'+th)?.classList.toggle('active',th===t));
}
function clearFX(){ document.getElementById('rain-overlay').innerHTML=''; document.getElementById('snow-overlay').innerHTML=''; }
function buildRain(){
  const ro=document.getElementById('rain-overlay');
  for(let i=0;i<60;i++){
    const d=document.createElement('div'); d.className='rain-drop';
    d.style.left=Math.random()*100+'%'; d.style.height=(Math.random()*12+8)+'px';
    d.style.animationDuration=(Math.random()*.6+.5)+'s'; d.style.animationDelay=-(Math.random()*2)+'s';
    ro.appendChild(d);
  }
}
function buildSnow(){
  const so=document.getElementById('snow-overlay');
  '❄✦·*❅'.split('').forEach((_,ii)=>{
    for(let i=0;i<8;i++){
      const d=document.createElement('div'); d.className='snow-flake';
      d.textContent=['❄','✦','·','*','❅'][ii%5];
      d.style.left=Math.random()*100+'%'; d.style.fontSize=(Math.random()*.8+.5)+'rem';
      d.style.animationDuration=(Math.random()*5+4)+'s'; d.style.animationDelay=-(Math.random()*8)+'s';
      so.appendChild(d);
    }
  });
}
function resetData(){
  if(!confirm('รีเซ็ตข้อมูลทั้งหมดของ "'+P.name+'"?\nชุด เหรียญ เควส ยศ จะหายทั้งหมด')) return;
  localStorage.removeItem('kw_save_'+P.name);
  closeModal('modal-settings'); toast('รีเซ็ตแล้ว — รีโหลด','warn');
  setTimeout(()=>location.reload(),1500);
}

// ============================================================
// CHARACTER
// ============================================================
function fillChar(){
  const co=OUTFITS.find(o=>o.id===(P.outfit||'farmer'))||OUTFITS[0];
  const cb=BADGES.find(b=>b.id===(P.badge||'newcomer'))||BADGES[0];
  document.getElementById('char-emoji-display').textContent=co.emoji;
  /*
    TODO: เมื่อมีรูป sprite:
    document.getElementById('char-sprite-img').src=co.sprite||'images/char_farmer.png';
  */
  document.getElementById('char-badge-display').textContent=cb.name;
  document.getElementById('c-lv').textContent=P.level;
  document.getElementById('c-exp').textContent=Math.floor(P.exp);
  document.getElementById('c-coins').textContent=Math.floor(P.coins);
  document.getElementById('c-dist').textContent=P.totalDist>=1000?(P.totalDist/1000).toFixed(2)+' กม.':Math.round(P.totalDist)+' ม.';
  document.getElementById('c-quest').textContent=P.questsDone.length;
  document.getElementById('c-rank').textContent=cb.name;
  renderOutfitGrid(); renderBadgeList();
}

// ============================================================
// OUTFIT
// ============================================================
function renderOutfitGrid(){
  document.getElementById('outfit-grid').innerHTML=OUTFITS.map(o=>{
    if(o.gachaOnly&&!P.ownedOutfits.includes(o.id)) return `
      <div class="outfit-card locked">
        <span class="outfit-ico">🎰</span>
        <div class="outfit-name">${o.name}</div>
        <div class="outfit-price">สุ่มเท่านั้น</div>
        <div class="outfit-lock">${'⭐'.repeat(o.rarity)}</div>
      </div>`;
    const owned=P.ownedOutfits.includes(o.id);
    const equipped=P.outfit===o.id;
    const canBuy=P.level>=o.reqLevel;
    const locked=!owned&&!canBuy;
    let pt=owned?(equipped?'สวมอยู่':'มีแล้ว'):o.price===0&&canBuy?'ฟรี — กดสวม':!canBuy?`🔒 ต้อง Lv.${o.reqLevel}`:`🪙 ${o.price}`;
    return `<div class="outfit-card ${equipped?'equipped':''} ${locked?'locked':''}" onclick="equipOutfit('${o.id}')">
      <span class="outfit-ico">${o.emoji}</span>
      <div class="outfit-name">${o.name}</div>
      <div class="outfit-price">${pt}</div>
      <div class="outfit-lock">${o.rarity?'⭐'.repeat(o.rarity):''} ${o.desc}</div>
    </div>`;
  }).join('');
}
function equipOutfit(id){
  const o=OUTFITS.find(x=>x.id===id); if(!o) return;
  if(P.level<o.reqLevel){ toast(`🔒 ต้องถึง Lv.${o.reqLevel} (ตอนนี้ Lv.${P.level})`,'warn'); return; }
  if(!P.ownedOutfits.includes(id)){
    if(o.price===0){ P.ownedOutfits.push(id); }
    else{
      if(P.coins<o.price){ toast(`💸 เหรียญไม่พอ! ต้อง 🪙${o.price}`,'err'); return; }
      if(!confirm(`ซื้อชุด "${o.name}" ราคา 🪙${o.price}?`)) return;
      P.coins-=o.price; P.ownedOutfits.push(id); toast(`🛍 ซื้อ "${o.name}" แล้ว!`,'good');
    }
  }
  P.outfit=id; saveP(); updateTopbar();
  const dl=document.getElementById('player-dot-label');
  if(dl) dl.textContent=o.emoji;
  /*
    TODO: เมื่อมีรูป sprite:
    document.getElementById('player-sprite-img').src=o.sprite||'';
    document.getElementById('char-sprite-img').src=o.sprite||'images/char_farmer.png';
  */
  toast(`✅ สวมชุด "${o.name}"!`,'good');
  renderOutfitGrid();
  document.getElementById('char-emoji-display').textContent=o.emoji;
  document.getElementById('c-coins').textContent=Math.floor(P.coins);
}

// ============================================================
// BADGE
// ============================================================
function checkBadgeUnlocks(){
  let updated=false;
  for(const b of BADGES){
    if(!P.unlockedBadges.includes(b.id)&&b.unlockFn(P)){
      P.unlockedBadges.push(b.id); toast(`🏅 ปลดล็อกยศ: ${b.name}!`,'good',4000); updated=true;
    }
  }
  if(updated) saveP();
}
function renderBadgeList(){
  document.getElementById('badge-list').innerHTML=BADGES.map(b=>{
    const unlocked=P.unlockedBadges.includes(b.id);
    const equipped=P.badge===b.id;
    return `<div class="badge-row ${equipped?'eq':''} ${!unlocked?'lk':''}" onclick="equipBadge('${b.id}')">
      <span class="badge-ico">${b.icon}</span>
      <div class="badge-info">
        <div class="badge-name">${b.name} ${!unlocked?'🔒':''}</div>
        <div class="badge-cond">${b.cond}</div>
      </div>
      ${equipped?'<span class="badge-check">✓</span>':''}
    </div>`;
  }).join('');
}
function equipBadge(id){
  if(!P.unlockedBadges.includes(id)){
    const b=BADGES.find(x=>x.id===id);
    toast(`🔒 ยังไม่ปลดล็อก — ${b?b.cond:''}`, 'warn'); return;
  }
  P.badge=id; saveP(); updateTopbar();
  const b=BADGES.find(x=>x.id===id);
  document.getElementById('char-badge-display').textContent=b?b.name:'';
  document.getElementById('c-rank').textContent=b?b.name:'';
  toast(`🏅 เปลี่ยนยศเป็น "${b?.name}"!`,'good');
  renderBadgeList();
}

// ============================================================
// GACHA SYSTEM
// ============================================================
function _gachaPick(){
  // ถ่วงน้ำหนัก
  const total=GACHA_POOL.reduce((s,g)=>s+g.weight,0);
  let r=Math.random()*total;
  for(const g of GACHA_POOL){ r-=g.weight; if(r<=0) return g.id; }
  return GACHA_POOL[0].id;
}

function doGacha(times){
  const cost=times===1?GACHA_COST_1:GACHA_COST_10;
  if(P.coins<cost){ toast(`💸 เหรียญไม่พอ! ต้อง 🪙${cost}`,'err'); return; }
  P.coins-=cost; P.gachaPulls=(P.gachaPulls||0)+times;

  const results=[];
  for(let i=0;i<times;i++){
    const id=_gachaPick();
    const o=OUTFITS.find(x=>x.id===id)||OUTFITS[0];
    const isDupe=P.ownedOutfits.includes(id);
    if(!isDupe) P.ownedOutfits.push(id);
    else P.coins+=GACHA_DUPE_COINS; // เหรียญคืน
    results.push({id,o,isDupe});
    P.gachaHistory.unshift(o.emoji+o.name);
  }
  if(P.gachaHistory.length>30) P.gachaHistory=P.gachaHistory.slice(0,30);

  saveP(); updateTopbar(); checkBadgeUnlocks();

  // แสดงผล
  const box=document.getElementById('gacha-result');
  box.style.display='block';
  if(times===1){
    const {o,isDupe}=results[0];
    document.getElementById('gr-ico').textContent=o.emoji;
    document.getElementById('gr-ico').className='gacha-result-ico gacha-spin';
    setTimeout(()=>document.getElementById('gr-ico').className='gacha-result-ico',500);
    document.getElementById('gr-name').textContent=o.name+' '+'⭐'.repeat(o.rarity);
    document.getElementById('gr-tag').textContent=isDupe?`ชุดซ้ำ → ได้รับ 🪙${GACHA_DUPE_COINS} คืน`:'ได้ชุดใหม่! 🎉';
    document.getElementById('gr-tag').className='gacha-result-tag'+(isDupe?'':' new');
  } else {
    const newOnes=results.filter(r=>!r.isDupe).map(r=>r.o.emoji+r.o.name);
    const dupes=results.filter(r=>r.isDupe).length;
    document.getElementById('gr-ico').textContent=results.map(r=>r.o.emoji).join(' ');
    document.getElementById('gr-ico').style.fontSize='1.4rem';
    document.getElementById('gr-name').textContent=`ได้ใหม่ ${newOnes.length} ชุด${newOnes.length?': '+newOnes.join(', '):''}`;
    document.getElementById('gr-tag').textContent=dupes?`ชุดซ้ำ ${dupes} ชิ้น → คืน 🪙${dupes*GACHA_DUPE_COINS}`:'ได้ชุดใหม่ทั้งหมด!';
    document.getElementById('gr-tag').className='gacha-result-tag'+(newOnes.length>0?' new':'');
  }

  renderGachaHistory();
  // อัปเดตกริดชุดถ้า modal-char เปิดอยู่
  if(document.getElementById('modal-char').classList.contains('open')) renderOutfitGrid();
}

function renderGachaHistory(){
  const el=document.getElementById('gacha-history-list');
  if(!P.gachaHistory||!P.gachaHistory.length){
    el.innerHTML='<span style="font-size:.7rem;color:var(--text2)">ยังไม่มีประวัติ</span>'; return;
  }
  el.innerHTML=P.gachaHistory.slice(0,20).map(h=>`<div class="gacha-chip">${h}</div>`).join('');
}

// ============================================================
// SCREEN
// ============================================================
function showScreen(id){
  document.querySelectorAll('.screen').forEach(s=>s.classList.remove('active'));
  document.getElementById(id).classList.add('active');
}