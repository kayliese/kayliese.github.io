// The explicit preference lasts for the current page session.
// The OS setting is respected initially; visitors can explicitly opt in or out.
const mediaQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
let enabled = !mediaQuery.matches;
const subscribers = new Set<(enabled: boolean) => void>();

export function isMotionEnabled() {
  return enabled;
}

let explicit = false;
export function setMotionEnabled(next: boolean) {
  explicit = true;
  applyMotion(next);
}
function applyMotion(next: boolean) {
  enabled = next;
  document.documentElement.dataset.motion = next ? "on" : "off";
  subscribers.forEach((subscriber) => subscriber(next));
}

export function subscribeToMotion(subscriber: (enabled: boolean) => void) {
  subscribers.add(subscriber);
  return () => {
    subscribers.delete(subscriber);
  };
}

mediaQuery.addEventListener("change", () => {
  if (!explicit) applyMotion(!mediaQuery.matches);
});
document.documentElement.dataset.motion = enabled ? "on" : "off";
