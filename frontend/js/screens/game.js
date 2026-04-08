import { getState, setState } from "../state.js";
import { api } from "../api.js";
import { navigate } from "../router.js";
import { initYouTube, createPlayer, playFragment, stopPlayback, setVolume, getVolume } from "../youtube.js";
import { showToast } from "../app.js";
import { t } from "../i18n.js";

let timerInterval = null;
let timeLeft = 30;
let currentQuestion = null;
let answered = false;
let currentVolume = 80;

// Progressive mode state
let progStage = 0;
const PROG_STAGES = [0.5, 1, 3, 8, 15];
const PROG_LABELS = ["0,5s", "1s", "3s", "8s", "15s"];
const PROG_POINTS = [2000, 1500, 1000, 500, 250];

export function render() {
  return `
    <div class="screen-enter max-w-3xl mx-auto px-4 py-6">
      <div id="game-header" class="flex items-center justify-between mb-6">
        <div class="flex items-center gap-4">
          <button id="exit-btn" class="text-slate-500 hover:text-red-400 transition-colors text-sm flex items-center gap-1" title="${t("exitQuiz")}">
            &#10005; ${t("exitQuiz")}
          </button>
          <span class="text-slate-400 text-sm font-semibold" id="round-info"></span>
        </div>
        <div class="flex items-center gap-3">
          <span class="text-slate-400 text-sm" id="category-info"></span>
          <span id="lives-display"></span>
        </div>
        <div class="text-slate-400 text-sm font-semibold" id="score-info"></div>
      </div>
      <div id="game-content" class="flex flex-col items-center">
        <div class="spinner mx-auto mt-20"></div>
        <p class="text-slate-400 mt-4">${t("loading")}</p>
      </div>
    </div>
  `;
}

export function mount() {
  const state = getState();
  timeLeft = state.settings.timerDuration;
  answered = false;
  currentQuestion = null;
  progStage = 0;

  updateHeader();
  bindExitButton();
  loadRound();
}

export function unmount() {
  clearTimer();
  stopPlayback();
}

function bindExitButton() {
  document.getElementById("exit-btn")?.addEventListener("click", () => {
    if (!confirm(t("exitConfirm"))) return;
    clearTimer();
    stopPlayback();
    const state = getState();
    if (state.roundPlayerResults.length > 0) {
      setState({
        allRoundResults: [...state.allRoundResults, { round: state.currentRound + 1, results: state.roundPlayerResults }],
      });
    }
    navigate("finalResults");
  });
}

function updateHeader() {
  const state = getState();
  const roundEl = document.getElementById("round-info");
  const catEl = document.getElementById("category-info");
  const scoreEl = document.getElementById("score-info");
  const livesEl = document.getElementById("lives-display");

  if (state.isMaraton) {
    if (roundEl) roundEl.textContent = t("question", state.currentRound + 1);
  } else {
    if (roundEl) roundEl.textContent = t("roundOf", state.currentRound + 1, state.totalRounds);
  }
  if (catEl) catEl.textContent = state.categoryName;
  if (scoreEl) {
    const player = state.players[state.currentPlayerIndex];
    if (player) scoreEl.textContent = `${player.name}: ${player.score} ${t("pts")}`;
  }
  if (livesEl) {
    if (state.isMaraton && state.lives !== null) {
      livesEl.innerHTML = `<span class="text-red-400 text-sm font-bold">${"\u2764\uFE0F".repeat(state.lives)}${"\U0001F5A4".repeat(3 - state.lives)}</span>`;
    } else {
      livesEl.innerHTML = "";
    }
  }
}

async function loadRound() {
  const state = getState();
  const content = document.getElementById("game-content");
  if (!content) return;

  content.innerHTML = `
    <div class="text-center mt-16">
      <div class="spinner mx-auto"></div>
      <p class="text-slate-400 mt-4">${t("preparing")}</p>
    </div>`;

  if (state.currentPlayerIndex === 0) {
    setState({ roundPlayerResults: [] });
  }

  try {
    currentQuestion = await api.getQuestion({
      modeId: state.gameMode,
      categoryId: state.selectedCategory,
      excludeIds: state.usedSongIds,
    });
    setState({
      currentQuestion,
      usedSongIds: [...state.usedSongIds, currentQuestion.songId],
    });

    await initYouTube();
    const ytContainer = document.getElementById("yt-container");
    if (ytContainer) ytContainer.innerHTML = '<div id="yt-player"></div>';
    await createPlayer("yt-player");

    if (state.playMode === "multi") {
      showPlayerIntro();
    } else {
      startPlaying();
    }
  } catch (err) {
    if (err.noMore) {
      navigate("finalResults");
      return;
    }
    content.innerHTML = `
      <div class="text-center mt-16">
        <p class="text-red-400 text-xl mb-4">${t("questionLoadError")}</p>
        <button id="retry-btn" class="btn-primary text-white px-6 py-2 rounded-xl">${t("retry")}</button>
      </div>`;
    document.getElementById("retry-btn")?.addEventListener("click", loadRound);
  }
}

