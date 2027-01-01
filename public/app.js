// Public frontend settings. Never place a Supabase secret/service-role key here.
const SUPABASE_URL = "https://oiacnexqtsodmbdoggav.supabase.co";
const SUPABASE_PUBLISHABLE_KEY = "sb_publishable_wnVy-ooLhsDdH3Htp1FDjw_h-Vo-cNT";
const db = window.supabase.createClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY);

const $ = (id) => document.getElementById(id);
const screens = ["loginScreen","introScreen","fireworksScreen","voiceScreen","gardenScreen","cakeScreen","promiseScreen","sorryScreen"];
function showScreen(id) {
  screens.forEach(s => $(s).classList.toggle("active", s === id));
  window.scrollTo({top:0,behavior:"smooth"});
}
function makeStars() {
  const field = $("stars");
  for (let i=0;i<95;i++) {
    const star=document.createElement("i"); star.className="star";
    star.style.left=(Math.random()*100)+"%"; star.style.top=(Math.random()*100)+"%";
    star.style.animationDelay=(Math.random()*4)+"s"; star.style.animationDuration=(2+Math.random()*4)+"s";
    field.appendChild(star);
  }
}
makeStars();

$("loginForm").addEventListener("submit", async (e) => {
  e.preventDefault();
  $("loginStatus").textContent = "Opening your little universe…";
  const {error} = await db.auth.signInWithPassword({
    email: $("email").value.trim(), password: $("password").value
  });
  if (error) { $("loginStatus").textContent = "That key didn't work. Please check the email and password."; return; }
  showScreen("introScreen");
});

$("revealBtn").addEventListener("click", () => showScreen("fireworksScreen"));
$("launchBtn").addEventListener("click", () => {
  const field = $("fireworkField");
  const launchButton = $("launchBtn");
  const nextButton = $("toGardenBtn");
  launchButton.disabled = true;
  launchButton.classList.add("launching");

  // Stagger several rockets, then bloom each into a layered gold/rose burst.
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const bursts = reducedMotion ? 1 : 5;
  for (let n = 0; n < bursts; n++) {
    const x = 14 + Math.random() * 72;
    const targetY = 17 + Math.random() * 39;
    const rocket = document.createElement("i");
    rocket.className = "rocket";
    rocket.style.left = x + "%";
    rocket.style.setProperty("--rise", (88 - targetY) + "vh");
    rocket.style.animationDelay = (n * (reducedMotion ? 0 : 420)) + "ms";
    field.appendChild(rocket);

    const bloom = () => {
      const palette = ["gold", "rose", "ivory"];
      const colour = palette[n % palette.length];
      const count = reducedMotion ? 12 : 34;
      for (let i = 0; i < count; i++) {
        const particle = document.createElement("i");
        particle.className = "firework-particle " + colour;
        particle.style.left = x + "%";
        particle.style.top = targetY + "%";
        particle.style.setProperty("--angle", (i * (360 / count) + (n * 11)) + "deg");
        particle.style.setProperty("--distance", (reducedMotion ? 35 : 48 + Math.random() * 54) + "px");
        particle.style.animationDelay = (Math.random() * 120) + "ms";
        field.appendChild(particle);
        setTimeout(() => particle.remove(), 1900);
      }
      rocket.remove();
    };
    if (reducedMotion) bloom();
    else rocket.addEventListener("animationend", bloom, { once: true });
    setTimeout(() => rocket.remove(), 2600 + n * 420);
  }

  $("newYearText").classList.remove("celebration-reveal");
  void $("newYearText").offsetWidth;
  $("newYearText").classList.add("celebration-reveal");
  setTimeout(() => {
    launchButton.classList.add("hidden");
    nextButton.classList.remove("hidden");
  }, reducedMotion ? 250 : 2900);
});
$("toGardenBtn").addEventListener("click",()=>showScreen("voiceScreen"));

