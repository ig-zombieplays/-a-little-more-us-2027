// Supabase public project configuration. Never place a service-role key here.
const SUPABASE_URL = "https://oiacnexqtsodmbdoggav.supabase.co";
const SUPABASE_PUBLISHABLE_KEY = "sb_publishable_wnVy-ooLhsDdH3Htp1FDjw_h-Vo-cNT";
const db = window.supabase.createClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY);

const $ = id => document.getElementById(id);
const screens = ["login","intro","fireworks","garden","resolutions","sorry"];
function show(id){screens.forEach(s=>$(s).classList.toggle("active",s===id));}
$("loginBtn").addEventListener("click", async()=>{
  $("loginError").textContent="";
  const {error}=await db.auth.signInWithPassword({email:$("email").value.trim(),password:$("password").value});
  if(error){$("loginError").textContent="Couldn't sign in. Check the email and password, then try again.";return;}
  show("intro");
});
$("startBtn").onclick=()=>show("fireworks");
$("launchBtn").onclick=()=>{
  $("burst").textContent="✧ ✦ ✧  ✨  ✧ ✦ ✧";
  $("newYearText").classList.add("show");
  $("voicePrompt").classList.remove("hidden");
  $("greetingAudio").classList.remove("hidden");
  $("gardenBtn").classList.remove("hidden");
  $("launchBtn").disabled=true;
};
$("gardenBtn").onclick=()=>show("garden");
document.querySelectorAll(".garden-item[data-note]").forEach(b=>b.onclick=()=>{$("gardenMessage").textContent=b.dataset.note;});
$("gift").onclick=()=>{$("gardenMessage").textContent="A reminder: you are loved, more than words can hold. ♡";};
$("cat").onclick=()=>{$("gardenMessage").textContent="Meow. Excuse me, madam. I was clearly waiting for attention.";};
$("balloon").onclick=()=>{$("gardenMessage").textContent="Pop! May the little worries float away.";};
$("cutCake").onclick=()=>{$("gardenMessage").textContent="A sweet new year, and another chapter of us. ♡";};
$("resolutionsBtn").onclick=()=>show("resolutions");
$("savePromises").onclick=async()=>{
  $("saveStatus").textContent="Saving…";
  const {error}=await db.from("resolutions").insert({
    promise_to_self:$("selfPromise").value,
    promise_to_relationship:$("usPromise").value,
    promise_to_amit:$("amitPromise").value
  });
  $("saveStatus").textContent=error?"Couldn't save just now. Please try again.":"Your promises are safely saved. ♡";
};
$("sorryBtn").onclick=()=>show("sorry");
let soundOn=false;
$("soundToggle").onclick=()=>{soundOn=!soundOn;$("soundToggle").textContent=soundOn?"Sound: on":"Sound: off";};