function showPlayerIntro() {
  const state = getState();
  const player = state.players[state.currentPlayerIndex];
  const content = document.getElementById("game-content");
  if (!content) return;

  const colors = [
    "from-violet-500 to-purple-600", "from-blue-500 to-cyan-600",
    "from-emerald-500 to-teal-600", "from-orange-500 to-amber-600",
    "from-pink-500 to-rose-600", "from-indigo-500 to-blue-600",
    "from-lime-500 to-green-600", "from-red-500 to-orange-600",
  ];
  const color = colors[state.currentPlayerIndex % colors.length];

  content.innerHTML = `
    <div class="text-center mt-12 scale-in">
      <p class="text-slate-400 text-lg mb-4">${t("roundN", state.currentRound + 1)}</p>
      <p class="text-slate-300 text-xl mb-6">${t("playerTurn")}</p>
      <div class="inline-block bg-gradient-to-br ${color} rounded-2xl px-10 py-6 mb-8">
        <p class="text-3xl font-black text-white">${player.name}</p>
      </div>
      <p class="text-slate-500 mb-8">${t("dontLook")}</p>
      <button id="ready-btn" class="btn-primary text-white font-bold text-xl px-12 py-4 rounded-2xl pulse-glow">
        &#9654; ${t("ready")}
      </button>
    </div>`;

  document.getElementById("ready-btn")?.addEventListener("click", startPlaying);
}

function startPlaying() {
  const state = getState();
  if (state.gameMode === "progressive") {
    startProgressiveMode();
  } else {
    startTimedMode();
  }
}

// ═══════════════════════════════════════════════
//  TIMED MODES (ABCD, Type Title, Type Both)
// ═══════════════════════════════════════════════

