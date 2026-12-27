const SEED_SONGS = [
  { id: 1, title: "Bohemian Rhapsody", artist: "Queen", duration: 355 },
  { id: 2, title: "Stairway to Heaven", artist: "Led Zeppelin", duration: 482 },
  { id: 3, title: "Hotel California", artist: "Eagles", duration: 391 },
];

let playlists = [];
let activeId = null;
let nextLocalSongId = 10;

const $ = (sel) => document.querySelector(sel);
const $$ = (sel) => document.querySelectorAll(sel);

function showToast(msg, isError = false) {
  const el = $("#toast");
  el.textContent = msg;
  el.classList.toggle("error", isError);
  el.classList.remove("hidden");
  clearTimeout(showToast._t);
  showToast._t = setTimeout(() => el.classList.add("hidden"), 2800);
}

function activePlaylist() {
  return playlists.find((p) => p.playlistId === activeId) ?? null;
}

function otherPlaylists() {
  return playlists.filter((p) => p.playlistId !== activeId);
}

function formatDuration(sec) {
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${m}:${String(s).padStart(2, "0")}`;
}

function openCodeModal(helpKey) {
  const snippet = CODE_SNIPPETS[helpKey];
  if (!snippet) {
    showToast("Kod parçası bulunamadı.", true);
    return;
  }
  $("#modalTitle").textContent = snippet.title;
  $("#modalFile").textContent = snippet.file;
  $("#modalCode").textContent = snippet.code;
  $("#codeModal").classList.remove("hidden");
  document.body.style.overflow = "hidden";
}

function closeCodeModal() {
  $("#codeModal").classList.add("hidden");
  document.body.style.overflow = "";
}

function readSongFromForm() {
  return {
    id: Number($("#songId").value),
    title: $("#songTitle").value.trim(),
    artist: $("#songArtist").value.trim(),
    duration: Number($("#songDuration").value),
  };
}

function fillSongFormDefaults() {
  $("#songId").value = nextLocalSongId++;
  $("#songTitle").value = "";
  $("#songArtist").value = "";
  $("#songDuration").value = 180;
}

function renderGlobalStats() {
  $("#globalStats").innerHTML = `
    <span class="stat-chip">Aktif liste: <strong>${Playlist.getActiveCount()}</strong></span>
    <span class="stat-chip">Sonraki ID: <strong>${Playlist.getNextId()}</strong></span>
    <span class="stat-chip">Toplam nesne: <strong>${playlists.length}</strong></span>
  `;
}

function renderSelects() {
  const others = otherPlaylists();
  const opts = others
    .map(
      (p) =>
        `<option value="${p.playlistId}">#${p.playlistId} (${p.size} şarkı)</option>`
    )
    .join("");

  for (const sel of ["#mergeSource", "#zipperTarget", "#compareTarget"]) {
    const el = $(sel);
    const prev = el.value;
    el.innerHTML =
      others.length === 0
        ? '<option value="">— başka liste yok —</option>'
        : opts;
    if (prev && others.some((p) => String(p.playlistId) === prev)) {
      el.value = prev;
    }
  }
}

function renderTabs() {
  const container = $("#playlistTabs");
  if (playlists.length === 0) {
    container.innerHTML = '<p class="hint">Henüz liste yok</p>';
    return;
  }
  container.innerHTML = playlists
    .map(
      (p) => `
    <button type="button" class="tab ${p.playlistId === activeId ? "active" : ""}"
      data-id="${p.playlistId}">
      #${p.playlistId} · ${p.size} şarkı · ${formatDuration(p.totalDuration())}
    </button>`
    )
    .join("");

  $$(".tab").forEach((btn) => {
    btn.addEventListener("click", () => {
      activeId = Number(btn.dataset.id);
      render();
    });
  });
}

function renderSongList(pl) {
  const list = $("#songList");
  const empty = $("#emptyMsg");

  if (!pl) {
    list.innerHTML = "";
    empty.classList.remove("hidden");
    $("#activeMeta").innerHTML = "";
    return;
  }

  empty.classList.add("hidden");
  $("#activeMeta").innerHTML = `
    <h2>Playlist #${pl.playlistId}</h2>
    <div class="meta-row">
      <span class="meta-badge">Boyut: ${pl.size}</span>
      <span class="meta-badge">operator() = ${pl.totalDuration()} sn (${formatDuration(pl.totalDuration())})</span>
    </div>
  `;

  const songs = pl.toArray();
  list.innerHTML = songs
    .map(
      (s, i) => `
    <li class="song-item">
      <span class="song-index">${i}</span>
      <div>
        <div class="song-title">${escapeHtml(s.title)}</div>
        <div class="song-artist">${escapeHtml(s.artist)} · ID ${s.id}</div>
      </div>
      <span class="song-duration">${formatDuration(s.duration)}</span>
    </li>`
    )
    .join("");
}

