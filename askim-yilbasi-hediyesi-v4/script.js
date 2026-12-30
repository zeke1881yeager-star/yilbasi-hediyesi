const $ = id => document.getElementById(id);

// Tiny, irregular snowflakes — deliberately subtle, like paper confetti.
const snow = $("snow");
function makeSnow(){
  const count = Math.min(42, Math.floor(innerWidth / 15));
  snow.innerHTML = "";
  for(let i=0;i<count;i++){
    const flake=document.createElement("span");
    flake.className="snowflake";
    flake.textContent=Math.random()>.72?"✧":"·";
    flake.style.left=Math.random()*100+"%";
    flake.style.animationDuration=(9+Math.random()*13)+"s";
    flake.style.animationDelay=(-Math.random()*18)+"s";
    flake.style.fontSize=(7+Math.random()*8)+"px";
    snow.appendChild(flake);
  }
}
makeSnow(); addEventListener("resize",makeSnow);

// A few slow, soft dust motes — deliberately sparse, not a glitter overlay.
function addDust(){
  const old=document.querySelector(".dust-field");
  if(old) old.remove();
  const field=document.createElement("div");
  field.className="dust-field";
  field.setAttribute("aria-hidden","true");
  field.style.cssText="position:fixed;inset:0;pointer-events:none;z-index:3;overflow:hidden";
  for(let i=0;i<13;i++){
    const mote=document.createElement("i");
    mote.style.cssText=[
      "position:absolute","left:"+Math.random()*100+"%",
      "top:"+Math.random()*100+"%","width:2px","height:2px",
      "border-radius:50%","background:#b78d78","opacity:.0",
      "box-shadow:0 0 7px 1px #c5a18b55",
      "animation:dust-drift "+(13+Math.random()*16)+"s "+(-Math.random()*20)+"s ease-in-out infinite"
    ].join(";");
    field.appendChild(mote);
  }
  document.body.appendChild(field);
}
addDust();

// Countdown to 1 January 2027 at local midnight.
const target = new Date(2027,0,1,0,0,0).getTime();
const pad = n => String(n).padStart(2,"0");
function updateCountdown(){
  let diff=Math.max(0,target-Date.now());
  const days=Math.floor(diff/86400000); diff%=86400000;
  const hours=Math.floor(diff/3600000); diff%=3600000;
  const minutes=Math.floor(diff/60000); const seconds=Math.floor(diff/1000)%60;
  $("days").textContent=pad(days); $("hours").textContent=pad(hours);
  $("minutes").textContent=pad(minutes); $("seconds").textContent=pad(seconds);
  if(target-Date.now()<=0){
    document.querySelector(".countdown-caption").textContent="mutlu yıllar aşkımm";
    document.querySelector(".countdown-paper>p").innerHTML="yeni yılın ilk dileği:<br>hep birlikte nice yıllara.";
  }
}
updateCountdown(); setInterval(updateCountdown,1000);

// Sections arrive gently, without the overdone glowing effects.
const revealObserver=new IntersectionObserver(entries=>{
  entries.forEach(entry=>{if(entry.isIntersecting){entry.target.classList.add("visible");revealObserver.unobserve(entry.target)}});
},{threshold:.12});
document.querySelectorAll(".reveal").forEach(el=>revealObserver.observe(el));

// Small hand-drawn confetti when the heart is touched.
function scatter(count=22){
  const glyphs=["♥","✧","✳","·"];
  for(let i=0;i<count;i++){
    const el=document.createElement("span");el.className="spark";
    el.textContent=glyphs[Math.floor(Math.random()*glyphs.length)];
    el.style.left=(innerWidth/2+(Math.random()-.5)*90)+"px";
    el.style.top=(innerHeight/2+(Math.random()-.5)*70)+"px";
    el.style.color=Math.random()>.45?"#9b5268":"#b89a68";
    el.style.setProperty("--x",(Math.random()-.5)*innerWidth*.7+"px");
    el.style.setProperty("--y",(Math.random()-.5)*innerHeight*.65+"px");
    document.body.appendChild(el);setTimeout(()=>el.remove(),1450);
  }
}
$("heartBtn").addEventListener("click",()=>{
  $("heartMessage").classList.add("show");
  $("tapHint").textContent="sana sakladığım şey buydu ♥";
  scatter(25);
});

// Typewriter letter begins when its paper enters view.
const letterText="Yeni bir yıla girerken tek dileğim yine seninle güzel anılar biriktirmek.\n\nBazen kelimeler hissettiklerimi anlatmaya yetmiyor. Ama şunu bilmeni istiyorum: gülüşün, sesin, varlığın benim için çok özel.\n\nTakvimler değişebilir, yıllar geçebilir; ben seninle daha çok şey biriktirmek istiyorum. Beraber gülelim, bazen saçmalayalım, bazen susup sadece yan yana olalım.\n\nBu yılın, gelecek yılların ve bütün güzel tesadüflerin en güzel tarafında sen ol.\n\nİyi ki varsın Aşkımm. Seni çok seviyorum. ❤️";
let letterStarted=false;
const letterObserver=new IntersectionObserver(entries=>{
  if(entries.some(e=>e.isIntersecting)&&!letterStarted){letterStarted=true;typeLetter()}
},{threshold:.25});
letterObserver.observe($("letter"));
function typeLetter(){
  const output=$("typedText"),cursor=$("cursor");let i=0;
  const timer=setInterval(()=>{
    output.textContent=letterText.slice(0,i++);
    if(i>letterText.length){clearInterval(timer);cursor.style.display="none"}
  },28);
}

// Optional user-supplied music. Start quietly; the listener can raise it anytime.
const music=$("bgMusic");
const volumeSlider=$("musicVolume");
const volumeValue=$("volumeValue");
let playing=false;

// Default to a soft background level (22%). The slider is always user-controlled.
music.volume=0.22;
volumeSlider.value="22";
volumeValue.textContent="22%";

volumeSlider.addEventListener("input",()=>{
  const level=Number(volumeSlider.value);
  music.volume=level/100;
  volumeValue.textContent=level+"%";
  // Moving the slider above zero while paused does not unexpectedly start playback.
});

$("musicToggle").addEventListener("click",async()=>{
  if(playing){
    music.pause();playing=false;
    $("musicIcon").textContent="♫";
    $("musicLabel").textContent="bir şarkı aç";
    return;
  }
  try{
    // Keep the selected slider level, but never start louder than the quiet default.
    if(music.volume===0 && Number(volumeSlider.value)>0) music.volume=Number(volumeSlider.value)/100;
    await music.play();playing=true;
    $("musicIcon").textContent="Ⅱ";
    $("musicLabel").textContent="şarkıyı durdur";
  }catch(error){
    $("musicLabel").textContent="mp3 dosyası ekle";
    $("musicToggle").title="MP3 dosyan assets/music.mp3 konumunda olmalı.";
  }
});
$("againBtn").addEventListener("click",()=>{window.scrollTo({top:0,behavior:"smooth"});scatter(18)});