// Voice-wish capture: records locally in the browser. Secure upload/email is a separate
// server-side integration and is deliberately not claimed until its storage/backend is configured.
(() => {
  const startBtn = $("recordStart"), stopBtn = $("recordStop"), retakeBtn = $("recordRetake");
  const continueBtn = $("recordContinue"), playback = $("recordPlayback");
  const timer = $("recordTimer"), status = $("recordStatus"), instruction = $("recordInstruction");
  const orb = $("recordOrb");
  let recorder = null, stream = null, chunks = [], blobUrl = null, startedAt = 0, timerId = null, recordingBlob = null, uploadedPath = null, uploadComplete = false, emailSent = false;
  const fmt = (seconds) => `${String(Math.floor(seconds/60)).padStart(2,"0")}:${String(seconds%60).padStart(2,"0")}`;
  const cleanupStream = () => { if(stream) stream.getTracks().forEach(t=>t.stop()); stream=null; };
  const reset = () => {
    if(blobUrl) URL.revokeObjectURL(blobUrl); blobUrl=null; recordingBlob=null; uploadedPath=null; uploadComplete=false; emailSent=false; chunks=[];
    playback.pause(); playback.removeAttribute("src"); playback.classList.add("hidden");
    timer.textContent="00:00"; status.textContent=""; startBtn.classList.remove("hidden");
    stopBtn.classList.add("hidden"); retakeBtn.classList.add("hidden"); continueBtn.classList.add("hidden"); continueBtn.disabled = true;
    instruction.textContent="Tap below to record your New Year wish. When you're finished, press Done.";
    orb.classList.remove("recording");
  };
  startBtn.addEventListener("click", async () => {
    if(!navigator.mediaDevices?.getUserMedia || !window.MediaRecorder) {
      status.textContent="Audio recording isn't supported in this browser. Please try the latest Chrome on Android or a laptop."; return;
    }
    try {
      stream = await navigator.mediaDevices.getUserMedia({audio:true});
      const mime = ["audio/webm;codecs=opus","audio/webm","audio/mp4"].find(t=>MediaRecorder.isTypeSupported(t));
      recorder = new MediaRecorder(stream, mime ? {mimeType:mime} : undefined);
      chunks=[];
      recorder.ondataavailable = e => { if(e.data?.size) chunks.push(e.data); };
      recorder.onerror = () => { status.textContent="Something interrupted the recording. Please try again."; cleanupStream(); };
      recorder.onstop = () => {
        cleanupStream(); recordingBlob = new Blob(chunks,{type:recorder.mimeType || "audio/webm"});
        if(!recordingBlob.size){status.textContent="No audio was captured. Please try again.";reset();return;}
        blobUrl=URL.createObjectURL(recordingBlob); playback.src=blobUrl; playback.classList.remove("hidden");
        instruction.textContent="Your wish is ready. Listen back, or record it again if you'd like.";
        retakeBtn.classList.remove("hidden"); continueBtn.classList.remove("hidden");
        status.textContent="Sending your wish privately… Please keep this page open.";
        orb.classList.remove("recording");
        deliverVoiceWish();
      };
      recorder.start(); startedAt=Date.now();
      startBtn.classList.add("hidden"); stopBtn.classList.remove("hidden"); orb.classList.add("recording");
      instruction.textContent="I'm listening, love… Tap Done when you've finished.";
      timerId=setInterval(()=>timer.textContent=fmt(Math.floor((Date.now()-startedAt)/1000)),250);
    } catch(err) {
      status.textContent = err?.name === "NotAllowedError" ? "Microphone permission was denied. Allow microphone access in your browser settings, then try again." : "Couldn't access the microphone. Please check that it's connected and try again.";
      cleanupStream();
    }
  });
  stopBtn.addEventListener("click",()=>{
    if(recorder && recorder.state!=="inactive") { clearInterval(timerId); stopBtn.classList.add("hidden"); recorder.stop(); }
  });
  async function deliverVoiceWish() {
    continueBtn.disabled = true;
    try {
      const { data: { user } } = await db.auth.getUser();
      if (!user) throw new Error("Please sign in again before sending your wish.");
      const extension = recordingBlob.type.includes("mp4") ? "m4a" : recordingBlob.type.includes("ogg") ? "ogg" : recordingBlob.type.includes("mpeg") ? "mp3" : "webm";
      if (!uploadComplete) {
        uploadedPath = `${user.id}/${Date.now()}-${crypto.randomUUID()}.${extension}`;
        const { error: uploadError } = await db.storage.from("voice-wishes").upload(uploadedPath, recordingBlob, {
          contentType: recordingBlob.type || "audio/webm", upsert: false
        });
        if (uploadError) throw uploadError;
        uploadComplete = true;
      }
      if (!emailSent) {
        const { error: notifyError } = await db.functions.invoke("notify-voice-wish", { body: { path: uploadedPath } });
        if (notifyError) throw notifyError;
        emailSent = true;
      }
      status.textContent = "Your voice wish has been delivered privately. ♡";
      continueBtn.textContent = "Continue to our garden →";
      continueBtn.disabled = false;
    } catch (err) {
      console.error("Voice wish delivery failed", err);
      status.textContent = "Your recording is saved on this device, but delivery needs another try. Please tap Send again.";
      continueBtn.disabled = false;
      continueBtn.textContent = "Send again ↻";
    }
  }
  retakeBtn.addEventListener("click",reset);
  continueBtn.addEventListener("click",()=>{
    if (!emailSent) { deliverVoiceWish(); return; }
    playback.pause(); showScreen("gardenScreen");
  });
})();

