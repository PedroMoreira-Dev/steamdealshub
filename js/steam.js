// Núcleo: chamadas à API da Steam (via proxy CORS) + utilitários compartilhados
// Como abrimos via file:// ou um servidor local sem backend, usamos um proxy
// público para contornar o CORS da Steam.

const CORS_PROXY = "https://corsproxy.io/?";
const STEAM_FEATURED = "https://store.steampowered.com/api/featuredcategories?cc=br&l=brazilian";
const STEAM_APPDETAILS = (id) =>
  `https://store.steampowered.com/api/appdetails?appids=${id}&cc=br&l=brazilian`;

// ----- Formatação -----
function formatPrice(cents, currency = "BRL") {
  if (cents == null) return "—";
  try {
    return new Intl.NumberFormat("pt-BR", {
      style: "currency",
      currency,
    }).format(cents / 100);
  } catch {
    return `R$ ${(cents / 100).toFixed(2)}`;
  }
}

// ----- Normalização -----
function normalizeDeal(item) {
  if (!item || !item.id) return null;
  return {
    id: item.id,
    name: item.name || "Sem título",
    headerImage:
      item.header_image ||
      item.large_capsule_image ||
      item.small_capsule_image ||
      `https://cdn.cloudflare.steamstatic.com/steam/apps/${item.id}/header.jpg`,
    originalPrice: item.original_price ?? item.final_price ?? 0,
    finalPrice: item.final_price ?? 0,
    discountPercent: item.discount_percent ?? 0,
    currency: item.currency || "BRL",
    windows: !!item.windows_available,
    mac: !!item.mac_available,
    linux: !!item.linux_available,
    controllerSupport: item.controller_support || null,
    discountExpiration: item.discount_expiration || null,
  };
}

async function proxyFetch(url) {
  const res = await fetch(CORS_PROXY + encodeURIComponent(url));
  if (!res.ok) throw new Error(`Falha ao buscar: ${res.status}`);
  return res.json();
}

async function fetchDeals() {
  const data = await proxyFetch(STEAM_FEATURED);
  const norm = (arr) => (arr || []).map(normalizeDeal).filter(Boolean);
  return {
    specials: norm(data?.specials?.items),
    topSellers: norm(data?.top_sellers?.items),
    newReleases: norm(data?.new_releases?.items),
  };
}

async function fetchGame(id) {
  const data = await proxyFetch(STEAM_APPDETAILS(id));
  const entry = data?.[id];
  if (!entry || !entry.success) throw new Error("Jogo não encontrado");
  const d = entry.data;
  return {
    id: d.steam_appid,
    name: d.name,
    shortDescription: d.short_description || "",
    detailedDescription: d.detailed_description || "",
    headerImage: d.header_image,
    background: d.background || d.background_raw || "",
    screenshots: (d.screenshots || []).map((s) => s.path_full).slice(0, 8),
    developers: d.developers || [],
    publishers: d.publishers || [],
    genres: (d.genres || []).map((g) => g.description),
    categories: (d.categories || []).map((c) => c.description),
    releaseDate: d.release_date?.date || null,
    metacritic: d.metacritic?.score ?? null,
    price: d.price_overview
      ? {
          currency: d.price_overview.currency,
          initial: d.price_overview.initial,
          final: d.price_overview.final,
          discountPercent: d.price_overview.discount_percent,
          initialFormatted: d.price_overview.initial_formatted,
          finalFormatted: d.price_overview.final_formatted,
        }
      : null,
    platforms: d.platforms || {},
    website: d.website || null,
  };
}

// ----- Favoritos (localStorage) -----
const FAV_KEY = "sdh:favorites";
function getFavorites() {
  try {
    return JSON.parse(localStorage.getItem(FAV_KEY) || "[]");
  } catch {
    return [];
  }
}
function toggleFavorite(id) {
  const cur = getFavorites();
  const next = cur.includes(id) ? cur.filter((x) => x !== id) : [...cur, id];
  localStorage.setItem(FAV_KEY, JSON.stringify(next));
  window.dispatchEvent(new CustomEvent("favorites-changed"));
  return next;
}
function isFavorite(id) {
  return getFavorites().includes(id);
}

// ----- Navbar ativa -----
function markActiveNav() {
  const path = location.pathname.split("/").pop() || "index.html";
  document.querySelectorAll(".nav-link").forEach((a) => {
    const href = a.getAttribute("href");
    if (href === path || (path === "" && href === "index.html")) {
      a.classList.add("active");
    }
  });
}

// ----- Render card -----
function renderDealCard(deal) {
  const isFree = deal.finalPrice === 0 && deal.discountPercent === 0;
  const hasDiscount = deal.discountPercent > 0;
  const fav = isFavorite(deal.id);

  const platforms = [];
  if (deal.windows) platforms.push("Windows");
  if (deal.mac) platforms.push("Mac");
  if (deal.linux) platforms.push("Linux");

  return `
    <article class="deal-card" data-id="${deal.id}">
      <a class="img-wrap" href="game.html?id=${deal.id}">
        <img src="${deal.headerImage}" alt="${escapeHtml(deal.name)}" loading="lazy" />
        ${hasDiscount ? `<span class="discount-badge">-${deal.discountPercent}%</span>` : ""}
      </a>
      <button class="fav-btn ${fav ? "active" : ""}" data-fav="${deal.id}" title="Favoritar">
        ${fav ? "♥" : "♡"}
      </button>
      <div class="body">
        <a href="game.html?id=${deal.id}" class="name">${escapeHtml(deal.name)}</a>
        <div class="platforms">${platforms.join(" • ") || "—"}</div>
        <div class="price-row">
          ${
            isFree
              ? `<span class="price-free">Gratuito</span>`
              : hasDiscount
              ? `<span class="price-original">${formatPrice(deal.originalPrice, deal.currency)}</span>
                 <span class="price-final">${formatPrice(deal.finalPrice, deal.currency)}</span>`
              : `<span class="price-final">${formatPrice(deal.finalPrice, deal.currency)}</span>`
          }
        </div>
      </div>
    </article>
  `;
}

function bindFavButtons(container) {
  container.querySelectorAll("[data-fav]").forEach((btn) => {
    btn.addEventListener("click", (e) => {
      e.preventDefault();
      const id = Number(btn.getAttribute("data-fav"));
      toggleFavorite(id);
      const active = isFavorite(id);
      btn.classList.toggle("active", active);
      btn.textContent = active ? "♥" : "♡";
    });
  });
}

function escapeHtml(s) {
  return String(s ?? "").replace(/[&<>"']/g, (c) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
  }[c]));
}

// Disponibiliza globalmente
window.SDH = {
  formatPrice,
  fetchDeals,
  fetchGame,
  getFavorites,
  toggleFavorite,
  isFavorite,
  renderDealCard,
  bindFavButtons,
  escapeHtml,
  markActiveNav,
};

document.addEventListener("DOMContentLoaded", markActiveNav);
