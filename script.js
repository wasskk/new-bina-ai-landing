document.addEventListener("DOMContentLoaded", () => {
  const header = document.querySelector(".site-header");
  const menuToggle = document.querySelector(".menu-toggle");
  const navLinks = document.querySelector(".nav-links");
  const dialog = document.getElementById("workflow-dialog");

  const updateHeader = () => header.classList.toggle("scrolled", window.scrollY > 12);
  updateHeader();
  window.addEventListener("scroll", updateHeader, { passive: true });

  menuToggle.addEventListener("click", () => {
    const isOpen = menuToggle.classList.toggle("active");
    navLinks.classList.toggle("open", isOpen);
    menuToggle.setAttribute("aria-expanded", String(isOpen));
    menuToggle.setAttribute("aria-label", isOpen ? "Close navigation" : "Open navigation");
  });

  document.querySelectorAll('a[href^="#"], [data-scroll]').forEach((element) => {
    element.addEventListener("click", (event) => {
      const targetSelector = element.matches("a") ? element.getAttribute("href") : element.dataset.scroll;
      if (!targetSelector || targetSelector === "#") return;
      const target = document.querySelector(targetSelector);
      if (!target) return;
      event.preventDefault();
      target.scrollIntoView({ behavior: "smooth", block: "start" });
      navLinks.classList.remove("open");
      menuToggle.classList.remove("active");
      menuToggle.setAttribute("aria-expanded", "false");
      if (dialog.open) dialog.close();
    });
  });

  const watchWorkflow = document.getElementById("watch-workflow");
  const dialogClose = document.querySelector(".dialog-close");
  watchWorkflow.addEventListener("click", () => dialog.showModal());
  dialogClose.addEventListener("click", () => dialog.close());
  dialog.addEventListener("click", (event) => {
    if (event.target === dialog) dialog.close();
  });

  const area = document.getElementById("area");
  const sunlight = document.getElementById("sunlight");
  const budget = document.getElementById("budget");

  function setRangeProgress(input) {
    const progress = ((input.value - input.min) / (input.max - input.min)) * 100;
    input.style.setProperty("--range-progress", `${progress}%`);
  }

  function updateScores() {
    const areaValue = Number(area.value);
    const sunlightValue = Number(sunlight.value);
    const budgetValue = Number(budget.value);

    document.getElementById("area-output").textContent = `${areaValue.toLocaleString()} m²`;
    document.getElementById("sunlight-output").textContent = `${sunlightValue}%`;
    document.getElementById("budget-output").textContent = `${budgetValue}%`;

    [area, sunlight, budget].forEach(setRangeProgress);

    const areaEfficiency = 100 - Math.abs(areaValue - 12500) / 500;
    const spatial = Math.max(55, Math.min(98, Math.round(92 - (areaValue - 12500) / 1250 + budgetValue * 0.04)));
    const environment = Math.max(55, Math.min(99, Math.round(52 + sunlightValue * 0.5 + (areaEfficiency * 0.08))));
    const buildability = Math.max(55, Math.min(98, Math.round(57 + budgetValue * 0.38 + areaEfficiency * 0.05)));
    const energy = Math.max(55, Math.min(99, Math.round(sunlightValue * 0.58 + areaEfficiency * 0.34)));
    const cost = Math.max(55, Math.min(99, Math.round(budgetValue * 0.72 + areaEfficiency * 0.25)));
    const overall = Math.max(55, Math.min(99, Math.round((spatial + environment + buildability + energy + cost) / 5)));

    const values = [
      ["overall-score", overall], ["energy-score", energy], ["cost-score", cost],
      ["spatial-score", spatial], ["environment-score", environment], ["buildability-score", buildability]
    ];
    values.forEach(([id, value]) => {
      const element = document.getElementById(id);
      if (element) element.textContent = id.includes("score") && !["overall-score", "energy-score", "cost-score"].includes(id) ? `${value}%` : value;
    });

    document.getElementById("overall-ring").style.setProperty("--score", overall);
    document.getElementById("energy-ring").style.setProperty("--score", energy);
    document.getElementById("cost-ring").style.setProperty("--score", cost);
    document.getElementById("spatial-bar").style.width = `${spatial}%`;
    document.getElementById("environment-bar").style.width = `${environment}%`;
    document.getElementById("buildability-bar").style.width = `${buildability}%`;
    document.getElementById("hero-score").textContent = overall;
  }

  [area, sunlight, budget].forEach((input) => input.addEventListener("input", updateScores));
  updateScores();

  const waitlistForm = document.getElementById("waitlist-form");
  const formMessage = document.getElementById("form-message");
  waitlistForm.addEventListener("submit", (event) => {
    event.preventDefault();
    const email = document.getElementById("email");
    if (!email.checkValidity()) {
      email.reportValidity();
      return;
    }
    formMessage.textContent = "You're on the list — we'll be in touch.";
    waitlistForm.reset();
  });

  document.getElementById("year").textContent = new Date().getFullYear();
});
