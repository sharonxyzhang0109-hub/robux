const form = document.querySelector("#budgetForm");
const nameInput = document.querySelector("#kidName");
const budgetInput = document.querySelector("#budgetAmount");
const purchaseInput = document.querySelector("#purchaseAmount");
const noteInput = document.querySelector("#purchaseNote");
const resetButton = document.querySelector("#resetButton");

const budgetStat = document.querySelector("#budgetStat");
const spentStat = document.querySelector("#spentStat");
const leftStat = document.querySelector("#leftStat");
const meterMax = document.querySelector("#meterMax");
const meterFill = document.querySelector("#meterFill");
const spentBar = document.querySelector("#spentBar");
const leftBar = document.querySelector("#leftBar");
const statusTitle = document.querySelector("#statusTitle");
const statusText = document.querySelector("#statusText");
const statusIcon = document.querySelector("#statusIcon");
const dashboard = document.querySelector(".dashboard");
const historyList = document.querySelector("#historyList");

const STORAGE_KEY = "robux-budget-buddy";

let state = {
  name: "Emma",
  budget: 25,
  purchases: []
};

function money(value) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD"
  }).format(value);
}

function loadState() {
  const saved = localStorage.getItem(STORAGE_KEY);

  if (!saved) {
    return;
  }

  try {
    const parsed = JSON.parse(saved);
    state = {
      name: parsed.name || state.name,
      budget: Number(parsed.budget) || state.budget,
      purchases: Array.isArray(parsed.purchases) ? parsed.purchases : []
    };
  } catch {
    localStorage.removeItem(STORAGE_KEY);
  }
}

function saveState() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

function getSpent() {
  return state.purchases.reduce((total, purchase) => total + purchase.amount, 0);
}

function updateStatus(spent, budget) {
  const usedPercent = budget > 0 ? spent / budget : 0;
  dashboard.classList.remove("is-warning", "is-over");

  if (usedPercent >= 1) {
    dashboard.classList.add("is-over");
    statusIcon.textContent = "!";
    statusTitle.textContent = "Stop for now";
    statusText.textContent = `${state.name}, this is over the budget. Wait before buying more Robux.`;
    return;
  }

  if (usedPercent >= 0.75) {
    dashboard.classList.add("is-warning");
    statusIcon.textContent = "?";
    statusTitle.textContent = "Slow down";
    statusText.textContent = `${state.name}, most of the budget is used. Ask first and think it over.`;
    return;
  }

  statusIcon.textContent = "✓";
  statusTitle.textContent = "Looks okay";
  statusText.textContent = `${state.name}, this plan still has room for Robux spending.`;
}

function renderHistory() {
  historyList.innerHTML = "";

  if (state.purchases.length === 0) {
    const empty = document.createElement("li");
    empty.className = "empty-state";
    empty.textContent = "No purchases yet. Add one above when Robux money is spent.";
    historyList.append(empty);
    return;
  }

  state.purchases.slice().reverse().forEach((purchase) => {
    const item = document.createElement("li");
    const detail = document.createElement("div");
    const title = document.createElement("strong");
    const date = document.createElement("span");
    const amount = document.createElement("strong");

    title.textContent = purchase.note || "Robux purchase";
    date.textContent = purchase.date;
    amount.textContent = money(purchase.amount);

    detail.append(title, date);
    item.append(detail, amount);
    historyList.append(item);
  });
}

function render() {
  const budget = Math.max(1, Number(state.budget) || 1);
  const spent = getSpent();
  const left = Math.max(0, budget - spent);
  const usedPercent = Math.min(100, (spent / budget) * 100);
  const leftPercent = Math.max(0, 100 - usedPercent);

  nameInput.value = state.name;
  budgetInput.value = budget;
  budgetStat.textContent = money(budget);
  spentStat.textContent = money(spent);
  leftStat.textContent = money(left);
  meterMax.textContent = money(budget);
  meterFill.style.width = `${usedPercent}%`;
  spentBar.style.height = `${Math.max(12, usedPercent)}%`;
  leftBar.style.height = `${Math.max(12, leftPercent)}%`;
  spentBar.title = `Spent: ${money(spent)}`;
  leftBar.title = `Left: ${money(left)}`;

  updateStatus(spent, budget);
  renderHistory();
}

form.addEventListener("submit", (event) => {
  event.preventDefault();

  const amount = Number(purchaseInput.value);
  const budget = Number(budgetInput.value);

  if (!amount || amount <= 0) {
    purchaseInput.focus();
    return;
  }

  state.name = nameInput.value;
  state.budget = budget > 0 ? budget : 1;
  state.purchases.push({
    amount,
    note: noteInput.value.trim(),
    date: new Date().toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric"
    })
  });

  purchaseInput.value = "";
  noteInput.value = "";
  saveState();
  render();
});

nameInput.addEventListener("change", () => {
  state.name = nameInput.value;
  saveState();
  render();
});

budgetInput.addEventListener("input", () => {
  state.budget = Number(budgetInput.value) || 1;
  saveState();
  render();
});

resetButton.addEventListener("click", () => {
  state = {
    name: nameInput.value,
    budget: Number(budgetInput.value) || 25,
    purchases: []
  };
  saveState();
  render();
});

loadState();
render();
