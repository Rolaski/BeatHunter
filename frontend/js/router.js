const routes = {};
let currentScreen = null;

export function register(name, screenModule) {
  routes[name] = screenModule;
}

export function navigate(name) {
  const container = document.getElementById("app");

  if (currentScreen && currentScreen.unmount) {
    currentScreen.unmount();
  }

  container.style.opacity = "0";

  setTimeout(() => {
    const screen = routes[name];
    if (!screen) {
      console.error(`Screen '${name}' not found`);
      return;
    }

    container.innerHTML = screen.render();
    currentScreen = screen;

    if (screen.mount) {
      screen.mount();
    }

    container.style.opacity = "1";
  }, 200);
}

export function getCurrentScreen() {
  return currentScreen;
}
