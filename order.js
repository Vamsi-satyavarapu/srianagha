const user = JSON.parse(localStorage.getItem("user"));
const table = document.getElementById("orders-list");

if (!user || !user.id) {
  if(table) table.innerHTML = "<tr><td colspan='3'>Please login first</td></tr>";
} else {
  loadOrders();
  setInterval(loadOrders, 5000); // Or removed since it's local. Maybe keep it if Admin updates status.
}

function loadOrders() {
  if(!table) return;

  try {
    let allOrders = JSON.parse(localStorage.getItem('orders_table')) || [];
    const orders = allOrders.filter(o => o.user_id === user.id);

    // Sort by newest first
    orders.sort((a,b) => new Date(b.created_at) - new Date(a.created_at));

    table.innerHTML = "";

    if (orders.length === 0) {
      table.innerHTML = "<tr><td colspan='3'>No Orders Yet</td></tr>";
      return;
    }

    orders.forEach(order => {
      table.innerHTML += getOrderHTML(order);
      setTimeout(() => updateTracking(order.status || 'Order Placed', order.order_id), 50);
    });

  } catch (err) {
    console.error("Local Storage Error:", err);
    table.innerHTML = "<tr><td colspan='3'>Error loading orders</td></tr>";
  }
}

/* Separate HTML generator */
function getOrderHTML(order) {
  return `
    <tr>
      <td>${order.order_id}</td>
      <td>₹${order.total_amount}</td>
      <td>${order.status || 'Order Placed'}</td>
    </tr>

    <tr>
      <td colspan="3">
        <div class="tracking-container">

          <img src="https://cdn-icons-png.flaticon.com/512/2554/2554978.png"
               class="truck"
               id="truck-${order.order_id}">

          <div class="tracking-steps">
            ${getStep("Order Placed", 1, order.order_id)}
            ${getStep("Packing", 2, order.order_id)}
            ${getStep("Out for Delivery", 3, order.order_id)}
            ${getStep("Delivered", 4, order.order_id)}
          </div>

        </div>
      </td>
    </tr>
  `;
}

/* Reusable step */
function getStep(text, num, id) {
  return `
    <div class="step" id="step${num}-${id}">
      <div class="dot"></div>
      <p>${text}</p>
    </div>
  `;
}

/* Tracking logic */
function updateTracking(status, id) {
  const steps = [1,2,3,4].map(i => document.getElementById(`step${i}-${id}`));
  const truck = document.getElementById(`truck-${id}`);

  steps.forEach(s => s && s.classList.remove("active"));

  if(!truck) return;

  const positions = {
    "Order Placed": 10,
    "Packing": 35,
    "Out for Delivery": 65,
    "Delivered": 90
  };

  const index = Object.keys(positions).indexOf(status);

  if (index >= 0) {
    for (let i = 0; i <= index; i++) {
      steps[i]?.classList.add("active");
    }
    truck.style.left = positions[status] + "%";
  }
}