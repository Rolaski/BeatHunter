import { getState, setState } from "../state.js";
import { navigate } from "../router.js";
import { showToast } from "../app.js";
import { t } from "../i18n.js";

export function render() {
  return `
    <div class="screen-enter max-w-xl mx-auto px-4 py-8">
      <div class="text-center mb-10">
        <h1 class="text-4xl font-bold gradient-text mb-2">${t("lobbyTitle")}</h1>
        <p class="text-slate-400">${t("lobbySubtitle")}</p>
      </div>

      <div class="glass-card rounded-2xl p-6 mb-6">
        <div class="flex gap-3 mb-6">
          <input type="text" id="player-input" placeholder="${t("playerPlaceholder")}"
            class="flex-1 rounded-xl px-4 py-3 text-white placeholder-slate-500"
            maxlength="20" />
          <button id="add-player-btn" class="btn-primary text-white font-semibold px-6 py-3 rounded-xl">
            ${t("addPlayer")}
          </button>
        </div>

        <div id="player-list" class="space-y-2">
          <div class="text-slate-500 text-center py-4">${t("minPlayers")}</div>
        </div>
      </div>

      <div class="flex gap-4">
        <button id="back-btn" class="glass-card rounded-xl px-6 py-3 text-slate-300 hover:text-white transition-colors flex-1 text-center font-semibold">
          &#8592; ${t("back")}
        </button>
        <button id="start-game-btn" class="btn-primary text-white font-bold px-8 py-3 rounded-xl flex-1 text-center disabled:opacity-40 disabled:cursor-not-allowed" disabled>
          &#9654; ${t("start")}
        </button>
      </div>
    </div>
  `;
}

let players = [];

export function mount() {
  players = [];
  renderPlayerList();

  const input = document.getElementById("player-input");
  const addBtn = document.getElementById("add-player-btn");

  function addPlayer() {
    const name = input.value.trim();
    if (!name) return;
    if (players.length >= 8) {
      showToast(t("maxPlayers"), "error");
      return;
    }
    if (players.some((p) => p.name.toLowerCase() === name.toLowerCase())) {
      showToast(t("duplicateName"), "error");
      return;
    }
    players.push({ name, score: 0 });
    input.value = "";
    input.focus();
    renderPlayerList();
    updateStartBtn();
  }

  addBtn.addEventListener("click", addPlayer);
  input.addEventListener("keydown", (e) => {
    if (e.key === "Enter") addPlayer();
  });

  document.getElementById("back-btn").addEventListener("click", () => {
    navigate("home");
  });

  document.getElementById("start-game-btn").addEventListener("click", () => {
    if (players.length < 2) return;
    setState({
      players: players.map((p) => ({ ...p, score: 0 })),
      currentPlayerIndex: 0,
    });
    navigate("game");
  });
}

function renderPlayerList() {
  const list = document.getElementById("player-list");
  if (!list) return;

  if (players.length === 0) {
    list.innerHTML = `<div class="text-slate-500 text-center py-4">${t("minPlayers")}</div>`;
    return;
  }

  const colors = [
    "from-violet-500 to-purple-600",
    "from-blue-500 to-cyan-600",
    "from-emerald-500 to-teal-600",
    "from-orange-500 to-amber-600",
    "from-pink-500 to-rose-600",
    "from-indigo-500 to-blue-600",
    "from-lime-500 to-green-600",
    "from-red-500 to-orange-600",
  ];

  list.innerHTML = players
    .map(
      (p, i) => `
    <div class="flex items-center gap-3 bg-slate-800/50 rounded-xl p-3 fade-in">
      <div class="w-8 h-8 rounded-full bg-gradient-to-br ${colors[i % colors.length]} flex items-center justify-center text-sm font-bold">
        ${i + 1}
      </div>
      <span class="flex-1 font-semibold">${p.name}</span>
      <button class="text-slate-500 hover:text-red-400 transition-colors text-lg px-2" data-remove="${i}">
        &#10005;
      </button>
    </div>`
    )
    .join("");

  list.querySelectorAll("[data-remove]").forEach((btn) => {
    btn.addEventListener("click", () => {
      players.splice(parseInt(btn.dataset.remove), 1);
      renderPlayerList();
      updateStartBtn();
    });
  });
}

function updateStartBtn() {
  const btn = document.getElementById("start-game-btn");
  if (btn) btn.disabled = players.length < 2;
}

export function unmount() {
  players = [];
}
