
const roles=[
 {name:'ROOT',icon:'◉',desc:'deep grounded pulse'},
 {name:'WIND',icon:'≈',desc:'continuous breath'},
 {name:'WATER',icon:'∿',desc:'flowing tone'},
 {name:'BIRD',icon:'⌁',desc:'short bright calls'},
 {name:'HEART',icon:'♥',desc:'rhythmic pulse'},
 {name:'MOSS',icon:'⋯',desc:'soft textured sound'},
 {name:'RAIN',icon:'⋮',desc:'tiny repeating events'},
 {name:'MOON',icon:'◌',desc:'long sustained tone'},
 {name:'SEED',icon:'✣',desc:'small repeating motif'},
 {name:'STONE',icon:'◇',desc:'steady low tone'},
 {name:'LEAF',icon:'⌇',desc:'light short breath'},
 {name:'EMBER',icon:'✦',desc:'bright warm pulse'}
];
const animals=[
 ['Deer','🦌'],['Crane','🕊️'],['Raccoon','🦝'],['Fox','🦊'],['Wolf','🐺'],['Owl','🦉'],
 ['Bear','🐻'],['Rabbit','🐇'],['Otter','🦦'],['Boar','🐗'],['Cat','🐈'],['Butterfly','🦋']
];

const scenes=[
 {
  label:'THE THRESHOLD · SHARED GATHERING',
  title:'Mirrorwood does not recognize you yet.',
  sub:'The forest is listening. A gathering can grow to 12 distinct voices.',
  message:'The forest is listening.',
  primary:'Begin the listening →',
  html:`<h3>The Threshold</h3><p>People arrive from different places. Mirrorwood is not a backdrop. It is a living listener that refuses automatic human entry.</p><p class="prompt">What does it feel like to discover that you cannot simply enter the living world on human terms?</p>`
 },
 {
  label:'SHARE YOUR SIGNAL · INDIVIDUAL VOICE',
  title:'Let the forest hear what is uniquely yours.',
  sub:'Speak for a few seconds. The system translates your voice into a sonic trace.',
  message:'This is how the forest hears your voice.',
  primary:'Capture my signal →',
  html:`<h3>Share your signal</h3><p>The browser reflects simple audio features such as energy and frequency. It does not diagnose emotion.</p><p class="prompt">What are you trying to bring into the world?</p><div class="story-actions"><button id="capture" class="solid-button">Capture voice signature</button></div><div class="cards" id="signatureCards"></div>`
 },
 {
  label:'THE FOREST HEARS · DIFFERENCE',
  title:'The forest can hear each of you.',
  sub:'Different rhythms, different tones, different ways of being present.',
  message:'I can hear each of you. But I cannot hear you together.',
  primary:'Reveal the difference →',
  html:`<h3>Difference is not the problem.</h3><p>Each voice becomes a distinct pattern. The threshold stays closed because individual expression has not yet become relationship.</p><div class="cards" id="differenceCards"></div>`
 },
 {
  label:'FOREST ORCHESTRA · COLLECTIVE RESONANCE',
  title:'Keep your difference. Find your place in the whole.',
  sub:'The group becomes a living orchestra without becoming the same.',
  message:'Follow the pulse. Then listen beyond it.',
  primary:'Start the forest pulse →',
  html:`<h3>The Forest Orchestra</h3><p>Each participant becomes a different forest instrument. No musical skill is required. The prototype listens mainly for participation and timing.</p><div class="cards" id="instrumentCards"></div><p class="prompt">Don’t become the same. Become connected.</p>`
 },
 {
  label:'THE MIRROR · TRANSFORMATION',
  title:'Resonance changes the threshold.',
  sub:'When the group becomes a living pattern, the Ear begins to open.',
  message:'Mirrorwood recognizes the gathering.',
  primary:'Look into the mirror →',
  html:`<h3>The Ear becomes a portal.</h3><p>The gate does not open because one voice dominates. It opens because distinct voices become mutually responsive.</p><p class="prompt">You don’t open the gate. You tune into it.</p>`
 },
 {
  label:'ENTER MIRRORWOOD · ANIMAL REFLECTION',
  title:'You enter together without becoming the same.',
  sub:'The forest returns each voice as a different living form.',
  message:'Mirrorwood welcomes you in another form.',
  primary:'Enter Mirrorwood →',
  html:`<h3>Animal Reflection</h3><p>Each participant receives a different poetic animal form. In this prototype the mapping is deterministic; later it can combine voice, choice and group perception.</p><div class="cards" id="animalCards"></div><p class="prompt">The forest did not ask you to lose your voice. It asked you to discover how your voice can become part of something larger.</p>`
 }
];

let people=[],selfId=null,scene=0,resonance=0,signatures={},pulseOn=false,groupSim=false;
let audioCtx,analyser,src,stream,timeData,freqData,energy=0,dominant=0,lastBeat=performance.now(),timer,raf;
const beatMs=937.5;
const q=s=>document.querySelector(s), qa=s=>[...document.querySelectorAll(s)];

