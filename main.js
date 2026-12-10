// ====== CONFIG ======
// Replace with your Formspree / Web3Forms endpoint (see README).
const FORM_ENDPOINT = "YOUR_FORM_ENDPOINT";

// ====== Mobile menu ======
const burger = document.getElementById("burger");
const nav = document.getElementById("nav");
burger.addEventListener("click", () => {
  const open = nav.classList.toggle("open");
  burger.setAttribute("aria-expanded", open);
});
nav.querySelectorAll("a").forEach(a =>
  a.addEventListener("click", () => {
    nav.classList.remove("open");
    burger.setAttribute("aria-expanded", "false");
  })
);

// ====== Fade-in on scroll ======
const reveals = document.querySelectorAll(".reveal");
if ("IntersectionObserver" in window) {
  const io = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (e.isIntersecting) {
        e.target.classList.add("show");
        io.unobserve(e.target);
      }
    });
  }, { threshold: 0.12 });
  reveals.forEach((el, i) => {
    el.style.transitionDelay = (i % 5) * 80 + "ms";
    io.observe(el);
  });
} else {
  reveals.forEach(el => el.classList.add("show"));
}

// ====== Active nav link on scroll ======
const links = [...nav.querySelectorAll("a")];
const sections = links.map(a => document.querySelector(a.getAttribute("href")));
window.addEventListener("scroll", () => {
  const y = window.scrollY + 120;
  let current = 0;
  sections.forEach((s, i) => { if (s && s.offsetTop <= y) current = i; });
  links.forEach((a, i) => a.classList.toggle("active", i === current));
}, { passive: true });

// ====== Fill dropdown from course cards ======
const program = document.getElementById("program");
document.querySelectorAll("#courses h3").forEach(h => {
  const o = document.createElement("option");
  o.value = o.textContent = h.textContent;
  program.appendChild(o);
});

// ====== Form validation ======
const form = document.getElementById("form");
const statusEl = document.getElementById("status");
const btn = document.getElementById("submit");

const rules = {
  name:    v => v.length < 2 ? "Please enter your full name." : "",
  email:   v => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v) ? "" : "Enter a valid email address.",
  phone:   v => /^\d{10,15}$/.test(v) ? "" : "Phone must be digits only (10-15 digits).",
  program: v => v ? "" : "Please select a program."
};

function check(name) {
  const input = form.elements[name];
  const msg = rules[name](input.value.trim());
  document.getElementById(name + "-err").textContent = msg;
  input.closest(".field").classList.toggle("invalid", !!msg);
  input.setAttribute("aria-invalid", !!msg);
  return !msg;
}

Object.keys(rules).forEach(n => {
  form.elements[n].addEventListener("blur", () => check(n));
  form.elements[n].addEventListener("input", () => {
    if (form.elements[n].closest(".field").classList.contains("invalid")) check(n);
  });
});

form.addEventListener("submit", async e => {
  e.preventDefault();
  statusEl.textContent = "";
  statusEl.className = "status";

  const results = Object.keys(rules).map(check);
  if (results.includes(false)) {
    form.querySelector(".invalid input, .invalid select")?.focus();
    return;
  }

  const data = Object.fromEntries(new FormData(form));
  Object.keys(data).forEach(k => data[k] = String(data[k]).trim());

  btn.disabled = true;
  btn.textContent = "Sending...";
  try {
    if (FORM_ENDPOINT === "YOUR_FORM_ENDPOINT") {
      // Demo mode: no backend configured yet.
      await new Promise(r => setTimeout(r, 800));
      statusEl.textContent = "Thank you! (Demo mode: add your form endpoint in js/main.js to receive real emails.)";
    } else {
      const res = await fetch(FORM_ENDPOINT, {
        method: "POST",
        headers: { "Content-Type": "application/json", "Accept": "application/json" },
        body: JSON.stringify(data)
      });
      if (!res.ok) throw new Error("Request failed");
      statusEl.textContent = "Thank you! Your enquiry has been sent. We will contact you soon.";
    }
    statusEl.classList.add("ok");
    form.reset();
  } catch (err) {
    statusEl.textContent = "Sorry, something went wrong. Please try again later.";
    statusEl.classList.add("bad");
  } finally {
    btn.disabled = false;
    btn.textContent = "Send Enquiry";
  }
});

