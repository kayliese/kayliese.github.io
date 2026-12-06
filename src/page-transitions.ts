import { mustQuery } from "./dom";
import { isMotionEnabled, subscribeToMotion } from "./motion-preference";

export function mountPageTransitions() {
  const timeline = mustQuery<HTMLElement>(".experience-list");
  const roles = Array.from(
    timeline.querySelectorAll<HTMLElement>(".experience-item"),
  );
  const observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        entry.target.toggleAttribute("data-in-view", entry.isIntersecting);
      }
    },
    { threshold: 0.2 },
  );
  document
    .querySelectorAll(".role-visual")
    .forEach((el) => observer.observe(el));
  for (const path of document.querySelectorAll(
    ".role-visual path:not(.signal)",
  )) {
    path.setAttribute("pathLength", "1");
  }
  let frame = 0;
  function measure() {
    frame = 0;
    if (!isMotionEnabled()) return;
    const marker = innerHeight * 0.55;
    const bounds = timeline.getBoundingClientRect();
    const fraction = Math.max(
      0,
      Math.min(1, (marker - bounds.top) / bounds.height),
    );
    timeline.style.setProperty("--progress", String(fraction));
    for (const role of roles) {
      const rect = role.getBoundingClientRect();
      role.toggleAttribute(
        "data-current",
        rect.top <= marker && rect.bottom > marker,
      );
    }
  }
  function schedule() {
    if (!frame) frame = requestAnimationFrame(measure);
  }
  window.addEventListener("scroll", schedule, { passive: true });
  window.addEventListener("resize", schedule);
  schedule();
  const unsubscribe = subscribeToMotion(schedule);
  return () => {
    window.removeEventListener("scroll", schedule);
    window.removeEventListener("resize", schedule);
    observer.disconnect();
    cancelAnimationFrame(frame);
    unsubscribe();
  };
}
