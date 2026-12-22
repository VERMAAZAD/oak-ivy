/* Scroll carousel: slides 2 and 3 rise over the previous one as you scroll. Also drifts the hero. */
(() => {
  if (matchMedia("(prefers-reduced-motion:reduce)").matches) return;
  const reel = $(".reel"), slides = [...$$(".slide")], pips = [...$$(".pips button")], hero = $(".hero");
  const clamp = (v) => Math.min(1, Math.max(0, v));
  const ease = (t) => (1 - Math.cos(Math.PI * t)) / 2;
  let now = 0, raf, last = 0, gliding = false;
  reel.classList.add("live");
  slides.forEach((s) => s.querySelector("img").decode().catch(() => {}));
  const range = () => reel.offsetHeight - innerHeight;
  const frame = (time) => {
    const dt = last ? Math.min(time - last, 50) : 16;
    last = time;
    const box = reel.getBoundingClientRect();
    const goal = clamp(-box.top / range()) * (slides.length - 1);
    now += (goal - now) * (1 - Math.exp(-dt / 180)); // same glide on 60Hz and 120Hz screens
    if (gliding || Math.abs(goal - now) < 0.001) now = goal;
    const t = slides.map((_, i) => (i ? ease(clamp((now - i + 0.95) / 0.9)) : 1));
    const active = Math.round(now);
    slides.forEach((s, i) => {
      const next = t[i + 1] || 0;
      const shut = 1 - t[i];
      // full width throughout: the photo moves slower than its frame, like a curtain lifting off it
      s.style.transform = `translateY(${shut * 100}%)`;
      s.style.setProperty("--dim", next * 0.5); // cheaper to animate than a filter
      s.querySelector("img").style.transform =
        `translateY(${-shut * 50 - next * 8}%) scale(${1.04 + shut * 0.12})`;
      s.inert = i !== active;
    });
    pips.forEach((p, i) => p.setAttribute("aria-current", i === active));
    hero.style.setProperty("--drift", Math.min(scrollY, hero.offsetHeight) * 0.18 + "px");
    raf = now === goal ? (last = 0) : requestAnimationFrame(frame);
  };
  const kick = () => (raf ||= requestAnimationFrame(frame));
  // One gesture = one full screen. Past the first or last photo the page scrolls normally.
  const point = (i) => reel.offsetTop + (range() * i) / (slides.length - 1);
  const glide = (to) => {
    const from = scrollY;
    let start;
    gliding = true;
    const move = (time) => {
      start ??= time;
      const p = clamp((time - start) / 700); // duration in ms
      const k = 1 - (1 - p) ** 3; // starts at once, slows at the end
      scrollTo({ top: from + (to - from) * k, behavior: "instant" });
      if (p < 1) requestAnimationFrame(move);
      else { gliding = false; ended = time; }
    };
    requestAnimationFrame(move);
  };
  // where a scroll of d pixels should land, or undefined to leave it to the browser
  const target = (d) => {
    const y = scrollY, points = slides.map((_, i) => point(i));
    const first = points[0], end = points[points.length - 1];
    if (y < first - 2) return d > 0 && y + d >= first ? first : undefined;
    if (y > end + 2) return d < 0 && y + d <= end ? end : undefined;
    return d > 0 ? points.find((v) => v > y + 2) : points.reverse().find((v) => v < y - 2);
  };

  let lastWheel = 0, lastSize = 0, lastDir = 0, ended = 0, held = false;
  addEventListener("wheel", (e) => {
    if (e.ctrlKey || !e.deltaY) return; // leave pinch zoom alone
    const gap = e.timeStamp - lastWheel;
    lastWheel = e.timeStamp;
    const size = Math.abs(e.deltaY), dir = Math.sign(e.deltaY);
    // a new push: a pause, a turn, a stronger swipe or another wheel notch (momentum only fades)
    const fresh = gap >= 200 || dir !== lastDir || size > lastSize + 4 ||
      (size >= 50 && size >= lastSize && e.timeStamp - ended > 100);
    lastSize = size;
    lastDir = dir;
    // swallow the rest of the same trackpad swipe so it can't skip a photo
    if (gliding || (held && !fresh)) return e.preventDefault();
    held = false;
    const to = target(e.deltaY * (e.deltaMode ? 40 : 1));
    if (to === undefined) return;
    e.preventDefault();
    held = true;
    glide(to);
  }, { passive: false });

  let touchY, used = false;
  addEventListener("touchstart", (e) => { touchY = e.touches[0].clientY; used = false; }, { passive: true });
  addEventListener("touchmove", (e) => {
    if (e.touches.length > 1) return;
    const d = touchY - e.touches[0].clientY;
    if (used || gliding) return e.cancelable && e.preventDefault();
    const to = d && target(d * 3);
    if (!to && to !== 0) return;
    e.preventDefault();
    if (Math.abs(d) > 30) { used = true; glide(to); }
  }, { passive: false });

  addEventListener("keydown", (e) => {
    if (e.target.closest("input, textarea, select, button, a")) return;
    const dir = e.key === "ArrowDown" || e.key === "PageDown" || (e.key === " " && !e.shiftKey) ? 1
      : e.key === "ArrowUp" || e.key === "PageUp" || (e.key === " " && e.shiftKey) ? -1 : 0;
    const to = dir && target(dir * innerHeight * 0.9);
    if (!dir || to === undefined) return;
    e.preventDefault();
    if (!gliding) glide(to);
  });

  pips.forEach((p, i) => (p.onclick = () => gliding || glide(point(i))));
  addEventListener("scroll", kick, { passive: true });
  addEventListener("resize", kick);
  kick();
})();
