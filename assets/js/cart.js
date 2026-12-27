/* MOMENT — cart state (localStorage) */
(function () {
  "use strict";

  const KEY = "moment_cart_v1";
  const M = window.MOMENT;

  function readCart() {
    try {
      const raw = localStorage.getItem(KEY);
      if (!raw) return [];
      const parsed = JSON.parse(raw);
      if (!Array.isArray(parsed)) return [];
      return parsed
        .filter(function (item) {
          return item && item.uid && typeof item.price === "number";
        })
        .map(function (item) {
          return {
            uid: String(item.uid),
            name: String(item.name || "Custom frame"),
            meta: String(item.meta || ""),
            img: String(item.img || ""),
            image: item.image ? String(item.image) : "",
            price: Number(item.price) || 0,
            qty: Math.max(1, parseInt(item.qty, 10) || 1)
          };
        });
    } catch (err) {
      return [];
    }
  }

  function writeCart(cart) {
    try {
      localStorage.setItem(KEY, JSON.stringify(cart));
    } catch (err) {
      showToast("Your cart could not be saved in this browser. Try a smaller photo or a different browser.");
    }
  }

  function getCart() {
    return readCart();
  }

  function countItems(cart) {
    return (cart || getCart()).reduce(function (sum, item) { return sum + item.qty; }, 0);
  }

  function subtotal(cart) {
    return (cart || getCart()).reduce(function (sum, item) { return sum + item.price * item.qty; }, 0);
  }

  function shippingFor(amount) {
    if (amount <= 0) return 0;
    return amount >= M.SHIPPING.freeOver ? 0 : M.SHIPPING.flat;
  }

  function totals(cart) {
    const sub = subtotal(cart);
    const ship = shippingFor(sub);
    return { subtotal: sub, shipping: ship, total: sub + ship };
  }

  function addItem(payload) {
    const cart = readCart();
    const uid = payload.uid ||
      [payload.name, payload.meta, payload.image ? "photo" : ""].join("|");

    const existing = cart.find(function (item) { return item.uid === uid; });
    if (existing) {
      existing.qty += 1;
    } else {
      cart.push({
        uid: uid,
        name: payload.name || "Custom frame",
        meta: payload.meta || "",
        img: payload.img || "",
        image: payload.image || "",
        price: Number(payload.price) || 0,
        qty: 1
      });
    }
    writeCart(cart);
    updateBadges();
    return cart;
  }

  function setQty(uid, qty) {
    const cart = readCart();
    const item = cart.find(function (i) { return i.uid === uid; });
    if (!item) return cart;
    item.qty = Math.max(1, Math.min(99, parseInt(qty, 10) || 1));
    writeCart(cart);
    updateBadges();
    return cart;
  }

  function removeItem(uid) {
    const cart = readCart().filter(function (item) { return item.uid !== uid; });
    writeCart(cart);
    updateBadges();
    return cart;
  }

  function clearCart() {
    writeCart([]);
    updateBadges();
  }

  function updateBadges() {
    const count = countItems();
    document.querySelectorAll("[data-cart-count]").forEach(function (el) {
      el.textContent = count > 0 ? String(count) : "";
      el.setAttribute("aria-label", count > 0 ? count + " items in cart" : "Cart is empty");
    });
  }

  function showToast(message) {
    let toast = document.querySelector(".toast");
    if (!toast) {
      toast = document.createElement("div");
      toast.className = "toast";
      toast.setAttribute("role", "status");
      toast.setAttribute("aria-live", "polite");
      document.body.appendChild(toast);
    }
    toast.textContent = message;
    requestAnimationFrame(function () { toast.classList.add("is-visible"); });
    window.__momentToastTimer = window.setTimeout(function () {
      toast.classList.remove("is-visible");
    }, 3200);
  }

  document.addEventListener("DOMContentLoaded", updateBadges);

  window.MOMENT_CART = {
    KEY: KEY,
    getCart: getCart,
    addItem: addItem,
    setQty: setQty,
    removeItem: removeItem,
    clearCart: clearCart,
    countItems: countItems,
    subtotal: subtotal,
    shippingFor: shippingFor,
    totals: totals,
    updateBadges: updateBadges,
    showToast: showToast
  };
})();