// All links, news, and papers remain available without JavaScript.
const updates = document.getElementById("updates");
const toggle = document.querySelector("#news button");
if (updates.children.length > 4) {
  updates.classList.add("compact");
  toggle.hidden = false;
  toggle.addEventListener("click", () => {
    const collapsed = updates.classList.toggle("compact");
    toggle.setAttribute("aria-expanded", String(!collapsed));
    toggle.textContent = collapsed ? "Show all" : "Show less";
  });
}

// On short laptop screens the sidebar scrolls just enough to show the last entry.
const profile = document.querySelector("aside");
if ("ResizeObserver" in window) {
  new ResizeObserver(([entry]) => {
    profile.style.setProperty("--profile-height", Math.ceil(entry.contentRect.height) + "px");
  }).observe(profile);
}

const navigation = Array.from(document.querySelectorAll('nav a[href^="#"]'));
const destinations = navigation.map(item => document.querySelector(item.hash));
function syncNavigation() {
  const atBottom = window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 4;
  let active = 0;
  destinations.forEach((section, index) => {
    if (section.getBoundingClientRect().top <= 115) active = index;
  });
  if (atBottom) {
    const education = document.getElementById("education");
    active = location.hash === "#education" && education.getBoundingClientRect().top >= 76
      ? navigation.findIndex(item => item.hash === "#education")
      : navigation.length - 1;
  }
  navigation.forEach((item, i) => {
    if (active === i) item.setAttribute("aria-current", "location");
    else item.removeAttribute("aria-current");
  });
}
window.addEventListener("scroll", syncNavigation, { passive: true });
window.addEventListener("resize", syncNavigation);
window.addEventListener("load", syncNavigation);
window.addEventListener("hashchange", syncNavigation);
syncNavigation();

const reader = document.querySelector("dialog");
if (reader.showModal) {
  const frame = reader.querySelector(".figure-frame");
  const zoom = reader.querySelector(".figure-tools button");
  function setZoom(large) {
    frame.classList.toggle("large", large);
    zoom.textContent = large ? "Fit to screen" : "Zoom in";
    zoom.setAttribute("aria-pressed", String(large));
    if (large) {
      frame.scrollLeft = (frame.scrollWidth - frame.clientWidth) / 2;
      frame.scrollTop = (frame.scrollHeight - frame.clientHeight) / 2;
    }
  }
  function toggleZoom() { setZoom(!frame.classList.contains("large")); }
  frame.querySelector("img").addEventListener("click", toggleZoom);
  zoom.addEventListener("click", toggleZoom);
  reader.addEventListener("close", () => setZoom(false));
  document.querySelectorAll(".thumbnail").forEach(link => {
    link.setAttribute("aria-haspopup", "dialog");
    link.addEventListener("click", event => {
      if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
      event.preventDefault();
      const title = link.closest("article").querySelector("h3 a");
      const image = reader.querySelector("img");
      image.src = link.href;
      image.alt = link.querySelector("img").alt;
      reader.querySelector("h3").textContent = title.textContent;
      reader.querySelector(".figure-paper").href = title.href;
      reader.showModal();
    });
  });
  reader.addEventListener("click", event => {
    if (event.target !== reader) return;
    const box = reader.getBoundingClientRect();
    if (event.clientX < box.left || event.clientX > box.right ||
        event.clientY < box.top || event.clientY > box.bottom) reader.close();
  });
}