function makeId(){return Math.random().toString(36).slice(2,9)}
function randomRoom(){return 'GROVE-'+String(Math.floor(Math.random()*99)+1).padStart(2,'0')}
function initials(name){return name.trim().split(/\s+/).map(x=>x[0]).join('').slice(0,2).toUpperCase()||'?'}
function addPerson(name,isSelf=false){
 const id=makeId(), idx=people.length;
 people.push({id,name,role:roles[idx%roles.length],animal:animals[idx%animals.length],isSelf});
 if(isSelf)selfId=id;
 renderPeople();renderVoiceRows();
 return id;
}

function renderPeople(){
 const w=q('#peopleList'); if(!w)return;
 w.innerHTML='';
 people.forEach(p=>{
   const d=document.createElement('div');
   d.className='person'+(p.id===selfId?' active':'');
   d.innerHTML=`<div class="avatar">${initials(p.name)}</div><div><b>${p.name}</b><small>○ ${signatures[p.id]?'HEARD':'WAITING'}</small></div><div class="person-wave"></div>`;
   w.appendChild(d);
 });
 q('#presenceCount').textContent=`${people.length}/12`;
 q('#animalCluster').innerHTML=people.map(p=>`<span>${p.animal[1]}</span>`).join('');
}

function renderVoiceRows(){
 const w=q('#voiceRows'); if(!w)return;
 w.innerHTML='';
 people.slice(0,12).forEach(p=>{
   const row=document.createElement('div');row.className='voice-row';
   row.innerHTML=`<div class="voice-row-top"><span>${p.name}</span><span class="voice-role">${p.role.name}</span></div><div class="voice-line"><div class="voice-signal"></div></div>`;
   w.appendChild(row);
 });
}

function navActive(){
 qa('.journey-item').forEach(b=>{
   const n=Number(b.dataset.scene);
   b.classList.toggle('active',n===scene);
 });
}

function signatureCard(p){
 const s=signatures[p.id];
 return `<div class="sig"><b>${p.name}</b><div class="sig-wave" style="opacity:${s?1:.28};transform:scaleY(${s?Math.min(1.25,.75+s.energy*5):.65})"></div><small>${s?Math.round(s.frequency)+' Hz · captured':'waiting for signal'}</small></div>`;
}
function instrumentCard(p){return `<div class="instrument"><b>${p.role.name}</b><div class="instrument-icon">${p.role.icon}</div><small>${p.name}<br>${p.role.desc}</small></div>`}
function animalCard(p){return `<div class="reflection"><div class="avatar">${initials(p.name)}</div><div class="animal-icon">${p.animal[1]}</div><div class="animal-name">${p.animal[0]}</div><small>${p.name}</small></div>`}

function renderScene(){
 const s=scenes[scene];
 q('#sceneLabel').textContent=s.label;
 q('#sceneTitle').textContent=s.title;
 q('#sceneSub').textContent=s.sub;
 q('#forestMessage').textContent=s.message;
 q('#scenePrimary').textContent=s.primary;
 q('#story').innerHTML=s.html;
 navActive();

 if(scene===1){
   q('#signatureCards').innerHTML=people.map(signatureCard).join('');
   q('#capture').onclick=captureSignature;
 }
 if(scene===2)q('#differenceCards').innerHTML=people.map(signatureCard).join('');
 if(scene===3)q('#instrumentCards').innerHTML=people.map(instrumentCard).join('');
 if(scene===5)q('#animalCards').innerHTML=people.map(animalCard).join('');

 q('#ear').classList.toggle('open',scene>=4||resonance>=80);
 q('#footerLeft').textContent=scene===3?'listen for the shared pulse.':'the forest is listening.';
 q('#scenePrimary').onclick=()=>{
   if(scene===1){captureSignature(); return;}
   if(scene===3){togglePulse();return;}
   if(scene<5)go(scene+1);
 };
}

function go(n){
 scene=Math.max(0,Math.min(5,n));
 renderScene();
}
qa('.journey-item').forEach(b=>b.onclick=()=>{
 const n=Number(b.dataset.scene);
 if(n<0){q('#experience').classList.add('hidden');q('#join').classList.remove('hidden');scene=-1;navActive();}
 else if(!q('#experience').classList.contains('hidden'))go(n);
});

q('#randomRoom').onclick=()=>q('#roomInput').value=randomRoom();
q('#joinBtn').onclick=()=>{
 const name=q('#nameInput').value.trim()||'Explorer';
 const room=q('#roomInput').value.trim()||randomRoom();
 q('#join').classList.add('hidden');q('#experience').classList.remove('hidden');
 q('#headerRoom').textContent=room;q('#selfName').textContent=name;
 addPerson(name,true);scene=0;renderScene();startDrawing();
};
q('#demoBtn').onclick=()=>{
 const room=randomRoom();
 q('#join').classList.add('hidden');q('#experience').classList.remove('hidden');
 q('#headerRoom').textContent=room;
 addPerson('You',true);
 ['Explorer 2','Explorer 3','Explorer 4','Explorer 5'].forEach(n=>addPerson(n));
 q('#selfName').textContent='You';scene=0;renderScene();startDrawing();
};
q('#addDemoPerson').onclick=()=>{
 if(people.length<12)addPerson('Explorer '+(people.length+1));
};
q('#scenePrimary').onclick=()=>go(scene+1);

