/* MOMENT — collection page filtering + sorting */
(function () {
  "use strict";

  const M = window.MOMENT;

  function init() {
    const grid = document.querySelector("[data-product-grid]");
    if (!grid) return;

    const params = new URLSearchParams(window.location.search);
    const finish = params.get("finish");
    if (finish) {
      document.querySelectorAll("input[name='filter-category']").forEach(function (input) {
        input.checked = input.value === finish;
      });
    }

    const cards = M.products.map(function (product) {
      const price = M.productPrice(product);
      const card = document.createElement("article");
      card.className = "product-card";
      card.dataset.category = product.category;
      card.dataset.style = product.config.style;
      card.dataset.id = product.id;

      const tag = product.tag
        ? '<span class="tag">' + product.tag + "</span>"
        : "";

      card.innerHTML =
        '<a class="product-thumb" href="customize.html?id=' + product.id + '" aria-label="Customize the ' + product.name + '">' +
          '<img src="' + product.img + '" alt="' + product.name + " in " + M.MATERIALS[product.config.material].label + '">' +
          tag +
        "</a>" +
        '<div class="product-info">' +
          "<div>" +
            "<h3><a href=\"customize.html?id=" + product.id + "\">" + product.name + "</a></h3>" +
            '<p class="meta">' + M.metaFor(product) + "</p>" +
          "</div>" +
          '<span class="price">' + M.money(price) + "</span>" +
        "</div>";

      return card;
    });

    cards.forEach(function (card) {
      grid.appendChild(card);
    });

    const state = { categories: new Set(["wood", "metal", "acrylic"]), styles: new Set(["float", "classic", "deep"]) };

    function apply() {
      let visible = 0;
      cards.forEach(function (card) {
        const show =
          state.categories.has(card.dataset.category) &&
          state.styles.has(card.dataset.style);
        card.hidden = !show;
        if (show) visible += 1;
      });

      const result = document.querySelector("[data-result-count]");
      if (result) result.textContent = visible + (visible === 1 ? " frame" : " frames");

      const empty = document.querySelector("[data-empty-state]");
      if (empty) empty.hidden = visible !== 0;
    }

    document.querySelectorAll("input[name='filter-category']").forEach(function (input) {
      input.addEventListener("change", function () {
        if (input.checked) state.categories.add(input.value);
        else state.categories.delete(input.value);
        apply();
      });
    });

    document.querySelectorAll("input[name='filter-style']").forEach(function (input) {
      input.addEventListener("change", function () {
        if (input.checked) state.styles.add(input.value);
        else state.styles.delete(input.value);
        apply();
      });
    });

    const sort = document.querySelector("[data-sort]");
    if (sort) {
      sort.addEventListener("change", function () {
        const ordered = cards.slice();
        if (sort.value === "price-asc") {
          ordered.sort(function (a, b) { return M.productPrice(M.productById(a.dataset.id)) - M.productPrice(M.productById(b.dataset.id)); });
        } else if (sort.value === "price-desc") {
          ordered.sort(function (a, b) { return M.productPrice(M.productById(b.dataset.id)) - M.productPrice(M.productById(a.dataset.id)); });
        } else {
          ordered.sort(function (a, b) { return M.products.indexOf(M.productById(a.dataset.id)) - M.products.indexOf(M.productById(b.dataset.id)); });
        }
        ordered.forEach(function (card) { grid.appendChild(card); });
      });
    }

    document.querySelectorAll("input[name='filter-category']").forEach(function (input) {
      if (input.checked) state.categories.add(input.value);
      else state.categories.delete(input.value);
    });
    document.querySelectorAll("input[name='filter-style']").forEach(function (input) {
      if (input.checked) state.styles.add(input.value);
      else state.styles.delete(input.value);
    });

    const clear = document.querySelector("[data-clear-filters]");
    if (clear) {
      clear.addEventListener("click", function (event) {
        event.preventDefault();
        document.querySelectorAll("input[name='filter-category'], input[name='filter-style']").forEach(function (input) {
          input.checked = true;
        });
        apply();
      });
    }

    apply();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();