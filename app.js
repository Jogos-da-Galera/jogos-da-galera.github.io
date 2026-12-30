/**
 * Jogos da Galera — app.js
 * Navegação por hash routing:
 *   #/                    -> página inicial (grid de jogos)
 *   #/jogo/<id>           -> página do jogo (imagem, descrição, categorias)
 *   #/jogar/<id>          -> página de jogo (iframe)
 */

const routes = {
  home: document.getElementById("page-home"),
  game: document.getElementById("page-game"),
  play: document.getElementById("page-play"),
};

let jogos = [];
let currentPage = null;
let homeScrollY = 0;

/** Carrega o descritor de jogos. */
async function init() {
  const grid = document.getElementById("games-grid");
  grid.innerHTML = '<p class="grid-loading">Carregando jogos… 🎮</p>';
  try {
    const res = await fetch("jogos.json");
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    jogos = await res.json();
  } catch (err) {
    console.error("Falha ao carregar jogos.json:", err);
    grid.innerHTML = '<p class="grid-loading">Não foi possível carregar os jogos. Recarregue a página.</p>';
    return;
  }
  renderCategoryFilters();
  window.addEventListener("hashchange", route);
  route();
}

/**
 * Renderiza os chips de filtro de categoria (com "Todas").
 * Comportamento toggle: clicar num chip seleciona a categoria; clicar de novo
 * desmarca. Sem nenhum chip selecionado, todos os jogos são mostrados.
 */
function renderCategoryFilters() {
  const wrap = document.getElementById("filter-categories");
  const categories = [...new Set(jogos.flatMap((j) => j.categorias ?? []))].sort();
  wrap.innerHTML = "";

  wrap.appendChild(chip("Todas", "", jogos.length));
  categories.forEach((c) =>
    wrap.appendChild(chip(c, c, jogos.filter((j) => (j.categorias ?? []).includes(c)).length))
  );

  function chip(label, value, count) {
    const el = document.createElement("button");
    el.className = "chip";
    el.type = "button";
    el.dataset.category = value;
    el.setAttribute("aria-pressed", "false");
    el.innerHTML = "";
    el.append(document.createTextNode(label), document.createTextNode(` (${count})`));
    el.addEventListener("click", () => {
      const wasActive = el.classList.contains("active");
      wrap.querySelectorAll(".chip").forEach((c) => {
        c.classList.remove("active");
        c.setAttribute("aria-pressed", "false");
      });
      if (!wasActive) {
        el.classList.add("active");
        el.setAttribute("aria-pressed", "true");
      }
      applyFilters();
    });
    return el;
  }
}

/** Aplica busca por nome + filtro de categoria no grid. */
function applyFilters() {
  const name = document.getElementById("filter-name").value.trim().toLowerCase();
  const catEl = document.querySelector("#filter-categories .chip.active");
  const category = catEl ? catEl.dataset.category : ""; // vazio = todos os jogos

  const filtered = jogos.filter((j) => {
    const matchName = !name || j.nome.toLowerCase().includes(name);
    const matchCat = !category || (j.categorias ?? []).includes(category);
    return matchName && matchCat;
  });

  // Ordena do mais fácil ao mais difícil (sort estável: preserva a ordem
  // original do JSON para jogos com a mesma dificuldade).
  filtered.sort((a, b) => (a.dificuldade ?? 3) - (b.dificuldade ?? 3));

  const countEl = document.getElementById("results-count");
  if (countEl) {
    countEl.textContent = filtered.length
      ? `${filtered.length} ${filtered.length === 1 ? "jogo" : "jogos"} · do mais fácil ao mais difícil`
      : "";
  }
  document.getElementById("clear-search")?.classList.toggle("hidden", !name);

  renderGrid(filtered);
}

function clearFilters() {
  const input = document.getElementById("filter-name");
  if (input) input.value = "";
  document.querySelectorAll("#filter-categories .chip").forEach((c) => {
    c.classList.remove("active");
    c.setAttribute("aria-pressed", "false");
  });
  applyFilters();
  document.getElementById("filter-name")?.focus();
}

/** Selo de dificuldade: 1 (moleza) a 5 (insano). */
function difficultyLabel(level) {
  const labels = { 1: "🟢 Moleza", 2: "😊 Fácil", 3: "😎 Médio", 4: "🔥 Difícil", 5: "💀 Insano" };
  return labels[level] ?? "";
}

function difficultyBadge(level) {
  const el = document.createElement("span");
  el.className = `difficulty-badge difficulty-${level}`;
  el.textContent = difficultyLabel(level);
  return el;
}

