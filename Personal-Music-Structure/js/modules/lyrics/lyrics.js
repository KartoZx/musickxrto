const KEY = "personal-music-lyrics";
export function initLyrics() {
  const textarea = document.getElementById("lyrics-content");
  document.getElementById("save-lyrics").addEventListener("click", () => {
    // TODO: ผูกเนื้อเพลงกับ file ID ของเพลงที่กำลังเล่น
    localStorage.setItem(KEY, textarea.value);
    alert("บันทึกเนื้อเพลงในเบราว์เซอร์นี้แล้ว");
  });
}
