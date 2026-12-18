# 🐍 Jogo da Cobrinha — Arcade na Selva

Uma releitura moderna do clássico jogo da cobrinha, com visual inspirado em uma selva neon: seis fases, estrelas por tempo, recordes persistentes e controles para teclado, mouse e toque.

🏆 Premiado como **"Projeto do Mês - DevClub (Abril)"** na versão original.

## ✨ Novidades da versão 2.0

- **Tela inicial** com mascote, menu rápido e painel da jornada (fase atual, progresso, recorde geral, fases concluídas e maçãs devoradas).
- **6 fases sequenciais** — Clareira, Trilha do Rio, Mata Fechada, Cachoeira, Pico da Névoa e Coração da Selva — cada uma com ritmo, meta de maçãs, tema de cores próprio (tabuleiro, cobra e obstáculo), obstáculos temáticos (pedras, pedras do rio, troncos, pedras molhadas, pedras da névoa e rubis) e dica própria.
- **Estrelas por desempenho** (1 a 3 por fase, conforme o tempo até bater a meta) e **desbloqueio progressivo** da próxima fase. Ao bater a meta, a fase é liberada mas o jogo continua: a partida só termina ao perder ou ao preencher o tabuleiro inteiro.
- **Recordes e estatísticas** salvos no navegador (`localStorage`), com migração do recorde da versão anterior (`snakeHighScore`).
- **Tela de recordes** com placar detalhado por fase, tempo, estrelas e barra comparativa.
- **Configurações**: efeitos sonoros, vibração, grade reforçada, reduzir movimentos, modo livre e tela cheia.
- **Som sintetizado** via Web Audio (sem arquivos de áudio) e **vibração** em dispositivos compatíveis.
- **Controles completos**: teclado (setas/WASD + Espaço/Esc) no computador e, no celular, D-pad na tela ou swipe no tabuleiro (à escolha do jogador).
- **Acessibilidade e responsividade**: layout adaptado para desktop e celular, foco visível, regiões `aria-live`, respeito a `prefers-reduced-motion` e suporte a `prefers-reduced-transparency`.

## 🎮 Como jogar

- **Teclado:** setas ou `W A S D` para mover; `Espaço` pausa/continua; `Esc` pausa ou volta às fases; `Enter` confirma.
- **Toque (celular):** deslize o dedo sobre o tabuleiro ou use o D-pad exibido abaixo do tabuleiro, com os textos de instrução logo em seguida. No computador, use o teclado (setas/WASD) ou arraste com o mouse.
- Coma maçãs para bater a meta da fase (20 na primeira) antes de bater nas paredes, nos obstáculos ou no próprio corpo. A cada poucas maçãs (varia por fase), um novo obstáculo aparece no tabuleiro.
- Depois de bater a meta, continue jogando: a fase só acaba quando você perder ou quando o tabuleiro ficar cheio e a cobra não puder mais andar.

### Fases

| # | Fase | Meta para liberar a próxima | Ritmo |
|---|------|------|-------|
| 1 | Clareira | 20 maçãs | Tranquilo |
| 2 | Trilha do Rio | 24 maçãs | Moderado |
| 3 | Mata Fechada | 28 maçãs | Acelerado |
| 4 | Cachoeira | 32 maçãs | Intenso |
| 5 | Pico da Névoa | 36 maçãs | Muito intenso |
| 6 | Coração da Selva | 40 maçãs | Lendário |

## 🚀 Como executar

Não há build nem dependências: basta abrir o `index.html` em um navegador moderno ou servir a pasta localmente:

```bash
python -m http.server 8123
```

Depois acesse `http://localhost:8123`.

A versão original também está publicada em <a href="https://alansantos401.github.io/Jogo-Cobrinha/" target="_blank" rel="noopener noreferrer">alansantos401.github.io/Jogo-Cobrinha</a>.

## 📁 Estrutura

```text
Jogo-Cobrinha/
├── index.html            # telas e marcação semântica (sem CSS/JS inline)
├── style.css             # tokens, layout, componentes, animações e responsividade
├── script.js             # estado, renderização das telas, áudio e motor do jogo
├── assets/
│   ├── snake-3d.png      # mascote (Fluent Emoji 3D)
│   ├── apple-3d.png      # maçã (Fluent Emoji 3D)
│   ├── trophy-3d.png     # troféu (Fluent Emoji 3D)
│   ├── fonts/            # Outfit e Space Mono (subsets latin locais)
│   └── vendor/phosphor/  # ícones Phosphor locais (regular, fill e bold)
└── README.md
```

## 🛠️ Tecnologias

- HTML5 semântico
- CSS3 (custom properties, grid/flex, glassmorphism, media queries de movimento e transparência)
- JavaScript puro (módulo IIFE, Canvas 2D, Web Audio API, Pointer Events, ResizeObserver)
- Fontes e ícones hospedados localmente (sem dependência de CDN em tempo de execução)

## 📜 Créditos e licenças

- **Fluent Emoji 3D** (`snake-3d.png`, `apple-3d.png`, `trophy-3d.png`) — Microsoft, licença MIT.
- **Phosphor Icons** (`assets/vendor/phosphor/`) — licença MIT.
- **Outfit** (`assets/fonts/latin-*.woff2`) — SIL Open Font License 1.1, obtida via Fontsource.
- **Space Mono** (`assets/fonts/space-mono-*.woff2`) — SIL Open Font License 1.1, obtida via Fontsource.

---

Feito com carinho para a comunidade DevClub. 🐍💚
