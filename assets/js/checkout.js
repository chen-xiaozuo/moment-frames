/* MOMENT — demo checkout */
(function () {
  "use strict";

  const M = window.MOMENT;
  const C = window.MOMENT_CART;

  const $ = function (sel, root) {
    return (root || document).querySelector(sel);
  };

  const $$ = function (sel, root) {
    return Array.prototype.slice.call((root || document).querySelectorAll(sel));
  };

  function init() {
    const form = $("#checkoutForm");
    if (!form) return;

    const summary = $("#checkoutSummary");
    const success = $("#checkoutSuccess");
    const cart = C.getCart();

    if (!cart.length) {
      if (summary) {
        summary.innerHTML =
          "<h2>Your order</h2>" +
          '<p class="summary-includes">Your cart is empty. <a href="frames.html" style="color:var(--accent)">Browse frames</a> to build your custom order.</p>';
      }
      const submit = form.querySelector('button[type="submit"]');
      if (submit) submit.disabled = true;
      return;
    }

    function shippingCost(method, subtotal) {
      return method === "expedited" ? 15 : (subtotal >= M.SHIPPING.freeOver ? 0 : M.SHIPPING.flat);
    }

    function methodLabel(method) {
      return method === "expedited" ? "Expedited · 2 business days" : "Standard · 3–5 business days";
    }

    function renderSummary() {
      const subtotal = C.subtotal(cart);
      const method = form.querySelector('input[name="shipping"]:checked')?.value || "standard";
      const ship = shippingCost(method, subtotal);
      const total = subtotal + ship;

      let html = "<h2>Your order</h2>";
      cart.forEach(function (item) {
        html +=
          '<div class="price-row"><span>' + item.name + " × " + item.qty + "</span><span>" +
          M.money(item.price * item.qty) + "</span></div>";
      });
      html += '<div class="price-row"><span>Subtotal</span><span>' + M.money(subtotal) + "</span></div>";
      html += '<div class="price-row"><span>Shipping</span><span>' + (ship === 0 ? "Free" : M.money(ship)) + "</span></div>";
      html += '<div class="price-row price-row--total"><span>Total</span><span class="amount">' + M.money(total) + "</span></div>";
      html += '<p class="summary-includes">Taxes and any duties will be calculated at checkout.</p>';
      html += '<p class="summary-includes">Demo checkout — no card is charged and no order is placed.</p>';

      if (summary) summary.innerHTML = html;
    }

    form.querySelectorAll('input[name="shipping"]').forEach(function (input) {
      input.addEventListener("change", renderSummary);
    });

    // Light input formatting
    const cardNumber = $("#cardNumber");
    if (cardNumber) {
      cardNumber.addEventListener("input", function () {
        const digits = cardNumber.value.replace(/\D/g, "").slice(0, 19);
        cardNumber.value = digits.replace(/(\d{4})(?=\d)/g, "$1 ");
      });
    }

    const expiry = $("#expiry");
    if (expiry) {
      expiry.addEventListener("input", function () {
        let digits = expiry.value.replace(/\D/g, "").slice(0, 4);
        if (digits.length >= 3) digits = digits.slice(0, 2) + "/" + digits.slice(2);
        expiry.value = digits;
      });
    }

    const cvc = $("#cvc");
    if (cvc) cvc.addEventListener("input", function () {
      cvc.value = cvc.value.replace(/\D/g, "").slice(0, 4);
    });

    function setError(field, message) {
      if (!field) return;
      const wrap = field.closest(".field");
      if (!wrap) return;
      wrap.classList.toggle("has-error", Boolean(message));
      const err = wrap.querySelector(".field-error");
      if (err) err.textContent = message || "";
      if (message) field.setAttribute("aria-invalid", "true");
      else field.removeAttribute("aria-invalid");
    }

    function validate() {
      let firstInvalid = null;

      function check(field, condition, message) {
        if (!condition) {
          setError(field, message);
          if (!firstInvalid) firstInvalid = field;
        } else {
          setError(field, "");
        }
      }

      const required = function (field) {
        return field && field.value.trim() !== "";
      };

      check($("#firstName"), required($("#firstName")), "Enter your first name.");
      check($("#lastName"), required($("#lastName")), "Enter your last name.");
      check($("#email"), required($("#email")) && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test($("#email").value), "Enter a valid email address.");
      check($("#address"), required($("#address")), "Enter your street address.");
      check($("#city"), required($("#city")), "Enter your city.");
      check($("#region"), required($("#region")), "Enter your state or province.");
      check($("#postal"), required($("#postal")), "Enter your postal code.");
      check($("#country"), required($("#country")), "Choose a country.");

      check($("#cardName"), required($("#cardName")), "Enter the name on the card.");
      const digits = $("#cardNumber").value.replace(/\D/g, "");
      check($("#cardNumber"), digits.length >= 13 && digits.length <= 19 && luhn(digits), "Enter a valid card number.");

      const exp = $("#expiry").value;
      const expMatch = exp.match(/^(\d{2})\/(\d{2})$/);
      let expiryValid = false;
      if (expMatch) {
        const month = parseInt(expMatch[1], 10);
        const year = 2000 + parseInt(expMatch[2], 10);
        const now = new Date();
        expiryValid = month >= 1 && month <= 12 && new Date(year, month, 0) >= now;
      }
      check($("#expiry"), expiryValid, "Use the MM/YY format and a future date.");

      check($("#cvc"), /^\d{3,4}$/.test($("#cvc").value), "Enter the 3–4 digit CVC.");

      if (firstInvalid) {
        firstInvalid.focus();
        return false;
      }
      return true;
    }

    function luhn(value) {
      let sum = 0;
      let double = false;
      for (let i = value.length - 1; i >= 0; i--) {
        let digit = parseInt(value.charAt(i), 10);
        if (double) {
          digit *= 2;
          if (digit > 9) digit -= 9;
        }
        sum += digit;
        double = !double;
      }
      return sum % 10 === 0;
    }

    form.addEventListener("submit", function (event) {
      event.preventDefault();
      if (!validate()) {
        C.showToast("Please check the highlighted fields.");
        return;
      }

      const method = form.querySelector('input[name="shipping"]:checked').value;
      const subtotal = C.subtotal(cart);
      const total = subtotal + shippingCost(method, subtotal);
      const orderNumber = "MOM-" + Math.floor(100000 + Math.random() * 900000);

      const address = [
        $("#address").value.trim(),
        $("#city").value.trim() + ", " + $("#region").value.trim() + " " + $("#postal").value.trim(),
        $("#country").value
      ].join("\n");

      $("#orderDetails").innerHTML =
        "<div><dt>Order number</dt><dd>" + orderNumber + "</dd></div>" +
        "<div><dt>Delivery address</dt><dd>" + address.replace(/\n/g, "<br>") + "</dd></div>" +
        "<div><dt>Items</dt><dd>" + cart.reduce(function (sum, item) { return sum + item.qty; }, 0) + " item" + (cart.reduce(function (sum, item) { return sum + item.qty; }, 0) === 1 ? "" : "s") + "</dd></div>" +
        "<div><dt>Shipping</dt><dd>" + methodLabel(method) + "</dd></div>" +
        "<div><dt>Total</dt><dd>" + M.money(total) + "</dd></div>";

      $("#successEmail").textContent = $("#email").value.trim();

      form.hidden = true;
      if (success) success.hidden = false;
      success.setAttribute("tabindex", "-1");
      success.focus();

      C.clearCart();
      window.scrollTo({ top: 0, behavior: "smooth" });
    });

    renderSummary();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();