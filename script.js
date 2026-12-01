    (() => {
      "use strict";
      const products = [
        { id: "linen-shirt", name: "Easy Linen Shirt", category: "Tops", condition: "Brand New", price: 890, colors: ["Cream", "Sage"], sizes: ["S", "M", "L", "XL"], image: "photo-1598033129183-c4f50c736f10", note: "Lightweight · Relaxed fit" },
        { id: "denim-jacket", name: "Classic Denim Jacket", category: "Outerwear", condition: "Second Hand", price: 650, colors: ["Blue"], sizes: ["S", "M", "L"], image: "photo-1543076447-215ad9ba6923", note: "Pre-loved · Great condition" },
        { id: "everyday-dress", name: "Everyday Midi Dress", category: "Dresses", condition: "Brand New", price: 1290, colors: ["Black", "Olive"], sizes: ["S", "M", "L"], image: "photo-1539008835657-9e8e9680c956", note: "Easy to wear · Easy to love" },
        { id: "vintage-knit", name: "Vintage Knit Vest", category: "Tops", condition: "Second Hand", price: 420, colors: ["Brown"], sizes: ["S", "M", "L"], image: "photo-1618354691373-d851c5c3a990", note: "One of a kind · Pre-loved" },
        { id: "wide-leg-pants", name: "Everyday Wide-Leg Pants", category: "Bottoms", condition: "Brand New", price: 1090, colors: ["Black", "Cream"], sizes: ["S", "M", "L", "XL"], image: "photo-1594633312681-425c7b97ccd1", note: "A little room to move" },
        { id: "printed-blouse", name: "Printed Weekend Blouse", category: "Tops", condition: "Second Hand", price: 380, colors: ["Multi"], sizes: ["S", "M"], image: "photo-1581044777550-4cfa60707c03", note: "One of a kind · Pre-loved" },
        { id: "soft-cardigan", name: "Soft Days Cardigan", category: "Outerwear", condition: "Brand New", price: 1490, colors: ["Oat", "Blue"], sizes: ["S", "M", "L"], image: "photo-1576566588028-4147f3842f27", note: "Your new layering favorite" },
        { id: "cotton-tee", name: "Good Day Cotton Tee", category: "Tops", condition: "Brand New", price: 490, colors: ["White", "Green"], sizes: ["S", "M", "L", "XL"], image: "photo-1521572163474-6864f9cf17ab", note: "A good one for every day" },
        { id: "vintage-skirt", name: "Vintage Pleated Skirt", category: "Bottoms", condition: "Second Hand", price: 480, colors: ["Brown"], sizes: ["S", "M"], image: "photo-1583496661160-fb5886a0aaaa", note: "One of a kind · Pre-loved" },
        { id: "preloved-shirt", name: "Relaxed Poplin Shirt", category: "Tops", condition: "Second Hand", price: 350, colors: ["Blue"], sizes: ["M", "L"], image: "photo-1596755094514-f87e34085b2c", note: "Pre-loved · Great condition" },
        { id: "tailored-blazer", name: "Easy Tailored Blazer", category: "Outerwear", condition: "Brand New", price: 1890, colors: ["Charcoal", "Camel"], sizes: ["S", "M", "L"], image: "photo-1591047139829-d91aecb6caea", note: "A polished layer, made easy" },
        { id: "weekend-jeans", name: "Weekend Straight-Leg Jeans", category: "Bottoms", condition: "Brand New", price: 1190, colors: ["Denim Blue"], sizes: ["S", "M", "L", "XL"], image: "photo-1541099649105-f69ad21f3246", note: "Your new everyday pair" },
        { id: "preloved-knit", name: "Pre-Loved Cozy Knit", category: "Tops", condition: "Second Hand", price: 450, colors: ["Oat"], sizes: ["S", "M", "L"], image: "photo-1434389677669-e08b4cac3105", note: "One of a kind · Great condition" },
        { id: "soft-blouse", name: "Soft Day Blouse", category: "Tops", condition: "Brand New", price: 790, colors: ["Ivory", "Rose"], sizes: ["S", "M", "L"], image: "photo-1551488831-00ddcb6c6bd3", note: "An easy favorite for any day" }
      ];
      const money = value => new Intl.NumberFormat("en-PH", { style: "currency", currency: "PHP", maximumFractionDigits: 0 }).format(value);
      const imageUrl = id => `https://images.unsplash.com/${id}?auto=format&fit=crop&w=720&q=80`;
      const storage = {
        read(key, fallback) {
          try { const value = localStorage.getItem(key); return value ? JSON.parse(value) : fallback; }
          catch (error) { console.warn(`Could not read ${key} from local storage.`, error); return fallback; }
        },
        write(key, value) {
          try { localStorage.setItem(key, JSON.stringify(value)); return true; }
          catch (error) { console.error(`Could not save ${key} to local storage.`, error); notify("Your browser could not save this demo data. Please check available storage."); return false; }
        }
      };
      let cart = storage.read("rnd-cart", []);
      let orders = storage.read("rnd-orders", []);
      let toastTimer;
      const byId = id => document.getElementById(id);
      const grid = byId("product-grid");
      const cartDrawer = byId("cart-drawer");
      const backdrop = byId("drawer-backdrop");
      const filters = ["search", "category-filter", "size-filter", "color-filter", "condition-filter", "price-filter"].map(byId);

      function notify(message, error = false) {
        const toast = byId("toast");
        toast.textContent = message;
        toast.classList.toggle("error", error);
        toast.classList.add("show");
        window.clearTimeout(toastTimer);
        toastTimer = window.setTimeout(() => toast.classList.remove("show"), 3200);
      }
      function populateFilter(select, values) {
        [...new Set(values)].sort().forEach(value => {
          const option = document.createElement("option");
          option.value = value;
          option.textContent = value;
          select.append(option);
        });
      }
      populateFilter(byId("category-filter"), products.map(item => item.category));
      populateFilter(byId("size-filter"), products.flatMap(item => item.sizes));
      populateFilter(byId("color-filter"), products.flatMap(item => item.colors));

      function renderProducts() {
        const query = byId("search").value.trim().toLowerCase();
        const category = byId("category-filter").value;
        const size = byId("size-filter").value;
        const color = byId("color-filter").value;
        const condition = byId("condition-filter").value;
        const range = byId("price-filter").value;
        const [min, max] = range ? range.split("-").map(Number) : [0, Infinity];
        const visible = products.filter(item =>
          (!query || `${item.name} ${item.category} ${item.condition} ${item.colors.join(" ")}`.toLowerCase().includes(query)) &&
          (!category || item.category === category) &&
          (!size || item.sizes.includes(size)) &&
          (!color || item.colors.includes(color)) &&
          (!condition || item.condition === condition) &&
          item.price >= min && item.price < max
        );
        byId("result-count").textContent = `${visible.length} ${visible.length === 1 ? "piece" : "pieces"} to love`;
        grid.replaceChildren();
        if (!visible.length) {
          const empty = document.createElement("div");
          empty.className = "empty-results";
          empty.textContent = "No pieces match those filters. Try a different search or clear your filters.";
          grid.append(empty);
          return;
        }
        visible.forEach(item => {
          const card = document.createElement("article");
          card.className = "product-card";
          const badgeClass = item.condition === "Second Hand" ? "badge second-hand" : "badge";
          const sizeOptions = item.sizes.map(value => `<option value="${value}">${value}</option>`).join("");
          const colorOptions = item.colors.map(value => `<option value="${value}">${value}</option>`).join("");
          card.innerHTML = `<div class="product-photo"><img src="${imageUrl(item.image)}" alt="${item.name}" loading="lazy"><span class="${badgeClass}">${item.condition}</span></div>
            <div class="product-info"><div class="product-meta"><span>${item.category}</span><span>${item.colors.join(" · ")}</span></div>
            <h3>${item.name}</h3><div class="product-price">${money(item.price)}</div><p class="product-sub">${item.note}</p>
            <div class="product-controls"><select aria-label="Choose size for ${item.name}">${sizeOptions}</select><select aria-label="Choose color for ${item.name}">${colorOptions}</select>
            <button class="add-button" type="button" data-add="${item.id}">Add to bag +</button></div></div>`;
          grid.append(card);
        });
      }
      filters.forEach(control => control.addEventListener(control.id === "search" ? "input" : "change", renderProducts));
      byId("clear-filters").addEventListener("click", () => { filters.forEach(control => { control.value = ""; }); renderProducts(); });

      function saveCart() { storage.write("rnd-cart", cart); renderCart(); }
      function openCart() {
        cartDrawer.classList.add("open");
        backdrop.classList.add("open");
        cartDrawer.setAttribute("aria-hidden", "false");
        document.body.style.overflow = "hidden";
        byId("cart-close").focus();
      }
      function closeCart() {
        cartDrawer.classList.remove("open");
        backdrop.classList.remove("open");
        cartDrawer.setAttribute("aria-hidden", "true");
        document.body.style.overflow = "";
        byId("cart-open").focus();
      }
      byId("cart-open").addEventListener("click", openCart);
      byId("cart-close").addEventListener("click", closeCart);
      backdrop.addEventListener("click", closeCart);
      document.addEventListener("keydown", event => { if (event.key === "Escape" && cartDrawer.classList.contains("open")) closeCart(); });
      grid.addEventListener("click", event => {
        const button = event.target.closest("[data-add]");
        if (!button) return;
        const product = products.find(item => item.id === button.dataset.add);
        const controls = button.closest(".product-controls");
        const size = controls.querySelector("select:first-of-type").value;
        const color = controls.querySelector("select:last-of-type").value;
        const existing = cart.find(item => item.id === product.id && item.size === size && item.color === color);
        if (existing) existing.quantity += 1;
        else cart.push({ id: product.id, size, color, quantity: 1 });
        saveCart();
        notify(`${product.name} added to your bag.`);
      });

      function shippingFee() {
        return { "Metro Manila": 80, "Luzon": 120, "Visayas": 160, "Mindanao": 180 }[byId("shipping-area").value] ?? null;
      }
      function renderCart() {
        const container = byId("cart-items");
        container.replaceChildren();
        const validCart = cart.filter(line => products.some(item => item.id === line.id) && Number.isInteger(line.quantity) && line.quantity > 0);
        if (validCart.length !== cart.length) { cart = validCart; storage.write("rnd-cart", cart); }
        byId("cart-count").textContent = cart.reduce((sum, line) => sum + line.quantity, 0);
        if (!cart.length) {
          const empty = document.createElement("p");
          empty.className = "empty-cart";
          empty.textContent = "Your bag is waiting for something rare.";
          container.append(empty);
        } else {
          cart.forEach((line, index) => {
            const product = products.find(item => item.id === line.id);
            const row = document.createElement("div");
            row.className = "cart-item";
            row.innerHTML = `<img src="${imageUrl(product.image)}" alt=""><div><h3>${product.name}</h3><p>${line.color} · Size ${line.size}</p><div class="quantity"><button type="button" data-quantity="${index}" data-change="-1" aria-label="Decrease quantity">−</button><span>${line.quantity}</span><button type="button" data-quantity="${index}" data-change="1" aria-label="Increase quantity">+</button></div></div><div class="cart-item-price">${money(product.price * line.quantity)}<button class="remove-item" type="button" data-remove="${index}">Remove</button></div>`;
            container.append(row);
          });
        }
        const subtotal = cart.reduce((sum, line) => sum + products.find(item => item.id === line.id).price * line.quantity, 0);
        const fee = shippingFee();
        byId("subtotal").textContent = money(subtotal);
        byId("shipping-total").textContent = fee === null ? (cart.length ? "Choose area" : money(0)) : money(fee);
        byId("grand-total").textContent = money(subtotal + (fee || 0));
        byId("place-order").disabled = !cart.length;
      }
      byId("cart-items").addEventListener("click", event => {
        const quantity = event.target.closest("[data-quantity]");
        const remove = event.target.closest("[data-remove]");
        if (quantity) {
          const index = Number(quantity.dataset.quantity);
          cart[index].quantity += Number(quantity.dataset.change);
          if (cart[index].quantity <= 0) cart.splice(index, 1);
          saveCart();
        } else if (remove) {
          cart.splice(Number(remove.dataset.remove), 1);
          saveCart();
        }
      });
      byId("shipping-area").addEventListener("change", renderCart);
      byId("checkout-form").addEventListener("submit", event => {
        event.preventDefault();
        if (!cart.length) { notify("Add a piece to your bag before checking out.", true); return; }
        const form = event.currentTarget;
        if (!form.reportValidity()) return;
        const data = new FormData(form);
        const fee = shippingFee();
        if (fee === null) { notify("Choose a delivery area to calculate shipping.", true); return; }
        const subtotal = cart.reduce((sum, line) => sum + products.find(item => item.id === line.id).price * line.quantity, 0);
        const orderNumber = `RND-${Date.now().toString().slice(-6)}`;
        const order = { number: orderNumber, name: data.get("name"), email: data.get("email"), area: data.get("area"), address: data.get("address"), total: subtotal + fee, status: "Order received", createdAt: new Date().toISOString() };
        if (!storage.write("rnd-orders", [...orders, order])) return;
        orders.push(order);
        cart = [];
        storage.write("rnd-cart", cart);
        form.reset();
        renderCart();
        closeCart();
        byId("tracking-number").value = orderNumber;
        notify(`Demo order placed! Your order number is ${orderNumber}.`);
      });

      byId("tracker-form").addEventListener("submit", event => {
        event.preventDefault();
        const number = byId("tracking-number").value.trim().toUpperCase();
        const result = byId("tracker-result");
        const order = orders.find(item => item.number.toUpperCase() === number);
        result.classList.add("visible");
        if (order) {
          const date = new Date(order.createdAt).toLocaleDateString("en-PH", { year: "numeric", month: "long", day: "numeric" });
          result.innerHTML = `<strong>Order ${order.number} · ${order.status}</strong>Placed ${date}. Delivery area: ${order.area}. Total: ${money(order.total)}.<br><small>Demo tracking: your order has been received. The shop has not been notified.</small>`;
        } else {
          result.textContent = "We couldn't find that order number in this browser. Check the number and try again. Demo orders are saved only on the device where you placed them.";
        }
      });
      byId("menu-toggle").addEventListener("click", () => {
        const links = byId("nav-links");
        const expanded = byId("menu-toggle").getAttribute("aria-expanded") === "true";
        byId("menu-toggle").setAttribute("aria-expanded", String(!expanded));
        links.classList.toggle("open", !expanded);
      });
      byId("nav-links").addEventListener("click", event => {
        if (event.target.closest("a")) {
          byId("nav-links").classList.remove("open");
          byId("menu-toggle").setAttribute("aria-expanded", "false");
        }
      });
      byId("year").textContent = new Date().getFullYear();
      renderProducts();
      renderCart();
    })();
