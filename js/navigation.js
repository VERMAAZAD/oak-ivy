/* Mobile menu toggle and highlighting the nav link of the section in view */
(() => {
  const nav = $("nav"),
    m = $("#menu");
  m.onclick = () => m.setAttribute("aria-expanded", nav.classList.toggle("open"));
  nav.onclick = () => {
    nav.classList.remove("open");
    m.setAttribute("aria-expanded", false);
  };
})();