async function enableMic(){
 try{
  stream=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:true,noiseSuppression:true},video:false});
  audioCtx=new (window.AudioContext||window.webkitAudioContext)();
  analyser=audioCtx.createAnalyser();analyser.fftSize=2048;analyser.smoothingTimeConstant=.72;
  src=audioCtx.createMediaStreamSource(stream);src.connect(analyser);
  timeData=new Uint8Array(analyser.fftSize);freqData=new Uint8Array(analyser.frequencyBinCount);
  q('#micNote').textContent='Microphone active. Raw audio is not stored.';
  q('#micBtn').textContent='Microphone enabled';
 }catch(e){
  q('#micNote').textContent='Microphone permission was not granted.';
 }
}
q('#micBtn').onclick=enableMic;

function calcEnergy(){
 analyser.getByteTimeDomainData(timeData);let sum=0;
 for(const v of timeData){const x=(v-128)/128;sum+=x*x}
 return Math.sqrt(sum/timeData.length);
}
function calcFreq(){
 analyser.getByteFrequencyData(freqData);let max=0,idx=0;
 for(let i=2;i<freqData.length;i++)if(freqData[i]>max){max=freqData[i];idx=i}
 return idx*audioCtx.sampleRate/analyser.fftSize;
}
function alignment(){
 if(!pulseOn)return null;
 const now=performance.now(),phase=((now-lastBeat)%beatMs+beatMs)%beatMs,dist=Math.min(phase,beatMs-phase);
 return Math.max(0,1-dist/(beatMs/2));
}
function drawWave(){
 const c=q('#wave');if(!c)return;const ctx=c.getContext('2d');ctx.clearRect(0,0,c.width,c.height);
 ctx.beginPath();ctx.strokeStyle='#93aa82';ctx.lineWidth=2;
 if(analyser){
   analyser.getByteTimeDomainData(timeData);
   const step=c.width/timeData.length;
   for(let i=0;i<timeData.length;i++){
     const x=i*step,y=(timeData[i]/255)*c.height;
     i?ctx.lineTo(x,y):ctx.moveTo(x,y);
   }
 }else{ctx.moveTo(0,c.height/2);ctx.lineTo(c.width,c.height/2)}
 ctx.stroke();
}
function loop(){
 if(analyser){
   energy=calcEnergy();dominant=calcFreq();const a=alignment();
   q('#energyVal').textContent=energy.toFixed(2);
   q('#freqVal').textContent=(dominant?Math.round(dominant):'—')+' Hz';
   q('#alignVal').textContent=a===null?'—':Math.round(a*100)+'%';
   q('#signalState').textContent=energy>.026?'SIGNAL DETECTED':'LISTENING';
   if(scene===3&&pulseOn&&energy>.026){
     const score=((a??.4)*.65+Math.min(1,energy*9)*.35)*(groupSim?1:.35);
     setRes(resonance+score*.45);
   }
 }
 drawWave();raf=requestAnimationFrame(loop);
}
function startDrawing(){if(!raf)loop()}

function captureSignature(){
 if(!selfId)return;
 signatures[selfId]={energy:energy||(.04+Math.random()*.05),frequency:dominant||150+Math.random()*480};
 renderPeople();renderVoiceRows();renderScene();
}
function setRes(v){
 resonance=Math.max(0,Math.min(100,v));
 q('#resNum').textContent=Math.round(resonance)+'%';
 q('#resFill').style.width=resonance+'%';
 q('#ear').classList.toggle('open',scene>=4||resonance>=80);
 if(resonance>=80&&scene===3)q('#forestMessage').textContent='Mirrorwood recognizes a shared rhythm.';
}
function togglePulse(){
 pulseOn=!pulseOn;
 q('#ear').classList.toggle('pulsing',pulseOn);
 q('#pulseBtn').textContent=pulseOn?'STOP FOREST PULSE':'START FOREST PULSE';
 if(pulseOn){lastBeat=performance.now();clearInterval(timer);timer=setInterval(()=>lastBeat=performance.now(),beatMs)}
 else clearInterval(timer);
}
q('#pulseBtn').onclick=togglePulse;
q('#simulateBtn').onclick=()=>{groupSim=!groupSim;q('#simulateBtn').textContent=groupSim?'GROUP SIMULATION ACTIVE':'SIMULATE GROUP'};
q('#boostBtn').onclick=()=>setRes(resonance+20);

navActive();
