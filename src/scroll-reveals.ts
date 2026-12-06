import { isMotionEnabled, subscribeToMotion } from "./motion-preference";

// Only prepare content that starts outside the viewport. An already-painted
// introduction or deep-linked section should never disappear on startup.
export function mountScrollReveals() {
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  if (
    reduced.matches ||
    !isMotionEnabled() ||
    !("IntersectionObserver" in window)
  )
    return () => {};

  const pending = new Set<HTMLElement>();
  const observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (entry.intersectionRatio >= 0.15)
          reveal(entry.target as HTMLElement);
      }
    },
    { threshold: 0.15 },
  );

  function reveal(element: HTMLElement) {
    element.removeAttribute("data-reveal-pending");
    pending.delete(element);
    observer.unobserve(element);
  }

  function prepareHeading(heading: HTMLElement) {
    // Keep authored line breaks and whitespace, and expose one accessible name.
    const name = heading.innerText.replace(/\s+/g, " ").trim();
    let index = 0;
    for (const node of Array.from(heading.childNodes)) {
      if (node.nodeType !== Node.TEXT_NODE) continue;
      const fragment = document.createDocumentFragment();
      for (const token of (node.textContent ?? "").split(/(\s+)/)) {
        if (!token.trim()) {
          fragment.append(token);
          continue;
        }
        const mask = document.createElement("span");
        mask.className = "word-mask";
        mask.setAttribute("aria-hidden", "true");
        const word = document.createElement("span");
        word.textContent = token;
        word.style.setProperty("--delay", `${index++ * 75}ms`);
        mask.append(word);
        fragment.append(mask);
      }
      node.replaceWith(fragment);
    }
    heading.setAttribute("aria-label", name);
  }

  const groups = document.querySelectorAll<HTMLElement>(
    ".section-intro, .about-copy > p, article.entry",
  );
  for (const group of groups) {
    const rect = group.getBoundingClientRect();
    if (rect.top < innerHeight && rect.bottom > 0) continue;
    group.querySelectorAll<HTMLElement>("h2, h3").forEach(prepareHeading);
    group
      .querySelectorAll<HTMLElement>(".tech-tags li")
      .forEach((item, index) =>
        item.style.setProperty("--delay", `${index * 100}ms`),
      );
    group.classList.add("reveal-group");
    group.setAttribute("data-reveal-pending", "");
    pending.add(group);
    observer.observe(group);
  }
  function focus(event: FocusEvent) {
    const group =
      event.target instanceof Element &&
      event.target.closest<HTMLElement>("[data-reveal-pending]");
    if (group) reveal(group);
  }
  function showAll() {
    for (const group of pending) reveal(group);
  }
  function preference() {
    if (reduced.matches) showAll();
  }
  const unsubscribe = subscribeToMotion((enabled) => {
    if (!enabled) showAll();
  });
  reduced.addEventListener("change", preference);
  document.addEventListener("focusin", focus);
  window.addEventListener("beforeprint", showAll);
  return () => {
    showAll();
    observer.disconnect();
    unsubscribe();
    reduced.removeEventListener("change", preference);
    document.removeEventListener("focusin", focus);
    window.removeEventListener("beforeprint", showAll);
  };
}
