/* MOMENT — cart page rendering */
(function () {
  "use strict";

  const M = window.MOMENT;
  const C = window.MOMENT_CART;

  function money(n) {
    return M.money(n);
  }

  function esc(value) {
    return String(value)
      .replace(/&/g, "&amp;")
      .replace(/"/g, "&quot;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;");
  }

  function init() {
    const list = document.querySelector("[data-cart-list]");
    if (!list) return;

    const empty = document.querySelector("[data-cart-empty]");
    const content = document.querySelector("[data-cart-content]");
    const summary = document.querySelector("[data-summary]");

    function render() {
      const cart = C.getCart();

      if (!cart.length) {
        if (empty) empty.hidden = false;
        if (content) content.hidden = true;
        if (summary) summary.hidden = true;
        return;
      }

      if (empty) empty.hidden = true;
      if (content) content.hidden = false;
      if (summary) summary.hidden = false;

      list.innerHTML = cart.map(function (item) {
        const thumb = item.image
          ? '<img src="' + item.image + '" alt="">'
          : '<img src="' + item.img + '" alt="">';
        return (
          '<div class="cart-item" data-uid="' + esc(item.uid) + '">' +
            '<div class="cart-item__thumb">' + thumb + "</div>" +
            '<div class="cart-item__body">' +
              "<h3>" + item.name + "</h3>" +
              '<p class="cart-item__options">' + item.meta + "</p>" +
              '<div class="cart-item__qty">' +
                '<button type="button" data-decrease aria-label="Decrease quantity">−</button>' +
                "<span>" + item.qty + "</span>" +
                '<button type="button" data-increase aria-label="Increase quantity">+</button>' +
              "</div>" +
            "</div>" +
            '<div class="cart-item__right">' +
              '<span class="cart-item__price">' + money(item.price * item.qty) + "</span>" +
              '<button type="button" class="cart-item__remove" data-remove>Remove</button>' +
            "</div>" +
          "</div>"
        );
      }).join("");

      const t = C.totals(cart);
      const remaining = Math.max(0, M.SHIPPING.freeOver - t.subtotal);

      summary.innerHTML =
        '<h2>Your order</h2>' +
        '<div class="price-row"><span>Subtotal</span><span>' + money(t.subtotal) + "</span></div>" +
        '<div class="price-row"><span>Shipping</span><span>' + (t.shipping === 0 ? "Free" : money(t.shipping)) + "</span></div>" +
        '<div class="price-row price-row--total"><span>Total</span><span class="amount">' + money(t.total) + "</span></div>" +
        '<p class="summary-includes">Taxes and any duties will be calculated at checkout.</p>' +
        '<a class="btn btn--primary btn--block" href="checkout.html">Proceed to checkout</a>' +
        '<div class="summary-note">' +
          "<svg width=\"16\" height=\"16\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.6\" aria-hidden=\"true\"><path d=\"M12 3l7 4v5c0 4.5-3 8-7 9-4-1-7-4.5-7-9V7l7-4z\"/><path d=\"M9 12l2 2 4-4\"/></svg>" +
          (remaining > 0
            ? "Add " + money(remaining) + " more for free US shipping."
            : "You qualify for free US shipping.") +
        "</div>" +
        '<p class="summary-includes" style="margin-top:16px">Demo storefront — no payment is taken and nothing is shipped.</p>';
    }

    list.addEventListener("click", function (event) {
      const row = event.target.closest(".cart-item");
      if (!row) return;
      const uid = row.dataset.uid;

      if (event.target.closest("[data-increase]")) {
        const item = C.getCart().find(function (i) { return i.uid === uid; });
        if (item) C.setQty(uid, item.qty + 1);
        render();
      }

      if (event.target.closest("[data-decrease]")) {
        const item = C.getCart().find(function (i) { return i.uid === uid; });
        if (item) C.setQty(uid, item.qty - 1);
        render();
      }

      if (event.target.closest("[data-remove]")) {
        C.removeItem(uid);
        render();
      }
    });

    render();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();