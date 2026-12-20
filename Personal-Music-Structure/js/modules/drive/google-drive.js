function renderSongs(songs) {
  const trackList = document.getElementById("track-list");
  trackList.innerHTML = "";

  songs.forEach(song => {
    const item = document.createElement("div");
    item.className = "track-item";

    const name = document.createElement("div");
    name.className = "track-name";
    name.textContent = song.name.replace(/\.[^/.]+$/, "");

    const icon = document.createElement("div");
    icon.className = "track-icon";
    icon.textContent = "♫";

    const play = document.createElement("span");
    play.className = "track-play";
    play.textContent = "▶";

    item.append(icon, name, play);

    item.addEventListener("click", async () => {
      const url = await playDriveSong(song.id);
      const audio = document.getElementById("audio-element");

      audio.src = url;
      audio.play();

      document.getElementById("now-playing").textContent =
        name.textContent;
    });

    trackList.appendChild(item);
  });
}