function escapeHtml(str) {
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function render() {
  renderGlobalStats();
  renderTabs();
  renderSelects();
  renderSongList(activePlaylist());
}

function getOtherBySelect(selId) {
  const id = Number($(selId).value);
  if (!id) throw new Error("Başka bir liste seçin.");
  const pl = playlists.find((p) => p.playlistId === id);
  if (!pl) throw new Error("Liste bulunamadı.");
  return pl;
}

function initHelpButtons() {
  document.addEventListener("click", (e) => {
    const btn = e.target.closest("[data-help]");
    if (!btn) return;
    e.preventDefault();
    e.stopPropagation();
    openCodeModal(btn.dataset.help);
  });
}

function initModal() {
  $("#modalClose").addEventListener("click", closeCodeModal);
  $("#codeModal").addEventListener("click", (e) => {
    if (e.target === $("#codeModal")) closeCodeModal();
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") closeCodeModal();
  });
}

function initActions() {
  $("#btnNewEmpty").addEventListener("click", () => {
    const pl = new Playlist();
    playlists.push(pl);
    activeId = pl.playlistId;
    showToast(`Boş liste oluşturuldu (#${pl.playlistId})`);
    render();
  });

  $("#btnNewSeed").addEventListener("click", () => {
    const pl = new Playlist(SEED_SONGS.map((s) => ({ ...s })));
    playlists.push(pl);
    activeId = pl.playlistId;
    showToast(`Örnek liste oluşturuldu (#${pl.playlistId})`);
    render();
  });

  $("#songForm").addEventListener("submit", (e) => {
    e.preventDefault();
    const pl = activePlaylist();
    if (!pl) {
      showToast("Önce bir liste seçin.", true);
      return;
    }
    try {
      pl.addSong(readSongFromForm());
      showToast("Şarkı eklendi (+=)");
      fillSongFormDefaults();
      render();
    } catch (err) {
      showToast(err.message, true);
    }
  });

  $("#btnAppendPlaylist").addEventListener("click", () => {
    try {
      const pl = activePlaylist();
      const other = getOtherBySelect("#mergeSource");
      pl.addPlaylist(other);
      showToast(`#${other.playlistId} listesindeki şarkılar eklendi`);
      render();
    } catch (err) {
      showToast(err.message, true);
    }
  });

  $("#btnRemoveId").addEventListener("click", () => {
    const pl = activePlaylist();
    const id = Number($("#removeId").value);
    if (!pl || !id) {
      showToast("Liste ve şarkı ID girin.", true);
      return;
    }
    pl.removeById(id);
    showToast(`ID ${id} silindi (-=)`);
    render();
  });

  $("#btnInsertAt").addEventListener("click", () => {
    try {
      const pl = activePlaylist();
      if (!pl) throw new Error("Liste seçin.");
      const index = Number($("#insertIndex").value);
      pl.insertAt(index, readSongFromForm());
      showToast(`insertAt(${index}) tamam`);
      render();
    } catch (err) {
      showToast(err.message, true);
    }
  });

  $("#btnDeleteAt").addEventListener("click", () => {
    try {
      const pl = activePlaylist();
      if (!pl) throw new Error("Liste seçin.");
      const index = Number($("#deleteIndex").value);
      pl.deleteAt(index);
      showToast(`deleteAt(${index}) tamam`);
      render();
    } catch (err) {
      showToast(err.message, true);
    }
  });

  $("#btnZipper").addEventListener("click", () => {
    try {
      const a = activePlaylist();
      const b = getOtherBySelect("#zipperTarget");
      const merged = a.zipperMerge(b);
      playlists.push(merged);
      activeId = merged.playlistId;
      showToast(`Fermuar birleşim: yeni liste #${merged.playlistId}`);
      render();
    } catch (err) {
      showToast(err.message, true);
    }
  });

  $("#btnReverse").addEventListener("click", () => {
    const pl = activePlaylist();
    if (!pl) {
      showToast("Liste seçin.", true);
      return;
    }
    pl.reverse();
    showToast("Liste ters çevrildi (!)");
    render();
  });

  $("#btnCopy").addEventListener("click", () => {
    const pl = activePlaylist();
    if (!pl) {
      showToast("Liste seçin.", true);
      return;
    }
    const copy = pl.clone();
    playlists.push(copy);
    activeId = copy.playlistId;
    showToast(`Derin kopya: #${copy.playlistId}`);
    render();
  });

  $("#btnAssign").addEventListener("click", () => {
    try {
      const target = activePlaylist();
      const source = getOtherBySelect("#mergeSource");
      if (!target) throw new Error("Hedef liste seçin.");
      const oldId = target.playlistId;
      target.assignFrom(source);
      showToast(`= atama: #${oldId} içeriği güncellendi (ID korundu)`);
      render();
    } catch (err) {
      showToast(err.message, true);
    }
  });

  $("#btnMove").addEventListener("click", () => {
    try {
      const target = activePlaylist();
      const source = getOtherBySelect("#mergeSource");
      if (!target) throw new Error("Hedef liste seçin.");
      if (target === source) throw new Error("Aynı listeye move yapılamaz.");
      target.moveFrom(source);
      showToast(`Move atama tamam; kaynak #${source.playlistId} boşaltıldı`);
      render();
    } catch (err) {
      showToast(err.message, true);
    }
  });

  $("#btnMoveCtor").addEventListener("click", () => {
    const pl = activePlaylist();
    if (!pl) {
      showToast("Liste seçin.", true);
      return;
    }
    const moved = new Playlist();
    moved.moveFrom(pl);
    playlists.push(moved);
    activeId = moved.playlistId;
    showToast(`Move ctor: #${moved.playlistId}; kaynak boş`);
    render();
  });

  $("#btnDeletePlaylist").addEventListener("click", () => {
    const pl = activePlaylist();
    if (!pl) {
      showToast("Silinecek liste seçin.", true);
      return;
    }
    pl.destroy();
    playlists = playlists.filter((p) => p.playlistId !== pl.playlistId);
    activeId = playlists[0]?.playlistId ?? null;
    showToast(`Liste #${pl.playlistId} yok edildi (~Playlist)`);
    render();
  });

  $("#btnTotalDuration").addEventListener("click", () => {
    const pl = activePlaylist();
    if (!pl) {
      showToast("Liste seçin.", true);
      return;
    }
    const total = pl.totalDuration();
    $("#compareResult").textContent = `operator() → ${total} saniye (${formatDuration(total)})`;
  });

  $("#btnIndexAccess").addEventListener("click", () => {
    try {
      const pl = activePlaylist();
      if (!pl) throw new Error("Liste seçin.");
      const index = Number(prompt("Okunacak indeks:", "0"));
      if (Number.isNaN(index)) return;
      const song = pl.getAt(index);
      $("#compareResult").textContent = `[${index}] → ${song.title} - ${song.artist} (${song.duration} sn)`;
    } catch (err) {
      showToast(err.message, true);
    }
  });

  $$("[data-cmp]").forEach((btn) => {
    btn.addEventListener("click", () => {
      try {
        const a = activePlaylist();
        const b = getOtherBySelect("#compareTarget");
        if (!a) throw new Error("Aktif liste seçin.");
        const op = btn.dataset.cmp;
        let result;
        if (op === "==") result = a.equals(b);
        else if (op === "!=") result = !a.equals(b);
        else {
          const cmp = a.compareDuration(b);
          if (op === "<") result = cmp < 0;
          else if (op === ">") result = cmp > 0;
          else if (op === "<=") result = cmp <= 0;
          else if (op === ">=") result = cmp >= 0;
        }
        $("#compareResult").textContent = `#${a.playlistId} ${op} #${b.playlistId} → ${result ? "true" : "false"}`;
      } catch (err) {
        showToast(err.message, true);
      }
    });
  });
}

function boot() {
  fillSongFormDefaults();
  initHelpButtons();
  initModal();
  initActions();

  const starter = new Playlist(SEED_SONGS.map((s) => ({ ...s })));
  playlists.push(starter);
  activeId = starter.playlistId;
  render();
}

boot();
