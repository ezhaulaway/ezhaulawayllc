import { useEffect, type RefObject } from "react";

/**
 * Eases in elements marked `data-reveal={delayMs}` as they are scrolled to.
 * Everything is visible in the server HTML. The observer's first report says what is
 * still below the screen, and only that is hidden, so nothing already on screen flickers,
 * no layout is forced, and nothing is hidden without JavaScript or with reduced motion on.
 */
export function useScrollReveal(root: RefObject<HTMLElement | null>) {
  useEffect(() => {
    if (!root.current || !("IntersectionObserver" in window)) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const elements = [...root.current.querySelectorAll<HTMLElement>("[data-reveal]")];
    const observer = new IntersectionObserver(
      (entries) => {
        for (const { isIntersecting, boundingClientRect, target } of entries) {
          const element = target as HTMLElement;
          if (element.dataset["revealState"] === "waiting") {
            if (!isIntersecting) continue;
            element.style.transitionDelay = `${element.dataset["reveal"] || 0}ms`;
            element.dataset["revealState"] = "shown";
          } else if (boundingClientRect.top > window.innerHeight) {
            element.dataset["revealState"] = "waiting";
            continue;
          }
          observer.unobserve(element);
        }
      },
      { threshold: 0.15 },
    );
    for (const element of elements) observer.observe(element);
    return () => {
      observer.disconnect();
      for (const element of elements) delete element.dataset["revealState"];
    };
  }, [root]);
}
