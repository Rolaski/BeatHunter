import { api } from "../api.js";
import { navigate } from "../router.js";
import { showToast } from "../app.js";
import { t } from "../i18n.js";

let categories = [];
let selectedCatId = null;
let selectedCategory = null;

export function render() {
  return `
    <div class="screen-enter flex h-screen max-h-screen overflow-hidden">
      <!-- Sidebar -->
      <aside id="sidebar" class="w-64 flex-shrink-0 bg-slate-900/80 border-r border-slate-800 flex flex-col">
        <div class="p-4 border-b border-slate-800">
          <button id="back-home" class="text-slate-400 hover:text-white transition-colors text-sm mb-3 flex items-center gap-1">
            &#8592; ${t("adminBack")}
          </button>
          <h2 class="text-lg font-bold gradient-text">${t("adminTitle")}</h2>
        </div>
        <div class="flex-1 overflow-y-auto p-3" id="cat-list">
          <div class="text-center py-4"><div class="spinner mx-auto"></div></div>
        </div>
        <div class="p-3 border-t border-slate-800 space-y-2">
          <button id="add-cat-btn" class="w-full btn-primary text-white text-sm font-semibold py-2 rounded-lg">
            ${t("newCategory")}
          </button>
          <button id="import-btn" class="w-full glass-card text-slate-300 text-sm font-semibold py-2 rounded-lg hover:text-white text-center">
            &#128229; ${t("importJson")}
          </button>
        </div>
      </aside>

      <!-- Main content -->
      <main class="flex-1 overflow-y-auto p-6" id="admin-main">
        <div class="flex items-center justify-center h-full text-slate-500">
          ${t("selectCategory")}
        </div>
      </main>
    </div>

    <!-- Hidden file input for import -->
    <input type="file" id="import-file" accept=".json" class="hidden" />

    <!-- Modal container -->
    <div id="modal-container"></div>
  `;
}

export function mount() {
  document.getElementById("back-home")?.addEventListener("click", () => navigate("home"));
  document.getElementById("add-cat-btn")?.addEventListener("click", showCategoryModal);
  document.getElementById("import-btn")?.addEventListener("click", () => {
    document.getElementById("import-file")?.click();
  });
  document.getElementById("import-file")?.addEventListener("change", handleImport);

  loadCategories();
}

export function unmount() {
  categories = [];
  selectedCatId = null;
  selectedCategory = null;
}

async function loadCategories() {
  try {
    categories = await api.getCategories();
    renderCategoryList();
    if (selectedCatId) {
      selectCategory(selectedCatId);
    }
  } catch (e) {
    showToast(t("loadErrorAdmin"), "error");
  }
}

function renderCategoryList() {
  const list = document.getElementById("cat-list");
  if (!list) return;

  if (categories.length === 0) {
    list.innerHTML = `<p class="text-slate-500 text-sm text-center py-4">${t("noCategoriesAdmin")}</p>`;
    return;
  }

  list.innerHTML = categories
    .map(
      (c) => `
    <button class="w-full text-left px-3 py-2.5 rounded-lg mb-1 transition-all text-sm
      ${c.id === selectedCatId ? "bg-violet-600/20 text-violet-300 border border-violet-500/30" : "text-slate-300 hover:bg-slate-800"}
    " data-select-cat="${c.id}">
      <span class="mr-2">${c.icon}</span>
      <span class="font-semibold">${c.name}</span>
      <span class="text-slate-500 text-xs ml-1">(${c.songCount})</span>
    </button>`
    )
    .join("");

  list.querySelectorAll("[data-select-cat]").forEach((btn) => {
    btn.addEventListener("click", () => selectCategory(btn.dataset.selectCat));
  });
}

async function selectCategory(catId) {
  selectedCatId = catId;
  renderCategoryList();

  try {
    selectedCategory = await api.getCategory(catId);
    renderCategoryDetail();
  } catch (e) {
    showToast(t("loadErrorAdmin"), "error");
  }
}

