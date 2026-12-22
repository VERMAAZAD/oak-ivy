/* Gallery filters and photo viewer */
(() => {
  const tiles = [...$$(".tile")], box = $("#viewer"), chips = $$(".chips button");
  let list = tiles, at = 0;
  const show = (i) => {
    at = (i + list.length) % list.length;
    const img = list[at].querySelector("img");
    box.querySelector("img").src = img.src;
    box.querySelector("img").alt = img.alt;
    box.querySelector("p").textContent = `${img.alt} (${at + 1} of ${list.length})`;
  };
  chips.forEach((c) => (c.onclick = () => {
    chips.forEach((x) => x.setAttribute("aria-pressed", x === c));
    tiles.forEach((t) => (t.hidden = c.dataset.f !== "all" && t.dataset.c !== c.dataset.f));
    list = tiles.filter((t) => !t.hidden);
  }));
  tiles.forEach((t) => (t.onclick = () => { show(list.indexOf(t)); box.showModal(); }));
  box.onclick = (e) => {
    const go = e.target.dataset.go;
    if (go === "0" || e.target === box) box.close();
    else if (go) show(at + Number(go));
  };
  box.onkeydown = (e) => {
    if (e.key === "ArrowRight") show(at + 1);
    if (e.key === "ArrowLeft") show(at - 1);
  };
})();
