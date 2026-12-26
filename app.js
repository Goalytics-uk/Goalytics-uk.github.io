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

const CUSTOM_DEFAULT_SQUAD = [
  { num: 1, name: "Ward", pos: "GK", injuredWeeks: 0 },
  { num: 13, name: "Steele", pos: "GK", injuredWeeks: 0 },
  { num: 2, name: "Walker", pos: "DEF", injuredWeeks: 0 },
  { num: 4, name: "Coady", pos: "DEF", injuredWeeks: 0 },
  { num: 5, name: "Mings", pos: "DEF", injuredWeeks: 0 },
  { num: 3, name: "Chilwell", pos: "DEF", injuredWeeks: 0 },
  { num: 15, name: "Holding", pos: "DEF", injuredWeeks: 0 },
  { num: 6, name: "Phillips", pos: "MID", injuredWeeks: 0 },
  { num: 8, name: "Ward-Prowse", pos: "MID", injuredWeeks: 0 },
  { num: 10, name: "Maddison", pos: "MID", injuredWeeks: 0 },
  { num: 14, name: "Lingard", pos: "MID", injuredWeeks: 0 },
  { num: 16, name: "Barkley", pos: "MID", injuredWeeks: 0 },
  { num: 7, name: "Sterling", pos: "FWD", injuredWeeks: 0 },
  { num: 9, name: "Vardy", pos: "FWD", injuredWeeks: 0 },
  { num: 11, name: "Zaha", pos: "FWD", injuredWeeks: 0 },
  { num: 19, name: "Ings", pos: "FWD", injuredWeeks: 0 }
];

let clubsData = {};
let currentClub = "";
let lineup = [];
let careerState = null;

const navBtns = document.querySelectorAll(".nav-btn");
const views = document.querySelectorAll(".view");

function switchView(viewId) {
  views.forEach(v => v.classList.remove("active-view"));
  navBtns.forEach(b => b.classList.remove("active"));
  document.getElementById(viewId).classList.add("active-view");
  const activeBtn = document.querySelector(`.nav-btn[data-view="${viewId}"]`);
  if (activeBtn) activeBtn.classList.add("active");
}

navBtns.forEach(btn => btn.addEventListener("click", () => switchView(btn.dataset.view)));
document.getElementById("home-link").addEventListener("click", () => switchView("home-view"));
document.getElementById("launch-board").addEventListener("click", () => switchView("board-view"));
document.getElementById("launch-career").addEventListener("click", () => switchView("career-view"));

const clubSelect = document.getElementById("club-select");
const careerClubSelect = document.getElementById("career-club-select");
const formationSelect = document.getElementById("formation-select");
const resetBtn = document.getElementById("reset-btn");
const squadList = document.getElementById("squad-list");
const pitch = document.getElementById("pitch");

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
    loadSavedCareer();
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
    li.innerHTML = `<span><strong>#${player.num}</strong> ${player.name}</span><span class="pos-badge">${player.pos}</span>`;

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
    marker.innerHTML = `<div class="shirt-circle" style="background-color: ${teamColor};">${player.num}</div><div class="player-label">${player.name}</div>`;
    makeDraggable(marker, player);
    pitch.appendChild(marker);
  });
}

function makeDraggable(el, player) {
  let dragging = false;
  el.addEventListener("pointerdown", e => { dragging = true; el.setPointerCapture(e.pointerId); });
  el.addEventListener("pointermove", e => {
    if (!dragging) return;
    const rect = pitch.getBoundingClientRect();
    let x = Math.max(5, Math.min(95, ((e.clientX - rect.left) / rect.width) * 100));
    let y = Math.max(5, Math.min(95, ((e.clientY - rect.top) / rect.height) * 100));
    player.x = x;
    player.y = y;
    el.style.left = x + "%";
    el.style.top = y + "%";
  });
  el.addEventListener("pointerup", () => { dragging = false; });
}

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

