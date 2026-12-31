# AGENTS.md — Jogos da Galera

Plataforma de jogos (clássicos e novos), 100% gratuita e sem propagandas.
Site estático, sem build, sem dependências — apenas HTML, CSS, JS vanilla e JSON.
Atualmente são 33 jogos, todos em `jogos.json` / `jogos/<id>/`.

## Como rodar

Por usar `fetch("jogos.json")`, precisa ser servido por HTTP (não funciona via `file://`):

```bash
# em algum terminal, na raiz do projeto:
python3 -m http.server 8000
# depois abra http://localhost:8000
```

## Estrutura

```
/
├── index.html        # página única com 3 "views" (home, detalhes, jogar)
├── app.js            # roteador + renderização da aplicação
├── app.css           # estilo (vibrante, jovem, tons de roxo)
├── jogos.json        # descritor dos jogos (array)
├── version.js        # APP_VERSION: fonte única da versão do cache (PWA)
├── manifest.json     # manifest do PWA (prompt de instalar no celular)
├── sw.js             # service worker (modo offline / cache)
├── icon.svg          # ícone do app (fonte; gera os PNGs abaixo)
├── icon-192.png      # ícone PWA 192px
├── icon-512.png      # ícone PWA 512px
└── jogos/
    └── <id>/         # um pasta por jogo (id padrão posix)
        ├── index.html   # o payload do jogo
        └── imagem.svg   # thumbnail / imagem do jogo
```

A maioria das pastas de jogo tem só esses dois arquivos. Exceções:

- `jogos/show-do-milhao/dados.json` — banco de perguntas do quiz, carregado via `fetch` pelo jogo.
- `jogos/samba-da-fruta/test-bombas.js` — teste Node (dev-only, `node test-bombas.js`), não faz parte do app nem do cache.

## Roteamento (hash routing, em `app.js`)

| Rota | Página |
|---|---|
| `#/` | Grid de jogos com busca por nome e filtro por categoria (`<select>` com contagem por categoria) |
| `#/jogo/<id>` | Página do jogo: imagem grande, descrição, categorias, selo de dificuldade, botão **Jogar** e seção "Jogos parecidos" (até 6, por categorias em comum) |
| `#/jogar/<id>` | Barra fixa no topo (voltar + nome do jogo + botão de tela cheia) e `<iframe>` rodando o jogo |

Detalhes:

- O grid é ordenado do mais fácil ao mais difícil (sort estável: preserva a ordem do JSON dentro da mesma dificuldade). Atalho `/` foca a busca; `Esc` com a busca focada limpa o termo. A posição do scroll da home é preservada ao voltar.
- O iframe carrega `jogos/<id>/index.html` com `sandbox="allow-scripts allow-pointer-lock allow-same-origin"`.
- Ao sair da página de jogo o `src` do iframe é removido para parar o jogo. O "Voltar" da página de jogo vai para `#/` (não `history.back()`); o "Voltar" da página de jogar vai para `#/jogo/<id>`.

## Formato de `jogos.json`

Array de objetos:

```json
{
  "id": "minhoquinha",
  "nome": "Minhoquinha",
  "descricao": "texto usado na página principal",
  "dificuldade": 2,
  "categorias": ["Arcade", "Clássicos"]
}
```

- `id`: padrão posix, vira a pasta `jogos/<id>/` — sem acentos/maiúsculas.
- `dificuldade`: 1 a 5 (1 = 🟢 Moleza, 2 = 😊 Fácil, 3 = 😎 Médio, 4 = 🔥 Difícil, 5 = 💀 Insano). Cada tile/página de jogo mostra um selo colorido de dificuldade.
- As opções do `<select>` de filtro são derivadas automaticamente do JSON (com a contagem de jogos por categoria). As categorias exibidas nos tiles e na página do jogo são chips estáticos, só para exibição.

## Como adicionar um novo jogo

1. Adicione o objeto em `jogos.json` (com `id`, `nome`, `descricao`, `dificuldade` e `categorias`).
2. Crie a pasta `jogos/<id>/`.
3. Coloque lá o `index.html` do jogo (autocontido, roda sozinho) e o `imagem.svg` (idealmente 480×300, proporção 8:5, que é a do grid).
4. **Aumente `APP_VERSION` em `version.js`** — senão os usuários continuam com a versão antiga em cache (ver PWA / offline).

Não é preciso mexer em `index.html`/`app.js` — tudo é gerado a partir do JSON. Se o jogo carregar um arquivo extra via `fetch` (ex.: `dados.json`), o `sw.js` já tenta precachear `dados.json` para todos os jogos (só entra no cache se o status for 200).

## PWA / offline

O site é um PWA: `sw.js` faz cache do site (offline) e o `manifest.json` habilita o prompt de instalar no celular.

- **Versão do cache: `APP_VERSION` em `version.js` (fonte única).** O `sw.js` faz `importScripts("version.js")` e usa `APP_VERSION` como nome do cache (`jogos-da-galera-<versão>`); o `app.js` também exibe essa versão na home. Aumente o valor a cada mudança de shell (css/js/json) ou novo jogo.
- No `install`, o SW precacheia o shell (`SHELL` em `sw.js`) + `index.html`, `imagem.svg` e `dados.json` (quando existir) de **todos** os jogos — a lista é lida do `jogos.json`. Assim todo jogo funciona offline desde a instalação, sem precisar abrir cada um. No `activate`, caches antigos são apagados. O `fetch` é cache-first, com fallback para o `index.html` em navegações.
- O botão "Instalar app" usa `beforeinstallprompt` no Chrome/Edge e, nos demais navegadores, abre um modal com instruções por plataforma (Android, iOS, desktop).
- Ícone: edite `icon.svg` e regenere os PNGs com:
  ```bash
  rsvg-convert -w 192 -h 192 icon.svg -o icon-192.png
  rsvg-convert -w 512 -h 512 icon.svg -o icon-512.png
  ```
- iOS: sem prompt automático de instalar — o usuário usa "Adicionar à Tela de Início" no Safari; o offline funciona normalmente.

## Jogo de exemplo

`jogos/minhoquinha/` — snake clássico em canvas:

- Setas / WASD para mover, espaço/enter para reiniciar, clique para reiniciar após game over.
- Controles touch (botões + swipe) para mobile.
- Acelera a cada maçã; recorde salvo em `localStorage` (chave `minhoquinha-high`).
