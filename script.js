/* ---------- EmailJS settings: replace these three values ---------- */
const EMAILJS_PUBLIC_KEY  = "67OGLwk7z1H9reRFY";   // Account > General
const EMAILJS_SERVICE_ID  = "service_6i5vj2a";   // Email Services
const EMAILJS_TEMPLATE_ID = "template_po3chbe";  // Email Templates
/* ------------------------------------------------------------------ */

// Mobile menu
const menuBtn = document.getElementById("menuBtn");
const navList = document.getElementById("navList");
if (menuBtn && navList) {
  menuBtn.addEventListener("click", () => {
    const open = navList.classList.toggle("open");
    menuBtn.setAttribute("aria-expanded", String(open));
  });
}

// Contact form
const form = document.getElementById("contactForm");
if (form) {
  const status = document.getElementById("formStatus");
  const sendBtn = document.getElementById("sendBtn");
  const configured = !EMAILJS_PUBLIC_KEY.startsWith("YOUR_") &&
                     !EMAILJS_SERVICE_ID.startsWith("YOUR_") &&
                     !EMAILJS_TEMPLATE_ID.startsWith("YOUR_");

  if (window.emailjs && configured) {
    emailjs.init({ publicKey: EMAILJS_PUBLIC_KEY });
  }

  // ---- Validation ----
  const nameOk  = /^[\p{L}][\p{L} .'-]*$/u;      // letters, spaces, . ' - (no digits)
  const gmailOk = /^[A-Za-z0-9._%+-]+@gmail\.com$/i;
  const setError = (input, msg) => {
    const field = input.closest(".field");
    field.classList.toggle("invalid", !!msg);
    input.setAttribute("aria-invalid", msg ? "true" : "false");
    field.querySelector(".error").textContent = msg;
    return !msg;
  };
  const checkName = () => {
    const v = form.from_name.value.trim();
    if (!v) return setError(form.from_name, "Please enter your name.");
    if (/\d/.test(v)) return setError(form.from_name, "Name cannot contain numbers.");
    if (!nameOk.test(v)) return setError(form.from_name, "Use letters only in your name.");
    return setError(form.from_name, "");
  };
  const checkEmail = () => {
    const v = form.from_email.value.trim();
    if (!v) return setError(form.from_email, "Please enter your email.");
    if (!gmailOk.test(v)) return setError(form.from_email, "Enter a valid Gmail address, like name@gmail.com.");
    return setError(form.from_email, "");
  };
  const checkMessage = () => {
    if (!form.message.value.trim()) return setError(form.message, "Please write a message.");
    return setError(form.message, "");
  };
  form.from_name.addEventListener("input", () => {
    if (/\d/.test(form.from_name.value)) {
      form.from_name.value = form.from_name.value.replace(/\d+/g, "");
      setError(form.from_name, "Name cannot contain numbers.");
    } else if (form.from_name.closest(".field").classList.contains("invalid")) checkName();
  });
  form.from_email.addEventListener("blur", () => { if (form.from_email.value) checkEmail(); });
  form.from_email.addEventListener("input", () => { if (form.from_email.closest(".field").classList.contains("invalid")) checkEmail(); });
  form.message.addEventListener("input", () => { if (form.message.closest(".field").classList.contains("invalid")) checkMessage(); });

  const show = (type, text) => {
    status.className = "status show " + type;
    status.textContent = text;
  };

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    if (form.website.value) return; // honeypot: bots fill this
    const results = [checkName(), checkEmail(), checkMessage()];
    if (results.includes(false)) {
      show("err", "Please fix the highlighted fields and try again.");
      form.querySelector(".field.invalid input, .field.invalid textarea")?.focus();
      return;
    }

    if (!window.emailjs) {
      show("err", "The email service could not load. Check your connection or write to thirasmiminnu@gmail.com.");
      return;
    }
    if (!configured) {
      show("err", "EmailJS is not set up yet. Add your keys at the top of script.js.");
      return;
    }

    sendBtn.disabled = true;
    sendBtn.textContent = "Sending...";
    try {
      await emailjs.send(EMAILJS_SERVICE_ID, EMAILJS_TEMPLATE_ID, {
        from_name: form.from_name.value.trim(),
        from_email: form.from_email.value.trim(),
        subject: form.subject.value.trim() || "New message from your portfolio",
        message: form.message.value.trim(),
        to_name: "Thirasmi"
      });
      show("ok", "Thanks, your message is on its way. I will reply soon.");
      form.reset();
    } catch (err) {
      console.error(err);
      show("err", "The message did not send. Please try again or email thirasmiminnu@gmail.com.");
    } finally {
      sendBtn.disabled = false;
      sendBtn.textContent = "Send message";
    }
  });
}


/* ---------- Visual polish ---------- */
(() => {
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // Scroll progress bar + back-to-top
  const bar = document.createElement("div"); bar.id = "progress"; document.body.appendChild(bar);
  const top = document.createElement("button"); top.id = "toTop"; top.type = "button"; top.setAttribute("aria-label", "Back to top");
  top.innerHTML = '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m6 15 6-6 6 6"/></svg>';
  top.addEventListener("click", () => window.scrollTo({ top: 0, behavior: reduce ? "auto" : "smooth" }));
  document.body.appendChild(top);
  const onScroll = () => {
    const h = document.documentElement;
    const max = h.scrollHeight - h.clientHeight;
    bar.style.width = (max > 0 ? (h.scrollTop / max) * 100 : 0) + "%";
    top.classList.toggle("show", h.scrollTop > 500);
  };
  window.addEventListener("scroll", onScroll, { passive: true }); onScroll();

  // Slide-up reveal
  const items = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window && !reduce) {
    const io = new IntersectionObserver((es) => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } }), { threshold: .12 });
    items.forEach(el => io.observe(el));
  } else items.forEach(el => el.classList.add("in"));

  // Active nav link on the home page
  const links = [...document.querySelectorAll('#navList a[href^="index.html#"], #navList a[href^="#"]')];
  const map = new Map();
  links.forEach(a => { const id = a.getAttribute("href").split("#")[1]; const sec = id && document.getElementById(id); if (sec) map.set(sec, a); });
  if (map.size && "IntersectionObserver" in window) {
    const spy = new IntersectionObserver((es) => es.forEach(e => {
      if (e.isIntersecting) { links.forEach(l => l.classList.remove("active")); map.get(e.target).classList.add("active"); }
    }), { rootMargin: "-45% 0px -50% 0px" });
    map.forEach((_, sec) => spy.observe(sec));
  }

  // Count-up numbers
  document.querySelectorAll("[data-count]").forEach(el => {
    const target = +el.dataset.count;
    if (reduce || !("IntersectionObserver" in window)) return;
    const o = new IntersectionObserver((es) => { if (es[0].isIntersecting) {
      o.disconnect(); let n = 0; const t = setInterval(() => { n++; el.textContent = n; if (n >= target) clearInterval(t); }, 110);
    }}, { threshold: .6 });
    o.observe(el);
  });

  // Rotating role text
  const typed = document.getElementById("typed");
  if (typed && !reduce) {
    const words = ["MCA Student", "Front-end Developer", "UI/UX Designer", "Problem Solver"];
    let w = 0, c = words[0].length, del = true;
    const tick = () => {
      const word = words[w];
      typed.textContent = word.slice(0, c);
      let delay = del ? 45 : 85;
      if (!del && c === word.length) { del = true; delay = 1600; }
      else if (del && c === 0) { del = false; w = (w + 1) % words.length; delay = 250; }
      else c += del ? -1 : 1;
      setTimeout(tick, delay);
    };
    setTimeout(tick, 1800);
  }
})();
