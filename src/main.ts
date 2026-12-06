import { mustQuery } from "./dom";
import { mountScrollReveals } from "./scroll-reveals";
import { mountPageTransitions } from "./page-transitions";
import { mountSectionNavigation } from "./navigation";
import { mountThemeToggle } from "./theme";
import {
  isMotionEnabled,
  setMotionEnabled,
  subscribeToMotion,
} from "./motion-preference";

const disposeTheme = mountThemeToggle();
const disposeNavigation = mountSectionNavigation();
const motionButton = mustQuery<HTMLButtonElement>("#project-motion");
const motionIcon = mustQuery("path", motionButton);
const motionLabel = mustQuery("span", motionButton);
function updateMotionButton() {
  motionIcon.setAttribute(
    "d",
    isMotionEnabled() ? "M9 5v14M15 5v14" : "M8 5l11 7-11 7Z",
  );
  motionLabel.textContent = isMotionEnabled()
    ? "Pause animations"
    : "Play animations";
}
function toggleMotion() {
  setMotionEnabled(!isMotionEnabled());
}
motionButton.hidden = false;
motionButton.addEventListener("click", toggleMotion);
const unsubscribeMotion = subscribeToMotion(updateMotionButton);
updateMotionButton();
mustQuery("#year").textContent = String(new Date().getFullYear());

// Load the hero renderer after the static introduction is available.
const disposers: Array<() => void> = [];
let disposed = false;
disposers.push(mountPageTransitions(), mountScrollReveals());
void import("./hero-scene")
  .then(({ mountHeroScene }) => {
    if (!disposed)
      disposers.push(
        mountHeroScene(mustQuery<HTMLElement>(".hero-atmosphere")),
      );
  })
  .catch(() => {
    /* Retain the CSS light background when WebGL is unavailable. */
  });
window.addEventListener("pagehide", (event) => {
  if (event.persisted) return;
  disposed = true;
  unsubscribeMotion();
  motionButton.removeEventListener("click", toggleMotion);
  disposeTheme();
  disposeNavigation();

  disposers.forEach((dispose) => dispose());
});
