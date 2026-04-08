import { getState, setState } from "../state.js";
import { navigate } from "../router.js";
import { t } from "../i18n.js";

export function render() {
  const state = getState();
  const round = state.allRoundResults[state.allRoundResults.length - 1];
  const isMulti = state.playMode === "multi";

  const playersSorted = [...state.players].sort((a, b) => b.score - a.score);

  const resultsHTML = isMulti
    ? round.results
        .map((r) => {
          const player = state.players[r.playerIndex];
          return `
          <div class="bg-slate-800/50 rounded-xl p-4 fade-in">
            <div class="flex items-center justify-between">
              <div class="flex items-center gap-3">
                <span class="text-2xl">${r.correct ? "&#9989;" : "&#10060;"}</span>
                <div>
                  <span class="font-semibold text-lg">${r.playerName}</span>
                  <p class="text-slate-500 text-xs mt-0.5">"${r.songTitle}" — ${r.songArtist}</p>
                </div>
              </div>
              <div class="text-right">
                <span class="${r.correct ? "text-green-400" : "text-slate-500"} font-bold">
                  ${r.correct ? "+" + r.score : "0"} ${t("pts")}
                </span>
              </div>
            </div>
          </div>`;
        })
        .join("")
    : (() => {
        const r = round.results[0];
        const player = state.players[0];
        return `
        <div class="text-center">
          <div class="text-6xl mb-4">${r?.correct ? "&#9989;" : "&#10060;"}</div>
          <p class="${r?.correct ? "text-green-400" : "text-red-400"} text-2xl font-bold mb-2">
            ${r?.correct ? t("correct") : t("wrong")}
          </p>
          <p class="text-slate-400 text-sm mb-2">"${r?.songTitle || "?"}" — ${r?.songArtist || "?"}</p>
          ${r?.score > 0 ? `<p class="text-violet-400 text-xl font-bold">+${r.score} ${t("pts")}</p>` : ""}
          <p class="text-slate-400 mt-2">${t("totalScore")} <span class="text-white font-bold">${player?.score || 0} ${t("pts")}</span></p>
        </div>`;
      })();

  const scoreboardHTML = isMulti
    ? `
    <div class="glass-card rounded-2xl p-5 mt-6">
      <h3 class="text-sm font-semibold text-slate-400 uppercase tracking-wider mb-3">${t("ranking")}</h3>
      <div class="space-y-2">
        ${playersSorted
          .map(
            (p, i) => `
          <div class="flex items-center justify-between py-1">
            <div class="flex items-center gap-2">
              <span class="text-slate-500 text-sm w-6">${i + 1}.</span>
              <span class="font-semibold ${i === 0 ? "text-yellow-400" : "text-slate-200"}">${p.name}</span>
            </div>
            <span class="font-bold text-violet-400">${p.score} ${t("pts")}</span>
          </div>`
          )
          .join("")}
      </div>
    </div>`
    : "";

  const isLastRound = state.currentRound + 1 >= state.totalRounds;

  return `
    <div class="screen-enter max-w-xl mx-auto px-4 py-8">
      <div class="text-center mb-8">
        <h2 class="text-2xl font-bold text-slate-300 mb-1">${t("roundOf", state.currentRound + 1, state.totalRounds)}</h2>
        <p class="text-slate-400">${t("results")}</p>
      </div>

      <div class="glass-card rounded-2xl p-5 mb-4">
        <div class="space-y-3">
          ${resultsHTML}
        </div>
      </div>

      ${scoreboardHTML}

      <div class="text-center mt-8">
        <button id="next-round-btn" class="btn-primary text-white font-bold text-lg px-10 py-4 rounded-2xl">
          ${isLastRound ? `&#127942; ${t("seeFinalResults")}` : `&#9654; ${t("nextRound")}`}
        </button>
      </div>
    </div>
  `;
}

export function mount() {
  const state = getState();
  const isLastRound = state.currentRound + 1 >= state.totalRounds;

  document.getElementById("next-round-btn")?.addEventListener("click", () => {
    if (isLastRound) {
      navigate("finalResults");
    } else {
      setState({
        currentRound: state.currentRound + 1,
        currentPlayerIndex: 0,
        roundPlayerResults: [],
        currentQuestion: null,
      });
      navigate("game");
    }
  });
}

export function unmount() {}
