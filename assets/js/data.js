/* MOMENT — catalogue & pricing (single source of truth) */
(function () {
  "use strict";

  const SIZES = {
    "5x7": { label: "5 × 7 in", base: 49 },
    "8x10": { label: "8 × 10 in", base: 69 },
    "11x14": { label: "11 × 14 in", base: 99 },
    "16x20": { label: "16 × 20 in", base: 139 },
    "20x30": { label: "20 × 30 in", base: 199 }
  };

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

  const products = [
    {
      id: "oak-float-8x10",
      name: "Oak Float Frame",
      tag: "Best seller",
      img: "assets/img/wood.jpg",
      config: { style: "float", material: "oak", size: "8x10", mat: "none", glass: "standard" },
      category: "wood"
    },
    {
      id: "walnut-gallery-11x14",
      name: "Walnut Gallery Frame",
      tag: "Classic",
      img: "assets/img/forest.jpg",
      config: { style: "classic", material: "walnut", size: "11x14", mat: "standard", glass: "standard" },
      category: "wood"
    },
    {
      id: "aluminum-float-16x20",
      name: "Brushed Aluminum Float",
      tag: "Modern",
      img: "assets/img/metal.jpg",
      config: { style: "float", material: "aluminum", size: "16x20", mat: "none", glass: "standard" },
      category: "metal"
    },
    {
      id: "black-classic-5x7",
      name: "Black Metal Classic",
      tag: "",
      img: "assets/img/acrylic.jpg",
      config: { style: "classic", material: "black", size: "5x7", mat: "standard", glass: "standard" },
      category: "metal"
    },
    {
      id: "white-acrylic-8x10",
      name: "Matte White Acrylic",
      tag: "Minimal",
      img: "assets/img/portrait.jpg",
      config: { style: "float", material: "acrylic", size: "8x10", mat: "none", glass: "standard" },
      category: "acrylic"
    },
    {
      id: "oak-wide-16x20",
      name: "Oak Wide Mat",
      tag: "Most loved",
      img: "assets/img/landscape.jpg",
      config: { style: "classic", material: "oak", size: "16x20", mat: "wide", glass: "standard" },
      category: "wood"
    },
    {
      id: "walnut-slim-11x14",
      name: "Walnut Slim Float",
      tag: "",
      img: "assets/img/wood.jpg",
      config: { style: "float", material: "walnut", size: "11x14", mat: "none", glass: "standard" },
      category: "wood"
    },
    {
      id: "aluminum-gallery-16x20",
      name: "Aluminum Gallery Frame",
      tag: "",
      img: "assets/img/hero.jpg",
      config: { style: "classic", material: "aluminum", size: "16x20", mat: "standard", glass: "standard" },
      category: "metal"
    },
    {
      id: "oak-classic-5x7",
      name: "Oak Classic",
      tag: "Gift",
      img: "assets/img/people.jpg",
      config: { style: "classic", material: "oak", size: "5x7", mat: "standard", glass: "standard" },
      category: "wood"
    }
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