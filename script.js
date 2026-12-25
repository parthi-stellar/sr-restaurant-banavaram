(() => {
  "use strict";

  const WHATSAPP_BASE = "https://wa.me/919786327877";
  const OPEN_HOUR = 10; // 10:00 AM IST
  const CLOSE_HOUR = 22; // 10:00 PM IST

  const toastEl = document.getElementById("toast");
  let toastTimer = null;

  function showToast(message) {
    if (!toastEl) return;
    toastEl.textContent = message;
    toastEl.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toastEl.hidden = true;
    }, 2800);
  }

  // 1. Sticky header shadow on scroll
  const header = document.querySelector(".site-header");
  if (header) {
    const updateHeader = () => {
      header.classList.toggle("scrolled", window.scrollY > 10);
    };
    window.addEventListener("scroll", updateHeader, { passive: true });
    updateHeader();
  }

  // 2. Dynamic copyright year
  const yearEl = document.getElementById("year");
  if (yearEl) {
    yearEl.textContent = String(new Date().getFullYear());
  }

  // 3. Live Open/Closed badge in IST (Asia/Kolkata)
  const statusEl = document.getElementById("open-status");
  if (statusEl) {
    try {
      const hourStr = new Intl.DateTimeFormat("en-IN", {
        timeZone: "Asia/Kolkata",
        hour: "2-digit",
        hour12: false
      }).format(new Date());
      const currentHour = parseInt(hourStr, 10) % 24;
      const isOpen = currentHour >= OPEN_HOUR && currentHour < CLOSE_HOUR;

      if (isOpen) {
        statusEl.textContent = "Open Now · Until 10:00 PM";
        statusEl.classList.remove("closed");
      } else {
        statusEl.textContent = "Closed · Opens Daily 10:00 AM";
        statusEl.classList.add("closed");
      }
    } catch {
      // Fallback already shown in HTML
    }
  }

  // 4. Auto-wire pre-filled WhatsApp order links on menu cards
  document.querySelectorAll(".order-link[data-item]").forEach((link) => {
    const item = link.getAttribute("data-item") || "Menu Item";
    const price = link.getAttribute("data-price") || "";
    const priceSuffix = price ? ` (${price})` : "";
    const message = `Hi SR Restaurant, I would like to order: ${item}${priceSuffix}. Please confirm availability.`;
    link.href = `${WHATSAPP_BASE}?text=${encodeURIComponent(message)}`;
  });

  // 5. Filterable menu tabs with keyboard navigation
  const tabs = Array.from(document.querySelectorAll(".tab-btn[data-category]"));
  const cards = Array.from(document.querySelectorAll(".menu-card[data-category]"));

  function selectCategory(category) {
    tabs.forEach((tab) => {
      const isActive = tab.getAttribute("data-category") === category;
      tab.classList.toggle("active", isActive);
      tab.setAttribute("aria-selected", String(isActive));
    });

    cards.forEach((card) => {
      const cardCat = card.getAttribute("data-category");
      card.hidden = category !== "all" && cardCat !== category;
    });
  }

  tabs.forEach((tab, index) => {
    tab.addEventListener("click", () => {
      selectCategory(tab.getAttribute("data-category") || "all");
    });

    tab.addEventListener("keydown", (event) => {
      let nextIndex = -1;
      if (event.key === "ArrowRight") nextIndex = (index + 1) % tabs.length;
      if (event.key === "ArrowLeft") nextIndex = (index - 1 + tabs.length) % tabs.length;
      if (nextIndex !== -1) {
        event.preventDefault();
        tabs[nextIndex].focus();
        tabs[nextIndex].click();
      }
    });
  });

  // 6. Copy address button
  const copyBtn = document.getElementById("copy-address-btn");
  if (copyBtn) {
    copyBtn.addEventListener("click", async () => {
      const text = copyBtn.getAttribute("data-copy") || "";
      if (!text) return;
      try {
        await navigator.clipboard.writeText(text);
        showToast("Address copied!");
      } catch {
        const helper = document.createElement("textarea");
        helper.value = text;
        helper.setAttribute("readonly", "");
        helper.style.position = "absolute";
        helper.style.left = "-9999px";
        document.body.appendChild(helper);
        helper.select();
        document.execCommand("copy");
        document.body.removeChild(helper);
        showToast("Address copied!");
      }
    });
  }

  // 7. Helpful guard if placeholder links have not been replaced before launch
  document.querySelectorAll("a[href*='[PASTE_GOOGLE_']").forEach((link) => {
    link.addEventListener("click", (event) => {
      event.preventDefault();
      const label = link.getAttribute("data-placeholder-type") || "link";
      showToast(`Replace the ${label} placeholder in index.html before publishing.`);
    });
  });
})();
