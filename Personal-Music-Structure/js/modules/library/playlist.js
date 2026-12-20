const STORAGE_KEY = "personal-music-playlists";

export function initPlaylists() {
  const nameInput = document.getElementById("playlist-name");
  const createButton = document.getElementById("create-playlist");
  const list = document.getElementById("playlist-list");
  let playlists = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");

  function render() {
    list.innerHTML = playlists.length
      ? playlists.map(p => `<p>${escapeHtml(p.name)} <span class="muted">(${p.tracks.length} เพลง)</span></p>`).join("")
      : "ยังไม่มี Playlist";
  }
  createButton.addEventListener("click", () => {
    const name = nameInput.value.trim();
    if (!name) return;
    playlists.push({ id: crypto.randomUUID(), name, tracks: [] });
    localStorage.setItem(STORAGE_KEY, JSON.stringify(playlists));
    nameInput.value = "";
    render();
  });
  render();
}
function escapeHtml(value) {
  return value.replace(/[&<>"']/g, c => ({ "&":"&amp;", "<":"&lt;", ">":"&gt;", '"':"&quot;", "'":"&#39;" }[c]));
}