function startTimedMode() {
  const state = getState();
  const content = document.getElementById("game-content");
  if (!content) return;

  answered = false;
  timeLeft = state.settings.timerDuration;
  updateHeader();

  const q = currentQuestion;
  const mode = state.gameMode;
  const gf = q.guessField || "title";
  const isGameCat = gf === "artist";

  let answerHTML = "";
  if (mode === "abcd") {
    const labels = ["A", "B", "C", "D"];
    answerHTML = `
      <div class="grid grid-cols-2 gap-4 w-full max-w-xl stagger">
        ${q.options.map((opt, i) => `
          <button class="abcd-option select-card glass-card rounded-2xl p-5 text-left fade-in" data-answer="${opt.id}">
            <span class="text-violet-400 font-bold mr-2">${labels[i]}.</span>
            <span class="font-semibold">${isGameCat ? opt.artist : opt.title}</span>
            <span class="text-slate-400 text-sm block mt-1">${isGameCat ? opt.title : opt.artist}</span>
          </button>`).join("")}
      </div>`;
  } else if (mode === "type_title") {
    answerHTML = isGameCat
      ? `<div class="w-full max-w-lg fade-in">
          <p class="text-center text-slate-300 mb-2">${t("songLabel")} <span class="text-violet-400 font-bold text-xl">${q.artist}</span></p>
          <div class="flex gap-3 mt-4">
            <input type="text" id="title-input" placeholder="${t("whatGame")}" class="flex-1 rounded-xl px-4 py-3 text-lg" autocomplete="off" />
            <button id="submit-answer" class="btn-primary text-white font-bold px-8 py-3 rounded-xl">${t("check")}</button>
          </div>
        </div>`
      : `<div class="w-full max-w-lg fade-in">
          <p class="text-center text-slate-300 mb-2">${t("artistLabel")} <span class="text-violet-400 font-bold text-xl">${q.artist}</span></p>
          <div class="flex gap-3 mt-4">
            <input type="text" id="title-input" placeholder="${t("typeSongTitle")}" class="flex-1 rounded-xl px-4 py-3 text-lg" autocomplete="off" />
            <button id="submit-answer" class="btn-primary text-white font-bold px-8 py-3 rounded-xl">${t("check")}</button>
          </div>
        </div>`;
  } else {
    answerHTML = isGameCat
      ? `<div class="w-full max-w-lg fade-in space-y-3">
          <input type="text" id="artist-input" placeholder="${t("typeGameName")}" class="w-full rounded-xl px-4 py-3 text-lg" autocomplete="off" />
          <input type="text" id="title-input" placeholder="${t("typeSongName")}" class="w-full rounded-xl px-4 py-3 text-lg" autocomplete="off" />
          <button id="submit-answer" class="btn-primary text-white font-bold px-8 py-3 rounded-xl w-full mt-2">${t("check")}</button>
        </div>`
      : `<div class="w-full max-w-lg fade-in space-y-3">
          <input type="text" id="artist-input" placeholder="${t("typeArtist")}" class="w-full rounded-xl px-4 py-3 text-lg" autocomplete="off" />
          <input type="text" id="title-input" placeholder="${t("typeSongTitle")}" class="w-full rounded-xl px-4 py-3 text-lg" autocomplete="off" />
          <button id="submit-answer" class="btn-primary text-white font-bold px-8 py-3 rounded-xl w-full mt-2">${t("check")}</button>
        </div>`;
  }

  content.innerHTML = `
    <div class="flex flex-col items-center w-full">
      <div class="relative mb-6 mt-4">
        <svg width="120" height="120" class="timer-ring">
          <circle cx="60" cy="60" r="52" fill="none" stroke="rgba(100,116,139,0.2)" stroke-width="6" />
          <circle id="timer-circle" cx="60" cy="60" r="52" fill="none" stroke="#8b5cf6"
            stroke-width="6" stroke-linecap="round"
            stroke-dasharray="${2 * Math.PI * 52}" stroke-dashoffset="0" />
        </svg>
        <div class="absolute inset-0 flex items-center justify-center">
          <span id="timer-text" class="text-2xl font-bold text-white">${timeLeft}s</span>
        </div>
      </div>
      <div class="flex items-center gap-2 mb-4 opacity-60 hover:opacity-100 transition-opacity">
        <button id="vol-down" class="text-slate-400 hover:text-white text-sm px-1">&#128264;</button>
        <input type="range" id="volume-slider" min="0" max="100" value="${currentVolume}" class="w-24 h-1 accent-violet-500 cursor-pointer" />
        <button id="vol-up" class="text-slate-400 hover:text-white text-sm px-1">&#128266;</button>
      </div>
      <p class="text-slate-300 text-lg mb-6" id="play-status">&#127925; ${t("listenCarefully")}</p>
      ${answerHTML}
      <div id="score-popup" class="fixed top-1/3 left-1/2 -translate-x-1/2 pointer-events-none"></div>
    </div>`;

  bindVolumeControls();

  if (mode === "abcd") {
    document.querySelectorAll(".abcd-option").forEach((btn) => {
      btn.addEventListener("click", () => submitTimedAnswer(btn.dataset.answer));
    });
  } else {
    document.getElementById("submit-answer")?.addEventListener("click", submitTypedTimedAnswer);
    const titleInput = document.getElementById("title-input");
    const artistInput = document.getElementById("artist-input");
    titleInput?.addEventListener("keydown", (e) => { if (e.key === "Enter") submitTypedTimedAnswer(); });
    artistInput?.addEventListener("keydown", (e) => { if (e.key === "Enter") titleInput?.focus(); });
    (artistInput || titleInput)?.focus();
  }

  startTimer();

  if (q.youtubeId) {
    setVolume(currentVolume);
    playFragment(q.youtubeId, q.startAt, q.duration).catch(() => {
      const s = document.getElementById("play-status");
      if (s) s.textContent = t("playbackIssue");
    });
  } else {
    const s = document.getElementById("play-status");
    if (s) s.textContent = t("noYoutubeId");
  }
}

