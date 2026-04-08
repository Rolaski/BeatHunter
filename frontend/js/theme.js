let currentTheme = localStorage.getItem("bh-theme") || "dark";

export function getTheme() {
  return currentTheme;
}

export function setTheme(theme) {
  currentTheme = theme;
  localStorage.setItem("bh-theme", theme);
  applyTheme();
}

export function applyTheme() {
  document.documentElement.setAttribute("data-theme", currentTheme);
}
