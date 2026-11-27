(function () {
  const config = window.FUNDRAISER_CONFIG;
  if (!config) return;

  let selectedItem = null;
  let quantity = 1;

  const eyebrowEl = document.getElementById("eyebrow");
  const titleEl = document.getElementById("title");
  const subtitleEl = document.getElementById("subtitle");
  const footerEl = document.getElementById("footer-note");
  const buildVersionEl = document.getElementById("build-version");
  const itemListEl = document.getElementById("item-list");
  const qtyValueEl = document.getElementById("qty-value");
  const qtyMinusBtn = document.getElementById("qty-minus");
  const qtyPlusBtn = document.getElementById("qty-plus");
  const totalAmountEl = document.getElementById("total-amount");
  const payHintEl = document.getElementById("pay-hint");
  const payButtons = Array.from(document.querySelectorAll(".pay-btn"));

  const zelleModal = document.getElementById("zelle-modal");
  const zelleCloseBtn = document.getElementById("zelle-close");
  const zelleAmountEl = document.getElementById("zelle-amount");
  const zelleNameEl = document.getElementById("zelle-name");
  const zelleRecipientEl = document.getElementById("zelle-recipient");
  const zelleMemoEl = document.getElementById("zelle-memo");
  const zelleCopyBtn = document.getElementById("zelle-copy");

  // Populate initial static text from config
  function applyHeaderText() {
    document.title = `${config.title} — Order & Pay`;
    eyebrowEl.textContent = config.eyebrow;
    titleEl.textContent = config.title;
    subtitleEl.textContent = config.subtitle;
    footerEl.textContent = config.footerNote;
    if (buildVersionEl && config.buildVersion) {
      buildVersionEl.textContent = `v${config.buildVersion}`;
    }
  }

  function showLoadingState() {
    eyebrowEl.textContent = config.eyebrow;
    titleEl.textContent = "Loading...";
    subtitleEl.textContent = "Fetching today's menu.";
    footerEl.textContent = config.footerNote;
    if (buildVersionEl && config.buildVersion) {
      buildVersionEl.textContent = `v${config.buildVersion}`;
    }
    itemListEl.innerHTML = '<div class="loading-state">Loading today\'s menu...</div>';
  }

  function parseCsv(text) {
    const rows = [];
    let row = [];
    let field = "";
    let inQuotes = false;

    for (let i = 0; i < text.length; i += 1) {
      const char = text[i];
      const next = text[i + 1];

      if (inQuotes) {
        if (char === '"' && next === '"') {
          field += '"';
          i += 1;
        } else if (char === '"') {
          inQuotes = false;
        } else {
          field += char;
        }
      } else if (char === '"') {
        inQuotes = true;
      } else if (char === ",") {
        row.push(field.trim());
        field = "";
      } else if (char === "\n" || char === "\r") {
        if (char === "\r" && next === "\n") i += 1;
        row.push(field.trim());
        if (row.some((cell) => cell !== "")) rows.push(row);
        row = [];
        field = "";
      } else {
        field += char;
      }
    }

    if (field !== "" || row.length > 0) {
      row.push(field.trim());
      if (row.some((cell) => cell !== "")) rows.push(row);
    }

    return rows;
  }

  function isTruthy(val) {
    if (val === undefined || val === "") return true;
    const normalized = val.toLowerCase();
    return normalized === "true" || normalized === "yes" || normalized === "1";
  }

  async function loadFromGoogleSheet() {
    if (!config.sheetCsvUrl) return;

    try {
      const separator = config.sheetCsvUrl.includes("?") ? "&" : "?";
      const url = `${config.sheetCsvUrl}${separator}_t=${Date.now()}`;
      const response = await fetch(url, { cache: "no-store" });
      if (!response.ok) return;

      const csvText = await response.text();
      const rows = parseCsv(csvText);
      if (rows.length < 2) return;

      const headers = rows[0].map((h) => h.toLowerCase());
      const sheetItems = [];

      // Format A: Simple "Today" tab (Event Name in B1, Subtitle in B2, items starting at header row "Item")
      const itemHeaderRowIdx = rows.findIndex((r) => (r[0] || "").toLowerCase() === "item");
      if (itemHeaderRowIdx !== -1 && (rows[0][0] || "").toLowerCase() === "event name") {
        if (rows[0][1]) config.title = rows[0][1];
        if (rows[1] && (rows[1][0] || "").toLowerCase() === "subtitle" && rows[1][1]) {
          config.subtitle = rows[1][1];
        }

        const itemHeaders = rows[itemHeaderRowIdx].map((h) => h.toLowerCase());
        const colIdx = {
          name: itemHeaders.indexOf("item"),
          description: itemHeaders.indexOf("description"),
          price: itemHeaders.indexOf("price"),
          squareUrl: itemHeaders.findIndex((h) => h.includes("square")),
        };

        for (let i = itemHeaderRowIdx + 1; i < rows.length; i += 1) {
          const cols = rows[i];
          const name = cols[colIdx.name] || "";
          const rawPrice = ((colIdx.price >= 0 ? cols[colIdx.price] : "") || "").replace(/[^0-9.]/g, "");
          const price = parseFloat(rawPrice);
          if (!name || Number.isNaN(price)) continue;

          sheetItems.push({
            id: `sheet-${i}`,
            name,
            description: colIdx.description >= 0 ? cols[colIdx.description] || "" : "",
            price,
            squareUrl: colIdx.squareUrl >= 0 ? cols[colIdx.squareUrl] || "" : "",
          });
        }
      } else {
        // Format B: Single-table CSV (type, name, description, price, squareUrl, active)
        const idx = {
          type: headers.indexOf("type"),
          name: headers.indexOf("name"),
          description: headers.indexOf("description"),
          price: headers.indexOf("price"),
          squareUrl: headers.indexOf("squareurl"),
          active: headers.indexOf("active"),
        };

        for (let i = 1; i < rows.length; i += 1) {
          const cols = rows[i];
          const rowType = (cols[idx.type] || "").toLowerCase();
          const activeVal = idx.active >= 0 ? cols[idx.active] : "TRUE";

          if (!isTruthy(activeVal)) continue;

          if (rowType === "event") {
            if (cols[idx.name]) config.title = cols[idx.name];
            if (cols[idx.description]) config.subtitle = cols[idx.description];
          } else if (rowType === "item") {
            const name = cols[idx.name] || "";
            const rawPrice = (cols[idx.price] || "").replace(/[^0-9.]/g, "");
            const price = parseFloat(rawPrice);
            if (!name || Number.isNaN(price)) continue;

            sheetItems.push({
              id: `sheet-${i}`,
              name,
              description: idx.description >= 0 ? cols[idx.description] || "" : "",
              price,
              squareUrl: idx.squareUrl >= 0 ? cols[idx.squareUrl] || "" : "",
            });
          }
        }
      }

      if (sheetItems.length > 0) {
        config.items = sheetItems;
        selectedItem = null;
        quantity = 1;
      }
    } catch {
      // Fall back silently to config.js defaults
    } finally {
      applyHeaderText();
      renderItems();
      updateUI();
    }
  }

  function formatMoney(amount) {
    return `$${amount.toFixed(2)}`;
  }

  function formatItemPrice(price) {
    return Number.isInteger(price) ? `$${price}` : `$${price.toFixed(2)}`;
  }

  function getTotal() {
    return selectedItem ? selectedItem.price * quantity : 0;
  }

  function getOrderNote() {
    if (!selectedItem) return config.title;
    return `${quantity}x ${selectedItem.name} (${config.title})`;
  }

  function isMethodConfigured(method) {
    const p = config.payments || {};
    if (method === "cashApp") return Boolean(p.cashApp);
    if (method === "venmo") return Boolean(p.venmo);
    if (method === "paypal") return Boolean(p.paypal);
    if (method === "zelle") return Boolean(p.zelle && p.zelle.recipient);
    if (method === "square") {
      return selectedItem ? Boolean(selectedItem.squareUrl) : config.items.some((i) => i.squareUrl);
    }
    return false;
  }

  function renderItems() {
    itemListEl.innerHTML = "";
    config.items.forEach((item) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "item-card";
      btn.setAttribute("role", "radio");
      btn.setAttribute("aria-checked", selectedItem && selectedItem.id === item.id ? "true" : "false");

      btn.innerHTML = `
        <div>
          <div class="item-name"></div>
          <div class="item-desc"></div>
        </div>
        <div class="item-price"></div>
      `;
      btn.querySelector(".item-name").textContent = item.name;
      btn.querySelector(".item-desc").textContent = item.description;
      btn.querySelector(".item-price").textContent = formatItemPrice(item.price);

      btn.addEventListener("click", () => {
        selectedItem = item;
        updateUI();
      });

      itemListEl.appendChild(btn);
    });
  }

  function updateUI() {
    // Update selected state on cards
    const cards = itemListEl.querySelectorAll(".item-card");
    cards.forEach((card, index) => {
      const item = config.items[index];
      card.setAttribute("aria-checked", selectedItem && selectedItem.id === item.id ? "true" : "false");
    });

    qtyValueEl.textContent = String(quantity);
    qtyMinusBtn.disabled = quantity <= 1;

    const total = getTotal();
    totalAmountEl.textContent = formatMoney(total);

    if (selectedItem) {
      payHintEl.textContent = `Pay ${formatMoney(total)} for ${quantity}x ${selectedItem.name}:`;
    } else {
      payHintEl.textContent = "Choose an item above first.";
    }

    payButtons.forEach((btn) => {
      const method = btn.dataset.method;
      const configured = isMethodConfigured(method);
      btn.hidden = !configured;
      btn.disabled = !selectedItem || !configured;
    });
  }

  function handlePayment(method) {
    if (!selectedItem) return;

    const total = getTotal();
    const amountStr = Number.isInteger(total) ? String(total) : total.toFixed(2);
    const note = encodeURIComponent(getOrderNote());
    const p = config.payments;

    if (method === "cashApp") {
      const tag = p.cashApp.startsWith("$") ? p.cashApp : `$${p.cashApp}`;
      window.open(`https://cash.app/${encodeURIComponent(tag)}/${amountStr}`, "_blank", "noopener");
      return;
    }

    if (method === "venmo") {
      const handle = p.venmo.replace(/^@/, "");
      window.open(
        `https://venmo.com/${encodeURIComponent(handle)}?txn=pay&amount=${amountStr}&note=${note}`,
        "_blank",
        "noopener"
      );
      return;
    }

    if (method === "paypal") {
      window.open(`https://paypal.me/${encodeURIComponent(p.paypal)}/${amountStr}`, "_blank", "noopener");
      return;
    }

    if (method === "square") {
      if (selectedItem.squareUrl) {
        window.open(selectedItem.squareUrl, "_blank", "noopener");
      }
      return;
    }

    if (method === "zelle") {
      zelleAmountEl.textContent = formatMoney(total);
      zelleNameEl.textContent = p.zelle.name || config.title;
      zelleRecipientEl.textContent = p.zelle.recipient;
      zelleMemoEl.textContent = getOrderNote();
      zelleCopyBtn.textContent = "Copy";
      zelleModal.hidden = false;
    }
  }

  qtyMinusBtn.addEventListener("click", () => {
    if (quantity > 1) {
      quantity -= 1;
      updateUI();
    }
  });

  qtyPlusBtn.addEventListener("click", () => {
    quantity += 1;
    updateUI();
  });

  payButtons.forEach((btn) => {
    btn.addEventListener("click", () => handlePayment(btn.dataset.method));
  });

  zelleCloseBtn.addEventListener("click", () => {
    zelleModal.hidden = true;
  });

  zelleModal.addEventListener("click", (e) => {
    if (e.target === zelleModal) {
      zelleModal.hidden = true;
    }
  });

  zelleCopyBtn.addEventListener("click", async () => {
    const recipient = config.payments.zelle.recipient;
    try {
      await navigator.clipboard.writeText(recipient);
      zelleCopyBtn.textContent = "Copied!";
      setTimeout(() => {
        zelleCopyBtn.textContent = "Copy";
      }, 2000);
    } catch {
      zelleCopyBtn.textContent = "Copy failed";
    }
  });

  if (config.sheetCsvUrl) {
    showLoadingState();
    updateUI();
    loadFromGoogleSheet();
  } else {
    applyHeaderText();
    renderItems();
    updateUI();
  }

  if ("serviceWorker" in navigator) {
    const swVersion = encodeURIComponent(config.buildVersion || "1");
    navigator.serviceWorker.register(`./sw.js?v=${swVersion}`).catch(() => {});
    let refreshing = false;
    navigator.serviceWorker.addEventListener("controllerchange", () => {
      if (refreshing) return;
      refreshing = true;
      window.location.reload();
    });
  }
})();
