export function initPlayer() {
  const audio = document.getElementById("audio-element");
  const playButton = document.getElementById("play-pause");
  playButton.addEventListener("click", () => {
    if (!audio.src) return;
    if (audio.paused) audio.play();
    else audio.pause();
  });
  audio.addEventListener("play", () => playButton.textContent = "Ⅱ");
  audio.addEventListener("pause", () => playButton.textContent = "▶");
}
// TODO: เพิ่มการโหลดไฟล์เสียงจาก Google Drive, queue, seek, shuffle และ repeat
