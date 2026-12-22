/* Contact form: opens the visitor's email app with the message filled in */
(() => {
  $("#f").onsubmit = (e) => {
    e.preventDefault();
    const d = new FormData(e.target);
    location.href =
      "mailto:oakandivyinteriordesign@gmail.com?subject=" +
      encodeURIComponent(d.get("r") + " enquiry from " + d.get("n")) +
      "&body=" +
      encodeURIComponent(d.get("m") + "\n\n" + d.get("e"));
    $("#note").textContent = "Your email app should open with the message ready to send.";
  };
})();
