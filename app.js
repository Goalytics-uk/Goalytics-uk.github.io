const FORMATIONS = {
  "4-2-3-1": [
    { x: 50, y: 90 },
    { x: 16, y: 74 }, { x: 38, y: 76 }, { x: 62, y: 76 }, { x: 84, y: 74 },
    { x: 36, y: 58 }, { x: 64, y: 58 },
    { x: 18, y: 38 }, { x: 50, y: 40 }, { x: 82, y: 38 },
    { x: 50, y: 18 }
  ],
  "4-3-3": [
    { x: 50, y: 90 },
    { x: 16, y: 74 }, { x: 38, y: 76 }, { x: 62, y: 76 }, { x: 84, y: 74 },
    { x: 50, y: 58 }, { x: 30, y: 46 }, { x: 70, y: 46 },
    { x: 18, y: 24 }, { x: 50, y: 18 }, { x: 82, y: 24 }
  ],
  "4-4-2": [
    { x: 50, y: 90 },
    { x: 16, y: 74 }, { x: 38, y: 76 }, { x: 62, y: 76 }, { x: 84, y: 74 },
    { x: 16, y: 48 }, { x: 38, y: 50 }, { x: 62, y: 50 }, { x: 84, y: 48 },
    { x: 38, y: 22 }, { x: 62, y: 22 }
  ],
  "3-5-2": [
    { x: 50, y: 90 },
    { x: 26, y: 76 }, { x: 50, y: 78 }, { x: 74, y: 76 },
    { x: 12, y: 50 }, { x: 34, y: 56 }, { x: 50, y: 44 }, { x: 66, y: 56 }, { x: 88, y: 50 },
    { x: 38, y: 22 }, { x: 62, y: 22 }
  ]
};

let clubsData = {};
let currentClub = "";
let lineup = [];

// Navigation & View Switching
const navBtns = document.querySelectorAll(".nav-btn");
const views = document.querySelectorAll(".view");

function switchView(viewId) {
  views.forEach(v => v.classList.remove("active-view"));
  navBtns.forEach(b => b.classList.remove("active"));
  document.getElementById(viewId).classList.add("active-view");
  const activeBtn = document.querySelector(`.nav-btn[data-view="${viewId}"]`);
  if (activeBtn) activeBtn.classList.add("active");
}

navBtns.forEach(btn => {
  btn.addEventListener("click", () => switchView(btn.dataset.view));
});

document.getElementById("home-link").addEventListener("click", () => switchView("home-view"));
document.getElementById("launch-board").addEventListener("click", () => switchView("board-view"));
document.getElementById("launch-career").addEventListener("click", () => switchView("career-view"));

// Tactical Board Elements
const clubSelect = document.getElementById("club-select");
const careerClubSelect = document.getElementById("career-club-select");
const formationSelect = document.getElementById("formation-select");
const resetBtn = document.getElementById("reset-btn");
const squadList = document.getElementById("squad-list");
const pitch = document.getElementById("pitch");

// Load squads.json for both Tactical Board and Career Setup
fetch("squads.json")
  .then(res => res.json())
  .then(data => {
    clubsData = data;
    Object.keys(clubsData).forEach(club => {
      const opt1 = document.createElement("option");
      opt1.value = club;
      opt1.textContent = club;
      clubSelect.appendChild(opt1);

      const opt2 = document.createElement("option");
      opt2.value = club;
      opt2.textContent = club;
      careerClubSelect.appendChild(opt2);
    });
  });

clubSelect.addEventListener("change", () => {
  currentClub = clubSelect.value;
  if (!currentClub) return;

  const squad = clubsData[currentClub].players;
  const gks = squad.filter(p => p.pos === "GK").slice(0, 1);
  const defs = squad.filter(p => p.pos === "DEF").slice(0, 4);
  const mids = squad.filter(p => p.pos === "MID").slice(0, 3);
  const fwds = squad.filter(p => p.pos === "FWD").slice(0, 3);

  lineup = [...gks, ...defs, ...mids, ...fwds].slice(0, 11);
  applyFormation();
  renderSquad();
});

formationSelect.addEventListener("change", applyFormation);
resetBtn.addEventListener("click", applyFormation);

function applyFormation() {
  if (!currentClub) return;
  const coords = FORMATIONS[formationSelect.value];
  lineup.forEach((player, idx) => {
    if (coords[idx]) {
      player.x = coords[idx].x;
      player.y = coords[idx].y;
    }
  });
  renderPitch();
}

function renderSquad() {
  squadList.innerHTML = "";
  const squad = clubsData[currentClub].players;

  squad.forEach(player => {
    const isOnPitch = lineup.some(p => p.num === player.num);
    const li = document.createElement("li");
    li.className = "squad-item" + (isOnPitch ? " on-pitch" : "");
    li.innerHTML = `
      <span><strong>#${player.num}</strong> ${player.name}</span>
      <span class="pos-badge">${player.pos}</span>
    `;

    li.addEventListener("click", () => {
      if (isOnPitch) {
        lineup = lineup.filter(p => p.num !== player.num);
      } else if (lineup.length < 11) {
        lineup.push({ ...player, x: 50, y: 50 });
      }
      renderSquad();
      renderPitch();
    });

    squadList.appendChild(li);
  });
}

function renderPitch() {
  pitch.querySelectorAll(".player-marker").forEach(el => el.remove());
  const teamColor = clubsData[currentClub].color;

  lineup.forEach(player => {
    const marker = document.createElement("div");
    marker.className = "player-marker";
    marker.style.left = player.x + "%";
    marker.style.top = player.y + "%";

    marker.innerHTML = `
      <div class="shirt-circle" style="background-color: ${teamColor};">${player.num}</div>
      <div class="player-label">${player.name}</div>
    `;

    makeDraggable(marker, player);
    pitch.appendChild(marker);
  });
}

function makeDraggable(el, player) {
  let dragging = false;

  el.addEventListener("pointerdown", e => {
    dragging = true;
    el.setPointerCapture(e.pointerId);
  });

  el.addEventListener("pointermove", e => {
    if (!dragging) return;
    const rect = pitch.getBoundingClientRect();
    let x = ((e.clientX - rect.left) / rect.width) * 100;
    let y = ((e.clientY - rect.top) / rect.height) * 100;

    x = Math.max(5, Math.min(95, x));
    y = Math.max(5, Math.min(95, y));

    player.x = x;
    player.y = y;
    el.style.left = x + "%";
    el.style.top = y + "%";
  });

  el.addEventListener("pointerup", () => {
    dragging = false;
  });
}

// Career Setup Toggle Logic
const optRealBtn = document.getElementById("opt-real-btn");
const optCustomBtn = document.getElementById("opt-custom-btn");
const realClubForm = document.getElementById("real-club-form");
const customClubForm = document.getElementById("custom-club-form");

optRealBtn.addEventListener("click", () => {
  optRealBtn.classList.add("active");
  optCustomBtn.classList.remove("active");
  realClubForm.classList.remove("hidden");
  customClubForm.classList.add("hidden");
});

optCustomBtn.addEventListener("click", () => {
  optCustomBtn.classList.add("active");
  optRealBtn.classList.remove("active");
  customClubForm.classList.remove("hidden");
  realClubForm.classList.add("hidden");
});
