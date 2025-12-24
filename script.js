/* ===== MEMORY ===== */
let memory = JSON.parse(localStorage.getItem("neural-memory")) || {
  rank:{exp:0,level:0},
  quest:null,
  scan:null
};

function save(){
  localStorage.setItem("neural-memory",JSON.stringify(memory));
}

/* ===== TIME ===== */
setInterval(()=>{
  time.textContent=new Date().toLocaleTimeString();
},1000);

/* ===== BOOT ===== */
setTimeout(()=>{
  boot.style.display="none";
  system.classList.remove("hidden");
  speak("System online.");
  generateQuest();
  updateRankUI();
},2500);

/* ===== VOICE ===== */
function speak(text){
  if(!speechSynthesis)return;
  const v=new SpeechSynthesisUtterance(text);
  v.rate=.85; v.pitch=.6;
  speechSynthesis.cancel();
  speechSynthesis.speak(v);
}

/* ===== DIRECTIVES ===== */
const DIRECTIVES=[
  "OBSERVING USER",
  "ANALYZING POTENTIAL",
  "CALCULATING GROWTH",
  "EVOLUTION PENDING"
];
let d=0;
setInterval(()=>{
  directive.textContent=DIRECTIVES[d++%DIRECTIVES.length];
},2200);

/* ===== RANK ===== */
const RANKS=[
 {n:"E",r:0},
 {n:"D",r:100},
 {n:"C",r:300},
 {n:"B",r:700},
 {n:"A",r:1500},
 {n:"S",r:3000}
];

function updateRankUI(){
  const cur=RANKS[memory.rank.level];
  const next=RANKS[memory.rank.level+1];
  rankValue.textContent=cur.n;
  if(!next){
    rankFill.style.width="100%";
    rankExp.textContent="MAX";
    return;
  }
  const pct=(memory.rank.exp-cur.r)/(next.r-cur.r)*100;
  rankFill.style.width=Math.min(100,pct)+"%";
  rankExp.textContent=`${memory.rank.exp} / ${next.r} EXP`;
}

function checkRankUp(){
  const next=RANKS[memory.rank.level+1];
  if(next && memory.rank.exp>=next.r){
    memory.rank.level++;
    speak("Rank increased.");
  }
}

/* ===== QUEST ===== */
const QUESTS=[
  "Physical training 10 minutes",
  "Deep focus 30 minutes",
  "Learn one new concept",
  "Improve posture awareness",
  "Hydration discipline"
];

function today(){
  return new Date().toDateString();
}

function generateQuest(){
  if(memory.quest && memory.quest.date===today()){
    renderQuest(); return;
  }
  memory.quest={
    text:QUESTS[Math.floor(Math.random()*QUESTS.length)],
    done:false,
    date:today()
  };
  save();
  speak("New objective generated.");
  renderQuest();
}

function renderQuest(){
  questText.textContent=memory.quest.text;
  completeBtn.disabled=memory.quest.done;
  completeBtn.textContent=memory.quest.done?"COMPLETED":"COMPLETE";
}

completeBtn.onclick=()=>{
  if(memory.quest.done)return;
  memory.quest.done=true;
  memory.rank.exp+=20; // slow growth
  checkRankUp();
  save();
  updateRankUI();
  speak("Objective completed.");
  renderQuest();
};

/* ===== CAMERA ANALYSIS ===== */
let lastFrame=null;
scanBtn.onclick=async()=>{
  speak("Reality link initiated.");
  const stream=await navigator.mediaDevices.getUserMedia({video:true});
  camera.srcObject=stream;
  setTimeout(scanFrame,1500);
};

function scanFrame(){
  scan.width=camera.videoWidth;
  scan.height=camera.videoHeight;
  const ctx=scan.getContext("2d");
  ctx.drawImage(camera,0,0);
  const frame=ctx.getImageData(0,0,scan.width,scan.height);
  let motion=0;

  if(lastFrame){
    for(let i=0;i<frame.data.length;i+=4){
      motion+=Math.abs(frame.data[i]-lastFrame.data[i]);
    }
  }
  lastFrame=frame;
  memory.scan={motion,time:Date.now()};
  save();
  scanResult.innerHTML=`Presence: ${motion>10?"DETECTED":"IDLE"}`;
  speak("Scan complete.");
}



