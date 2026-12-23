// Edit this list to change products. Add photos as images/<id>.jpg
const products = [
  ["af1","Nike","Air Force 1 '07","Sneakers",9695],
  ["samba","Adidas","Samba OG","Sneakers",10999],
  ["nb574","New Balance","574 Core","Sneakers",8999],
  ["suede","Puma","Suede Classic","Sneakers",6999],
  ["chuck70","Converse","Chuck 70","Sneakers",6499],
  ["oldskool","Vans","Old Skool","Sneakers",5999],
  ["timb6","Timberland","6-Inch Premium Boot","Boots",17999],
  ["dm1460","Dr. Martens","1460 Boot","Boots",16999],
  ["desert","Clarks","Desert Boot","Boots",9999],
  ["iron","Red Wing","Iron Ranger","Boots",32999],
  ["b585","Blundstone","585 Chelsea","Boots",18999],
  ["ugg","UGG","Classic Short II","Boots",16499]
].map(([id,brand,name,type,price]) => ({id,brand,name,type,price}));

const $ = s => document.querySelector(s);
const money = n => "₹" + n.toLocaleString("en-IN");
let filter = "All";
let cart = [];
try { cart = JSON.parse(localStorage.getItem("cart")) || []; } catch {}

function render() {
  const q = $("#search").value.trim().toLowerCase();
  const list = products.filter(p => (filter === "All" || p.type === filter) &&
    (p.brand + " " + p.name).toLowerCase().includes(q));
  const sort = $("#sort").value;
  if (sort) list.sort((a, b) => sort === "low" ? a.price - b.price : b.price - a.price);
  $("#grid").innerHTML = list.map(p => `
    <article class="card">
      <div class="pic"><img src="images/${p.id}.jpg" alt="${p.brand} ${p.name}" onerror="this.onerror=null;this.src='images/${p.id}.svg'"></div>
      <h3>${p.brand} ${p.name}</h3>
      <p>${money(p.price)}</p>
      <div class="row">
        <select id="size-${p.id}" aria-label="UK size">
          <option value="">UK size</option>
          ${[6,7,8,9,10,11].map(s => `<option>${s}</option>`).join("")}
        </select>
        <button class="btn" data-add="${p.id}">Add to cart</button>
      </div>
    </article>`).join("") || "<p>No shoes match. Try another name or choose All.</p>";
}

function drawCart() {
  try { localStorage.setItem("cart", JSON.stringify(cart)); } catch {}
  $("#count").textContent = cart.reduce((n, i) => n + i.qty, 0);
  $("#items").innerHTML = cart.map((i, x) => {
    const p = products.find(p => p.id === i.id);
    return `<div class="item"><span>${p.brand} ${p.name}, UK ${i.size}<br>${i.qty} × ${money(p.price)}</span>
      <button data-remove="${x}">Remove</button></div>`;
  }).join("") || "<p>Your cart is empty. Add a pair to get started.</p>";
  const total = cart.reduce((n, i) => n + i.qty * products.find(p => p.id === i.id).price, 0);
  $("#total").textContent = "Total: " + money(total);
  $("#checkout").hidden = !cart.length;
}

document.addEventListener("click", e => {
  const { add, remove, f } = e.target.dataset;
  if (add) {
    const select = $("#size-" + add);
    if (!select.value) { select.focus(); e.target.textContent = "Pick a size"; return; }
    const found = cart.find(i => i.id === add && i.size === select.value);
    found ? found.qty++ : cart.push({ id: add, size: select.value, qty: 1 });
    e.target.textContent = "Added";
    drawCart();
  }
  if (remove !== undefined) { cart.splice(+remove, 1); drawCart(); }
  if (f) {
    filter = f;
    document.querySelectorAll("#filters button").forEach(b => b.classList.toggle("on", b === e.target));
    render();
  }
});
$("#search").oninput = $("#sort").onchange = render;
$("#openCart").onclick = () => { $("#msg").textContent = ""; $("#cart").showModal(); };
$("#closeCart").onclick = () => $("#cart").close();
$("#checkout").onsubmit = e => {
  e.preventDefault();
  cart = []; e.target.reset(); drawCart();
  $("#msg").textContent = "Demo order placed. No payment was taken.";
};
render();
drawCart();
