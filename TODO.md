# TODO — Jogos da Galera

Melhorias pendentes por jogo, a partir de uma auditoria de qualidade (dez/2026).
`jogos/aldeia/` já recebeu todas as correções desta lista — os demais jogos ficam aqui.

Como usar: marque `[x]` ao concluir e, se a mudança for no shell (css/js/json) ou
num jogo, aumente `APP_VERSION` em `version.js`. Ao rodar `python3 -m http.server 8000`
na raiz, os jogos podem ser testados em `http://localhost:8000/jogos/<id>/index.html`.

---

## Bugs (corrigir primeiro)

- [ ] **jogo-da-velha** — Corrida de `setTimeout` (linhas ~268–279): se o jogador
      clica em "Nova partida"/"Menu" dentro de 350 ms, o timer velho coloca um `O`
      no tabuleiro novo e inverte a vez. Guardar uma geração/partida no timer.
- [ ] **minhoquinha** — Colisão falsa com a própria cauda: o teste roda antes do
      `snake.pop()`, então entrar na célula que a cauda está abandonando mata o
      jogador. E `placeFood` entra em loop infinito se a cobra encher o tabuleiro
      (sem condição de vitória).
- [ ] **bolinhas** — Nova fileira desce ao *disparar* (`fire()`), não ao pousar a
      bolinha; dá para pontuar depois do game over. E `reset()` não salva `best` —
      reiniciar com `R` descarta recorde batido.
- [ ] **breakout** — Pausar no estado `ready` e retomar joga com `state = "play"`
      incondicional: a bolinha "presa" na raquete passa a se mover sozinha.
      Recorde só é salvo no game over (`R` descarta).
- [ ] **2048** — Animação de deslize nunca roda (o `render()` recria todos os nós
      do tile). E `checkWin()` + `checkOver()` em sequência podem mostrar
      "Fim de jogo!" em vez da vitória ao chegar a 2048 num tabuleiro cheio.
- [ ] **horta-invadida** — `gridSpeed` é calculado só em `reset()` e nunca em
      `nextLevel()`: a velocidade da grade fica travada no nível 1.
- [ ] **quebra-brasil** — `P`/botão de pausa alterna de *qualquer* estado; pausar
      no `over` ou no interlúdio de nível e retomar pula a lógica de nível ou
      revive o jogo. Espaço no menu sempre inicia a variante Praia.
- [ ] **amiguinho** — Lógica de auto-acordar morta (linhas ~536–538): o ramo do
      dia nunca desperta o bichinho, que só acorda com energia 100.
- [ ] **stacker** — `resize()` recalcula `cell`/`rowsPerLevel` no meio da partida,
      deslocando a meta do nível. Clamp do bloco usa `gameW − cell` em vez de
      `gameW − w*cell`.
- [ ] **sapinho-varia** — Primeiro toque em "TOQUE PARA JOGAR DE NOVO" cai na
      tela de pronto em vez de começar (precisa de segundo toque). Contador da
      casa é desenhado em `y = −2` (cortado).

## Funcionalidade / jogabilidade

- [ ] **jogo-da-velha** — Nenhum suporte a teclado (células são `<div>`, sem foco
      nem leitor de tela), placar zera ao entrar no menu, CPU sempre minimax
      (sem dificuldade fácil/aleatória) e sempre joga `X` primeiro.
- [ ] **minhoquinha** — Sem pausa, sem som, sem seletor de dificuldade e sem
      botão/`R` de reiniciar no meio da partida; começa imediatamente ao carregar.
- [ ] **bolinhas / breakout** — Sem pausa (bolinhas) e sem som; breakout sem
      pausa por botão (só tecla `P`) nem `visibilitychange`. Breakout usa sempre o
      mesmo layout 5×8 — variar níveis e adicionar power-ups.
- [ ] **2048** — Sem som, sem desfazer, tabuleiro/placar não persistem (só o
      recorde).
- [ ] **horta-invadida** — Sem pausa nem som; setas ↑/↓ são aceitas mas o
      movimento é só horizontal; couves são decorativas (sem vida de plantio).
- [ ] **pensa-rapido** — Sem pausa/mute (crítico num jogo de ritmo); "música" é
      só kick+hat; MODO FRENTE é só um banner (sem efeito real); toques vazios
      drenam energia sem feedback.
- [ ] **amiguinho** — Dinheiro é beco sem saída (sem loja/sumidor); espécies são
      puramente cosméticas; sem pausa, som, vitória/placar; cuidado com idosos é
      só decaimento extra. Teclas: só `Enter` no nome; cards de espécie não são
      botões acessíveis.
- [ ] **organiza-latas** — Sem som; swipe dispara com qualquer delta de pixel
      (sem limiar mínimo); sem detecção de beco sem saída (lata encostada em
      canto) para ajudar o jogador.
- [ ] **stacker** — Sem pausa/mute; recorde global só é gravado em `over`/`win`,
      não ao completar nível.
- [ ] **sapinho-varia** — Sem pausa nem botão/`R` de reinício; temas de água não
      têm troncos/tartarugas (só obstáculos); sem botão de mute.

## Polimento menor

- [ ] **combination** — Mouse só move segurando o botão (hover não move);
      intro de 2,2 s não pode ser pausada; mute e recorde só são salvos no fim.
- [ ] **show-do-milhao** — Sem som e sem suporte a teclado; revisar cobertura
      de perguntas por tema (alguns temas têm poucas perguntas por faixa).
- [ ] **quebra-brasil** — Mute não persiste entre sessões.
- [ ] **perdidos-no-jardim / mundo-de-blocos / mundo-dos-desastres** —
      Revisar performance e mensagens de erro WebGL (o fallback atual só aparece
      quando o contexto falha, sem orientação de como recuperar).
- [ ] **damas** — Sem `localStorage` (placar/nível não persistem entre sessões).

## Concluído

- [x] **aldeia** — Seleção múltipla (retângulo + Shift), pan por toque, zoom,
      minimapa, pausa/velocidade/som, save/continue, 3 dificuldades, IA
      reequilibrada, teto de população contando a fila, validação de posição de
      construção, reparo, ponto de reunião, projéteis de arqueiro, separação de
      unidades e bases aleatórias. (dez/2026)
