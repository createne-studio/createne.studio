// Signs each project the first time it scrolls into view.
// Without this script, or with reduced motion, the marks are simply there.
if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
  const watcher = new IntersectionObserver(
    (entries) => {
      for (const { isIntersecting, target } of entries) {
        if (!isIntersecting) continue;
        watcher.unobserve(target);
        target.classList.remove('unsigned');
        target.classList.add('signing');
      }
    },
    { threshold: 1 },
  );
  for (const mark of document.querySelectorAll('.signed')) {
    mark.classList.add('unsigned');
    watcher.observe(mark);
  }
}
