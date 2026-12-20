export function initNavigation() {
  const tabs = document.querySelectorAll("[data-view]");
  const views = document.querySelectorAll(".view");
  tabs.forEach(tab => tab.addEventListener("click", () => {
    tabs.forEach(item => item.classList.toggle("active", item === tab));
    views.forEach(view => view.classList.toggle("hidden", view.id !== tab.dataset.view));
  }));
}