document.getElementById("start-real-career").addEventListener("click", () => {
  const teamName = careerClubSelect.value;
  if (!teamName) return;
  const squad = clubsData[teamName].players.map(p => ({ ...p, injuredWeeks: 0 }));
  initCareer(teamName, clubsData[teamName].color, "Premier League", squad, false);
});

document.getElementById("start-custom-career").addEventListener("click", () => {
  const customName = document.getElementById("custom-team-name").value.trim() || "Goalytics FC";
  const customColor = document.getElementById("custom-team-color").value;
  const league = document.getElementById("custom-league-select").value;
  const squad = JSON.parse(JSON.stringify(CUSTOM_DEFAULT_SQUAD));
  initCareer(customName, customColor, league, squad, true);
});

function initCareer(teamName, color, league, squad, isCustom) {
  let leagueTeams = Object.keys(clubsData);
  if (isCustom) {
    leagueTeams = [...leagueTeams.slice(0, 19), teamName];
  }

  const opponents = leagueTeams.filter(t => t !== teamName);
  const fixtures = [];
  opponents.forEach((opp, idx) => {
    fixtures.push({ week: idx + 1, home: teamName, away: opp, played: false, homeGoals: null, awayGoals: null });
  });
  opponents.forEach((opp, idx) => {
    fixtures.push({ week: idx + 20, home: opp, away: teamName, played: false, homeGoals: null, awayGoals: null });
  });

  const table = leagueTeams.map(name => ({
    name, p: 0, w: 0, d: 0, l: 0, gf: 0, ga: 0, pts: 0
  }));

  const startingXI = squad.slice(0, 11).map(p => p.num);

  careerState = {
    teamName, color, league, week: 1, squad, startingXI, fixtures, table,
    allTeams: leagueTeams
  };

  saveCareer();
  renderCareerHub();
}

function saveCareer() {
  localStorage.setItem("goalytics_career_v1", JSON.stringify(careerState));
}

function loadSavedCareer() {
  const saved = localStorage.getItem("goalytics_career_v1");
  if (saved) {
    careerState = JSON.parse(saved);
    renderCareerHub();
  }
}

document.getElementById("reset-career-btn").addEventListener("click", () => {
  localStorage.removeItem("goalytics_career_v1");
  careerState = null;
  document.getElementById("career-hub").classList.add("hidden");
  document.getElementById("career-setup").classList.remove("hidden");
});

document.querySelectorAll(".hub-tab").forEach(tab => {
  tab.addEventListener("click", () => {
    document.querySelectorAll(".hub-tab").forEach(t => t.classList.remove("active"));
    document.querySelectorAll(".hub-content").forEach(c => c.classList.remove("active-tab"));
    tab.classList.add("active");
    document.getElementById(tab.dataset.tab).classList.add("active-tab");
  });
});

function renderCareerHub() {
  document.getElementById("career-setup").classList.add("hidden");
  document.getElementById("career-hub").classList.remove("hidden");

  document.getElementById("hub-club-name").textContent = careerState.teamName;
  document.getElementById("hub-color-badge").style.backgroundColor = careerState.color;
  document.getElementById("hub-season-meta").textContent =
    `${careerState.league} • Matchweek ${Math.min(careerState.week, 38)} of 38`;

  renderCentralTab();
  renderCareerSquadTab();
  renderLeagueTable();
}