function startTimer() {
  const state = getState();
  const maxTime = state.settings.timerDuration;
  const circ = 2 * Math.PI * 52;
  timerInterval = setInterval(() => {
    timeLeft -= 0.1;
    if (timeLeft <= 0) { timeLeft = 0; clearTimer(); if (!answered) submitTimedAnswer(null); }
    const circle = document.getElementById("timer-circle");
    const text = document.getElementById("timer-text");
    if (circle) {
      circle.setAttribute("stroke-dashoffset", String(circ * (1 - timeLeft / maxTime)));
      circle.setAttribute("stroke", timeLeft <= 5 ? "#ef4444" : timeLeft <= 10 ? "#f59e0b" : "#8b5cf6");
    }
    if (text) text.textContent = `${Math.ceil(timeLeft)}s`;
  }, 100);
}

function clearTimer() { if (timerInterval) { clearInterval(timerInterval); timerInterval = null; } }

function submitTypedTimedAnswer() {
  if (answered) return;
  const state = getState();
  if (state.gameMode === "type_title") {
    submitTimedAnswer(document.getElementById("title-input")?.value || "");
  } else {
    submitTimedAnswer({
      title: document.getElementById("title-input")?.value || "",
      artist: document.getElementById("artist-input")?.value || "",
    });
  }
}

async function submitTimedAnswer(answer) {
  if (answered) return;
  answered = true;
  clearTimer();
  stopPlayback();

  const state = getState();
  document.querySelectorAll(".abcd-option").forEach((b) => (b.style.pointerEvents = "none"));
  document.getElementById("submit-answer")?.setAttribute("disabled", "true");

  let result;
  try {
    result = await api.validateAnswer({
      modeId: state.gameMode,
      categoryId: state.selectedCategory,
      songId: currentQuestion.songId,
      answer,
      timeLeft: Math.max(0, timeLeft),
      maxTime: state.settings.timerDuration,
      guessField: currentQuestion.guessField || "title",
    });
  } catch (err) {
    showToast(t("validationError"), "error");
    result = { correct: false, score: 0, correctAnswer: { title: "?", artist: "?" } };
  }

  if (state.gameMode === "abcd") {
    document.querySelectorAll(".abcd-option").forEach((btn) => {
      if (btn.dataset.answer === currentQuestion.songId) btn.classList.add("answer-correct");
      else if (btn.dataset.answer === answer) btn.classList.add("answer-wrong");
    });
  }

  processResult(result, answer);
}

// ═══════════════════════════════════════════════
//  PROGRESSIVE MODE
// ═══════════════════════════════════════════════

function startProgressiveMode() {
  progStage = 0;
  answered = false;
  updateHeader();
  renderProgressiveUI();
}

