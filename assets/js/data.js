/* 印象画框 — catalogue & pricing (single source of truth) */
(function () {
  "use strict";

  const SIZES = {
    "5x7": { label: "5 × 7 in", w: 5, h: 7, base: 49 },
    "8x10": { label: "8 × 10 in", w: 8, h: 10, base: 69 },
    "11x14": { label: "11 × 14 in", w: 11, h: 14, base: 99 },
    "16x20": { label: "16 × 20 in", w: 16, h: 20, base: 139 },
    "20x30": { label: "20 × 30 in", w: 20, h: 30, base: 199 }
  };

  // Frame book sizes (converted from the catalogue's centimetres to inches).
  function addSize(w, h, base) {
    const key = w.toFixed(1) + "x" + h.toFixed(1);
    SIZES[key] = { label: w + " × " + h + " in", w: w, h: h, base: base };
  }
  addSize(4.1, 2.6, 45);
  addSize(7.1, 2.4, 55);
  addSize(3.7, 2.8, 45);
  addSize(3.3, 1.8, 45);
  addSize(5.5, 2.8, 55);
  addSize(5.9, 2.0, 55);
  addSize(8.3, 2.2, 65);
  addSize(5.1, 2.0, 55);
  addSize(6.3, 2.8, 55);
  addSize(4.7, 2.1, 55);
  addSize(1.1, 2.4, 45);
  addSize(0.8, 1.6, 45);
  addSize(3.9, 1.2, 45);
  addSize(2.6, 1.4, 45);
  addSize(3.5, 1.9, 45);
  addSize(1.6, 1.6, 45);
  addSize(2.4, 1.4, 45);
  addSize(5.9, 15.7, 120);
  addSize(5.9, 13.8, 120);
  addSize(5.9, 13.0, 120);
  addSize(5.9, 19.7, 150);

  const MATERIALS = {
    oak: { label: "Solid oak", note: "Light oak, hand-smoothed", premium: 18, swatch: "oak" },
    walnut: { label: "Solid walnut", note: "Rich, dark chocolate tone", premium: 28, swatch: "walnut" },
    black: { label: "Black metal", note: "Powder-coated, matte finish", premium: 12, swatch: "black" },
    aluminum: { label: "Brushed aluminum", note: "Slim, modern, cool tone", premium: 15, swatch: "aluminum" },
    acrylic: { label: "Matte white acrylic", note: "Clean, contemporary look", premium: 8, swatch: "acrylic" }
  };

  const STYLES = {
    float: { label: "Float", note: "Edge-to-edge, no mat", premium: 0 },
    classic: { label: "Classic", note: "Mat + beveled moulding", premium: 15 },
    deep: { label: "Deep set", note: "Recessed, gallery depth", premium: 28 }
  };

  const MATS = {
    standard: { label: "Standard mat", note: "White mat, included", premium: 0 },
    wide: { label: "Wide mat", note: "Oat board, adds $18", premium: 18 },
    none: { label: "No mat", note: "Photo sits edge-to-edge", premium: 0 }
  };

  const GLASS = {
    standard: { label: "Clear acrylic", note: "Included", premium: 0 },
    nonreflect: { label: "Non-reflective acrylic", note: "Cuts glare, +$12", premium: 12 },
    glass: { label: "Real glass", note: "Weighted, +$15", premium: 15 }
  };

  const SHIPPING = { freeOver: 75, flat: 8 };

  function money(n) {
    return "$" + Number(n).toFixed(2);
  }

  function priceFor(cfg) {
    const size = SIZES[cfg.size] || SIZES["8x10"];
    const material = MATERIALS[cfg.material] || MATERIALS.oak;
    const style = STYLES[cfg.style] || STYLES.classic;
    const mat = MATS[cfg.mat] || MATS.standard;
    const glass = GLASS[cfg.glass] || GLASS.standard;

    let total = size.base + material.premium + style.premium + mat.premium + glass.premium;
    if (cfg.style === "float" && cfg.mat !== "none") {
      total += mat.premium;
    }
    return Math.round(total);
  }

  function catalogProduct(id, name, tag, img, size, material, style, featured) {
    const category = material === "aluminum" ? "metal" : material === "acrylic" ? "acrylic" : "wood";
    return {
      id: id,
      name: name,
      tag: tag || "",
      img: img,
      config: {
        style: style || "classic",
        material: material,
        size: size,
        mat: "standard",
        glass: "standard"
      },
      category: category,
      featured: !!featured
    };
  }

  const products = [
    catalogProduct("s01a-custom", "S-01-A Custom Frame", "Catalog", "assets/catalog/p04_00.jpeg", "4.1x2.6", "oak", "", true),
    catalogProduct("g4-slim", "G4 Slim Frame", "Modern", "assets/catalog/p04_03.jpeg", "7.1x2.4", "aluminum", "float", true),
    catalogProduct("sg02-oval", "SG02 Oval Frame", "", "assets/catalog/p05_00.jpeg", "3.7x2.8", "oak", "", true),
    catalogProduct("sg02-coffee", "SG02 Coffee Frame", "", "assets/catalog/p05_03.jpeg", "3.7x2.8", "oak", "", false),
    catalogProduct("b15-corner", "B15 Corner Frame", "", "assets/catalog/p06_00.jpeg", "3.3x1.8", "black", "", false),
    catalogProduct("g24-slim", "G24 Slim Frame", "", "assets/catalog/p06_03.jpeg", "5.5x2.8", "oak", "", false),
    catalogProduct("g6a-deep", "G6-A Deep Frame", "", "assets/catalog/p07_00.jpeg", "5.9x2.0", "black", "", false),
    catalogProduct("l4-long", "L-4 Long Frame", "Statement", "assets/catalog/p07_03.jpeg", "8.3x2.2", "aluminum", "float", false),
    catalogProduct("g11-narrow", "G11 Narrow Frame", "", "assets/catalog/p08_00.jpeg", "5.1x2.0", "oak", "", false),
    catalogProduct("h10-frame", "H-10 Frame", "", "assets/catalog/p08_03.jpeg", "6.3x2.8", "black", "", false),
    catalogProduct("l3-frame", "L-3 Frame", "", "assets/catalog/p09_00.jpeg", "4.7x2.1", "oak", "", false),
    catalogProduct("a51-frame", "A51 Frame", "", "assets/catalog/p09_03.jpeg", "4.7x2.1", "walnut", "", false),
    catalogProduct("t20-mini", "T20 Mini Frame", "Mini", "assets/catalog/p10_00.jpeg", "1.1x2.4", "acrylic", "float", false),
    catalogProduct("g1-mini", "G1 Mini Frame", "", "assets/catalog/p10_03.jpeg", "1.1x2.4", "acrylic", "float", false),
    catalogProduct("g24-mini", "G24 Mini Frame", "", "assets/catalog/p11_00.jpeg", "0.8x1.6", "oak", "", false),
    catalogProduct("b15-flower", "B15 Corner Flower Frame", "", "assets/catalog/p12_00.jpeg", "3.3x1.8", "black", "", false),
    catalogProduct("s30-frame", "S-30 Frame", "", "assets/catalog/p12_03.jpeg", "5.1x2.0", "oak", "", false),
    catalogProduct("c01-round", "C01 Round Frame", "", "assets/catalog/p13_00.jpeg", "2.6x1.4", "acrylic", "", false),
    catalogProduct("c02-round", "C02 Round Frame", "", "assets/catalog/p13_01.jpeg", "2.6x1.4", "acrylic", "", false),
    catalogProduct("c03-square", "C03 Square Frame", "", "assets/catalog/p13_02.jpeg", "3.5x1.9", "aluminum", "", false),
    catalogProduct("c04-square", "C04 Square Frame", "", "assets/catalog/p14_00.jpeg", "1.6x1.6", "acrylic", "", false),
    catalogProduct("s18-long", "S-18 Long Frame", "", "assets/catalog/p14_01.jpeg", "3.9x1.2", "aluminum", "float", false),
    catalogProduct("c05-round", "C05 Round Frame", "", "assets/catalog/p14_02.jpeg", "2.4x1.4", "acrylic", "", false),
    catalogProduct("a33-2-round", "A33-2 Round Frame", "Classic", "assets/catalog/p44_00.jpeg", "5.9x15.7", "walnut", "deep", true),
    catalogProduct("a43-frame", "A43 Frame", "", "assets/catalog/p45_00.jpeg", "5.9x15.7", "walnut", "", false),
    catalogProduct("s25-frame", "S-25 Frame", "", "assets/catalog/p46_00.jpeg", "5.9x13.8", "oak", "", true),
    catalogProduct("a33-1-bevel", "A33-1 Beveled Round Frame", "", "assets/catalog/p51_00.jpeg", "5.9x13.0", "walnut", "deep", true),
    catalogProduct("a33-5-bevel", "A33-5 Beveled Round Frame", "", "assets/catalog/p54_00.jpeg", "5.9x19.7", "walnut", "deep", false)
  ];

  function productById(id) {
    return products.find(function (p) { return p.id === id; });
  }

  function productPrice(p) {
    return priceFor(p.config);
  }

  function configLabel(cfg) {
    const size = SIZES[cfg.size] ? SIZES[cfg.size].label : "";
    const material = MATERIALS[cfg.material] ? MATERIALS[cfg.material].label : "";
    return material + " · " + size;
  }

  function metaFor(p) {
    const c = p.config;
    const material = MATERIALS[c.material] ? MATERIALS[c.material].label : "";
    return material + " · " + STYLES[c.style].label + " · " + SIZES[c.size].label;
  }

  window.MOMENT = {
    SIZES: SIZES,
    MATERIALS: MATERIALS,
    STYLES: STYLES,
    MATS: MATS,
    GLASS: GLASS,
    SHIPPING: SHIPPING,
    products: products,
    money: money,
    priceFor: priceFor,
    productById: productById,
    productPrice: productPrice,
    configLabel: configLabel,
    metaFor: metaFor
  };
})();