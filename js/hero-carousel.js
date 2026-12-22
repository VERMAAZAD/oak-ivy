/* Hero: three independent photo carousels (dots, arrows, autoplay, swipe) */
(() => {
  const calm = matchMedia("(prefers-reduced-motion:reduce)").matches;
  $$(".panel").forEach((p, k) => {
    const im = p.querySelectorAll(":scope>img"),
      c = p.querySelector(".ctl");
    let n = 0,
      x,
      play = !calm;
    const btn = (txt, label, fn, cl = "") => {
      const b = document.createElement("button");
      b.textContent = txt;
      b.className = cl;
      b.setAttribute("aria-label", label);
      b.onclick = fn;
      c.append(b);
      return b;
    };
    p.style.setProperty("--d", 4500 + k * 700 + "ms");
    const show = (i) => {
      const prev = n;
      n = (i + im.length) % im.length;
      im.forEach((e, j) => {
        e.classList.toggle("was", j == prev && j != n);
        e.classList.toggle("on", j == n);
      });
      dots.forEach((d, j) => d.classList.toggle("on", j == n));
      run();
    };
    const run = () => {
      c.classList.toggle("paused", !play);
    };
    const dots = [...im].map((_, i) => {
      const b = btn("", "Photo " + (i + 1), () => show(i), "thumb");
      b.style.backgroundImage = `url("${im[i].getAttribute("src")}")`;
      return b;
    });
    // the next photo comes when the active thumbnail's bar has filled
    c.addEventListener("animationend", (e) => e.animationName == "fill" && show(n + 1));
    c.append(document.createElement("span"));
    const pb = btn(play ? "❚❚" : "▶", "Pause or play", () => {
      play = !play;
      pb.textContent = play ? "❚❚" : "▶";
      run();
    });
    btn("‹", "Previous photo", () => show(n - 1));
    btn("›", "Next photo", () => show(n + 1));
    p.ontouchstart = (e) => (x = e.touches[0].clientX);
    p.ontouchend = (e) => {
      const d = e.changedTouches[0].clientX - x;
      if (Math.abs(d) > 50) show(n + (d < 0 ? 1 : -1));
    };
    show(0);
  });
})();
