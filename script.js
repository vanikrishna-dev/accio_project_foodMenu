const JSON_URL =
  "https://storage.googleapis.com/acciojob-open-file-collections/appsmith-uploads/bb3807e9b0bc49958d39563eb1759406.json";
let allItems = [];

function log(msg, type = "info") {
  const el = document.getElementById("order-log");
  const now = new Date().toLocaleTimeString();
  const line = document.createElement("div");
  line.className = `log-line ${type}`;
  line.innerHTML = `<span class="time">[${now}]</span><span>${msg}</span>`;
  el.appendChild(line);
  el.scrollTop = el.scrollHeight;
}

function clearLog() {
  document.getElementById("order-log").innerHTML = "";
  log("Log cleared.", "info");
}

async function getMenu() {
  try {
    const res = await fetch(JSON_URL);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = await res.json();
    allItems = data;
    renderMenu(data);
  } catch (err) {
    document.getElementById("menu-grid").innerHTML =
      `<p style="color:var(--accent);padding:20px">Failed to load menu: ${err.message}</p>`;
  }
}

function renderMenu(items) {
  const grid = document.getElementById("menu-grid");
  if (!items.length) {
    grid.innerHTML =
      '<p style="color:var(--muted);padding:20px">No items found.</p>';
    return;
  }
  grid.innerHTML = items
    .map(
      (item, i) => `
      <div class="food-card" style="animation-delay:${i * 30}ms">
        <img src="${item.imgSrc}" alt="${item.name}" loading="lazy" onerror="this.src='https://via.placeholder.com/200x160/1e1e22/888?text=🍽'" />
        <div class="card-body">
          <div class="info">
            <h4>${item.name}</h4>
            <p>$${parseFloat(item.price).toFixed(2)}/-</p>
          </div>
          <button class="add-btn" title="Add to order">+</button>
        </div>
      </div>
    `,
    )
    .join("");
}

function filterMenu(q) {
  const filtered = allItems.filter((i) =>
    i.name.toLowerCase().includes(q.toLowerCase()),
  );
  renderMenu(filtered);
}

function TakeOrder() {
  return new Promise((resolve) => {
    setTimeout(() => {
      const burgers = allItems.filter((i) =>
        i.name.toLowerCase().includes("burger"),
      );
      const shuffled = burgers.sort(() => Math.random() - 0.5).slice(0, 3);
      const order = { items: shuffled };
      resolve(order);
    }, 2500);
  });
}

function orderPrep() {
  return new Promise((resolve) => {
    setTimeout(() => {
      resolve({ order_status: true, paid: false });
    }, 1500);
  });
}

function payOrder() {
  return new Promise((resolve) => {
    setTimeout(() => {
      resolve({ order_status: true, paid: true });
    }, 1000);
  });
}

function thankyouFnc() {
  document.getElementById("thankyou-modal").classList.add("active");
  log("🙏 Thank you for eating with us today!", "success");
}

function closeModal() {
  document.getElementById("thankyou-modal").classList.remove("active");
}

async function startOrderFlow() {
  const btn = document.getElementById("btn-order");
  btn.disabled = true;

  try {
    log("🛎 Waiter: Taking your order...", "info");
    const order = await TakeOrder();
    const names = order.items.map((i) => i.name).join(", ");
    log(`✅ Order received: ${names}`, "success");

    log("👨‍🍳 Chef: Preparing your order...", "info");
    const prep = await orderPrep();
    log(
      `✅ Order prepared. Status: ${prep.order_status}, Paid: ${prep.paid}`,
      "success",
    );

    log("💳 Cashier: Processing payment...", "info");
    const payment = await payOrder();
    log(
      `✅ Payment done. Status: ${payment.order_status}, Paid: ${payment.paid}`,
      "success",
    );

    if (payment.paid) {
      thankyouFnc();
    }
  } catch (err) {
    log(`❌ Error: ${err.message}`, "error");
  } finally {
    btn.disabled = false;
  }
}

window.addEventListener("DOMContentLoaded", getMenu);
