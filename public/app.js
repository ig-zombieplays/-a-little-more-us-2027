// Public frontend settings. Never place a Supabase secret/service-role key here.
const SUPABASE_URL = "https://oiacnexqtsodmbdoggav.supabase.co";
const SUPABASE_PUBLISHABLE_KEY = "sb_publishable_wnVy-ooLhsDdH3Htp1FDjw_h-Vo-cNT";
const db = window.supabase.createClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY);

const $ = (id) => document.getElementById(id);
const screens = ["loginScreen","introScreen","fireworksScreen","gardenScreen","cakeScreen","promiseScreen","sorryScreen"];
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
  const field=$("fireworkField");
  for(let i=0;i<22;i++){
    const b=document.createElement("i"); b.className="burst";
    b.style.left=(10+Math.random()*80)+"%"; b.style.top=(12+Math.random()*55)+"%";
    b.style.animationDelay=(Math.random()*.8)+"s"; field.appendChild(b);
    setTimeout(()=>b.remove(),2400);
  }
  $("launchBtn").classList.add("hidden");
  $("toGardenBtn").classList.remove("hidden");
});
$("toGardenBtn").addEventListener("click",()=>showScreen("gardenScreen"));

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
  const el=$("apologyText"); if(el.dataset.done)return;
  el.dataset.done="1"; let i=0;
  const timer=setInterval(()=>{el.textContent=apology.slice(0,++i);if(i>=apology.length)clearInterval(timer)},28);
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
