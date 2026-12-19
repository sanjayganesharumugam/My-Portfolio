/* Small interactive bits: theme toggle, mobile menu, scroll reveal,
   active menu link, progress bar, card glow and "copy email". */
(function () {
  var root = document.documentElement;
  var KEY = "theme-violet";

  /* ---- Theme: saved choice, otherwise dark by default ---- */
  try { root.dataset.theme = localStorage.getItem(KEY) || "dark"; } catch (e) { root.dataset.theme = "dark"; }

  var themeBtn = document.querySelector('button[aria-label="Switch dark and light theme"]');
  themeBtn.addEventListener("click", function () {
    var next = root.dataset.theme === "dark" ? "light" : "dark";
    function apply() {
      root.dataset.theme = next;
      try { localStorage.setItem(KEY, next); } catch (e) {}
    }
    var calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!document.startViewTransition || calm) return apply();
    var b = themeBtn.getBoundingClientRect(), x = b.x + b.width / 2, y = b.y + b.height / 2;
    document.startViewTransition(apply).ready.then(function () {
      root.animate(
        { clipPath: ["circle(0 at " + x + "px " + y + "px)", "circle(150% at " + x + "px " + y + "px)"] },
        { duration: 600, easing: "ease-in-out", pseudoElement: "::view-transition-new(root)" });
    }).catch(function () {});
  });

  /* ---- Mobile menu ---- */
  var menuBtn = document.querySelector("button.menu");
  var links = document.getElementById("links");
  menuBtn.addEventListener("click", function () {
    var open = links.classList.toggle("open");
    menuBtn.setAttribute("aria-expanded", open);
  });
  links.addEventListener("click", function (e) {
    if (e.target.closest("a")) { links.classList.remove("open"); menuBtn.setAttribute("aria-expanded", "false"); }
  });

  /* ---- Reveal on scroll ---- */
  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add("in"); io.unobserve(en.target); } });
  }, { rootMargin: "0px 0px -6%" });
  document.querySelectorAll(".reveal").forEach(function (el) { io.observe(el); });

  /* ---- Active menu link ---- */
  var navLinks = links.querySelectorAll("a");
  var spy = new IntersectionObserver(function (entries) {
    entries.forEach(function (en) {
      if (!en.isIntersecting) return;
      navLinks.forEach(function (a) {
        if (a.getAttribute("href") === "#" + en.target.id) a.setAttribute("aria-current", "true");
        else a.removeAttribute("aria-current");
      });
    });
  }, { rootMargin: "-45% 0px -50%" });
  document.querySelectorAll("section[id]").forEach(function (s) { spy.observe(s); });

  /* ---- Scroll progress bar ---- */
  var bar = document.querySelector(".progress");
  function progress() {
    var p = scrollY / Math.max(1, root.scrollHeight - innerHeight);
    bar.style.transform = "scaleX(" + p + ")";
  }
  addEventListener("scroll", function () { requestAnimationFrame(progress); }, { passive: true });
  progress();

  /* ---- Cursor glow on cards ---- */
  document.querySelectorAll(".ms, .ec").forEach(function (card) {
    card.addEventListener("pointermove", function (e) {
      var r = card.getBoundingClientRect();
      card.style.setProperty("--mx", ((e.clientX - r.left) / r.width) * 100 + "%");
      card.style.setProperty("--my", ((e.clientY - r.top) / r.height) * 100 + "%");
    });
  });

  /* ---- Copy email ---- */
  var toast = document.getElementById("toast"), timer;
  function say(msg) {
    toast.textContent = msg; toast.classList.add("show");
    clearTimeout(timer); timer = setTimeout(function () { toast.classList.remove("show"); }, 2200);
  }
  var copyBtn = document.querySelector("button.cp");
  copyBtn.addEventListener("click", function () {
    var mail = document.querySelector('a[href^="mailto:"]').getAttribute("href").slice(7);
    (navigator.clipboard ? navigator.clipboard.writeText(mail) : Promise.reject())
      .then(function () { say("Email address copied"); }, function () { say("Use the Write an email button instead"); });
  });
})();
