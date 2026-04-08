import { register, navigate } from "./router.js";
import { applyTheme } from "./theme.js";
import * as home from "./screens/home.js";
import * as lobby from "./screens/lobby.js";
import * as game from "./screens/game.js";
import * as roundResults from "./screens/roundResults.js";
import * as finalResults from "./screens/finalResults.js";
import * as admin from "./screens/admin.js";

// Apply saved theme immediately
applyTheme();

// Register all screens
register("home", home);
register("lobby", lobby);
register("game", game);
register("roundResults", roundResults);
register("finalResults", finalResults);
register("admin", admin);

// Toast notification system
export function showToast(message, type = "info") {
  const container = document.getElementById("toast-container");
  if (!container) return;

  const toast = document.createElement("div");
  const colors = {
    info: "bg-blue-600",
    success: "bg-green-600",
    error: "bg-red-600",
  };

  toast.className = `toast ${colors[type] || colors.info} text-white px-5 py-3 rounded-xl shadow-2xl text-sm font-medium`;
  toast.textContent = message;
  container.appendChild(toast);

  setTimeout(() => {
    toast.classList.add("toast-exit");
    setTimeout(() => toast.remove(), 300);
  }, 3000);
}

// Start at home
navigate("home");
