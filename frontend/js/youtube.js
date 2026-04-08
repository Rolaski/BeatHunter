let player = null;
let isReady = false;
let playbackTimer = null;
let apiLoaded = false;

export function initYouTube() {
  return new Promise((resolve) => {
    if (apiLoaded && window.YT && window.YT.Player) {
      resolve();
      return;
    }
    window.onYouTubeIframeAPIReady = () => {
      apiLoaded = true;
      resolve();
    };
    const tag = document.createElement("script");
    tag.src = "https://www.youtube.com/iframe_api";
    document.head.appendChild(tag);
  });
}

export function createPlayer(containerId = "yt-player") {
  return new Promise((resolve, reject) => {
    if (!window.YT || !window.YT.Player) {
      reject(new Error("YouTube API not loaded"));
      return;
    }
    if (player) {
      try { player.destroy(); } catch (e) { /* ignore */ }
      player = null;
      isReady = false;
    }

    const el = document.getElementById(containerId);
    if (!el) {
      reject(new Error(`Element #${containerId} not found`));
      return;
    }

    player = new window.YT.Player(containerId, {
      height: "1",
      width: "1",
      playerVars: {
        autoplay: 0,
        controls: 0,
        disablekb: 1,
        fs: 0,
        modestbranding: 1,
        rel: 0,
      },
      events: {
        onReady: () => {
          isReady = true;
          resolve(player);
        },
        onError: (e) => {
          console.error("YouTube player error:", e.data);
        },
      },
    });
  });
}

export function playFragment(videoId, startAt, duration) {
  return new Promise((resolve, reject) => {
    if (!player || !isReady) {
      reject(new Error("Player not ready"));
      return;
    }
    if (playbackTimer) clearTimeout(playbackTimer);

    player.loadVideoById({ videoId, startSeconds: startAt });

    playbackTimer = setTimeout(() => {
      try { player.pauseVideo(); } catch (e) { /* ignore */ }
      resolve();
    }, duration * 1000);
  });
}

export function stopPlayback() {
  if (playbackTimer) {
    clearTimeout(playbackTimer);
    playbackTimer = null;
  }
  if (player && isReady) {
    try { player.pauseVideo(); } catch (e) { /* ignore */ }
  }
}

export function destroyPlayer() {
  stopPlayback();
  if (player) {
    try { player.destroy(); } catch (e) { /* ignore */ }
    player = null;
    isReady = false;
  }
}

export function isPlayerReady() {
  return isReady;
}

export function setVolume(vol) {
  if (player && isReady) {
    try { player.setVolume(Math.max(0, Math.min(100, vol))); } catch (e) { /* ignore */ }
  }
}

export function getVolume() {
  if (player && isReady) {
    try { return player.getVolume(); } catch (e) { return 100; }
  }
  return 100;
}
