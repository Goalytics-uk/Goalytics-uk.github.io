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

// Build editable player inputs for Custom Club
const customSquadContainer = document.getElementById("custom-squad-inputs");
if (customSquadContainer) {
  CUSTOM_DEFAULT_SQUAD.forEach((p, idx) => {
    const row = document.createElement("div");
    row.className = "custom-player-row";
    row.innerHTML = `
      <span style="color: var(--text-muted); font-weight: 700;">#${p.num}</span>
      <span class="pos-badge" style="text-align: center;">${p.pos}</span>
      <input type="text" data-idx="${idx}" value="${p.name}" maxlength="18" aria-label="Player ${p.num} name" />
    `;
    customSquadContainer.appendChild(row);
  });
}

document.getElementById("start-custom-career").addEventListener("click", () => {
  const customName = document.getElementById("custom-team-name").value.trim() || "Goalytics FC";
  const customColor = document.getElementById("custom-team-color").value;
  const league = document.getElementById("custom-league-select").value;

  const squad = CUSTOM_DEFAULT_SQUAD.map((p, idx) => {
    const input = customSquadContainer.querySelector(`input[data-idx="${idx}"]`);
    const customPlayerName = input && input.value.trim() ? input.value.trim() : p.name;
    return { ...p, name: customPlayerName, injuredWeeks: 0 };
  });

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
    const sorted = getSortedTable();
    const finalPos = sorted.findIndex(r => r.name === careerState.teamName) + 1;
    const userRow = sorted[finalPos - 1];
    let badge = "SEASON COMPLETE";
    let title = `Finished ${finalPos}th (${userRow.pts} pts)`;
    let msg = "Solid campaign! Start a new career to test another club or custom team.";
    let isRelegated = false;

    if (finalPos === 1) {
      badge = "🏆 PREMIER LEAGUE CHAMPIONS";
      title = `${careerState.teamName} Win the Title!`;
      msg = `Incredible season! You lifted the trophy with ${userRow.pts} points and a +${userRow.gf - userRow.ga} goal difference.`;
    } else if (finalPos <= 4) {
      badge = "⭐ CHAMPIONS LEAGUE QUALIFIED";
      title = `Top 4 Finish (${finalPos}${finalPos === 2 ? "nd" : finalPos === 3 ? "rd" : "th"})`;
      msg = `Brilliant work — ${careerState.teamName} qualified for Europe's elite competition with ${userRow.pts} points.`;
    } else if (finalPos >= 18) {
      badge = "⚠️ RELEGATED";
      title = `Relegated in ${finalPos}th Place`;
      msg = `Tough season — ${careerState.teamName} finished in the bottom three with ${userRow.pts} points and dropped out of the Premier League.`;
      isRelegated = true;
    }

    matchDisplay.innerHTML = `
      <div class="season-verdict-box ${isRelegated ? "relegated" : ""}">
        <span class="verdict-badge">${badge}</span>
        <div class="matchup-teams">${title}</div>
        <p class="helper-text" style="margin-bottom:0;">${msg}</p>
      </div>
    `;
    playBtn.disabled = true;
    playBtn.textContent = "Season Finished — Click 'New Career' Above";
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

function getSortedTable() {
  return [...careerState.table].sort((a, b) => {
    if (b.pts !== a.pts) return b.pts - a.pts;
    const gdA = a.gf - a.ga;
    const gdB = b.gf - b.ga;
    if (gdB !== gdA) return gdB - gdA;
    return b.gf - a.gf;
  });
}

function renderLeagueTable() {
  const sorted = getSortedTable();
  const tbody = document.getElementById("league-table-body");
  tbody.innerHTML = "";

  sorted.forEach((row, index) => {
    const pos = index + 1;
    const gd = row.gf - row.ga;
    const isUser = row.name === careerState.teamName;
    const zoneClass = pos <= 4 ? "ucl-zone" : pos >= 18 ? "relegation-zone" : "";

    tbody.innerHTML += `
      <tr class="${zoneClass} ${isUser ? "user-row" : ""}">
        <td>${pos}</td>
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

// --- STAGE 3: FC24-STYLE INTERACTIVE MATCH SIM ---
let simState = null;
let simTimer = null;

document.getElementById("play-match-btn").addEventListener("click", () => {
  if (careerState.startingXI.length < 11) {
    alert("Select 11 fit players in Squad & Lineup before kick-off!");
    return;
  }
  const nextFix = careerState.fixtures.find(f => !f.played);
  if (nextFix) startInteractiveMatch(nextFix);
});

function startInteractiveMatch(fixture) {
  const isUserHome = fixture.home === careerState.teamName;
  const oppName = isUserHome ? fixture.away : fixture.home;
  const oppColor = clubsData[oppName] ? clubsData[oppName].color : "#64748b";

  const activePlayers = careerState.startingXI.map(num =>
    careerState.squad.find(p => p.num === num)
  );
  const benchPlayers = careerState.squad.filter(
    p => !careerState.startingXI.includes(p.num) && p.injuredWeeks === 0
  );

  simState = {
    fixture,
    isUserHome,
    oppName,
    minute: 0,
    homeGoals: 0,
    awayGoals: 0,
    speed: 1,
    paused: false,
    formation: "4-2-3-1",
    playstyle: "balanced",
    subsLeft: 5,
    activePlayers,
    benchPlayers,
    decisionsCount: 0,
    maxDecisions: 3,
    lastDecisionMin: 0,
    usedScenarios: [],
    attackBoost: 0,
    defenseBoost: 0,
    redCardRisk: false
  };

  document.getElementById("sb-home-name").textContent = fixture.home;
  document.getElementById("sb-away-name").textContent = fixture.away;
  document.getElementById("sb-home-swatch").style.backgroundColor = isUserHome ? careerState.color : oppColor;
  document.getElementById("sb-away-swatch").style.backgroundColor = isUserHome ? oppColor : careerState.color;
  document.getElementById("sb-home-goals").textContent = "0";
  document.getElementById("sb-away-goals").textContent = "0";
  document.getElementById("sb-clock").textContent = "0'";
  document.getElementById("subs-left").textContent = "5";
  document.getElementById("sim-events-log").innerHTML = "";
  document.getElementById("sim-finish-btn").classList.add("hidden");
  document.getElementById("decision-overlay").classList.add("hidden");
  document.getElementById("sim-commentary").textContent = "Kick-off! The referee blows the whistle.";

  refreshSubDropdowns();
  renderSimPitchDots();
  document.getElementById("match-sim-modal").classList.remove("hidden");
  runSimLoop();
}

function renderSimPitchDots() {
  const simPitch = document.getElementById("sim-pitch");
  simPitch.querySelectorAll(".sim-dot").forEach(d => d.remove());

  const coords = FORMATIONS[simState.formation];
  const oppColor = clubsData[simState.oppName] ? clubsData[simState.oppName].color : "#64748b";

  simState.activePlayers.forEach((p, i) => {
    const pos = coords[i] || { x: 50, y: 50 };
    const dot = document.createElement("div");
    dot.className = "sim-dot user-dot";
    dot.style.backgroundColor = careerState.color;
    dot.style.left = pos.x + "%";
    dot.style.top = pos.y + "%";
    dot.textContent = p.num;
    simPitch.appendChild(dot);
  });

  FORMATIONS["4-3-3"].forEach((pos, i) => {
    const dot = document.createElement("div");
    dot.className = "sim-dot opp-dot";
    dot.style.backgroundColor = oppColor;
    dot.style.left = (100 - pos.x) + "%";
    dot.style.top = (100 - pos.y) + "%";
    dot.textContent = i + 1;
    simPitch.appendChild(dot);
  });
}

function runSimLoop() {
  clearInterval(simTimer);
  const intervalMs = simState.speed === 2 ? 220 : 450;

  simTimer = setInterval(() => {
    if (simState.paused) return;

    simState.minute += 1;
    document.getElementById("sb-clock").textContent = simState.minute + "'";
    animatePitchAction();

    const canTrigger =
      simState.decisionsCount < simState.maxDecisions &&
      simState.minute >= 22 &&
      simState.minute <= 84 &&
      simState.minute - simState.lastDecisionMin >= 20;

    if (canTrigger && Math.random() < 0.18) {
      triggerTacticalDecision();
      return;
    }

    simulateMinuteEvents();

    if (simState.minute >= 90) {
      clearInterval(simTimer);
      document.getElementById("sb-clock").textContent = "FT";
      document.getElementById("sim-commentary").textContent = "Full-Time! What a contest.";
      document.getElementById("sim-finish-btn").classList.remove("hidden");
    }
  }, intervalMs);
}

let matchPlay = {
  possession: "user", // "user" or "opp"
  phase: 0,           // 0 = build-up, 1 = midfield, 2 = final third, 3 = shot
  lane: 50            // left (20), center (50), right (80)
};

function animatePitchAction() {
  const ball = document.getElementById("sim-ball");
  const userDots = document.querySelectorAll(".user-dot");
  const oppDots = document.querySelectorAll(".opp-dot");
  const userCoords = FORMATIONS[simState.formation];
  const oppCoords = FORMATIONS["4-3-3"];

  // Advance the attacking phase each tick
  matchPlay.phase += 1;
  if (matchPlay.phase > 3) {
    matchPlay.phase = 0;
    // Decide if possession flips after an attack finishes
    const keepBallChance = simState.playstyle === "high-press" ? 0.58 : simState.playstyle === "park-bus" ? 0.35 : 0.48;
    matchPlay.possession = Math.random() < keepBallChance ? "user" : "opp";
    matchPlay.lane = [20, 50, 80][Math.floor(Math.random() * 3)];
  }

  // Shift ball along real zones based on possession & phase
  let ballX = matchPlay.lane + (Math.random() * 14 - 7);
  let ballY = 50;

  if (matchPlay.possession === "user") {
    const userYSteps =; // Own box -> Midfield -> Final third -> Shot
    ballY = userYSteps[matchPlay.phase];
    if (matchPlay.phase === 3) ballX = 42 + Math.random() * 16; // Aim toward goal frame
  } else {
    const oppYSteps =;  // Opp box -> Midfield -> Your box -> Shot
    ballY = oppYSteps[matchPlay.phase];
    if (matchPlay.phase === 3) ballX = 42 + Math.random() * 16;
  }

  ball.style.left = Math.max(8, Math.min(92, ballX)) + "%";
  ball.style.top = ballY + "%";

  // Move User Team cohesively with the ball
  const userPush = matchPlay.possession === "user"
    ? -(matchPlay.phase * 5)
    : (simState.playstyle === "park-bus" ? 10 : 5);

  userDots.forEach((dot, i) => {
    const base = userCoords[i] || { x: 50, y: 50 };
    if (i === 0) return; // GK stays on goal line
    const shiftX = (ballX - 50) * 0.22;
    dot.style.left = Math.max(8, Math.min(92, base.x + shiftX)) + "%";
    dot.style.top = Math.max(12, Math.min(86, base.y + userPush)) + "%";
  });

  // Move Opponent Team cohesively
  const oppPush = matchPlay.possession === "opp" ? (matchPlay.phase * 5) : -5;
  oppDots.forEach((dot, i) => {
    const base = oppCoords[i] || { x: 50, y: 50 };
    if (i === 0) return;
    const shiftX = (ballX - 50) * 0.22;
    dot.style.left = Math.max(8, Math.min(92, (100 - base.x) + shiftX)) + "%";
    dot.style.top = Math.max(14, Math.min(88, (100 - base.y) + oppPush)) + "%";
  });
}

function simulateMinuteEvents() {
  const outfielders = simState.activePlayers.filter(p => p.pos !== "GK");
  const carrier = outfielders[Math.floor(Math.random() * outfielders.length)];
  const gk = simState.activePlayers.find(p => p.pos === "GK") || simState.activePlayers[0];

  // Live tactical commentary during build-up & final third
  if (matchPlay.possession === "user") {
    if (matchPlay.phase === 1) {
      document.getElementById("sim-commentary").textContent =
        `${carrier.name} links play through midfield for ${careerState.teamName}.`;
    } else if (matchPlay.phase === 2) {
      const flank = matchPlay.lane === 20 ? "left wing" : matchPlay.lane === 80 ? "right flank" : "edge of the box";
      document.getElementById("sim-commentary").textContent =
        `${careerState.teamName} attacking down the ${flank} — ${carrier.name} looks for an opening!`;
    }
  } else if (matchPlay.phase === 2) {
    document.getElementById("sim-commentary").textContent =
      `Danger! ${simState.oppName} break into the final third — defense scrambling back!`;
  }

  // Red card risk check
  if (simState.redCardRisk && Math.random() < 0.025) {
    simState.redCardRisk = false;
    simState.defenseBoost -= 0.015;
    logSimEvent(`${simState.minute}' RED CARD! Second yellow! Down to 10 men!`);
  }

  // Resolve Shots ONLY when an attack reaches Phase 3 (inside the penalty box)
  if (matchPlay.phase === 3) {
    let userShotQuality = 0.24 + (simState.attackBoost * 6);
    let oppShotQuality = 0.24 - (simState.defenseBoost * 6);

    if (simState.playstyle === "high-press") { userShotQuality += 0.08; oppShotQuality += 0.06; }
    if (simState.playstyle === "counter") { userShotQuality += 0.05; oppShotQuality -= 0.03; }
    if (simState.playstyle === "park-bus") { userShotQuality -= 0.08; oppShotQuality -= 0.09; }

    if (matchPlay.possession === "user") {
      if (Math.random() < userShotQuality) {
        if (simState.isUserHome) simState.homeGoals++; else simState.awayGoals++;
        updateScoreboard();
        logSimEvent(`${simState.minute}' GOAL! ${carrier.name} finishes a slick team move for ${careerState.teamName}!`);
      } else {
        logSimEvent(`${simState.minute}' SAVE! ${carrier.name} fires on target, denied by the ${simState.oppName} keeper!`);
      }
    } else {
      if (Math.random() < oppShotQuality) {
        if (simState.isUserHome) simState.awayGoals++; else simState.homeGoals++;
        updateScoreboard();
        logSimEvent(`${simState.minute}' GOAL! ${simState.oppName} cut through the defense and score.`);
      } else {
        logSimEvent(`${simState.minute}' GREAT SAVE! ${gk.name} keeps ${careerState.teamName} level!`);
      }
    }
  }
}

function updateScoreboard() {
  document.getElementById("sb-home-goals").textContent = simState.homeGoals;
  document.getElementById("sb-away-goals").textContent = simState.awayGoals;
}

function logSimEvent(text) {
  document.getElementById("sim-commentary").textContent = text;
  const li = document.createElement("li");
  li.textContent = text;
  document.getElementById("sim-events-log").prepend(li);
}

const CLUB_SPECIAL_SCENARIOS = {
  "Manchester United": {
    id: "utd-fergie",
    title: "Theatre of Dreams Push!",
    text: "The Stretford End is roaring! Push your full-backs into the opposition box for a classic late United surge?",
    yesLog: "All-out United attack! Full-backs bombing forward.",
    noLog: "Keeping a disciplined shape to avoid getting caught on the break.",
    onYes: s => { s.attackBoost += 0.016; s.defenseBoost -= 0.005; },
    onNo: s => { s.defenseBoost += 0.006; }
  },
  "Arsenal": {
    id: "ars-setpiece",
    title: "Set-Piece Routine!",
    text: "Your set-piece coach signals a rehearsed near-post corner routine. Send both centre-backs up to crowd the keeper?",
    yesLog: "Centre-backs packed into the six-yard box for the corner!",
    noLog: "Playing it short to keep possession and control tempo.",
    onYes: s => { s.attackBoost += 0.014; },
    onNo: s => { s.defenseBoost += 0.007; }
  },
  "Liverpool": {
    id: "liv-gegenpress",
    title: "Gegenpress Trigger!",
    text: `${simState ? simState.oppName : "The opposition"} are struggling to play out from the back. Trigger an intense 10-minute heavy-metal press?`,
    yesLog: "Relentless Liverpool counter-press activated!",
    noLog: "Conserving energy in a compact mid-block.",
    onYes: s => { s.attackBoost += 0.015; s.defenseBoost -= 0.004; },
    onNo: s => { s.defenseBoost += 0.008; }
  },
  "Manchester City": {
    id: "mci-halfspace",
    title: "Overload the Half-Spaces!",
    text: "Your assistant suggests inverting a full-back into midfield to suffocate possession and pin them in. Make the tweak?",
    yesLog: "Inverted full-back tucked in — City dominating the ball.",
    noLog: "Keeping natural width on both flanks.",
    onYes: s => { s.attackBoost += 0.013; s.defenseBoost += 0.004; },
    onNo: s => { s.attackBoost += 0.005; }
  },
  "Chelsea": {
    id: "che-transition",
    title: "Lightning Counter-Attack!",
    text: "Space is opening up behind their high defensive line. Instruct your wingers to stay high and cheat on the transition?",
    yesLog: "Wingers staying high to exploit space in behind!",
    noLog: "Tracking back to double up on their wide players.",
    onYes: s => { s.attackBoost += 0.014; },
    onNo: s => { s.defenseBoost += 0.009; }
  },
  "Tottenham Hotspur": {
    id: "tot-highline",
    title: "Brave High Line!",
    text: "The opposition keeps hitting long balls over the top. Hold the ultra-high offside trap or drop 10 yards deeper?",
    yesLog: "Holding the high line — squeezing every inch of the pitch!",
    noLog: "Defensive line dropped deeper to cut out balls in behind.",
    onYes: s => { s.attackBoost += 0.012; s.defenseBoost -= 0.005; },
    onNo: s => { s.defenseBoost += 0.011; }
  }
};

function triggerTacticalDecision() {
  simState.paused = true;
  simState.decisionsCount++;
  simState.lastDecisionMin = simState.minute;

  const userGoals = simState.isUserHome ? simState.homeGoals : simState.awayGoals;
  const oppGoals = simState.isUserHome ? simState.awayGoals : simState.homeGoals;
  const outfielders = simState.activePlayers.filter(p => p.pos !== "GK");
  const defender = simState.activePlayers.find(p => p.pos === "DEF") || outfielders[0];
  const starAttacker = simState.activePlayers.find(p => p.pos === "FWD" || p.pos === "MID") || outfielders[0];

  // Match an outfield bench player (never sub a GK onto an outfield spot!)
  const outfieldBench = simState.benchPlayers.filter(p => p.pos !== "GK");
  const samePosSub = outfieldBench.find(p => p.pos === defender.pos) || outfieldBench[0];
  const freshAttackerSub = outfieldBench.find(p => p.pos === "FWD" || p.pos === "MID") || outfieldBench[0];

  const pool = [];

  // 1. Club-specific curated scenario
  const clubSpecial = CLUB_SPECIAL_SCENARIOS[careerState.teamName];
  if (clubSpecial) {
    pool.push(clubSpecial);
  }

  // 2. Yellow card scenario (only if an outfield sub is available)
  if (samePosSub && simState.subsLeft > 0) {
    pool.push({
      id: "yellow-card",
      title: "Yellow Card Warning!",
      text: `${defender.name} is on a booking and mistiming tackles against ${simState.oppName}. Bring on ${samePosSub.name} (${samePosSub.pos}) now?`,
      yesLog: `Smart sub! ${samePosSub.name} replaces booked ${defender.name}.`,
      noLog: `Risky call — ${defender.name} stays on despite the yellow card.`,
      onYes: s => { executeSub(defender.num, samePosSub.num); s.defenseBoost += 0.006; },
      onNo: s => { s.redCardRisk = true; }
    });
  }

  // 3. Fresh legs scenario (minute 60+)
  if (simState.minute >= 60 && freshAttackerSub && simState.subsLeft > 0) {
    pool.push({
      id: "fresh-legs",
      title: "Tired Legs in Attack",
      text: `${starAttacker.name} is losing pace after pressing all match. Unleash fresh legs with ${freshAttackerSub.name} for the final stretch?`,
      yesLog: `Fresh energy! ${freshAttackerSub.name} injects pace into the attack.`,
      noLog: `Keeping ${starAttacker.name} on for one big moment of quality.`,
      onYes: s => { executeSub(starAttacker.num, freshAttackerSub.num); s.attackBoost += 0.011; },
      onNo: s => { s.attackBoost += 0.003; }
    });
  }

  // 4. Free-kick / set-piece gamble
  pool.push({
    id: "free-kick",
    title: "Edge-of-the-Box Free Kick!",
    text: `${starAttacker.name} wins a dangerous free kick 22 yards out! Let ${starAttacker.name} shoot directly, or work a safe short pass?`,
    yesLog: `${starAttacker.name} steps up and whips a venomous strike toward goal!`,
    noLog: `${careerState.teamName} recycle possession patiently around the box.`,
    onYes: s => {
      if (Math.random() < 0.35) {
        if (s.isUserHome) s.homeGoals++; else s.awayGoals++;
        updateScoreboard();
        logSimEvent(`${s.minute}' SCREAMER! ${starAttacker.name} curls the free kick into the top corner!`);
      } else {
        s.attackBoost += 0.008;
      }
    },
    onNo: s => { s.defenseBoost += 0.006; }
  });

  // 5. Scoreline-dependent tactical dilemma
  if (userGoals > oppGoals) {
    pool.push({
      id: "protect-lead",
      title: "Protect the Lead?",
      text: `${simState.oppName} have thrown an extra striker on. Drop into a compact 5-man backline to see out the win?`,
      yesLog: "Compact low block set — frustrating the opposition!",
      noLog: "Refusing to sit back — hunting for a killer goal.",
      onYes: s => { s.defenseBoost += 0.014; s.attackBoost -= 0.006; },
      onNo: s => { s.attackBoost += 0.008; s.defenseBoost -= 0.004; }
    });
  } else {
    pool.push({
      id: "chase-game",
      title: "Overload the Box?",
      text: `${simState.oppName} are sitting deep in a low block. Commit an extra midfielder into the penalty area to force a breakthrough?`,
      yesLog: "Extra bodies flooding the box for the equalizer/winner!",
      noLog: "Staying patient and probing from wide areas.",
      onYes: s => { s.attackBoost += 0.015; s.defenseBoost -= 0.005; },
      onNo: s => { s.defenseBoost += 0.005; }
    });
  }

  // Filter out scenarios already used in this match
  const available = pool.filter(item => !simState.usedScenarios.includes(item.id));
  const chosen = available[Math.floor(Math.random() * available.length)] || pool[0];
  simState.usedScenarios.push(chosen.id);

  const overlay = document.getElementById("decision-overlay");
  document.getElementById("decision-min").textContent = simState.minute + "'";
  document.getElementById("decision-title").textContent = chosen.title;
  document.getElementById("decision-text").textContent = chosen.text;

  document.getElementById("decision-yes-btn").onclick = () => {
    chosen.onYes(simState);
    logSimEvent(`${simState.minute}' ${chosen.yesLog}`);
    resumeFromDecision();
  };

  document.getElementById("decision-no-btn").onclick = () => {
    chosen.onNo(simState);
    logSimEvent(`${simState.minute}' ${chosen.noLog}`);
    resumeFromDecision();
  };

  overlay.classList.remove("hidden");
}

function resumeFromDecision() {
  document.getElementById("decision-overlay").classList.add("hidden");
  simState.paused = false;
}

document.getElementById("sim-pause-btn").addEventListener("click", () => { simState.paused = true; });
document.getElementById("sim-1x-btn").addEventListener("click", e => {
  simState.paused = false; simState.speed = 1;
  document.querySelectorAll(".sim-speed-btns button").forEach(b => b.classList.remove("active"));
  e.target.classList.add("active");
  runSimLoop();
});
document.getElementById("sim-2x-btn").addEventListener("click", e => {
  simState.paused = false; simState.speed = 2;
  document.querySelectorAll(".sim-speed-btns button").forEach(b => b.classList.remove("active"));
  e.target.classList.add("active");
  runSimLoop();
});

document.getElementById("sim-formation").addEventListener("change", e => {
  simState.formation = e.target.value;
  renderSimPitchDots();
  logSimEvent(`${simState.minute}' Formation changed to ${simState.formation}.`);
});

document.getElementById("sim-playstyle").addEventListener("change", e => {
  simState.playstyle = e.target.value;
  logSimEvent(`${simState.minute}' Mentality set to ${e.target.options[e.target.selectedIndex].text}.`);
});

function refreshSubDropdowns() {
  const outSel = document.getElementById("sub-out-select");
  const inSel = document.getElementById("sub-in-select");
  outSel.innerHTML = "";
  inSel.innerHTML = "";

  simState.activePlayers.forEach(p => {
    outSel.innerHTML += `<option value="${p.num}">OUT: #${p.num} ${p.name} (${p.pos})</option>`;
  });
  simState.benchPlayers.forEach(p => {
    inSel.innerHTML += `<option value="${p.num}">IN: #${p.num} ${p.name} (${p.pos})</option>`;
  });
}

document.getElementById("make-sub-btn").addEventListener("click", () => {
  if (simState.subsLeft <= 0 || simState.benchPlayers.length === 0) return;
  const outNum = parseInt(document.getElementById("sub-out-select").value);
  const inNum = parseInt(document.getElementById("sub-in-select").value);
  executeSub(outNum, inNum);
});

function executeSub(outNum, inNum) {
  const outIdx = simState.activePlayers.findIndex(p => p.num === outNum);
  const inPlayer = simState.benchPlayers.find(p => p.num === inNum);
  if (outIdx === -1 || !inPlayer) return;

  const outPlayer = simState.activePlayers[outIdx];
  simState.activePlayers[outIdx] = inPlayer;
  simState.benchPlayers = simState.benchPlayers.filter(p => p.num !== inNum);
  simState.subsLeft--;

  document.getElementById("subs-left").textContent = simState.subsLeft;
  logSimEvent(`${simState.minute}' SUB: ${inPlayer.name} comes on for ${outPlayer.name}.`);
  refreshSubDropdowns();
  renderSimPitchDots();
}

document.getElementById("sim-finish-btn").addEventListener("click", () => {
  const fix = simState.fixture;
  fix.played = true;
  fix.homeGoals = simState.homeGoals;
  fix.awayGoals = simState.awayGoals;

  recordTableResult(fix.home, fix.away, fix.homeGoals, fix.awayGoals);

  const otherTeams = careerState.allTeams.filter(t => t !== fix.home && t !== fix.away);
  for (let i = 0; i < otherTeams.length; i += 2) {
    if (otherTeams[i + 1]) {
      const g1 = Math.floor(Math.random() * 4);
      const g2 = Math.floor(Math.random() * 4);
      recordTableResult(otherTeams[i], otherTeams[i + 1], g1, g2);
    }
  }

  careerState.squad.forEach(p => {
    if (p.injuredWeeks > 0) p.injuredWeeks--;
  });

  if (Math.random() < 0.35) {
    const victim = simState.activePlayers[Math.floor(Math.random() * simState.activePlayers.length)];
    const squadPlayer = careerState.squad.find(p => p.num === victim.num);
    if (squadPlayer) {
      squadPlayer.injuredWeeks = Math.floor(Math.random() * 3) + 1;
      careerState.startingXI = careerState.startingXI.filter(n => n !== squadPlayer.num);
    }
  }

  careerState.week++;
  saveCareer();
  document.getElementById("match-sim-modal").classList.add("hidden");
  renderCareerHub();
});

function recordTableResult(home, away, hg, ag) {
  const hRow = careerState.table.find(r => r.name === home);
  const aRow = careerState.table.find(r => r.name === away);
  if (!hRow || !aRow) return;

  hRow.p++; aRow.p++;
  hRow.gf += hg; hRow.ga += ag;
  aRow.gf += ag; aRow.ga += hg;

  if (hg > ag) { hRow.w++; hRow.pts += 3; aRow.l++; }
  else if (ag > hg) { aRow.w++; aRow.pts += 3; hRow.l++; }
  else { hRow.d++; hRow.pts += 1; aRow.d++; aRow.pts += 1; }
}

// --- VIEW 4: PL TIC-TAC-TOE (2-PLAYER PASS & PLAY) ---
let tttState = null;

document.getElementById("launch-ttt").addEventListener("click", () => {
  switchView("ttt-view");
  if (!tttState) initTicTacToe();
});

document.querySelector('.nav-btn[data-view="ttt-view"]').addEventListener("click", () => {
  if (!tttState) initTicTacToe();
});

document.getElementById("ttt-new-btn").addEventListener("click", initTicTacToe);

function initTicTacToe() {
  const allClubs = Object.keys(clubsData);
  if (allClubs.length < 3) return;

  // Pick 3 random clubs and 3 random positions
  const shuffledClubs = [...allClubs].sort(() => Math.random() - 0.5).slice(0, 3);
  const allPositions = ["GK", "DEF", "MID", "FWD"];
  const chosenPositions = [...allPositions].sort(() => Math.random() - 0.5).slice(0, 3);

  // Populate autocomplete list with all PL player names
  const datalist = document.getElementById("ttt-player-datalist");
  datalist.innerHTML = "";
  const uniqueNames = new Set();
  allClubs.forEach(c => clubsData[c].players.forEach(p => uniqueNames.add(p.name)));
  [...uniqueNames].sort().forEach(name => {
    const opt = document.createElement("option");
    opt.value = name;
    datalist.appendChild(opt);
  });

  tttState = {
    cols: shuffledClubs,
    rows: chosenPositions,
    board: Array(9).fill(null),
    turn: 1, // 1 = Player 1 (X), 2 = Player 2 (O)
    selectedIdx: null,
    gameOver: false,
    usedPlayers: []
  };

  document.getElementById("ttt-guess-box").classList.add("hidden");
  updateTttStatus();
  renderTttGrid();
}

function updateTttStatus(customMsg) {
  const bar = document.getElementById("ttt-turn-indicator");
  if (customMsg) {
    bar.innerHTML = customMsg;
    return;
  }
  const color = tttState.turn === 1 ? "#10b981" : "#f59e0b";
  const symbol = tttState.turn === 1 ? "X" : "O";
  bar.innerHTML = `<span style="color: ${color};">Player ${tttState.turn}'s Turn (${symbol})</span>`;
}

function renderTttGrid() {
  const grid = document.getElementById("ttt-grid");
  grid.innerHTML = `<div class="ttt-corner">CLUB / POS</div>`;

  tttState.cols.forEach(club => {
    const color = clubsData[club].color;
    grid.insertAdjacentHTML("beforeend", `
      <div class="ttt-col-header">
        <span class="ttt-club-dot" style="background-color: ${color};"></span>
        <span>${club}</span>
      </div>
    `);
  });

  tttState.rows.forEach((pos, rIdx) => {
    grid.insertAdjacentHTML("beforeend", `<div class="ttt-row-header"><span class="pos-badge">${pos}</span></div>`);

    tttState.cols.forEach((club, cIdx) => {
      const cellIdx = rIdx * 3 + cIdx;
      const cellData = tttState.board[cellIdx];
      const cell = document.createElement("div");

      let classes = "ttt-cell";
      if (tttState.selectedIdx === cellIdx) classes += " selected";
      if (cellData) classes += cellData.player === 1 ? " claimed claimed-p1" : " claimed claimed-p2";
      cell.className = classes;

      if (cellData) {
        cell.innerHTML = `
          <span class="ttt-mark">${cellData.player === 1 ? "X" : "O"}</span>
          <span class="ttt-claimed-name">${cellData.name}</span>
        `;
      } else {
        cell.innerHTML = `<span style="color: var(--text-muted); font-size: 0.75rem;">+</span>`;
        cell.addEventListener("click", () => selectTttCell(cellIdx));
      }

      grid.appendChild(cell);
    });
  });
}

function selectTttCell(idx) {
  if (tttState.gameOver || tttState.board[idx]) return;
  tttState.selectedIdx = idx;

  const rIdx = Math.floor(idx / 3);
  const cIdx = idx % 3;
  const club = tttState.cols[cIdx];
  const pos = tttState.rows[rIdx];

  document.getElementById("ttt-cell-prompt").textContent = `${club} — ${pos}`;
  document.getElementById("ttt-player-input").value = "";
  document.getElementById("ttt-feedback").textContent = "";
  document.getElementById("ttt-guess-box").classList.remove("hidden");
  renderTttGrid();
  document.getElementById("ttt-player-input").focus();
}

document.getElementById("ttt-cancel-guess").addEventListener("click", () => {
  tttState.selectedIdx = null;
  document.getElementById("ttt-guess-box").classList.add("hidden");
  renderTttGrid();
});

document.getElementById("ttt-skip-btn").addEventListener("click", () => {
  if (tttState.gameOver) return;
  tttState.turn = tttState.turn === 1 ? 2 : 1;
  tttState.selectedIdx = null;
  document.getElementById("ttt-guess-box").classList.add("hidden");
  updateTttStatus();
  renderTttGrid();
});

document.getElementById("ttt-submit-guess").addEventListener("click", checkTttGuess);
document.getElementById("ttt-player-input").addEventListener("keydown", e => {
  if (e.key === "Enter") checkTttGuess();
});

function checkTttGuess() {
  if (tttState.selectedIdx === null || tttState.gameOver) return;
  const rawGuess = document.getElementById("ttt-player-input").value.trim().toLowerCase();
  if (!rawGuess) return;

  const rIdx = Math.floor(tttState.selectedIdx / 3);
  const cIdx = tttState.selectedIdx % 3;
  const club = tttState.cols[cIdx];
  const pos = tttState.rows[rIdx];

  // Normalize accents (e.g. "Odegaard" matches "Ødegaard")
  const normalize = str => str.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
  const cleanGuess = normalize(rawGuess);

  const match = clubsData[club].players.find(
    p => p.pos === pos && normalize(p.name).includes(cleanGuess) && cleanGuess.length >= 3
  );

  const feedback = document.getElementById("ttt-feedback");

  if (!match) {
    feedback.style.color = "#f87171";
    feedback.textContent = `Wrong! Turn passes to Player ${tttState.turn === 1 ? 2 : 1}.`;
    tttState.turn = tttState.turn === 1 ? 2 : 1;
    tttState.selectedIdx = null;
    setTimeout(() => {
      document.getElementById("ttt-guess-box").classList.add("hidden");
      updateTttStatus();
      renderTttGrid();
    }, 1100);
    return;
  }

  if (tttState.usedPlayers.includes(match.name)) {
    feedback.style.color = "#f59e0b";
    feedback.textContent = `${match.name} has already been used on this board!`;
    return;
  }

  // Valid claim!
  tttState.board[tttState.selectedIdx] = { player: tttState.turn, name: match.name };
  tttState.usedPlayers.push(match.name);
  tttState.selectedIdx = null;
  document.getElementById("ttt-guess-box").classList.add("hidden");

  if (checkTttWinner(tttState.turn)) {
    tttState.gameOver = true;
    const color = tttState.turn === 1 ? "#10b981" : "#f59e0b";
    updateTttStatus(`<span style="color: ${color};">🏆 Player ${tttState.turn} Wins!</span>`);
  } else if (tttState.board.every(cell => cell !== null)) {
    tttState.gameOver = true;
    updateTttStatus("🤝 Full-Time Draw!");
  } else {
    tttState.turn = tttState.turn === 1 ? 2 : 1;
    updateTttStatus();
  }

  renderTttGrid();
}

function checkTttWinner(p) {
  const wins = [
    Array.of(0, 1, 2),
    Array.of(3, 4, 5),
    Array.of(6, 7, 8),
    Array.of(0, 3, 6),
    Array.of(1, 4, 7),
    Array.of(2, 5, 8),
    Array.of(0, 4, 8),
    Array.of(2, 4, 6)
  ];
  return wins.some(line => line.every(idx => tttState.board[idx] && tttState.board[idx].player === p));
}
