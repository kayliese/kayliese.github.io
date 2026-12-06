import { mustQuery } from "./dom";
export function mountThemeToggle() {
  const button = mustQuery<HTMLButtonElement>("#theme-button");
  const label = mustQuery("span", button);
  function update() {
    const dark = document.documentElement.dataset.theme !== "light";
    label.textContent = dark ? "Light mode" : "Dark mode";
  }
  function toggle() {
    const theme =
      document.documentElement.dataset.theme === "dark" ? "light" : "dark";
    document.dispatchEvent(
      new CustomEvent("portfolio-theme-request", { detail: theme }),
    );
    update();
  }
  button.hidden = false;
  update();
  button.addEventListener("click", toggle);
  return () => button.removeEventListener("click", toggle);
}