// ====== Header turns solid on scroll ======
const header = document.querySelector(".header");
const onScroll = () => header.classList.toggle("scrolled", window.scrollY > 30);
onScroll();
window.addEventListener("scroll", onScroll, { passive: true });

// ====== Count-up numbers ======
const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
document.querySelectorAll("[data-count]").forEach(el => {
  const end = +el.dataset.count;
  const run = () => {
    if (reduce) { el.textContent = end; return; }
    const t0 = performance.now();
    const step = t => {
      const p = Math.min((t - t0) / 1600, 1);
      el.textContent = Math.round(end * (1 - Math.pow(1 - p, 3)));
      if (p < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  };
  new IntersectionObserver((es, o) => es.forEach(e => { if (e.isIntersecting) { run(); o.disconnect(); } })).observe(el);
});

// ====== Scroll progress bar ======
const bar = document.getElementById("progress");
const setBar = () => {
  const max = document.documentElement.scrollHeight - innerHeight;
  bar.style.transform = "scaleX(" + (max > 0 ? scrollY / max : 0) + ")";
};
setBar();
addEventListener("scroll", setBar, { passive: true });

// ====== 3D tilt on course cards (mouse devices only) ======
if (matchMedia("(hover:hover) and (pointer:fine)").matches && !reduce) {
  document.querySelectorAll(".card").forEach(c => {
    c.addEventListener("mousemove", e => {
      const r = c.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5;
      c.style.transition = "box-shadow .35s,background .35s,color .35s";
      c.style.transform = `perspective(700px) rotateX(${-y * 8}deg) rotateY(${x * 8}deg) translateY(-8px)`;
    });
    c.addEventListener("mouseleave", () => { c.style.transition = ""; c.style.transform = ""; });
  });
}

// ====== Hero mouse parallax ======
const heroImg = document.getElementById("heroimg");
if (heroImg && matchMedia("(hover:hover) and (pointer:fine)").matches && !reduce) {
  document.querySelector(".hero").addEventListener("mousemove", e => {
    const x = (e.clientX / innerWidth - .5) * 24, y = (e.clientY / innerHeight - .5) * 16;
    heroImg.style.translate = x + "px " + y + "px";
  });
}

// ====== Course carousel (4 per page, rest under "Other Courses") ======
const track = document.getElementById("courses");
const cards = [...track.querySelectorAll(".card")];
const moreBtn = document.getElementById("more");
const gap = () => parseFloat(getComputedStyle(track).columnGap || 16);
const slot = () => cards[0].offsetWidth + gap();
const perPage = () => Math.max(1, Math.round((track.clientWidth + gap()) / slot()));
const setActive = i => cards.forEach((c, k) => c.classList.toggle("active", k === i));
const go = d => track.scrollBy({ left: d * perPage() * slot(), behavior: "smooth" });
document.getElementById("prev").addEventListener("click", () => go(-1));
document.getElementById("next").addEventListener("click", () => go(1));
track.addEventListener("scroll", () => {
  const i = Math.min(Math.round(track.scrollLeft / slot()), cards.length - 1);
  setActive(i);
  moreBtn.textContent = i >= 4 ? "Main Courses" : "Other Courses";
}, { passive: true });
moreBtn.addEventListener("click", () => {
  const onOthers = Math.round(track.scrollLeft / slot()) >= 4;
  track.scrollTo({ left: onOthers ? 0 : 4 * slot(), behavior: "smooth" });
});
cards.forEach((c, i) => c.addEventListener("click", () => setActive(i)));
