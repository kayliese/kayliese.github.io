// Run before the stylesheet to avoid flashing the wrong saved theme.
(() => {
  let theme = "dark";
  try {
    const saved = localStorage.getItem("portfolio-theme");
    if (saved === "light" || saved === "dark") theme = saved;
  } catch {
    /* Storage can be unavailable in private or restricted contexts. */
  }
  function applyTheme(theme) {
    document.documentElement.dataset.theme = theme;
    const themeColor = document.querySelector('meta[name="theme-color"]');
    if (themeColor)
      themeColor.content = theme === "dark" ? "#0c1519" : "#e7eeea";
  }
  applyTheme(theme);
  document.addEventListener("portfolio-theme-request", (event) => {
    const next = event.detail;
    if (next !== "light" && next !== "dark") return;
    applyTheme(next);
    try {
      localStorage.setItem("portfolio-theme", next);
    } catch {
      /* Storage is optional. */
    }
    document.dispatchEvent(new Event("themechange"));
  });
})();
