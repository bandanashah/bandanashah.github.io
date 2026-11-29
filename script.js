document.addEventListener("DOMContentLoaded", () => {
  const header = document.querySelector(".site-header");
  const nav = document.querySelector(".nav");
  const toggle = document.querySelector(".nav-toggle");
  const navLinks = document.querySelectorAll(".nav a");

  // Footer year
  document.getElementById("year").textContent = new Date().getFullYear();

  // Header border once the page scrolls
  const onScroll = () => header.classList.toggle("scrolled", window.scrollY > 8);
  onScroll();
  window.addEventListener("scroll", onScroll, { passive: true });

  // Mobile menu
  toggle.addEventListener("click", () => {
    const open = nav.classList.toggle("open");
    toggle.setAttribute("aria-expanded", open);
  });
  navLinks.forEach((link) =>
    link.addEventListener("click", () => {
      nav.classList.remove("open");
      toggle.setAttribute("aria-expanded", "false");
    })
  );

  // Highlight the nav link for the section in view
  const sections = document.querySelectorAll("main section[id]");
  const sectionObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        navLinks.forEach((a) =>
          a.classList.toggle("active", a.getAttribute("href") === "#" + entry.target.id)
        );
      });
    },
    { rootMargin: "-40% 0px -55% 0px" }
  );
  sections.forEach((s) => sectionObserver.observe(s));

  // Gentle fade-in for sections
  const revealEls = document.querySelectorAll(".intro, .section");
  revealEls.forEach((el) => el.classList.add("reveal"));
  const revealObserver = new IntersectionObserver(
    (entries, obs) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("visible");
          obs.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.1 }
  );
  revealEls.forEach((el) => revealObserver.observe(el));

  // Print / save as PDF
  document.getElementById("printBtn").addEventListener("click", () => window.print());

  // Contact form: simple validation, then open the user's email client
  const form = document.getElementById("contactForm");
  const status = document.getElementById("formStatus");

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    let valid = true;

    form.querySelectorAll("input, textarea").forEach((field) => {
      const ok = field.value.trim() !== "" && field.checkValidity();
      field.parentElement.classList.toggle("invalid", !ok);
      if (!ok) valid = false;
    });

    if (!valid) {
      status.textContent = "Please fill in all fields with a valid email address.";
      status.classList.add("error");
      return;
    }

    const name = form.elements.name.value.trim();
    const email = form.elements.email.value.trim();
    const message = form.elements.message.value.trim();
    const reason = form.elements.reason.value;

    // Preset template, chosen by the "Reason" field
    const templates = {
      internship: {
        subject: "Internship opportunity for Bandana Shah",
        intro: "I came across your CV website and would like to discuss an internship opportunity with you.",
      },
      job: {
        subject: "Job opportunity for Bandana Shah",
        intro: "I came across your CV website and would like to discuss a job opportunity with you.",
      },
      project: {
        subject: "Project collaboration with Bandana Shah",
        intro: "I came across your CV website and would like to discuss a possible project collaboration.",
      },
      general: {
        subject: "Enquiry from your CV website",
        intro: "I came across your CV website and wanted to get in touch.",
      },
    };
    const t = templates[reason] || templates.general;

    const subject = `${t.subject} – from ${name}`;
    const body = [
      "Hello Bandana,",
      "",
      t.intro,
      "",
      message,
      "",
      "Best regards,",
      name,
      email,
      "",
      "—",
      "Sent via bandanashah.github.io",
    ].join("\n");

    const to = "bandanashah39@gmail.com";
    const gmailUrl =
      "https://mail.google.com/mail/?view=cm&fs=1" +
      "&to=" + encodeURIComponent(to) +
      "&su=" + encodeURIComponent(subject) +
      "&body=" + encodeURIComponent(body);
    const mailtoUrl =
      "mailto:" + to +
      "?subject=" + encodeURIComponent(subject) +
      "&body=" + encodeURIComponent(body);

    // Open Gmail compose in a new tab; if the browser blocks it, use this tab
    const win = window.open(gmailUrl, "_blank");
    if (win) win.opener = null;
    else window.location.href = gmailUrl;

    status.classList.remove("error");
    status.innerHTML =
      'Gmail opened in a new tab — review the email and press Send. ' +
      'Not using Gmail? <a href="' + mailtoUrl + '">Open in your email app</a> instead.';
    form.reset();
  });
});