function createTile(jogo) {
  const tile = document.createElement("a");
  tile.className = "tile";
  tile.href = `#/jogo/${jogo.id}`;
  tile.setAttribute("aria-label", `Ver ${jogo.nome}`);

  const img = document.createElement("img");
  img.src = `jogos/${jogo.id}/imagem.svg`;
  img.alt = jogo.nome;
  img.loading = "lazy";

  const body = document.createElement("div");
  body.className = "tile-body";

  const title = document.createElement("h2");
  title.className = "tile-title";
  title.textContent = jogo.nome;

  const play = document.createElement("span");
  play.className = "tile-play";
  play.setAttribute("aria-hidden", "true");
  play.textContent = "▶ Jogar";

  const cats = document.createElement("div");
  cats.className = "category-chips small";
  (jogo.categorias ?? []).forEach((c) => {
    const el = document.createElement("span");
    el.className = "chip static";
    el.textContent = c;
    cats.appendChild(el);
  });

  body.append(title, play, ...(jogo.dificuldade ? [difficultyBadge(jogo.dificuldade)] : []), cats);
  tile.append(img, body);
  return tile;
}

/** Renderiza o grid de tiles. */
function renderGrid(list) {
  const grid = document.getElementById("games-grid");
  const empty = document.getElementById("empty-state");
  grid.innerHTML = "";
  empty.classList.toggle("hidden", list.length > 0);
  list.forEach((jogo) => grid.appendChild(createTile(jogo)));
}

function renderRelated(current) {
  const wrap = document.getElementById("related-grid");
  const section = wrap?.closest(".related");
  if (!wrap || !section) return;
  const related = jogos
    .filter((j) => j.id !== current.id)
    .map((j) => ({
      j,
      score: (j.categorias ?? []).filter((c) => (current.categorias ?? []).includes(c)).length,
    }))
    .sort((a, b) => b.score - a.score || (a.j.dificuldade ?? 3) - (b.j.dificuldade ?? 3))
    .slice(0, 6)
    .map(({ j }) => j);
  wrap.innerHTML = "";
  related.forEach((j) => wrap.appendChild(createTile(j)));
  section.classList.toggle("hidden", related.length === 0);
}

/** Mostra a página do jogo (detalhes). */
function showGamePage(id) {
  const jogo = jogos.find((j) => j.id === id);
  if (!jogo) return routeHome();

  document.getElementById("game-title").textContent = jogo.nome;
  const img = document.getElementById("game-image");
  img.src = `jogos/${jogo.id}/imagem.svg`;
  img.alt = `Imagem de ${jogo.nome}`;
  document.getElementById("game-name").textContent = jogo.nome;
  document.getElementById("game-description").textContent = jogo.descricao;

  const cats = document.getElementById("game-categories");
  cats.innerHTML = "";
  if (jogo.dificuldade) cats.appendChild(difficultyBadge(jogo.dificuldade));
  (jogo.categorias ?? []).forEach((c) => {
    const el = document.createElement("span");
    el.className = "chip static";
    el.textContent = c;
    cats.appendChild(el);
  });

  document.getElementById("play-btn").href = `#/jogar/${jogo.id}`;
  renderRelated(jogo);
  showPage("game");
}

/** Mostra a página de jogo com iframe. */
function showPlayPage(id) {
  const jogo = jogos.find((j) => j.id === id);
  if (!jogo) return routeHome();
  document.getElementById("game-frame").src = `jogos/${jogo.id}/index.html`;
  document.getElementById("play-back").href = `#/jogo/${jogo.id}`;
  document.getElementById("play-title").textContent = jogo.nome;
  showPage("play");
}

function routeHome() {
  applyFilters();
  showPage("home");
}

/** Controla qual seção fica visível e limpa o iframe ao sair. */
function showPage(name) {
  if (currentPage === "home" && name !== "home") homeScrollY = window.scrollY;
  Object.entries(routes).forEach(([key, el]) => {
    el.classList.toggle("hidden", key !== name);
  });
  // Limpa o iframe quando saímos da página de jogo (para de rodar)
  const frame = document.getElementById("game-frame");
  if (name !== "play" && frame.src) frame.removeAttribute("src");
  currentPage = name;
  if (name === "home") window.scrollTo(0, homeScrollY);
  else window.scrollTo(0, 0);
}