function renderCategoryDetail() {
  const main = document.getElementById("admin-main");
  if (!main || !selectedCategory) return;

  const cat = selectedCategory;
  const songs = cat.songs || [];

  main.innerHTML = `
    <div class="max-w-4xl">
      <!-- Header -->
      <div class="flex items-center justify-between mb-6">
        <div>
          <h2 class="text-2xl font-bold flex items-center gap-2">
            <span>${cat.icon}</span>
            <span>${cat.name}</span>
          </h2>
          <p class="text-slate-400 text-sm mt-1">${songs.length} ${t("songsCount")}</p>
        </div>
        <div class="flex gap-2">
          <button id="edit-cat-btn" class="glass-card px-4 py-2 rounded-lg text-sm text-slate-300 hover:text-white">
            &#9998; ${t("edit")}
          </button>
          <button id="export-cat-btn" class="glass-card px-4 py-2 rounded-lg text-sm text-slate-300 hover:text-white">
            &#128228; ${t("export")}
          </button>
          <button id="delete-cat-btn" class="glass-card px-4 py-2 rounded-lg text-sm text-red-400 hover:text-red-300 hover:border-red-500/30">
            &#128465; ${t("delete")}
          </button>
        </div>
      </div>

      <!-- Song table -->
      <div class="glass-card rounded-2xl overflow-hidden mb-4">
        <table class="w-full text-sm">
          <thead>
            <tr class="border-b border-slate-700/50">
              <th class="text-left px-4 py-3 text-slate-400 font-semibold">#</th>
              <th class="text-left px-4 py-3 text-slate-400 font-semibold">${t("thTitle")}</th>
              <th class="text-left px-4 py-3 text-slate-400 font-semibold">${t("thArtist")}</th>
              <th class="text-left px-4 py-3 text-slate-400 font-semibold">${t("thYoutube")}</th>
              <th class="text-left px-4 py-3 text-slate-400 font-semibold">${t("thStart")}</th>
              <th class="text-left px-4 py-3 text-slate-400 font-semibold">${t("thDuration")}</th>
              <th class="text-right px-4 py-3 text-slate-400 font-semibold">${t("thActions")}</th>
            </tr>
          </thead>
          <tbody>
            ${
              songs.length === 0
                ? `<tr><td colspan="7" class="px-4 py-8 text-center text-slate-500">${t("noSongs")}</td></tr>`
                : songs
                    .map(
                      (s, i) => `
              <tr class="border-b border-slate-800/50 hover:bg-slate-800/30 transition-colors">
                <td class="px-4 py-3 text-slate-500">${i + 1}</td>
                <td class="px-4 py-3 font-semibold">${s.title}</td>
                <td class="px-4 py-3 text-slate-300">${s.artist}</td>
                <td class="px-4 py-3">
                  ${s.youtubeId
                    ? `<span class="text-green-400" title="${s.youtubeId}">&#9989;</span>`
                    : '<span class="text-red-400">&#10060;</span>'}
                </td>
                <td class="px-4 py-3 text-slate-400">${s.startAt}s</td>
                <td class="px-4 py-3 text-slate-400">${s.duration}s</td>
                <td class="px-4 py-3 text-right">
                  <button class="text-slate-400 hover:text-violet-400 mr-2" data-edit-song="${s.id}" title="${t("edit")}">&#9998;</button>
                  <button class="text-slate-400 hover:text-red-400" data-delete-song="${s.id}" title="${t("delete")}">&#128465;</button>
                </td>
              </tr>`
                    )
                    .join("")
            }
          </tbody>
        </table>
      </div>

      <!-- Add song button -->
      <button id="add-song-btn" class="btn-primary text-white font-semibold px-6 py-2.5 rounded-xl text-sm">
        ${t("addSong")}
      </button>
    </div>
  `;

  // Bind events
  document.getElementById("edit-cat-btn")?.addEventListener("click", () => showCategoryModal(cat));
  document.getElementById("export-cat-btn")?.addEventListener("click", () => exportCategory(cat.id));
  document.getElementById("delete-cat-btn")?.addEventListener("click", () => deleteCategory(cat.id));
  document.getElementById("add-song-btn")?.addEventListener("click", () => showSongModal());

  document.querySelectorAll("[data-edit-song]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const song = songs.find((s) => s.id === btn.dataset.editSong);
      if (song) showSongModal(song);
    });
  });

  document.querySelectorAll("[data-delete-song]").forEach((btn) => {
    btn.addEventListener("click", () => deleteSong(btn.dataset.deleteSong));
  });
}

