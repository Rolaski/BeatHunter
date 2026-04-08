import { getState, setState } from "../state.js";
import { api } from "../api.js";
import { navigate } from "../router.js";
import { showToast } from "../app.js";
import { t, getLang, setLang } from "../i18n.js";
import { getTheme, setTheme } from "../theme.js";

let categories = [];
let totalAllSongs = 0;

export function render() {
  const lang = getLang();
  const theme = getTheme();
  return `
    <div class="screen-enter relative min-h-screen">
      <!-- Top bar: toggles fixed in corners -->
      <div class="fixed top-0 left-0 right-0 z-40 flex items-center justify-between px-3 sm:px-5 py-2.5">
        <div class="glass-card rounded-xl px-2.5 py-1.5 flex items-center gap-1.5 text-xs sm:text-sm">
          <button id="lang-pl" class="px-2 py-0.5 rounded-md font-semibold transition-colors ${lang === "pl" ? "bg-violet-600 text-white" : "text-slate-400 hover:text-white"}">PL</button>
          <button id="lang-en" class="px-2 py-0.5 rounded-md font-semibold transition-colors ${lang === "en" ? "bg-violet-600 text-white" : "text-slate-400 hover:text-white"}">EN</button>
        </div>
        <div class="glass-card rounded-xl px-2.5 py-1.5 flex items-center gap-1.5 text-xs sm:text-sm">
          <button id="theme-dark" class="px-2 py-0.5 rounded-md font-semibold transition-colors ${theme === "dark" ? "bg-violet-600 text-white" : "text-slate-400 hover:text-white"}">&#127761;</button>
          <button id="theme-light" class="px-2 py-0.5 rounded-md font-semibold transition-colors ${theme === "light" ? "bg-violet-600 text-white" : "text-slate-400 hover:text-white"}">&#9728;&#65039;</button>
        </div>
      </div>

      <div class="max-w-4xl mx-auto px-3 sm:px-6 pt-14 pb-8">
        <!-- Logo -->
        <div class="text-center mb-8 sm:mb-14">
          <h1 class="text-5xl sm:text-7xl font-black gradient-text mb-2 sm:mb-3 tracking-tight">BeatHunter</h1>
          <p class="text-slate-400 text-base sm:text-lg">${t("subtitle")}</p>
        </div>

        <!-- Play mode -->
        <section class="mb-8 sm:mb-10">
          <h2 class="text-sm sm:text-lg font-semibold mb-3 text-slate-400 uppercase tracking-wider text-center">${t("playMode")}</h2>
          <div class="grid grid-cols-3 gap-2 sm:gap-4 max-w-2xl mx-auto">
            <button class="select-card glass-card rounded-xl sm:rounded-2xl p-3 sm:p-5 text-center" data-play="solo">
              <div class="text-2xl sm:text-4xl mb-1 sm:mb-2">&#127911;</div>
              <div class="font-bold text-sm sm:text-lg">${t("solo")}</div>
              <div class="text-xs sm:text-sm text-slate-400 mt-0.5 sm:mt-1 hidden sm:block">${t("soloDesc")}</div>
            </button>
            <button class="select-card glass-card rounded-xl sm:rounded-2xl p-3 sm:p-5 text-center" data-play="multi">
              <div class="text-2xl sm:text-4xl mb-1 sm:mb-2">&#128101;</div>
              <div class="font-bold text-sm sm:text-lg">${t("multiplayer")}</div>
              <div class="text-xs sm:text-sm text-slate-400 mt-0.5 sm:mt-1 hidden sm:block">${t("multiDesc")}</div>
            </button>
            <button class="select-card glass-card rounded-xl sm:rounded-2xl p-3 sm:p-5 text-center" data-play="maraton">
              <div class="text-2xl sm:text-4xl mb-1 sm:mb-2">&#128293;</div>
              <div class="font-bold text-sm sm:text-lg">${t("maraton")}</div>
              <div class="text-xs sm:text-sm text-slate-400 mt-0.5 sm:mt-1 hidden sm:block">${t("maratonDesc")}</div>
            </button>
          </div>
        </section>

        <!-- Guess mode -->
        <section class="mb-8 sm:mb-10">
          <h2 class="text-sm sm:text-lg font-semibold mb-3 text-slate-400 uppercase tracking-wider text-center">${t("guessMode")}</h2>
          <div class="grid grid-cols-2 sm:grid-cols-4 gap-2 sm:gap-3 max-w-3xl mx-auto">
            <button class="select-card glass-card rounded-xl sm:rounded-2xl p-3 sm:p-4 text-center" data-mode="abcd">
              <div class="text-2xl sm:text-3xl mb-1 sm:mb-2">&#128292;</div>
              <div class="font-bold text-xs sm:text-sm">${t("abcd")}</div>
              <div class="text-xs text-slate-400 mt-0.5 sm:mt-1 hidden sm:block">${t("abcdDesc")}</div>
            </button>
            <button class="select-card glass-card rounded-xl sm:rounded-2xl p-3 sm:p-4 text-center" data-mode="type_title">
              <div class="text-2xl sm:text-3xl mb-1 sm:mb-2">&#9997;&#65039;</div>
              <div class="font-bold text-xs sm:text-sm">${t("typeTitle")}</div>
              <div class="text-xs text-slate-400 mt-0.5 sm:mt-1 hidden sm:block">${t("typeTitleDesc")}</div>
            </button>
            <button class="select-card glass-card rounded-xl sm:rounded-2xl p-3 sm:p-4 text-center" data-mode="type_both">
              <div class="text-2xl sm:text-3xl mb-1 sm:mb-2">&#127919;</div>
              <div class="font-bold text-xs sm:text-sm">${t("typeBoth")}</div>
              <div class="text-xs text-slate-400 mt-0.5 sm:mt-1 hidden sm:block">${t("typeBothDesc")}</div>
            </button>
            <button class="select-card glass-card rounded-xl sm:rounded-2xl p-3 sm:p-4 text-center" data-mode="progressive">
              <div class="text-2xl sm:text-3xl mb-1 sm:mb-2">&#127932;</div>
              <div class="font-bold text-xs sm:text-sm">${t("progressive")}</div>
              <div class="text-xs text-slate-400 mt-0.5 sm:mt-1 hidden sm:block">${t("progressiveDesc")}</div>
            </button>
          </div>
        </section>

        <!-- Category -->
        <section class="mb-8 sm:mb-10">
          <h2 class="text-sm sm:text-lg font-semibold mb-3 text-slate-400 uppercase tracking-wider text-center">${t("category")}</h2>
          <div id="cat-grid" class="grid grid-cols-2 sm:flex sm:flex-wrap sm:justify-center gap-2 sm:gap-4 max-w-3xl mx-auto">
            <div class="w-full text-center py-8">
              <div class="spinner mx-auto"></div>
            </div>
          </div>
        </section>

        <!-- Settings -->
        <section class="mb-6 sm:mb-8 max-w-md mx-auto" id="settings-section">
          <div class="glass-card rounded-2xl p-4 sm:p-5 flex flex-col sm:flex-row items-center justify-between gap-4 sm:gap-6">
            <div class="flex items-center gap-3">
              <span class="text-slate-400 text-sm">${t("timerLabel")}</span>
              <select id="timer-select" class="bg-slate-800 border border-slate-600 rounded-lg px-3 py-1.5 text-sm focus:border-violet-500 focus:outline-none">
                <option value="15">15s</option>
                <option value="20">20s</option>
                <option value="30" selected>30s</option>
                <option value="45">45s</option>
                <option value="60">60s</option>
              </select>
            </div>
            <div class="flex items-center gap-3" id="rounds-group">
              <span class="text-slate-400 text-sm">${t("roundsLabel")}</span>
              <select id="rounds-select" class="bg-slate-800 border border-slate-600 rounded-lg px-3 py-1.5 text-sm focus:border-violet-500 focus:outline-none">
                <option value="5">5</option>
                <option value="10" selected>10</option>
                <option value="15">15</option>
                <option value="20">20</option>
              </select>
            </div>
          </div>
        </section>

        <!-- Start -->
        <div class="text-center mt-6 sm:mt-8">
          <button id="start-btn" class="btn-primary text-white font-bold text-lg sm:text-xl px-10 sm:px-14 py-3.5 sm:py-4 rounded-2xl w-full sm:w-auto disabled:opacity-40 disabled:cursor-not-allowed" disabled>
            &#9654; ${t("startGame")}
          </button>
        </div>

        <!-- Admin -->
        <div class="text-center mt-4 sm:mt-6 pb-4">
          <button id="admin-btn" class="text-slate-500 hover:text-violet-400 transition-colors text-sm">
            &#9881;&#65039; ${t("adminPanel")}
          </button>
        </div>
      </div>
    </div>
  `;
}