/** Roteador principal baseado no hash. */
function route() {
  const hash = location.hash || "#/";
  const gameMatch = hash.match(/^#\/jogo\/([a-z0-9-_]+)/);
  const playMatch = hash.match(/^#\/jogar\/([a-z0-9-_]+)/);

  if (gameMatch) showGamePage(gameMatch[1]);
  else if (playMatch) showPlayPage(playMatch[1]);
  else routeHome();
}

// Eventos
document.getElementById("filter-name").addEventListener("input", applyFilters);
document.getElementById("clear-search").addEventListener("click", () => {
  document.getElementById("filter-name").value = "";
  applyFilters();
  document.getElementById("filter-name").focus();
});
document.getElementById("clear-filters").addEventListener("click", clearFilters);
// Atalhos: "/" foca a busca; Esc limpa a busca quando ela está em foco.
document.addEventListener("keydown", (e) => {
  const typing = /^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement?.tagName ?? "");
  if (e.key === "/" && !typing) {
    e.preventDefault();
    document.getElementById("filter-name").focus();
  } else if (e.key === "Escape" && document.activeElement?.id === "filter-name") {
    document.getElementById("filter-name").value = "";
    applyFilters();
  }
});
// Voltar da página do jogo: sempre para a home. Usar history.back() aqui
// prendia o usuário num loop: "Jogar" -> play-back (#/jogo/<id>) -> Voltar
// voltava para #/jogar/<id> (a entrada anterior), e assim por diante.
document.getElementById("game-back").addEventListener("click", () => {
  location.hash = "#/";
});
// Tela cheia do jogo (iframe).
document.getElementById("fullscreen-btn").addEventListener("click", () => {
  document.getElementById("game-frame").requestFullscreen?.().catch(() => {});
});

// Versão do cache (vem de version.js, a mesma que o sw.js usa) —
// aparece discretamente no rodapé da página inicial.
(function showVersion() {
  const el = document.getElementById("app-version");
  if (el && typeof APP_VERSION === "string") el.textContent = APP_VERSION;
})();

document.addEventListener("DOMContentLoaded", init);

// Service Worker: habilita o modo offline e o prompt de instalar (PWA).
// Só registra via HTTPS (ou localhost) e no navegador que suportar.
if ("serviceWorker" in navigator && location.protocol !== "file:") {
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("sw.js").catch((err) => {
      console.error("Falha ao registrar service worker:", err);
    });
  });
}

// ===== Botão "Instalar app" =====
// - Chrome/Edge: usa o beforeinstallprompt (instala direto)
// - Outros: abre modal com instruções (Android menu, iOS Safari, desktop)
(function setupInstallButton() {
  const btn = document.getElementById("install-btn");
  const modal = document.getElementById("install-modal");
  const closeBtn = document.getElementById("install-modal-close");
  if (!btn || !modal) return;

  let deferredPrompt = null;
  let userDismissed = false;

  function isStandalone() {
    return (
      window.matchMedia("(display-mode: standalone)").matches ||
      // iOS: detecta quando aberto como app na tela de início
      (navigator.standalone === true) ||
      (window.navigator.standalone === true)
    );
  }

  function detectPlatform() {
    const ua = navigator.userAgent;
    if (/iPhone|iPad|iPod/.test(ua)) return "ios";
    if (/Android/.test(ua)) return "android";
    return "desktop";
  }

  function openModal() {
    // Mostra apenas as instruções da plataforma detectada
    const platform = detectPlatform();
    modal.querySelectorAll(".install-steps").forEach((el) => el.classList.add("hidden"));
    const section = document.getElementById(`install-steps-${platform}`);
    if (section) section.classList.remove("hidden");
    modal.classList.remove("hidden");
    closeBtn.focus();
  }

  function closeModal() {
    modal.classList.add("hidden");
    btn.focus();
  }

  // Chrome/Edge disparam beforeinstallprompt quando o site é instalável.
  window.addEventListener("beforeinstallprompt", (e) => {
    e.preventDefault();
    deferredPrompt = e;
    if (!userDismissed && !isStandalone()) {
      btn.classList.remove("hidden");
    }
  });

  // Se o usuário já instalou, esconde o botão
  window.addEventListener("appinstalled", () => {
    btn.classList.add("hidden");
    deferredPrompt = null;
  });

  // Mostra o botão mesmo sem beforeinstallprompt (iOS, Firefox, etc.)
  // para que o usuário ao menos veja as instruções.
  if (!isStandalone()) {
    btn.classList.remove("hidden");
  }

  btn.addEventListener("click", async () => {
    if (deferredPrompt) {
      // Instala direto via API (Chrome/Android, Chrome/desktop)
      deferredPrompt.prompt();
      const choice = await deferredPrompt.userChoice;
      if (choice.outcome === "accepted") {
        btn.classList.add("hidden");
      } else {
        // Se recusou, esconde o botão e oferece as instruções manuais
        userDismissed = true;
        btn.classList.add("hidden");
      }
      deferredPrompt = null;
    } else {
      openModal();
    }
  });

  closeBtn.addEventListener("click", closeModal);
  modal.addEventListener("click", (e) => {
    if (e.target === modal) closeModal();
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && !modal.classList.contains("hidden")) closeModal();
  });
})();
