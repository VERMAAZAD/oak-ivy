/* Portfolio category filters and the photo lightbox */
(() => {
  $$(".filters button").forEach(
    (b) =>
      (b.onclick = () => {
        $$(".filters button").forEach((x) => x.classList.toggle("on", x == b));
        $$(".shot").forEach((s) => (s.hidden = b.dataset.f != "all" && s.dataset.c != b.dataset.f));
      }),
  );
  $$(".shot").forEach(
    (s) =>
      (s.onclick = () => {
        const i = $("#box img"),
          o = s.querySelector("img");
        i.src = o.src;
        i.alt = o.alt;
        $("#box").showModal();
      }),
  );
  $("#box").onclick = () => $("#box").close();
})();