export function mount() {
  let playMode = null;
  let guessMode = null;
  let categoryId = null;

  // Language toggle
  document.getElementById("lang-pl")?.addEventListener("click", () => {
    setLang("pl");
    navigate("home");
  });
  document.getElementById("lang-en")?.addEventListener("click", () => {
    setLang("en");
    navigate("home");
  });

  // Theme toggle
  document.getElementById("theme-dark")?.addEventListener("click", () => {
    setTheme("dark");
    navigate("home");
  });
  document.getElementById("theme-light")?.addEventListener("click", () => {
    setTheme("light");
    navigate("home");
  });

  // Load settings
  api.getSettings().then((s) => {
    const state = getState();
    setState({ settings: { ...state.settings, ...s } });
    const timerSel = document.getElementById("timer-select");
    const roundsSel = document.getElementById("rounds-select");
    if (timerSel) timerSel.value = String(s.timerDuration || 30);
    if (roundsSel) roundsSel.value = String(s.roundsPerGame || 10);
  }).catch(() => {});

  // Load categories
  api.getCategories().then((cats) => {
    categories = cats;
    totalAllSongs = cats.reduce((sum, c) => sum + c.songCount, 0);
    const grid = document.getElementById("cat-grid");
    if (!grid) return;
    if (cats.length === 0) {
      grid.innerHTML = `
        <div class="w-full text-center py-8 text-slate-500">
          ${t("noCategories")}
        </div>`;
      return;
    }

    let html = `
      <button class="select-card glass-card rounded-xl sm:rounded-2xl p-3 sm:p-5 text-center sm:w-40" data-cat="all">
        <div class="text-2xl sm:text-4xl mb-1 sm:mb-2">&#127776;</div>
        <div class="font-bold text-xs sm:text-base">${t("allCategory")}</div>
        <div class="text-xs sm:text-sm text-slate-400 mt-0.5 sm:mt-1">${totalAllSongs} ${t("songUnit")}</div>
      </button>`;

    html += cats
      .map(
        (c) => `
      <button class="select-card glass-card rounded-xl sm:rounded-2xl p-3 sm:p-5 text-center sm:w-40" data-cat="${c.id}">
        <div class="text-2xl sm:text-4xl mb-1 sm:mb-2">${c.icon}</div>
        <div class="font-bold text-xs sm:text-base">${c.name}</div>
        <div class="text-xs sm:text-sm text-slate-400 mt-0.5 sm:mt-1">${c.songCount} ${t("songUnit")}</div>
      </button>`
      )
      .join("");

    grid.innerHTML = html;

    grid.querySelectorAll("[data-cat]").forEach((btn) => {
      btn.addEventListener("click", () => {
        grid.querySelectorAll("[data-cat]").forEach((b) => b.classList.remove("selected"));
        btn.classList.add("selected");
        categoryId = btn.dataset.cat;
        updateStartBtn();
      });
    });
  }).catch(() => {
    const grid = document.getElementById("cat-grid");
    if (grid) grid.innerHTML = `<div class="w-full text-center text-red-400">${t("loadError")}</div>`;
  });

  // Play mode
  document.querySelectorAll("[data-play]").forEach((btn) => {
    btn.addEventListener("click", () => {
      document.querySelectorAll("[data-play]").forEach((b) => b.classList.remove("selected"));
      btn.classList.add("selected");
      playMode = btn.dataset.play;
      updateSettingsVisibility();
      updateStartBtn();
    });
  });

  // Guess mode
  document.querySelectorAll("[data-mode]").forEach((btn) => {
    btn.addEventListener("click", () => {
      document.querySelectorAll("[data-mode]").forEach((b) => b.classList.remove("selected"));
      btn.classList.add("selected");
      guessMode = btn.dataset.mode;
      updateSettingsVisibility();
      updateStartBtn();
    });
  });

  function updateSettingsVisibility() {
    const roundsGroup = document.getElementById("rounds-group");
    const timerSelect = document.getElementById("timer-select");
    if (roundsGroup) roundsGroup.style.display = playMode === "maraton" ? "none" : "flex";
    if (timerSelect) timerSelect.closest(".flex")
      && (timerSelect.closest(".flex").style.display = guessMode === "progressive" ? "none" : "flex");
  }

  function updateStartBtn() {
    const btn = document.getElementById("start-btn");
    if (btn) btn.disabled = !(playMode && guessMode && categoryId);
  }

  // Settings changes
  document.getElementById("timer-select")?.addEventListener("change", (e) => {
    const s = getState().settings;
    setState({ settings: { ...s, timerDuration: parseInt(e.target.value) } });
  });
  document.getElementById("rounds-select")?.addEventListener("change", (e) => {
    const s = getState().settings;
    setState({ settings: { ...s, roundsPerGame: parseInt(e.target.value) } });
  });

  // Start
  document.getElementById("start-btn")?.addEventListener("click", () => {
    let songCount, catName;
    if (categoryId === "all") {
      songCount = totalAllSongs;
      catName = t("allCategory");
    } else {
      const cat = categories.find((c) => c.id === categoryId);
      if (!cat) return;
      songCount = cat.songCount;
      catName = cat.name;
    }

    if (songCount === 0) {
      showToast(t("noCategories"), "error");
      return;
    }

    const settings = getState().settings;
    const isMaraton = playMode === "maraton";
    const maxRounds = isMaraton ? songCount : Math.min(settings.roundsPerGame, songCount);

    setState({
      playMode: isMaraton ? "solo" : playMode,
      isMaraton: isMaraton,
      lives: isMaraton ? 3 : null,
      gameMode: guessMode,
      selectedCategory: categoryId,
      categoryName: catName,
      totalRounds: maxRounds,
      players: (playMode === "multi") ? [] : [{ name: getLang() === "pl" ? "Gracz" : "Player", score: 0 }],
      currentPlayerIndex: 0,
      currentRound: 0,
      usedSongIds: [],
      roundPlayerResults: [],
      allRoundResults: [],
    });

    navigate(playMode === "multi" ? "lobby" : "game");
  });

  // Admin
  document.getElementById("admin-btn")?.addEventListener("click", () => {
    navigate("admin");
  });
}

export function unmount() {}
