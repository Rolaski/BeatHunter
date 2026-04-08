import { getState, resetGame } from "../state.js";
import { navigate } from "../router.js";
import { t } from "../i18n.js";

export function render() {
  const state = getState();
  const isMulti = state.playMode === "multi";
  const playersSorted = [...state.players].sort((a, b) => b.score - a.score);

  // Stats
  const allResults = state.allRoundResults.flatMap((r) => r.results);
  const totalQuestions = state.allRoundResults.length * state.players.length;
  const totalCorrect = allResults.filter((r) => r.correct).length;

  const medals = ["&#129351;", "&#129352;", "&#129353;"];
  const podiumColors = [
    "from-yellow-500/20 to-amber-500/10 border-yellow-500/30",
    "from-slate-400/20 to-slate-500/10 border-slate-400/30",
    "from-orange-600/20 to-amber-700/10 border-orange-600/30",
  ];

  const rankingHTML = isMulti
    ? `
    <div class="space-y-3 mb-8 stagger">
      ${playersSorted
        .map(
          (p, i) => `
        <div class="bg-gradient-to-r ${podiumColors[i] || "from-slate-800/50 to-slate-800/30 border-slate-700/30"} border rounded-2xl p-5 flex items-center gap-4 fade-in">
          <div class="text-4xl">${medals[i] || `<span class="text-slate-500 text-2xl font-bold">${i + 1}.</span>`}</div>
          <div class="flex-1">
            <p class="font-bold text-xl ${i === 0 ? "text-yellow-400" : "text-white"}">${p.name}</p>
            <p class="text-slate-400 text-sm">
              ${t("correctCount", allResults.filter((r) => r.playerName === p.name && r.correct).length + "/" + state.allRoundResults.length)}
            </p>
          </div>
          <div class="text-right">
            <p class="text-2xl font-black ${i === 0 ? "text-yellow-400" : "text-violet-400"}">${p.score}</p>
            <p class="text-slate-500 text-xs">${t("points")}</p>
          </div>
        </div>`
        )
        .join("")}
    </div>`
    : `
    <div class="text-center mb-8 scale-in">
      <div class="text-7xl mb-4">&#127942;</div>
      <p class="text-4xl font-black text-violet-400 mb-2">${playersSorted[0]?.score || 0} ${t("pts")}</p>
      <p class="text-slate-400">
        ${totalCorrect}/${state.allRoundResults.length} ${t("correctStat").toLowerCase()}
      </p>
    </div>`;

  // Stats section
  const bestRound = allResults.reduce((best, r) => (r.score > (best?.score || 0) ? r : best), null);
  const statsHTML = `
    <div class="glass-card rounded-2xl p-5 mb-8">
      <h3 class="text-sm font-semibold text-slate-400 uppercase tracking-wider mb-4">${t("stats")}</h3>
      <div class="grid grid-cols-2 gap-4 text-center">
        <div>
          <p class="text-2xl font-bold text-white">${state.allRoundResults.length}</p>
          <p class="text-slate-400 text-sm">${t("roundsStat")}</p>
        </div>
        <div>
          <p class="text-2xl font-bold text-green-400">${totalCorrect}/${totalQuestions}</p>
          <p class="text-slate-400 text-sm">${t("correctStat")}</p>
        </div>
        <div>
          <p class="text-2xl font-bold text-violet-400">${bestRound ? bestRound.score : 0}</p>
          <p class="text-slate-400 text-sm">${t("bestRound")}</p>
        </div>
        <div>
          <p class="text-2xl font-bold text-blue-400">${totalQuestions > 0 ? Math.round((totalCorrect / totalQuestions) * 100) : 0}%</p>
          <p class="text-slate-400 text-sm">${t("accuracy")}</p>
        </div>
      </div>
    </div>`;

  return `
    <div class="screen-enter max-w-xl mx-auto px-4 py-8">
      <div class="text-center mb-8">
        <h1 class="text-4xl font-black gradient-text mb-2">${t("finalResults")}</h1>
        <p class="text-slate-400">${state.categoryName} &bull; ${state.allRoundResults.length} ${t("rounds")}${state.isMaraton ? ` ${t("maratonLabel")}` : ""}</p>
      </div>

      ${rankingHTML}
      ${statsHTML}

      <div class="flex gap-4 justify-center">
        <button id="play-again-btn" class="btn-primary text-white font-bold px-8 py-3 rounded-xl">
          &#128260; ${t("playAgain")}
        </button>
        <button id="home-btn" class="glass-card rounded-xl px-8 py-3 text-slate-300 hover:text-white transition-colors font-semibold">
          &#127968; ${t("mainMenu")}
        </button>
      </div>
    </div>
  `;
}

export function mount() {
  document.getElementById("play-again-btn")?.addEventListener("click", () => {
    const state = getState();
    resetGame();
    navigate(state.playMode === "multi" ? "lobby" : "game");
  });

  document.getElementById("home-btn")?.addEventListener("click", () => {
    resetGame();
    navigate("home");
  });
}

export function unmount() {}
