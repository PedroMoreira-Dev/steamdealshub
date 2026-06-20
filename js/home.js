// Página inicial - destaques
(async function () {
  const grid = document.getElementById("featured-grid");
  try {
    const data = await SDH.fetchDeals();
    const items = data.specials.slice(0, 8);
    if (!items.length) {
      grid.innerHTML = `<div class="empty">Nenhuma promoção encontrada no momento.</div>`;
      return;
    }
    grid.innerHTML = items.map(SDH.renderDealCard).join("");
    SDH.bindFavButtons(grid);
  } catch (e) {
    grid.innerHTML = `<div class="alert">Erro ao carregar promoções: ${SDH.escapeHtml(e.message)}.<br>Se estiver abrindo via file://, abra com um servidor local (ex.: <code>python3 -m http.server</code>).</div>`;
  }
})();
