
// =====================
// NAVIGATION
// =====================

function hideAll() {
  document.querySelectorAll("section").forEach(s => s.classList.add("hidden"));
}

window.showSection = function(id) {
  document.getElementById("homeScreen").style.display = "none";
  document.getElementById("overview").style.display = "none";
  hideAll();
  document.getElementById(id).classList.remove("hidden");
};

window.goHome = function() {
  document.getElementById("homeScreen").style.display = "block";
  document.getElementById("overview").style.display = "block";
  hideAll();
  updateOverview();
};

// =====================
// INIT
// =====================

window.addEventListener("load", () => {
  loadBackup();   // 🔥 RESTORE FIRST

  renderNotes();
  renderHabits();
  renderCalendar();
  loadWeather();

  goHome();
});

// =====================
// STORAGE HELPERS
// =====================

function get(k){return JSON.parse(localStorage.getItem(k))||[]}
function set(k,v){localStorage.setItem(k,JSON.stringify(v))}

// =====================
// WEATHER
// =====================

window.loadWeather = async function () {
  const el = document.getElementById("weather");

  try {
    const res = await fetch(
      "https://api.open-meteo.com/v1/forecast?latitude=51.1942&longitude=5.9875&current_weather=true"
    );

    const data = await res.json();

    el.innerHTML = `🌤 ${data.current_weather.temperature}°C`;
  } catch {
    el.innerHTML = "Weather unavailable";
  }
};

// =====================
// NOTES + SEARCH
// =====================

let notes = get("notes");

window.addNote = function() {
  const val = document.getElementById("noteInput").value;
  if(!val) return;

  notes.push({id:Date.now(),text:val});
  set("notes",notes);
  renderNotes();
};

window.deleteNote = function(id){
  if(!confirm("Delete note?")) return;
  notes = notes.filter(n=>n.id!==id);
  set("notes",notes);
  renderNotes();
};

window.renderNotes = function() {
  const list = document.getElementById("notesList");
  const search = document.getElementById("noteSearch")?.value?.toLowerCase() || "";

  list.innerHTML = "";

  notes
    .filter(n => n.text.toLowerCase().includes(search))
    .forEach(n => {
      list.innerHTML += `
        <li>${n.text}
        <button onclick="deleteNote(${n.id})">❌</button></li>
      `;
    });
};

// =====================
// HABITS + STREAKS
// =====================

let habits = get("habits");

window.addHabit = function() {
  const n = document.getElementById("habitName").value;
  if(!n) return;

  habits.push({id:Date.now(),name:n,streak:0,done:false});
  set("habits",habits);
  renderHabits();
};

window.toggleHabit = function(id){
  habits = habits.map(h=>{
    if(h.id===id){
      h.done = !h.done;
      if(h.done) h.streak = (h.streak||0) + 1;
    }
    return h;
  });

  set("habits",habits);
  renderHabits();
};

window.deleteHabit = function(id){
  if(!confirm("Delete habit?")) return;
  habits = habits.filter(h=>h.id!==id);
  set("habits",habits);
  renderHabits();
};

window.renderHabits = function(){
  const list = document.getElementById("habitsList");
  list.innerHTML = "";

  habits.forEach(h=>{
    list.innerHTML += `
      <li>
        ${h.name} 🔥${h.streak || 0}
        <button onclick="toggleHabit(${h.id})">✔</button>
        <button onclick="deleteHabit(${h.id})">❌</button>
      </li>
    `;
  });
};

// =====================
// CALENDAR (SORTED)
// =====================

let events = get("events");

window.addCalendarEvent = function(){
  const d = document.getElementById("daySelect").value;
  const t = document.getElementById("eventTime").value;
  const n = document.getElementById("eventName").value;

  if(!n||!t) return;

  events.push({id:Date.now(),day:d,time:t,name:n});
  set("events",events);
  renderCalendar();
};

window.deleteEvent = function(id){
  if(!confirm("Delete event?")) return;
  events = events.filter(e=>e.id!==id);
  set("events",events);
  renderCalendar();
};

window.renderCalendar = function(){
  const c = document.getElementById("weeklyCalendar");
  const days=["Monday","Tuesday","Wednesday","Thursday","Friday","Saturday","Sunday"];

  c.innerHTML="";

  days.forEach(day=>{
    const col=document.createElement("div");

    col.innerHTML=`<b>${day}</b>`;

    events
      .filter(e=>e.day===day)
      .sort((a,b)=>a.time.localeCompare(b.time))
      .forEach(e=>{
        col.innerHTML += `
          <div class="event">
            ${e.time} ${e.name}
            <button onclick="deleteEvent(${e.id})">❌</button>
          </div>
        `;
      });

    c.appendChild(col);
  });
};

// =====================
// OVERVIEW
// =====================

function updateOverview(){
  const el = document.getElementById("overviewContent");

  el.innerHTML = `
    📝 Notes: ${notes.length}<br>
    ⏰ Habits: ${habits.length}<br>
    📅 Events: ${events.length}
  `;
}

// =====================
// EXPORT BACKUP (MANUAL)
// =====================

window.exportData = function(){
  const data = {
    notes,
    habits,
    events
  };

  const blob = new Blob([JSON.stringify(data)], {type:"application/json"});
  const url = URL.createObjectURL(blob);

  const a = document.createElement("a");
  a.href = url;
  a.download = "dashboard-backup.json";
  a.click();
};

// =====================
// 🔥 AUTO BACKUP SYSTEM
// =====================

function saveBackup() {
  const data = {
    notes,
    habits,
    events,
    time: Date.now()
  };

  localStorage.setItem("AUTO_BACKUP", JSON.stringify(data));
}

function loadBackup() {
  const data = JSON.parse(localStorage.getItem("AUTO_BACKUP"));

  if (!data) return;

  localStorage.setItem("notes", JSON.stringify(data.notes || []));
  localStorage.setItem("habits", JSON.stringify(data.habits || []));
  localStorage.setItem("events", JSON.stringify(data.events || []));
}

// Save when leaving app
window.addEventListener("beforeunload", saveBackup);

// Save when switching tabs (important for iPhone)
document.addEventListener("visibilitychange", () => {
  if (document.visibilityState === "hidden") {
    saveBackup();
  }
});