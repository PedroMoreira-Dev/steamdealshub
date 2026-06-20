// Página de favoritos
(async function () {
  const grid = document.getElementById("fav-grid");
  const empty = document.getElementById("fav-empty");

  async function render() {
    const favs = SDH.getFavorites();
    if (!favs.length) {
      grid.innerHTML = "";
      empty.style.display = "block";
      return;
    }
    empty.style.display = "none";
    grid.innerHTML = `<div class="loading"><div class="spinner"></div>Carregando favoritos...</div>`;
    try {
      const results = await Promise.all(
        favs.map((id) => SDH.fetchGame(id).catch(() => null))
      );
      const items = results.filter(Boolean).map((g) => ({
        id: g.id,
        name: g.name,
        headerImage: g.headerImage,
        originalPrice: g.price?.initial ?? 0,
        finalPrice: g.price?.final ?? 0,
        discountPercent: g.price?.discountPercent ?? 0,
        currency: g.price?.currency ?? "BRL",
        windows: !!g.platforms.windows,
        mac: !!g.platforms.mac,
        linux: !!g.platforms.linux,
      }));
      if (!items.length) {
        grid.innerHTML = `<div class="empty">Não foi possível carregar seus favoritos.</div>`;
        return;
      }
      grid.innerHTML = items.map(SDH.renderDealCard).join("");
      SDH.bindFavButtons(grid);
    } catch (e) {
      grid.innerHTML = `<div class="alert">Erro: ${SDH.escapeHtml(e.message)}</div>`;
    }
  }

  window.addEventListener("favorites-changed", render);
  render();
})();
