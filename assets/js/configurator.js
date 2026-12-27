/* MOMENT — custom frame configurator */
(function () {
  "use strict";

  const M = window.MOMENT;
  const C = window.MOMENT_CART;
  const DEFAULT_IMG = "assets/img/wood.jpg";

  const params = new URLSearchParams(window.location.search);
  const preset = params.get("id") ? M.productById(params.get("id")) : null;

  const state = {
    style: preset ? preset.config.style : "classic",
    material: preset ? preset.config.material : "oak",
    size: preset ? preset.config.size : "8x10",
    mat: preset ? preset.config.mat : "standard",
    glass: preset ? preset.config.glass : "standard",
    image: preset ? preset.img : DEFAULT_IMG,
    imageName: preset ? "Product photo" : ""
  };

  const $ = function (sel, root) {
    return (root || document).querySelector(sel);
  };

  const $$ = function (sel, root) {
    return Array.prototype.slice.call((root || document).querySelectorAll(sel));
  };

  const els = {
    frame: $(".preview-frame"),
    mat: $(".preview-mat"),
    img: $(".preview-photo"),
    dzPreview: $("#dzPreview"),
    dzName: $("#dzName"),
    fileInput: $("#fileInput"),
    chooseBtn: $("#chooseBtn"),
    removeBtn: $("#removeBtn"),
    dropzone: $("#dropzone"),
    priceTotal: $("#priceTotal"),
    priceBig: $("#priceBig"),
    breakdown: $("#priceBreakdown"),
    sizeSelect: $("#sizeSelect"),
    addBtn: $("#addBtn"),
    form: $("#configForm")
  };

  function currentConfig() {
    return {
      style: state.style,
      material: state.material,
      size: state.size,
      mat: state.style === "float" ? "none" : state.mat,
      glass: state.glass
    };
  }

  function syncRadios() {
    $$("input[name='style']").forEach(function (input) {
      input.checked = input.value === state.style;
    });
    $$("input[name='material']").forEach(function (input) {
      input.checked = input.value === state.material;
    });
    $$("input[name='size']").forEach(function (input) {
      input.checked = input.value === state.size;
    });
    if (els.sizeSelect) els.sizeSelect.value = state.size;
    $$("input[name='mat']").forEach(function (input) {
      input.checked = input.value === (state.style === "float" ? "none" : state.mat);
    });
    $$("input[name='glass']").forEach(function (input) {
      input.checked = input.value === state.glass;
    });

    $$(".option").forEach(function (option) {
      const input = option.querySelector("input");
      if (input) option.setAttribute("aria-pressed", input.checked ? "true" : "false");
    });

    const matGroup = $("#matGroup");
    if (matGroup) {
      const isFloat = state.style === "float";
      matGroup.querySelectorAll(".option").forEach(function (option) {
        option.classList.toggle("is-disabled", isFloat);
        const input = option.querySelector("input");
        if (input) input.disabled = isFloat;
      });
      matGroup.setAttribute("aria-disabled", isFloat ? "true" : "false");
    }
  }

  function renderPreview() {
    if (!els.frame) return;
    els.frame.setAttribute("data-style", state.style);
    const mat = state.style === "float" ? "none" : state.mat;
    els.mat.setAttribute("data-mat", mat);
    els.img.src = state.image;
    els.img.alt = "Preview of your photo in the frame";

    const size = M.SIZES[state.size];
    if (size && els.img) els.img.style.aspectRatio = size.w + " / " + size.h;
    if (size && els.frame) {
      const ratio = size.w / size.h;
      const maxW = 340;
      const maxH = 520;
      let width = maxW;
      if (width / ratio > maxH) width = maxH * ratio;
      els.frame.style.width = Math.round(width) + "px";
      els.frame.style.maxWidth = "100%";
    }
  }

  function renderBreakdown() {
    if (!els.breakdown) return;
    const cfg = currentConfig();
    const size = M.SIZES[cfg.size];
    const material = M.MATERIALS[cfg.material];
    const style = M.STYLES[cfg.style];
    const mat = M.MATS[cfg.mat];
    const glass = M.GLASS[cfg.glass];

    const rows = [
      ["Frame base — " + size.label, size.base],
      [material.label + " finish", material.premium],
      [style.label + " style", style.premium],
      [mat.label, mat.premium],
      [glass.label + " glazing", glass.premium]
    ];

    let html = "";
    rows.forEach(function (row) {
      html += '<div class="price-row"><span>' + row[0] + '</span><span>' + M.money(row[1]) + "</span></div>";
    });

    const sub = M.priceFor(cfg);
    const ship = C.shippingFor(sub);
    html += '<div class="price-row price-row--total"><span>Estimated total</span><span class="amount">' + M.money(sub) + "</span></div>";
    html += '<div class="price-row"><span>Shipping</span><span>' + (ship === 0 ? "Free" : M.money(ship)) + "</span></div>";
    html += '<div class="price-note">Final total is confirmed at checkout. Shipping is free on US orders over $75.</div>';

    els.breakdown.innerHTML = html;
    if (els.priceTotal) els.priceTotal.textContent = M.money(sub);
    if (els.priceBig) els.priceBig.innerHTML = M.money(sub) + "<small>Estimated total</small>";
  }

  function update() {
    syncRadios();
    renderPreview();
    renderBreakdown();
  }

  function initSizeSelect() {
    if (!els.sizeSelect) return;
    const sizes = Object.keys(M.SIZES).map(function (key) {
      return { key: key, label: M.SIZES[key].label, w: M.SIZES[key].w, h: M.SIZES[key].h };
    });
    sizes.sort(function (a, b) {
      const am = Math.max(a.w, a.h);
      const bm = Math.max(b.w, b.h);
      return am - bm || a.w - b.w;
    });
    els.sizeSelect.innerHTML = sizes.map(function (s) {
      return '<option value="' + s.key + '">' + s.label + "</option>";
    }).join("");
    if (M.SIZES[state.size]) els.sizeSelect.value = state.size;
  }

  function setImage(dataUrl, name) {
    state.image = dataUrl;
    state.imageName = name || "";
    const img = els.dzPreview.querySelector("img");
    if (img) {
      img.src = dataUrl;
    } else {
      els.dzPreview.innerHTML = "<img src=\"" + dataUrl + "\" alt=\"Selected photo\">";
    }
    els.dzName.textContent = name ? name : "Photo added";
    if (els.removeBtn) els.removeBtn.hidden = false;
    renderPreview();
  }

  function resetImage() {
    state.image = preset ? preset.img : DEFAULT_IMG;
    state.imageName = "";
    const img = els.dzPreview.querySelector("img");
    if (img) {
      img.src = state.image;
    } else {
      els.dzPreview.innerHTML = "<img src=\"" + state.image + "\" alt=\"Product photo\">";
    }
    els.dzName.textContent = "Upload a JPG or PNG. This stays in your browser.";
    if (els.removeBtn) els.removeBtn.hidden = true;
    renderPreview();
  }

  function compressImage(dataUrl, callback) {
    const img = new Image();
    img.onload = function () {
      try {
        const max = 1400;
        const scale = Math.min(1, max / Math.max(img.width, img.height));
        const w = Math.max(1, Math.round(img.width * scale));
        const h = Math.max(1, Math.round(img.height * scale));
        const canvas = document.createElement("canvas");
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext("2d");
        ctx.fillStyle = "#ffffff";
        ctx.fillRect(0, 0, w, h);
        ctx.drawImage(img, 0, 0, w, h);
        callback(canvas.toDataURL("image/jpeg", 0.82));
      } catch (err) {
        callback(dataUrl);
      }
    };
    img.onerror = function () {
      callback(dataUrl);
    };
    img.src = dataUrl;
  }

  function handleFile(file) {
    if (!file) return;
    if (file.type && file.type.indexOf("image/") !== 0) {
      C.showToast("Please choose an image file — JPG, PNG, or WebP.");
      return;
    }
    if (file.size > 15 * 1024 * 1024) {
      C.showToast("That image is too large. Please use one under 15 MB.");
      return;
    }
    const reader = new FileReader();
    reader.onload = function () {
      compressImage(String(reader.result), function (dataUrl) {
        setImage(dataUrl, file.name);
        C.showToast("Photo added to your preview.");
      });
    };
    reader.onerror = function () {
      C.showToast("That file could not be read. Please try another image.");
    };
    reader.readAsDataURL(file);
  }

  function bind() {
    $$("input[name='style']").forEach(function (input) {
      input.addEventListener("change", function () {
        if (input.checked) {
          state.style = input.value;
          if (state.style === "float") state.mat = "none";
          else if (state.mat === "none") state.mat = "standard";
          update();
        }
      });
    });

    $$("input[name='material']").forEach(function (input) {
      input.addEventListener("change", function () {
        if (input.checked) {
          state.material = input.value;
          update();
        }
      });
    });

    $$("input[name='size']").forEach(function (input) {
      input.addEventListener("change", function () {
        if (input.checked) {
          state.size = input.value;
          update();
        }
      });
    });

    if (els.sizeSelect) {
      els.sizeSelect.addEventListener("change", function () {
        state.size = els.sizeSelect.value;
        update();
      });
    }

    $$("input[name='mat']").forEach(function (input) {
      input.addEventListener("change", function () {
        if (input.checked) {
          state.mat = input.value;
          update();
        }
      });
    });

    $$("input[name='glass']").forEach(function (input) {
      input.addEventListener("change", function () {
        if (input.checked) {
          state.glass = input.value;
          update();
        }
      });
    });

    if (els.chooseBtn) {
      els.chooseBtn.addEventListener("click", function () {
        if (els.fileInput) els.fileInput.click();
      });
    }

    if (els.fileInput) {
      els.fileInput.addEventListener("change", function () {
        handleFile(els.fileInput.files && els.fileInput.files[0]);
        els.fileInput.value = "";
      });
    }

    if (els.removeBtn) {
      els.removeBtn.addEventListener("click", resetImage);
    }

    if (els.dropzone) {
      els.dropzone.addEventListener("click", function (event) {
        if (event.target.closest("button, a")) return;
        if (els.fileInput) els.fileInput.click();
      });

      ["dragenter", "dragover"].forEach(function (type) {
        els.dropzone.addEventListener(type, function (event) {
          event.preventDefault();
          els.dropzone.classList.add("is-dragover");
        });
      });

      ["dragleave", "drop"].forEach(function (type) {
        els.dropzone.addEventListener(type, function (event) {
          event.preventDefault();
          if (type === "dragleave" && els.dropzone.contains(event.relatedTarget)) return;
          els.dropzone.classList.remove("is-dragover");
        });
      });

      els.dropzone.addEventListener("drop", function (event) {
        const file = event.dataTransfer && event.dataTransfer.files && event.dataTransfer.files[0];
        handleFile(file);
      });
    }

    if (els.addBtn) {
      els.addBtn.addEventListener("click", function () {
        const cfg = currentConfig();
        const price = M.priceFor(cfg);
        const size = M.SIZES[cfg.size];
        const material = M.MATERIALS[cfg.material];
        const style = M.STYLES[cfg.style];
        const mat = M.MATS[cfg.mat];
        const glass = M.GLASS[cfg.glass];

        let meta = material.label + " · " + style.label;
        if (cfg.style !== "float") meta += " · " + mat.label.toLowerCase();
        meta += " · " + size.label;
        meta += " · " + glass.label;

        const presetConfig = preset ? Object.assign({}, preset.config, { mat: preset.config.style === "float" ? "none" : preset.config.mat }) : null;
        const unchanged = preset && JSON.stringify(presetConfig) === JSON.stringify(cfg);
        const baseName = unchanged ? preset.name : "Custom frame";
        const item = C.addItem({
          uid: "custom|" + JSON.stringify(cfg) + "|" + (state.image ? "photo" : ""),
          name: baseName,
          meta: meta,
          img: preset ? preset.img : DEFAULT_IMG,
          image: state.image,
          price: price
        });

        const count = item.reduce(function (sum, i) { return sum + i.qty; }, 0);
        C.showToast("Added to cart · " + count + " item" + (count === 1 ? "" : "s"));
      });
    }
  }

  function boot() {
    initSizeSelect();
    bind();

    // Deep-link from the collection: /customize.html?id=product-id
    if (preset) {
      const paramsMat = params.get("mat");
      if (paramsMat && M.MATS[paramsMat]) state.mat = paramsMat;
      const paramsGlass = params.get("glass");
      if (paramsGlass && M.GLASS[paramsGlass]) state.glass = paramsGlass;
    }
    update();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot);
  } else {
    boot();
  }
})();