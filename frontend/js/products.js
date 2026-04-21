let stockChart, trendChart;

async function loadProducts() {
  const res = await fetch(API + "/products");
  const result = await res.json();
const data = result.products;

  let table = document.getElementById("productTable");
  table.innerHTML = "";

  let total = data.length;
  let low = 0;
  let out = 0;
  let inStock = 0;

  if (data.length === 0) {
    table.innerHTML = `<tr><td colspan="5">No products</td></tr>`;
  }

  data.forEach((p, i) => {
    let status = "In Stock";
    let cls = "";

    if (p.quantity == 0) {
      status = "Out";
      cls = "badge low";
      out++;
    } else if (p.quantity < 5) {
      status = "Low";
      cls = "badge low";
      low++;
    } else {
      inStock++;
    }

    table.innerHTML += `
      <tr>
        <td>${i + 1}</td>
        <td>${p.name}</td>
        <td>${p.quantity}</td>
        <td class="${cls}">${status}</td>
        <td>
          <button onclick="editProduct('${p._id}','${p.name}',${p.quantity})">Edit</button>
          <button onclick="deleteProduct('${p._id}')">Delete</button>
        </td>
      </tr>
    `;
  });

  // Stats
  document.getElementById("totalProducts").innerText = total;
  document.getElementById("lowStock").innerText = low;
  document.getElementById("outStock").innerText = out;

  // Charts
  renderCharts(inStock, low, out, data);
}

async function addProduct() {
  const name = document.getElementById("name").value;
  const qty = document.getElementById("qty").value;

  if (!name || !qty) return alert("Fill all fields");

  await fetch(API + "/products", {
    method: "POST",
    headers: {"Content-Type": "application/json"},
    body: JSON.stringify({ name, quantity: qty })
  });

  loadProducts();
}

// ✏️ EDIT
function editProduct(id, name, qty) {
  const newName = prompt("Edit name:", name);
  const newQty = prompt("Edit quantity:", qty);

  if (!newName || !newQty) return;

  fetch(API + "/products/" + id, {
    method: "PUT",
    headers: {"Content-Type": "application/json"},
    body: JSON.stringify({ name: newName, quantity: newQty })
  }).then(loadProducts);
}

// 🗑️ DELETE
function deleteProduct(id) {
  if (!confirm("Delete this product?")) return;

  fetch(API + "/products/" + id, {
    method: "DELETE"
  }).then(loadProducts);
}

// 📊 CHARTS
function renderCharts(inStock, low, out, data) {

  // Destroy old charts
  if (stockChart) stockChart.destroy();
  if (trendChart) trendChart.destroy();

  // Stock Chart
  stockChart = new Chart(document.getElementById("stockChart"), {
    type: "doughnut",
    data: {
      labels: ["In Stock", "Low", "Out"],
      datasets: [{
        data: [inStock, low, out]
      }]
    }
  });

  // Trend Chart (dummy for now)
  trendChart = new Chart(document.getElementById("trendChart"), {
    type: "bar",
    data: {
      labels: data.map((_, i) => i + 1),
      datasets: [{
        label: "Products",
        data: data.map(p => p.quantity)
      }]
    }
  });
}

window.onload = loadProducts;