function renderCentralTab() {
  const nextFix = careerState.fixtures.find(f => !f.played);
  const matchDisplay = document.getElementById("next-match-display");
  const playBtn = document.getElementById("play-match-btn");

  if (nextFix) {
    const venue = nextFix.home === careerState.teamName ? "HOME" : "AWAY";
    matchDisplay.innerHTML = `<div class="matchup-teams">${nextFix.home} vs ${nextFix.away}</div><span class="helper-text">Matchweek ${nextFix.week} &bull; ${venue}</span>`;
    playBtn.disabled = false;
    playBtn.textContent = "Play Match (Interactive Sim) →";
  } else {
    matchDisplay.innerHTML = `<div class="matchup-teams">Season Complete!</div><span class="helper-text">Check the League Table for final standings.</span>`;
    playBtn.disabled = true;
    playBtn.textContent = "Season Finished";
  }

  const tasksList = document.getElementById("manager-tasks-list");
  tasksList.innerHTML = "";
  const injuredPlayers = careerState.squad.filter(p => p.injuredWeeks > 0);

  if (careerState.startingXI.length < 11) {
    tasksList.innerHTML += `<li class="task-item warn"><strong>Lineup Incomplete:</strong> You only have ${careerState.startingXI.length}/11 starters selected in Squad &amp; Lineup.</li>`;
  } else {
    tasksList.innerHTML += `<li class="task-item"><strong>Matchday Ready:</strong> Starting XI is locked in (${careerState.startingXI.length}/11).</li>`;
  }

  if (injuredPlayers.length > 0) {
    injuredPlayers.forEach(p => {
      tasksList.innerHTML += `<li class="task-item warn"><strong>Medical Report:</strong> ${p.name} (#${p.num}) is out for ${p.injuredWeeks} more week(s).</li>`;
    });
  } else {
    tasksList.innerHTML += `<li class="task-item"><strong>Fitness Report:</strong> Full squad is fit and available for selection.</li>`;
  }

  const strip = document.getElementById("fixtures-strip");
  strip.innerHTML = "";
  const windowStart = Math.max(0, careerState.week - 3);
  careerState.fixtures.slice(windowStart, windowStart + 6).forEach(f => {
    const opp = f.home === careerState.teamName ? f.away : f.home;
    const tag = f.home === careerState.teamName ? "(H)" : "(A)";
    const score = f.played ? `<strong>${f.homeGoals} - ${f.awayGoals}</strong>` : `MW ${f.week}`;
    strip.innerHTML += `<div class="fixture-pill"><span>${opp} ${tag}</span><span>${score}</span></div>`;
  });
}

function renderCareerSquadTab() {
  const grid = document.getElementById("career-squad-grid");
  grid.innerHTML = "";
  document.getElementById("xi-count").textContent = careerState.startingXI.length;

  careerState.squad.forEach(player => {
    const isStarter = careerState.startingXI.includes(player.num);
    const isInjured = player.injuredWeeks > 0;
    const card = document.createElement("div");
    card.className = "player-card" + (isStarter ? " starter" : "") + (isInjured ? " injured" : "");

    card.innerHTML = `
      <div>
        <strong>#${player.num} ${player.name}</strong>
        <div class="helper-text" style="margin:0;">${player.pos}</div>
      </div>
      ${isInjured ? `<span class="injury-tag">INJ (${player.injuredWeeks}w)</span>` : `<span class="pos-badge">${isStarter ? "XI" : "SUB"}</span>`}
    `;

    card.addEventListener("click", () => {
      if (isInjured) return;
      if (isStarter) {
        careerState.startingXI = careerState.startingXI.filter(n => n !== player.num);
      } else if (careerState.startingXI.length < 11) {
        careerState.startingXI.push(player.num);
      }
      saveCareer();
      renderCareerSquadTab();
      renderCentralTab();
    });

    grid.appendChild(card);
  });
}

function renderLeagueTable() {
  const sorted = [...careerState.table].sort((a, b) => {
    if (b.pts !== a.pts) return b.pts - a.pts;
    const gdA = a.gf - a.ga;
    const gdB = b.gf - b.ga;
    if (gdB !== gdA) return gdB - gdA;
    return b.gf - a.gf;
  });

  const tbody = document.getElementById("league-table-body");
  tbody.innerHTML = "";
  sorted.forEach((row, index) => {
    const gd = row.gf - row.ga;
    const isUser = row.name === careerState.teamName;
    tbody.innerHTML += `
      <tr class="${isUser ? "user-row" : ""}">
        <td>${index + 1}</td>
        <td>${row.name}</td>
        <td>${row.p}</td>
        <td>${row.w}</td>
        <td>${row.d}</td>
        <td>${row.l}</td>
        <td>${gd > 0 ? "+" + gd : gd}</td>
        <td><strong>${row.pts}</strong></td>
      </tr>
    `;
  });
}
