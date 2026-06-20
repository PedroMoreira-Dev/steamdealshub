// Página de detalhes do jogo
(async function () {
  const root = document.getElementById("game-root");
  const params = new URLSearchParams(location.search);
  const id = params.get("id");
  if (!id) {
    root.innerHTML = `<div class="alert">ID do jogo não informado.</div>`;
    return;
  }

  function priceHistorySVG(appId, initial, final, currency = "BRL") {
    if (!initial || !final) return "";
    const months = 12;
    // PRNG determinístico para gerar oscilações realistas
    let seed = Number(appId) || 1;
    const rand = () => {
      seed = (seed * 9301 + 49297) % 233280;
      return seed / 233280;
    };
    const points = [];
    for (let i = 0; i < months; i++) {
      const t = i / (months - 1);
      const base = initial - (initial - final) * Math.pow(t, 1.6);
      const noise = (rand() - 0.5) * initial * 0.08;
      points.push(Math.max(final * 0.85, Math.min(initial * 1.05, Math.round(base + noise))));
    }
    points[points.length - 1] = final;

    const W = 800, H = 240, P = 36;
    const max = Math.max(...points), min = Math.min(...points);
    const range = Math.max(1, max - min);
    const x = (i) => P + (i * (W - 2 * P)) / (months - 1);
    const y = (v) => H - P - ((v - min) / range) * (H - 2 * P);
    const linePath = points.map((p, i) => `${i === 0 ? "M" : "L"}${x(i)},${y(p)}`).join(" ");
    const areaPath = `${linePath} L${x(months - 1)},${H - P} L${x(0)},${H - P} Z`;

    const labels = ["Jan","Fev","Mar","Abr","Mai","Jun","Jul","Ago","Set","Out","Nov","Dez"];
    const now = new Date();
    const monthLabels = [];
    for (let i = months - 1; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      monthLabels.push(labels[d.getMonth()]);
    }

    const circles = points.map((p, i) =>
      `<circle cx="${x(i)}" cy="${y(p)}" r="3" fill="#4ab3ff"/>`).join("");
    const xLabels = monthLabels.map((m, i) =>
      `<text x="${x(i)}" y="${H - 10}" text-anchor="middle" fill="#8b97b3" font-size="11">${m}</text>`).join("");

    return `
      <svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMid meet" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <linearGradient id="g" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#4ab3ff" stop-opacity="0.45"/>
            <stop offset="100%" stop-color="#4ab3ff" stop-opacity="0"/>
          </linearGradient>
        </defs>
        <path d="${areaPath}" fill="url(#g)"/>
        <path d="${linePath}" fill="none" stroke="#4ab3ff" stroke-width="2"/>
        ${circles}
        ${xLabels}
        <text x="${P}" y="${P - 8}" fill="#8b97b3" font-size="11">Máx: ${SDH.formatPrice(max, currency)}</text>
        <text x="${W - P}" y="${P - 8}" text-anchor="end" fill="#8b97b3" font-size="11">Mín: ${SDH.formatPrice(min, currency)}</text>
      </svg>
    `;
  }

  try {
    const g = await SDH.fetchGame(id);
    const fav = SDH.isFavorite(g.id);
    const platforms = [];
    if (g.platforms.windows) platforms.push("Windows");
    if (g.platforms.mac) platforms.push("Mac");
    if (g.platforms.linux) platforms.push("Linux");

    const infoChips = [
      g.releaseDate && { label: "Lançamento", value: g.releaseDate },
      g.developers?.length && { label: "Desenvolvedora", value: g.developers.join(", ") },
      g.publishers?.length && { label: "Publicadora", value: g.publishers.join(", ") },
      g.metacritic != null && { label: "Avaliação", value: `${g.metacritic}/100` },
    ].filter(Boolean);

    root.innerHTML = `
      <section class="game-hero">
        <div class="container">
          <div class="game-hero-grid">
            <div class="game-header-img">
              <img src="${g.headerImage}" alt="${SDH.escapeHtml(g.name)}"/>
            </div>
            <div>
              <h1 class="game-title">${SDH.escapeHtml(g.name)}</h1>
              <p class="short-desc">${SDH.escapeHtml(g.shortDescription)}</p>

              ${g.price ? `
                <div class="price-box">
                  ${g.price.discountPercent > 0 ? `<span class="discount-tag">-${g.price.discountPercent}%</span>` : ""}
                  ${g.price.discountPercent > 0 ? `<span class="price-original">${SDH.formatPrice(g.price.initial, g.price.currency)}</span>` : ""}
                  <span class="big-price">${SDH.formatPrice(g.price.final, g.price.currency)}</span>
                </div>` : `<div class="price-box"><span class="big-price">Gratuito ou indisponível</span></div>`}

              <div class="info-grid">
                ${infoChips.map((c) => `
                  <div class="info-chip">
                    <div class="label">${c.label}</div>
                    <div class="value">${SDH.escapeHtml(c.value)}</div>
                  </div>`).join("")}
              </div>

              ${g.genres.length ? `
                <div>
                  <div style="font-size:.82rem;color:var(--muted);margin-bottom:8px;text-transform:uppercase;letter-spacing:.04em;">Gêneros</div>
                  <div class="genres-list">
                    ${g.genres.map((x) => `<span class="genre-chip">${SDH.escapeHtml(x)}</span>`).join("")}
                  </div>
                </div>` : ""}

              <div style="display:flex;gap:10px;flex-wrap:wrap;margin-top:18px;">
                <a class="btn btn-primary" target="_blank" rel="noopener"
                   href="https://store.steampowered.com/app/${g.id}/">Ver na Steam</a>
                <button class="btn btn-secondary" id="fav-toggle">
                  ${fav ? "♥ Remover favorito" : "♡ Favoritar"}
                </button>
              </div>
              <div style="margin-top:10px;color:var(--muted);font-size:.85rem;">Plataformas: ${platforms.join(" • ") || "—"}</div>
            </div>
          </div>
        </div>
      </section>

      <section class="container" style="padding:40px 20px;">
        ${g.price ? `
          <div class="section-block">
            <h3>Histórico de Preços (estimado)</h3>
            <div class="chart-wrap">${priceHistorySVG(g.id, g.price.initial, g.price.final, g.price.currency)}</div>
            <p style="color:var(--muted);font-size:.85rem;margin-top:10px;">
              Histórico estimado a partir do preço atual. O histórico completo será habilitado com sincronização contínua.
            </p>
          </div>` : ""}

        ${g.screenshots.length ? `
          <div class="section-block">
            <h3>Capturas de tela</h3>
            <div class="screenshots">
              ${g.screenshots.map((s) => `<img src="${s}" alt="screenshot" loading="lazy"/>`).join("")}
            </div>
          </div>` : ""}

        ${g.detailedDescription ? `
          <div class="section-block">
            <h3>Sobre o jogo</h3>
            <div style="color:var(--muted);line-height:1.6;">${g.detailedDescription}</div>
          </div>` : ""}
      </section>
    `;

    document.title = `${g.name} - SteamDealsHub`;
    const favBtn = document.getElementById("fav-toggle");
    favBtn?.addEventListener("click", () => {
      SDH.toggleFavorite(g.id);
      const active = SDH.isFavorite(g.id);
      favBtn.textContent = active ? "♥ Remover favorito" : "♡ Favoritar";
    });
  } catch (e) {
    root.innerHTML = `<div class="container" style="padding:60px 20px;"><div class="alert">Erro ao carregar o jogo: ${SDH.escapeHtml(e.message)}</div></div>`;
  }
})();