function renderProgressiveUI() {
  const content = document.getElementById("game-content");
  if (!content) return;

  const q = currentQuestion;
  const maxStage = PROG_STAGES.length - 1;
  const gf = q.guessField || "title";
  const isGameCat = gf === "artist";

  content.innerHTML = `
    <div class="flex flex-col items-center w-full max-w-xl">
      <!-- Points indicator -->
      <div class="text-center mb-4 mt-2">
        <p class="text-slate-400 text-sm">${t("pointsForStage")}</p>
        <p class="text-3xl font-black text-violet-400">${PROG_POINTS[progStage]} ${t("pts")}</p>
      </div>

      <!-- Stage progress bar -->
      <div class="w-full mb-6">
        <div class="flex justify-between mb-2">
          ${PROG_STAGES.map((dur, i) => `
            <button class="prog-stage-dot flex flex-col items-center gap-1 ${i < progStage ? "opacity-40" : i === progStage ? "" : "opacity-30"}"
              data-stage-idx="${i}" ${i > progStage ? "disabled" : ""}>
              <div class="w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold border-2 transition-all
                ${i === progStage
                  ? "bg-violet-600 border-violet-400 text-white scale-110"
                  : i < progStage
                    ? "bg-slate-700 border-slate-600 text-slate-400"
                    : "bg-slate-800 border-slate-700 text-slate-500"}">${i + 1}</div>
              <span class="text-xs ${i === progStage ? "text-violet-400 font-bold" : "text-slate-500"}">${PROG_LABELS[i]}</span>
            </button>`).join("")}
        </div>
        <div class="w-full bg-slate-800 rounded-full h-2">
          <div class="bg-gradient-to-r from-violet-600 to-blue-500 h-2 rounded-full transition-all duration-500"
            style="width: ${((progStage + 1) / PROG_STAGES.length) * 100}%"></div>
        </div>
      </div>

      <!-- Play button -->
      <button id="prog-play-btn" class="btn-primary text-white font-bold text-lg px-10 py-4 rounded-2xl mb-6 flex items-center gap-3 pulse-glow">
        &#9654; ${t("play")} (${PROG_LABELS[progStage]})
      </button>

      <!-- Volume -->
      <div class="flex items-center gap-2 mb-6 opacity-60 hover:opacity-100 transition-opacity">
        <button id="vol-down" class="text-slate-400 hover:text-white text-sm px-1">&#128264;</button>
        <input type="range" id="volume-slider" min="0" max="100" value="${currentVolume}" class="w-24 h-1 accent-violet-500 cursor-pointer" />
        <button id="vol-up" class="text-slate-400 hover:text-white text-sm px-1">&#128266;</button>
      </div>

      <!-- Answer input -->
      <div class="w-full space-y-3 mb-4">
        <input type="text" id="prog-title-input" placeholder="${isGameCat ? t("whatGame") : t("typeSongTitle")}"
          class="w-full rounded-xl px-4 py-3 text-lg" autocomplete="off" />
        <div class="flex gap-3">
          <button id="prog-submit" class="btn-primary text-white font-bold px-8 py-3 rounded-xl flex-1">
            &#127919; ${t("guess")}
          </button>
          ${progStage < maxStage ? `
          <button id="prog-skip" class="glass-card rounded-xl px-6 py-3 text-slate-300 hover:text-white font-semibold transition-colors">
            ${t("nextStage")} &#8594;
          </button>` : ""}
        </div>
      </div>

      <div id="score-popup" class="fixed top-1/3 left-1/2 -translate-x-1/2 pointer-events-none"></div>
    </div>`;

  bindVolumeControls();

  // Play button
  document.getElementById("prog-play-btn")?.addEventListener("click", () => {
    if (!q.youtubeId) {
      showToast(t("noYoutubeIdShort"), "error");
      return;
    }
    stopPlayback();
    setVolume(currentVolume);
    playFragment(q.youtubeId, q.startAt, PROG_STAGES[progStage]).catch(() => {});
  });

  // Submit guess
  document.getElementById("prog-submit")?.addEventListener("click", submitProgressiveAnswer);
  document.getElementById("prog-title-input")?.addEventListener("keydown", (e) => {
    if (e.key === "Enter") submitProgressiveAnswer();
  });
  document.getElementById("prog-title-input")?.focus();

  // Skip to next stage
  document.getElementById("prog-skip")?.addEventListener("click", () => {
    stopPlayback();
    if (progStage < PROG_STAGES.length - 1) {
      progStage++;
      renderProgressiveUI();
    }
  });
}

async function submitProgressiveAnswer() {
  if (answered) return;
  answered = true;
  stopPlayback();

  const state = getState();
  const titleInput = document.getElementById("prog-title-input")?.value || "";

  document.getElementById("prog-submit")?.setAttribute("disabled", "true");
  document.getElementById("prog-skip")?.setAttribute("disabled", "true");

  let result;
  try {
    const gf = currentQuestion.guessField || "title";
    result = await api.validateAnswer({
      modeId: "progressive",
      categoryId: state.selectedCategory,
      songId: currentQuestion.songId,
      answer: { title: titleInput },
      timeLeft: 0,
      maxTime: 1,
      stage: progStage,
      guessField: gf,
    });
  } catch (err) {
    showToast(t("validationError"), "error");
    result = { correct: false, score: 0, correctAnswer: { title: "?", artist: "?" } };
  }

  processResult(result, titleInput);
}

// ═══════════════════════════════════════════════
//  SHARED: Process result, maraton lives, advance
// ═══════════════════════════════════════════════