// ===== Category Modal =====
function showCategoryModal(existingCat = null) {
  const isEdit = !!existingCat?.id;
  const modal = document.getElementById("modal-container");
  if (!modal) return;

  modal.innerHTML = `
    <div class="modal-backdrop fixed inset-0 z-50 flex items-center justify-center p-4">
      <div class="modal-content glass-card rounded-2xl p-6 w-full max-w-md border border-slate-700/50">
        <h3 class="text-xl font-bold mb-4">${isEdit ? t("editCategory") : t("newCategoryModal")}</h3>
        <div class="space-y-4">
          <div>
            <label class="text-sm text-slate-400 mb-1 block">${t("nameLabel")}</label>
            <input type="text" id="cat-name" value="${isEdit ? existingCat.name : ""}"
              class="w-full rounded-lg px-3 py-2" placeholder="${t("namePlaceholder")}" />
          </div>
          <div>
            <label class="text-sm text-slate-400 mb-1 block">${t("iconLabel")}</label>
            <input type="text" id="cat-icon" value="${isEdit ? existingCat.icon : "&#127925;"}"
              class="w-full rounded-lg px-3 py-2" placeholder="&#127925;" />
          </div>
          <div>
            <label class="text-sm text-slate-400 mb-1 block">${t("guessFieldLabel")}</label>
            <select id="cat-guess-field" class="w-full rounded-lg px-3 py-2 bg-slate-800 text-white">
              <option value="title" ${!isEdit || existingCat.guessField !== "artist" ? "selected" : ""}>${t("guessFieldTitle")}</option>
              <option value="artist" ${isEdit && existingCat.guessField === "artist" ? "selected" : ""}>${t("guessFieldArtist")}</option>
            </select>
            <p class="text-xs text-slate-500 mt-1">${t("guessFieldHelp")}</p>
          </div>
        </div>
        <div class="flex gap-3 mt-6 justify-end">
          <button id="modal-cancel" class="px-5 py-2 rounded-lg text-slate-400 hover:text-white transition-colors">
            ${t("cancel")}
          </button>
          <button id="modal-save" class="btn-primary text-white font-semibold px-6 py-2 rounded-lg">
            ${isEdit ? t("save") : t("create")}
          </button>
        </div>
      </div>
    </div>`;

  document.getElementById("modal-cancel")?.addEventListener("click", closeModal);
  document.getElementById("modal-save")?.addEventListener("click", async () => {
    const name = document.getElementById("cat-name")?.value?.trim();
    const icon = document.getElementById("cat-icon")?.value?.trim() || "\u{1F3B5}";
    const guessField = document.getElementById("cat-guess-field")?.value || "title";
    if (!name) {
      showToast(t("enterCategoryName"), "error");
      return;
    }
    try {
      if (isEdit) {
        await api.updateCategory(existingCat.id, { name, icon, guessField });
      } else {
        const result = await api.createCategory({ name, icon, guessField });
        selectedCatId = result.id;
      }
      closeModal();
      await loadCategories();
      showToast(isEdit ? t("categoryUpdated") : t("categoryCreated"), "success");
    } catch (e) {
      showToast(t("saveError"), "error");
    }
  });
}

