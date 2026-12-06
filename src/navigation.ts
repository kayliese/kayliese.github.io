import { mustQuery } from "./dom";
export function mountSectionNavigation() {
  const links = [
    ...document.querySelectorAll<HTMLAnchorElement>(".section-nav a"),
  ];
  const sections = links.map((link) => mustQuery<HTMLElement>(link.hash));
  let frame = 0;
  function update() {
    frame = 0;
    const marker = Math.min(220, window.innerHeight * 0.3);
    let active = 0;
    sections.forEach((section, index) => {
      if (section.getBoundingClientRect().top <= marker) active = index;
    });
    // Keep the final section active when its end reaches the bottom of the viewport.
    if (
      window.scrollY + window.innerHeight >=
      document.documentElement.scrollHeight - 4
    )
      active = sections.length - 1;
    links.forEach((link, index) => {
      if (index === active) link.setAttribute("aria-current", "location");
      else link.removeAttribute("aria-current");
    });
  }
  function schedule() {
    if (!frame) frame = requestAnimationFrame(update);
  }
  window.addEventListener("scroll", schedule, { passive: true });
  window.addEventListener("resize", schedule);
  update();
  return () => {
    cancelAnimationFrame(frame);
    window.removeEventListener("scroll", schedule);
    window.removeEventListener("resize", schedule);
  };
}
