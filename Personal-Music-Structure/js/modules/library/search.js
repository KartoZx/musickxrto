export function initSearch() {
  const input = document.getElementById("search");
  input.addEventListener("input", () => {
    // TODO: กรองรายการเพลงที่แสดงในคลังตามชื่อเพลง/ศิลปิน
    document.dispatchEvent(new CustomEvent("music-search", { detail: input.value.trim() }));
  });
}
