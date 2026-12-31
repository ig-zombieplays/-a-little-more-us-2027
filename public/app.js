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