// ===== Song Modal =====
function showSongModal(existingSong = null) {
  const isEdit = !!existingSong?.id;
  const modal = document.getElementById("modal-container");
  if (!modal) return;

  modal.innerHTML = `
    <div class="modal-backdrop fixed inset-0 z-50 flex items-center justify-center p-4">
      <div class="modal-content glass-card rounded-2xl p-6 w-full max-w-lg border border-slate-700/50 max-h-[90vh] overflow-y-auto">
        <h3 class="text-xl font-bold mb-4">${isEdit ? t("editSong") : t("addSongModal")}</h3>
        <div class="space-y-4">
          <div>
            <label class="text-sm text-slate-400 mb-1 block">${t("titleLabel")}</label>
            <input type="text" id="song-title" value="${isEdit ? existingSong.title : ""}"
              class="w-full rounded-lg px-3 py-2" />
          </div>
          <div>
            <label class="text-sm text-slate-400 mb-1 block">${t("artistLabelAdmin")}</label>
            <input type="text" id="song-artist" value="${isEdit ? existingSong.artist : ""}"
              class="w-full rounded-lg px-3 py-2" />
          </div>
          <div>
            <label class="text-sm text-slate-400 mb-1 block">${t("youtubeLabel")}</label>
            <input type="text" id="song-yt" value="${isEdit ? existingSong.youtubeId : ""}"
              class="w-full rounded-lg px-3 py-2" placeholder="${t("youtubePlaceholder")}" />
          </div>
          <div class="grid grid-cols-2 gap-4">
            <div>
              <label class="text-sm text-slate-400 mb-1 block">${t("startLabel")}</label>
              <input type="number" id="song-start" value="${isEdit ? existingSong.startAt : 0}"
                class="w-full rounded-lg px-3 py-2" min="0" />
            </div>
            <div>
              <label class="text-sm text-slate-400 mb-1 block">${t("durationLabel")}</label>
              <input type="number" id="song-duration" value="${isEdit ? existingSong.duration : 15}"
                class="w-full rounded-lg px-3 py-2" min="1" max="60" />
            </div>
          </div>

          <!-- YouTube Preview -->
          <div>
            <button id="preview-btn" class="text-sm text-violet-400 hover:text-violet-300 transition-colors mb-2">
              &#9654; ${t("preview")}
            </button>
            <div id="yt-preview" class="rounded-xl overflow-hidden bg-slate-900" style="display:none">
              <iframe id="yt-iframe" width="100%" height="200" frameborder="0"
                allow="autoplay; encrypted-media" allowfullscreen></iframe>
            </div>
          </div>
        </div>
        <div class="flex gap-3 mt-6 justify-end">
          <button id="modal-cancel" class="px-5 py-2 rounded-lg text-slate-400 hover:text-white transition-colors">
            ${t("cancel")}
          </button>
          <button id="modal-save" class="btn-primary text-white font-semibold px-6 py-2 rounded-lg">
            ${isEdit ? t("save") : t("add")}
          </button>
        </div>
      </div>
    </div>`;

  // Preview
  document.getElementById("preview-btn")?.addEventListener("click", () => {
    const ytVal = document.getElementById("song-yt")?.value?.trim() || "";
    const startAt = parseInt(document.getElementById("song-start")?.value) || 0;
    const duration = parseInt(document.getElementById("song-duration")?.value) || 15;

    let videoId = ytVal;
    const match = ytVal.match(/(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/embed\/)([a-zA-Z0-9_-]{11})/);
    if (match) videoId = match[1];

    if (!videoId) {
      showToast(t("enterYoutubeId"), "error");
      return;
    }

    const preview = document.getElementById("yt-preview");
    const iframe = document.getElementById("yt-iframe");
    if (preview && iframe) {
      preview.style.display = "block";
      iframe.src = `https://www.youtube.com/embed/${videoId}?start=${startAt}&end=${startAt + duration}&autoplay=1`;
    }
  });

  document.getElementById("modal-cancel")?.addEventListener("click", closeModal);
  document.getElementById("modal-save")?.addEventListener("click", async () => {
    const title = document.getElementById("song-title")?.value?.trim();
    const artist = document.getElementById("song-artist")?.value?.trim();
    const youtubeId = document.getElementById("song-yt")?.value?.trim() || "";
    const startAt = parseInt(document.getElementById("song-start")?.value) || 0;
    const duration = parseInt(document.getElementById("song-duration")?.value) || 15;

    if (!title || !artist) {
      showToast(t("enterTitleArtist"), "error");
      return;
    }

    try {
      if (isEdit) {
        await api.updateSong(selectedCatId, existingSong.id, { title, artist, youtubeId, startAt, duration });
      } else {
        await api.addSong(selectedCatId, { title, artist, youtubeId, startAt, duration });
      }
      closeModal();
      await selectCategory(selectedCatId);
      await loadCategories();
      showToast(isEdit ? t("songUpdated") : t("songAdded"), "success");
    } catch (e) {
      showToast(t("saveError"), "error");
    }
  });
}

function closeModal() {
  const modal = document.getElementById("modal-container");
  if (modal) modal.innerHTML = "";
}

async function deleteCategory(catId) {
  if (!confirm(t("deleteCatConfirm"))) return;
  try {
    await api.deleteCategory(catId);
    selectedCatId = null;
    selectedCategory = null;
    const main = document.getElementById("admin-main");
    if (main) main.innerHTML = `<div class="flex items-center justify-center h-full text-slate-500">${t("selectCategory")}</div>`;
    await loadCategories();
    showToast(t("categoryDeleted"), "success");
  } catch (e) {
    showToast(t("deleteError"), "error");
  }
}

async function deleteSong(songId) {
  if (!confirm(t("deleteSongConfirm"))) return;
  try {
    await api.deleteSong(selectedCatId, songId);
    await selectCategory(selectedCatId);
    await loadCategories();
    showToast(t("songDeleted"), "success");
  } catch (e) {
    showToast(t("deleteError"), "error");
  }
}

async function exportCategory(catId) {
  try {
    const data = await api.exportCategory(catId);
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${catId}.json`;
    a.click();
    URL.revokeObjectURL(url);
    showToast(t("categoryExported"), "success");
  } catch (e) {
    showToast(t("exportError"), "error");
  }
}

async function handleImport(e) {
  const file = e.target.files?.[0];
  if (!file) return;
  try {
    const text = await file.text();
    const data = JSON.parse(text);
    await api.importCategory(data);
    await loadCategories();
    showToast(t("categoryImported"), "success");
  } catch (err) {
    showToast(t("importError"), "error");
  }
  e.target.value = "";
}