document.querySelectorAll(".garden-thing").forEach(btn=>btn.addEventListener("click",()=>{
  $("noteText").textContent=btn.dataset.note;
  $("noteCard").classList.add("show");
}));
$("closeNote").addEventListener("click",()=>$("noteCard").classList.remove("show"));
$("toCakeBtn").addEventListener("click",()=>showScreen("cakeScreen"));
$("cakeButton").addEventListener("click",()=>{
  $("cakeButton").classList.add("cut");
  $("cakeCaption").textContent="May every little wish find its way to you. Happy New Year, Aarvu!";
  $("toPromisesBtn").classList.remove("hidden");
});
$("toPromisesBtn").addEventListener("click",()=>showScreen("promiseScreen"));

$("promiseForm").addEventListener("submit",async(e)=>{
  e.preventDefault();
  $("promiseStatus").textContent="Saving your wishes…";
  const {data:{user}}=await db.auth.getUser();
  if(!user){$("promiseStatus").textContent="Please sign in again to save your wishes.";return;}
  const row={
    promise_to_self:$("selfPromise").value.trim(),
    promise_to_relationship:$("usPromise").value.trim(),
    promise_to_amit:$("amitPromise").value.trim()
  };
  const {error}=await db.from("resolutions").insert(row);
  $("promiseStatus").textContent=error
    ? "I couldn't save these just now. Please try once more."
    : "Your wishes are safely tucked away. ♡";
});
$("toSorryBtn").addEventListener("click",()=>{
  showScreen("sorryScreen");
  typeApology();
});
const apology="I'm really sorry for being unavailable tonight. I know we are already so far apart, and I couldn't be there to wish you on a call or video call either because of this family trip.";
function typeApology(){
  const el=$("apologyText");
  if(el.dataset.done)return;
  el.dataset.done="1";
  el.textContent=apology;
  el.classList.remove("apology-reveal");
  void el.offsetWidth;
  el.classList.add("apology-reveal");
}
$("videoButton").addEventListener("click",()=>{
  alert("The personal video hasn't been added yet. Add your video file and connect it here before sharing the website.");
});

// Browser audio is intentionally not autoplayed. The sound switch is a visual placeholder
// until a licensed/original audio file is added to the site.
let soundOn=false;
$("soundToggle").addEventListener("click",()=>{
  soundOn=!soundOn;
  $("soundToggle").innerHTML=soundOn?'♫ <span>Sound on (audio not added)</span>':'♫ <span>Sound off</span>';
});
