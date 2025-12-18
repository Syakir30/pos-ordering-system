let cart = [];
let total = 0;

// COLLAPSIBLE MENU
document.querySelectorAll(".food-header").forEach(header => {
    header.addEventListener("click", () => {
        const content = header.nextElementSibling;
        const icon = header.querySelector(".toggle-icon");
        if (content.style.maxHeight) {
            content.style.maxHeight = null;
            icon.textContent = "+";
        } else {
            content.style.maxHeight = content.scrollHeight + "px";
            icon.textContent = "−";
        }
    });
});

// ADD TO CART / QUANTITY BUTTONS
document.addEventListener("click", function(e) {
    if (e.target.classList.contains("add-btn")) {
        const item = e.target.closest(".food-item");
        const name = item.dataset.name;
        const price = Number(item.dataset.price);

        const existing = cart.find(i => i.name === name);
        if (existing) {
            existing.qty += 1;
        } else {
            cart.push({ name, price, qty: 1 });
        }
        updateCart();
    }

    if (e.target.classList.contains("qty-plus")) {
        const index = Number(e.target.dataset.index);
        cart[index].qty += 1;
        updateCart();
    }

    if (e.target.classList.contains("qty-minus")) {
        const index = Number(e.target.dataset.index);
        cart[index].qty -= 1;
        if (cart[index].qty <= 0) cart.splice(index, 1);
        updateCart();
    }
});

// UPDATE CART UI
function updateCart() {
    const cartList = document.getElementById("cart");
    cartList.innerHTML = "";
    total = 0;

    cart.forEach((item, index) => {
        total += item.price * item.qty;
        const li = document.createElement("li");
        li.innerHTML = `
            ${item.name} - RM${item.price} x ${item.qty}
            <button class="qty-minus" data-index="${index}">−</button>
            <button class="qty-plus" data-index="${index}">+</button>
        `;
        cartList.appendChild(li);
    });

    document.getElementById("total").textContent = total;
}

// SUBMIT ORDER TO GOOGLE SHEETS
function submitOrder() {
    const customerName = document.getElementById("name").value;
    const phone = document.getElementById("phone").value;

    if (!customerName || !phone || cart.length === 0) {
        alert("Please fill name, phone and select food");
        return;
    }

    const orderData = {
        name: customerName,
        phone: phone,
        items: cart.map(i => Array(i.qty).fill(i.name).join(", ")).join(", "),
        total: total
    };

    fetch("https://script.google.com/macros/s/AKfycbwreQTQPv-qRnaOoMYSbEtQj1qJQcN21OQaShaGj24sXJvRVaxnxXNMeEfTLlQQrjI0Kw/exec", {
        method: "POST",
        body: JSON.stringify(orderData)
    })
    .then(response => response.json())
    .then(() => {
        alert("Order successful!");
        location.reload();
    })
    .catch(() => alert("Error sending order"));
}
