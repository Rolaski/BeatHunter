const state = {
  playMode: null,
  gameMode: null,
  selectedCategory: null,
  categoryName: "",
  players: [],
  currentPlayerIndex: 0,
  currentRound: 0,
  totalRounds: 10,
  currentQuestion: null,
  usedSongIds: [],
  roundPlayerResults: [],
  allRoundResults: [],
  settings: { timerDuration: 30, roundsPerGame: 10 },
  // Maraton
  isMaraton: false,
  lives: null,
};

const listeners = new Set();

export function getState() {
  return state;
}

export function setState(updates) {
  Object.assign(state, updates);
  listeners.forEach((fn) => fn(state));
}

export function subscribe(fn) {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

export function resetGame() {
  setState({
    players: [],
    currentPlayerIndex: 0,
    currentRound: 0,
    currentQuestion: null,
    usedSongIds: [],
    roundPlayerResults: [],
    allRoundResults: [],
    isMaraton: false,
    lives: null,
  });
}
