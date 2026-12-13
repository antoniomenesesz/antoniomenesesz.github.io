// Entrada suave das seções e o botão de copiar o e-mail.
(function () {
  const items = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window) {
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) {
            e.target.classList.add("in");
            io.unobserve(e.target);
          }
        }
      },
      { threshold: 0.12, rootMargin: "0px 0px -40px 0px" }
    );
    items.forEach((el) => io.observe(el));
  } else {
    items.forEach((el) => el.classList.add("in"));
  }

  document.querySelectorAll("[data-copy]").forEach((btn) => {
    btn.addEventListener("click", async () => {
      const status = btn.closest(".wrap").querySelector(".copied");
      try {
        await navigator.clipboard.writeText(btn.dataset.copy);
        status.textContent = btn.dataset.ok;
      } catch {
        status.textContent = btn.dataset.fail + " " + btn.dataset.copy;
      }
      setTimeout(() => (status.textContent = ""), 4000);
    });
  });
})();