function processResult(result, answer) {
  const state = getState();
  const content = document.getElementById("game-content");

  // Update player score
  const players = [...state.players];
  const playerIdx = state.currentPlayerIndex;
  players[playerIdx] = { ...players[playerIdx], score: players[playerIdx].score + result.score };

  // Maraton lives
  let lives = state.lives;
  if (state.isMaraton && !result.correct) {
    lives = Math.max(0, (lives || 3) - 1);
  }

  const roundPlayerResults = [
    ...state.roundPlayerResults,
    {
      playerName: players[playerIdx].name,
      playerIndex: playerIdx,
      correct: result.correct,
      score: result.score,
      titleCorrect: result.titleCorrect,
      artistCorrect: result.artistCorrect,
      songTitle: result.correctAnswer?.title || "?",
      songArtist: result.correctAnswer?.artist || "?",
    },
  ];

  setState({ players, roundPlayerResults, lives });
  updateHeader();

  // Score popup
  if (result.score > 0) {
    const popup = document.getElementById("score-popup");
    if (popup) popup.innerHTML = `<div class="score-popup text-4xl font-black text-green-400">+${result.score}</div>`;
  }

  // Feedback
  const stageInfo = state.gameMode === "progressive" ? ` (${t("nextStage").replace(" \u2192", "")} ${progStage + 1}: ${PROG_LABELS[progStage]})` : "";
  const feedbackHTML = result.correct
    ? `<div class="text-center mt-6 scale-in">
        <div class="text-6xl mb-3">&#9989;</div>
        <p class="text-green-400 text-2xl font-bold mb-1">${t("correctAnswer")}${stageInfo}</p>
        <p class="text-slate-300">"${result.correctAnswer.title}" — ${result.correctAnswer.artist}</p>
        <p class="text-violet-400 font-bold text-xl mt-2">+${result.score} ${t("pts")}</p>
      </div>`
    : `<div class="text-center mt-6 scale-in">
        <div class="text-6xl mb-3">${answer === null ? "&#9203;" : "&#10060;"}</div>
        <p class="text-red-400 text-2xl font-bold mb-1">${answer === null ? t("timeUp") : t("wrongAnswer")}</p>
        <p class="text-slate-300">${t("correctWas")} "${result.correctAnswer.title}" — ${result.correctAnswer.artist}</p>
        ${state.isMaraton && lives !== null ? `<p class="text-red-400 mt-2">${t("livesLeft")} ${"❤️".repeat(lives)}${"🖤".repeat(3 - lives)}</p>` : ""}
      </div>`;

  // Check maraton game over
  const isMaratonDead = state.isMaraton && lives === 0;

  const delay = state.gameMode === "abcd" ? 1200 : 400;
  setTimeout(() => {
    if (!content) return;
    content.innerHTML = `
      ${feedbackHTML}
      <button id="next-btn" class="btn-primary text-white font-bold px-10 py-3 rounded-xl mt-8 fade-in">
        ${isMaratonDead ? `&#127942; ${t("seeResults")}` : `${t("next")} &#8594;`}
      </button>`;

    document.getElementById("next-btn")?.addEventListener("click", () => {
      if (isMaratonDead) {
        finishRound();
        navigate("finalResults");
      } else {
        advanceGame();
      }
    });
  }, delay);
}

function finishRound() {
  const state = getState();
  const allRoundResults = [
    ...state.allRoundResults,
    { round: state.currentRound + 1, results: state.roundPlayerResults },
  ];
  setState({ allRoundResults, currentPlayerIndex: 0 });
}

function advanceGame() {
  const state = getState();
  const isMulti = state.playMode === "multi";
  const lastPlayerIndex = state.players.length - 1;

  if (isMulti && state.currentPlayerIndex < lastPlayerIndex) {
    setState({ currentPlayerIndex: state.currentPlayerIndex + 1 });
    updateHeader();
    loadRound();
  } else {
    finishRound();

    const updatedState = getState();
    const isLastRound = updatedState.currentRound + 1 >= updatedState.totalRounds;

    if (isLastRound) {
      navigate("finalResults");
    } else if (updatedState.isMaraton) {
      setState({
        currentRound: updatedState.currentRound + 1,
        currentPlayerIndex: 0,
        roundPlayerResults: [],
        currentQuestion: null,
      });
      navigate("game");
    } else {
      navigate("roundResults");
    }
  }
}

// ═══════════════════════════════════════════════
//  SHARED: Volume controls
// ═══════════════════════════════════════════════

function bindVolumeControls() {
  const slider = document.getElementById("volume-slider");
  slider?.addEventListener("input", (e) => { currentVolume = parseInt(e.target.value); setVolume(currentVolume); });
  document.getElementById("vol-down")?.addEventListener("click", () => {
    currentVolume = Math.max(0, currentVolume - 10);
    if (slider) slider.value = currentVolume;
    setVolume(currentVolume);
  });
  document.getElementById("vol-up")?.addEventListener("click", () => {
    currentVolume = Math.min(100, currentVolume + 10);
    if (slider) slider.value = currentVolume;
    setVolume(currentVolume);
  });
}
