// Página de promoções com filtros
(async function () {
  const grid = document.getElementById("deals-grid");
  const searchEl = document.getElementById("f-search");
  const minDiscountEl = document.getElementById("f-discount");
  const sortEl = document.getElementById("f-sort");
  let all = [];

  function apply() {
    const q = (searchEl.value || "").toLowerCase().trim();
    const minD = Number(minDiscountEl.value || 0);
    const sort = sortEl.value;

    let list = all.filter((d) => {
      if (q && !d.name.toLowerCase().includes(q)) return false;
      if (d.discountPercent < minD) return false;
      return true;
    });

    switch (sort) {
      case "discount-desc": list.sort((a, b) => b.discountPercent - a.discountPercent); break;
      case "price-asc":     list.sort((a, b) => a.finalPrice - b.finalPrice); break;
      case "price-desc":    list.sort((a, b) => b.finalPrice - a.finalPrice); break;
      case "name-asc":      list.sort((a, b) => a.name.localeCompare(b.name)); break;
    }

    if (!list.length) {
      grid.innerHTML = `<div class="empty">Nenhuma promoção encontrada com esses filtros.</div>`;
      return;
    }
    grid.innerHTML = list.map(SDH.renderDealCard).join("");
    SDH.bindFavButtons(grid);
  }

  try {
    const data = await SDH.fetchDeals();
    // Combina specials + top sellers + new releases sem duplicar
    const seen = new Set();
    all = [...data.specials, ...data.topSellers, ...data.newReleases].filter((d) => {
      if (seen.has(d.id)) return false;
      seen.add(d.id);
      return true;
    });
    apply();
    [searchEl, minDiscountEl, sortEl].forEach((el) => el.addEventListener("input", apply));
  } catch (e) {
    grid.innerHTML = `<div class="alert">Erro ao carregar promoções: ${SDH.escapeHtml(e.message)}</div>`;
  }
})();
