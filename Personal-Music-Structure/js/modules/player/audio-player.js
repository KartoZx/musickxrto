
export function initPlayer() {
  const audio = document.getElementById("audio-element");
  const playButton = document.getElementById("play-pause");
  const seekBar = document.getElementById("seek-bar");
  const currentTime = document.getElementById("current-time");
  const duration = document.getElementById("duration");

  if (!audio || !playButton || !seekBar) return;

  // แปลงวินาทีเป็น นาที:วินาที
  function formatTime(seconds) {
    if (!Number.isFinite(seconds)) return "0:00";

    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = Math.floor(seconds % 60);

    return `${minutes}:${String(remainingSeconds).padStart(2, "0")}`;
  }

  // เล่น / หยุดเพลง
  playButton.addEventListener("click", async () => {
    if (!audio.src) return;

    try {
      if (audio.paused) {
        await audio.play();
      } else {
        audio.pause();
      }
    } catch (error) {
      console.error("ไม่สามารถเล่นเพลงได้:", error);
    }
  });

  // อัปเดตปุ่มเมื่อเล่นหรือหยุด
  audio.addEventListener("play", () => {
    playButton.textContent = "Ⅱ";
  });

  audio.addEventListener("pause", () => {
    playButton.textContent = "▶";
  });

  // เมื่อโหลดข้อมูลความยาวเพลงแล้ว
  audio.addEventListener("loadedmetadata", () => {
    duration.textContent = formatTime(audio.duration);
    seekBar.value = 0;
  });

  // อัปเดตเวลาขณะเล่น
  audio.addEventListener("timeupdate", () => {
    if (!Number.isFinite(audio.duration) || audio.duration <= 0) return;

    const progress = (audio.currentTime / audio.duration) * 100;

    seekBar.value = progress;
    currentTime.textContent = formatTime(audio.currentTime);
  });

  // กดหรือลากแถบเพื่อเปลี่ยนตำแหน่งเพลง
  seekBar.addEventListener("input", () => {
    if (!Number.isFinite(audio.duration) || audio.duration <= 0) return;

    const seekTime = (Number(seekBar.value) / 100) * audio.duration;

    currentTime.textContent = formatTime(seekTime);
  });

  seekBar.addEventListener("change", () => {
    if (!Number.isFinite(audio.duration) || audio.duration <= 0) return;

    audio.currentTime =
      (Number(seekBar.value) / 100) * audio.duration;
  });

  // รีเซ็ตเมื่อเปลี่ยนเพลง
  audio.addEventListener("emptied", () => {
    seekBar.value = 0;
    currentTime.textContent = "0:00";
    duration.textContent = "0:00";
  });
}
