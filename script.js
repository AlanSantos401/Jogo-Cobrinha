/* ==========================================================================
   Jogo da Cobrinha — Arcade na Selva
   script.js · estado, renderização das telas, áudio e motor do jogo
   ========================================================================== */

(() => {
  "use strict";

  const TAU = Math.PI * 2;
  const GRID = 20;
  const BOARD = 600;
  const CELL = BOARD / GRID;
  const STORAGE_KEY = "cobrinha.v2";
  const LEGACY_KEY = "snakeHighScore";

  const DIRS = {
    up: { x: 0, y: -1 },
    down: { x: 0, y: 1 },
    left: { x: -1, y: 0 },
    right: { x: 1, y: 0 },
  };
  const OPPOSITE = { up: "down", down: "up", left: "right", right: "left" };

  // Cada fase tem ritmo, meta, tema de cores e um traçado próprio para a arte de prévia.
  const PHASES = [
    {
      id: 1,
      name: "Clareira",
      shortName: "Clareira",
      pace: "Tranquilo",
      description: "Um começo calmo, com espaço de sobra para pegar o ritmo.",
      tip: "Pegue as maçãs em sequência: a cada quatro, uma pedra aparece no caminho.",
      target: 20,
      startSpeed: 220,
      minSpeed: 150,
      speedStep: 5,
      obstacleEvery: 4,
      initialObstacles: 0,
      parTime: 80,
      preview: {
        path: [[6, 5], [5, 5], [4, 5], [4, 6], [3, 6], [3, 7], [2, 7]],
        apple: [7, 4],
        obstacles: [],
      },
      theme: {
        key: "clareira",
        accent: "#b9ff5c",
        accent2: "#35d68a",
        previewBg: ["#0c2d1e", "#05170f"],
        board: {
          even: "#0c3522",
          odd: "#0f4029",
          sheen: ["rgba(170, 255, 120, 0.13)", "rgba(40, 140, 90, 0.03)", "rgba(0, 0, 0, 0.38)"],
          grid: "rgba(206, 255, 170, 0.055)",
          gridStrong: "rgba(206, 255, 170, 0.24)",
          motif: "grass",
          motifColor: "rgba(200, 255, 170, 0.1)",
          border: "rgba(206, 255, 176, 0.22)",
          ring: "rgba(185, 255, 92, 0.045)",
          glow: "rgba(130, 255, 95, 0.28)",
          frameBg: "#071c13",
        },
        snake: {
          glow: "rgba(130, 255, 100, 0.3)",
          outline: "rgba(4, 26, 14, 0.55)",
          body: [[0, "#e0ff76"], [0.32, "#abf253"], [0.7, "#5ace5b"], [1, "#2c9c60"]],
          sheen: "rgba(255, 255, 255, 0.16)",
          dots: "rgba(10, 70, 35, 0.2)",
          single: "#abf253",
          headGlow: "rgba(190, 255, 100, 0.5)",
          head: [[0, "#ecff9c"], [0.5, "#a9f257"], [1, "#42b95f"]],
          headStroke: "rgba(5, 32, 17, 0.52)",
        },
        obstacle: {
          style: "moss-rock",
          top: "#6a8773",
          mid: "#3f5d4d",
          bottom: "#1c3028",
          highlight: "rgba(210, 255, 175, 0.16)",
          accent: "rgba(168, 235, 100, 0.55)",
          edge: "rgba(4, 18, 12, 0.72)",
          detail: "rgba(8, 24, 17, 0.45)",
        },
        labels: {
          wall: "Você bateu na borda da clareira.",
          obstacle: "Uma pedra apareceu no caminho.",
        },
      },
    },
    {
      id: 2,
      name: "Trilha do Rio",
      shortName: "Trilha",
      pace: "Moderado",
      description: "O rio corre azul e as pedras lisas pedem desvio rápido.",
      tip: "Não espere a maçã ficar colada na parede. Faça curvas curtas para manter o controle.",
      target: 24,
      startSpeed: 200,
      minSpeed: 135,
      speedStep: 4,
      obstacleEvery: 3,
      initialObstacles: 2,
      parTime: 92,
      preview: {
        path: [[6, 6], [5, 6], [5, 5], [5, 4], [4, 4], [3, 4], [3, 5], [3, 6]],
        apple: [7, 4],
        obstacles: [[2, 3], [8, 6]],
      },
      theme: {
        key: "rio",
        accent: "#7fdcff",
        accent2: "#2f9fe0",
        previewBg: ["#082436", "#030f1a"],
        board: {
          even: "#0a2b40",
          odd: "#0d3650",
          sheen: ["rgba(110, 220, 255, 0.14)", "rgba(20, 110, 160, 0.04)", "rgba(0, 10, 25, 0.42)"],
          grid: "rgba(160, 230, 255, 0.06)",
          gridStrong: "rgba(170, 235, 255, 0.26)",
          motif: "waves",
          motifColor: "rgba(140, 225, 255, 0.16)",
          border: "rgba(140, 220, 255, 0.28)",
          ring: "rgba(110, 215, 255, 0.06)",
          glow: "rgba(70, 190, 255, 0.3)",
          frameBg: "#051a2a",
        },
        snake: {
          glow: "rgba(80, 210, 255, 0.34)",
          outline: "rgba(3, 24, 38, 0.6)",
          body: [[0, "#d8fbff"], [0.3, "#8fe8ff"], [0.68, "#3fb9f0"], [1, "#1a78c2"]],
          sheen: "rgba(255, 255, 255, 0.2)",
          dots: "rgba(8, 60, 100, 0.22)",
          single: "#6fdcff",
          headGlow: "rgba(120, 230, 255, 0.55)",
          head: [[0, "#effeff"], [0.45, "#8ce9ff"], [1, "#238bd8"]],
          headStroke: "rgba(4, 30, 46, 0.58)",
        },
        obstacle: {
          style: "river-pebble",
          top: "#a9d3e8",
          mid: "#4f86a4",
          bottom: "#223f55",
          highlight: "rgba(220, 248, 255, 0.35)",
          accent: "rgba(140, 230, 255, 0.65)",
          edge: "rgba(3, 18, 28, 0.75)",
          detail: "rgba(8, 34, 50, 0.45)",
        },
        labels: {
          wall: "Você saiu da trilha do rio.",
          obstacle: "Você esbarrou em uma pedra do rio.",
        },
      },
    },
    {
      id: 3,
      name: "Mata Fechada",
      shortName: "Mata",
      pace: "Acelerado",
      description: "Sombras, troncos e pouco espaço para errar.",
      tip: "Use o centro do tabuleiro: nas bordas, uma curva errada é fatal.",
      target: 28,
      startSpeed: 180,
      minSpeed: 122,
      speedStep: 4,
      obstacleEvery: 3,
      initialObstacles: 3,
      parTime: 110,
      preview: {
        path: [[6, 5], [6, 4], [5, 4], [4, 4], [4, 5], [4, 6], [5, 6], [6, 6]],
        apple: [7, 3],
        obstacles: [[2, 6], [8, 7], [3, 7]],
      },
      theme: {
        key: "mata",
        accent: "#9ee86a",
        accent2: "#3f9a4e",
        previewBg: ["#0b2212", "#041008"],
        board: {
          even: "#0f2a16",
          odd: "#14331c",
          sheen: ["rgba(150, 255, 120, 0.1)", "rgba(30, 100, 50, 0.04)", "rgba(0, 8, 3, 0.46)"],
          grid: "rgba(190, 255, 160, 0.055)",
          gridStrong: "rgba(190, 255, 160, 0.24)",
          motif: "leaves",
          motifColor: "rgba(190, 255, 140, 0.13)",
          border: "rgba(180, 240, 140, 0.24)",
          ring: "rgba(150, 235, 110, 0.05)",
          glow: "rgba(110, 220, 90, 0.26)",
          frameBg: "#06170d",
        },
        snake: {
          glow: "rgba(140, 230, 90, 0.3)",
          outline: "rgba(4, 20, 9, 0.58)",
          body: [[0, "#e9ff9e"], [0.28, "#b6e85c"], [0.66, "#66ad3f"], [1, "#2c6f3c"]],
          sheen: "rgba(255, 255, 255, 0.16)",
          dots: "rgba(12, 60, 24, 0.22)",
          single: "#b6e85c",
          headGlow: "rgba(190, 255, 120, 0.5)",
          head: [[0, "#f4ffc0"], [0.5, "#b9e95f"], [1, "#3c8a4a"]],
          headStroke: "rgba(5, 28, 12, 0.55)",
        },
        obstacle: {
          style: "stump",
          top: "#b58a5c",
          mid: "#7a5636",
          bottom: "#3d2a1c",
          highlight: "rgba(255, 220, 170, 0.22)",
          accent: "rgba(130, 210, 100, 0.6)",
          edge: "rgba(10, 16, 8, 0.78)",
          detail: "rgba(55, 32, 16, 0.6)",
        },
        labels: {
          wall: "Você bateu na borda da mata fechada.",
          obstacle: "Um tronco bloqueou o caminho.",
        },
      },
    },
    {
      id: 4,
      name: "Cachoeira",
      shortName: "Cachoeira",
      pace: "Intenso",
      description: "A água despenca em turquesa e cada maçã exige reflexo.",
      tip: "Pressione duas direções em sequência para contornar pedras sem perder o timing.",
      target: 32,
      startSpeed: 165,
      minSpeed: 110,
      speedStep: 3,
      obstacleEvery: 2,
      initialObstacles: 3,
      parTime: 128,
      preview: {
        path: [[7, 6], [6, 6], [5, 6], [5, 5], [5, 4], [4, 4], [3, 4], [3, 5]],
        apple: [7, 3],
        obstacles: [[2, 7], [8, 5], [8, 7]],
      },
      theme: {
        key: "cachoeira",
        accent: "#7af5ec",
        accent2: "#22a9b8",
        previewBg: ["#051f26", "#020c10"],
        board: {
          even: "#062b33",
          odd: "#083740",
          sheen: ["rgba(130, 255, 250, 0.13)", "rgba(20, 130, 140, 0.04)", "rgba(0, 14, 18, 0.44)"],
          grid: "rgba(170, 250, 250, 0.06)",
          gridStrong: "rgba(170, 250, 250, 0.26)",
          motif: "falls",
          motifColor: "rgba(180, 255, 250, 0.13)",
          border: "rgba(150, 245, 245, 0.26)",
          ring: "rgba(120, 245, 240, 0.055)",
          glow: "rgba(80, 230, 230, 0.3)",
          frameBg: "#041c22",
        },
        snake: {
          glow: "rgba(110, 255, 245, 0.34)",
          outline: "rgba(3, 26, 30, 0.58)",
          body: [[0, "#eaffff"], [0.3, "#a4fbf4"], [0.68, "#49d6dc"], [1, "#1e8fa6"]],
          sheen: "rgba(255, 255, 255, 0.2)",
          dots: "rgba(8, 70, 80, 0.2)",
          single: "#8cf5ef",
          headGlow: "rgba(160, 255, 250, 0.55)",
          head: [[0, "#ffffff"], [0.45, "#9ff8f2"], [1, "#28a9ba"]],
          headStroke: "rgba(4, 32, 36, 0.55)",
        },
        obstacle: {
          style: "waterfall-rock",
          top: "#8fd6df",
          mid: "#3d7e8c",
          bottom: "#1a3f4a",
          highlight: "rgba(230, 255, 255, 0.4)",
          accent: "rgba(210, 255, 255, 0.75)",
          edge: "rgba(2, 20, 26, 0.78)",
          detail: "rgba(10, 44, 52, 0.42)",
        },
        labels: {
          wall: "Você caiu da cachoeira.",
          obstacle: "Você bateu em uma pedra molhada.",
        },
      },
    },
    {
      id: 5,
      name: "Pico da Névoa",
      shortName: "Pico",
      pace: "Muito intenso",
      description: "Pouca margem, muita precisão. Só os mais atentos chegam ao topo.",
      tip: "Quando o caminho ficar apertado, prefira rodear a maçã a atravessar o próprio corpo.",
      target: 36,
      startSpeed: 152,
      minSpeed: 102,
      speedStep: 2,
      obstacleEvery: 2,
      initialObstacles: 4,
      parTime: 148,
      preview: {
        path: [[5, 7], [5, 6], [5, 5], [5, 4], [6, 4], [7, 4], [7, 5], [7, 6]],
        apple: [2, 4],
        obstacles: [[3, 3], [8, 7], [2, 6], [8, 3]],
      },
      theme: {
        key: "pico",
        accent: "#c9b8ff",
        accent2: "#8a7be0",
        previewBg: ["#17162d", "#080716"],
        board: {
          even: "#1d1d35",
          odd: "#252644",
          sheen: ["rgba(200, 190, 255, 0.14)", "rgba(110, 100, 180, 0.05)", "rgba(6, 4, 20, 0.42)"],
          grid: "rgba(215, 210, 255, 0.06)",
          gridStrong: "rgba(215, 210, 255, 0.26)",
          motif: "mist",
          motifColor: "rgba(220, 215, 255, 0.12)",
          border: "rgba(200, 190, 255, 0.26)",
          ring: "rgba(180, 165, 255, 0.06)",
          glow: "rgba(150, 130, 255, 0.3)",
          frameBg: "#121228",
        },
        snake: {
          glow: "rgba(180, 160, 255, 0.34)",
          outline: "rgba(10, 8, 30, 0.58)",
          body: [[0, "#f6f0ff"], [0.3, "#d3c2ff"], [0.68, "#9a87f0"], [1, "#5c4ab8"]],
          sheen: "rgba(255, 255, 255, 0.2)",
          dots: "rgba(40, 30, 100, 0.22)",
          single: "#c3b1ff",
          headGlow: "rgba(210, 195, 255, 0.55)",
          head: [[0, "#ffffff"], [0.48, "#cfc0ff"], [1, "#6656c8"]],
          headStroke: "rgba(14, 10, 38, 0.58)",
        },
        obstacle: {
          style: "mist-stone",
          top: "#b9b6d6",
          mid: "#6a678c",
          bottom: "#33314f",
          highlight: "rgba(240, 238, 255, 0.32)",
          accent: "rgba(205, 195, 255, 0.7)",
          edge: "rgba(10, 8, 26, 0.78)",
          detail: "rgba(30, 28, 54, 0.45)",
        },
        labels: {
          wall: "Você despencou do pico.",
          obstacle: "Uma pedra da névoa surgiu no caminho.",
        },
      },
    },
    {
      id: 6,
      name: "Coração da Selva",
      shortName: "Coração",
      pace: "Lendário",
      description: "A fase final: rubi, velocidade máxima e nenhuma desculpa.",
      tip: "Respire. Nas fases rápidas, antecipar a curva vale mais do que apertar o botão mais vezes.",
      target: 40,
      startSpeed: 140,
      minSpeed: 95,
      speedStep: 2,
      obstacleEvery: 2,
      initialObstacles: 5,
      parTime: 172,
      preview: {
        path: [[4, 6], [5, 6], [6, 6], [6, 5], [6, 4], [5, 4], [4, 4], [3, 4], [3, 5]],
        apple: [7, 7],
        obstacles: [[2, 7], [8, 3], [8, 6], [2, 3], [7, 5]],
      },
      theme: {
        key: "coracao",
        accent: "#ff8fb5",
        accent2: "#ffb85c",
        previewBg: ["#210b19", "#0c0308"],
        board: {
          even: "#2a1020",
          odd: "#351426",
          sheen: ["rgba(255, 120, 170, 0.13)", "rgba(140, 30, 80, 0.05)", "rgba(16, 2, 8, 0.44)"],
          grid: "rgba(255, 190, 210, 0.06)",
          gridStrong: "rgba(255, 190, 210, 0.25)",
          motif: "veins",
          motifColor: "rgba(255, 130, 170, 0.14)",
          border: "rgba(255, 150, 185, 0.28)",
          ring: "rgba(255, 120, 160, 0.06)",
          glow: "rgba(255, 90, 150, 0.3)",
          frameBg: "#1a0813",
        },
        snake: {
          glow: "rgba(255, 110, 160, 0.34)",
          outline: "rgba(30, 4, 16, 0.6)",
          body: [[0, "#ffe9a8"], [0.3, "#ffb45c"], [0.66, "#ff6f91"], [1, "#b42a6e"]],
          sheen: "rgba(255, 255, 255, 0.2)",
          dots: "rgba(120, 20, 60, 0.22)",
          single: "#ff9a78",
          headGlow: "rgba(255, 170, 190, 0.55)",
          head: [[0, "#fff3c9"], [0.45, "#ff9e8a"], [1, "#c9387c"]],
          headStroke: "rgba(40, 6, 22, 0.6)",
        },
        obstacle: {
          style: "ruby-stone",
          top: "#7a4a63",
          mid: "#40223a",
          bottom: "#1d0d19",
          highlight: "rgba(255, 190, 215, 0.25)",
          accent: "rgba(255, 120, 165, 0.75)",
          edge: "rgba(18, 4, 12, 0.8)",
          detail: "rgba(255, 120, 160, 0.5)",
        },
        labels: {
          wall: "Você bateu na borda do coração da selva.",
          obstacle: "Uma pedra de rubi apareceu no caminho.",
        },
      },
    },
  ];

  const el = (id) => document.getElementById(id);

  // ------------------------------------------------------------------------
  // Utilidades
  // ------------------------------------------------------------------------

  const pad2 = (value) => String(value).padStart(2, "0");

  const clamp = (value, min, max) => Math.min(max, Math.max(min, value));

  const toNonNegInt = (value) => {
    const parsed = Number(value);
    return Number.isFinite(parsed) && parsed > 0 ? Math.floor(parsed) : 0;
  };

  const formatNumber = (value) => Number(value || 0).toLocaleString("pt-BR");

  const formatTime = (ms) => {
    const total = Math.max(0, Math.round(ms / 1000));
    return `${Math.floor(total / 60)}:${pad2(total % 60)}`;
  };

  const storage = {
    get(key) {
      try {
        return window.localStorage.getItem(key);
      } catch (error) {
        return null;
      }
    },
    set(key, value) {
      try {
        window.localStorage.setItem(key, value);
      } catch (error) {
        /* armazenamento indisponível: o jogo continua funcionando na sessão */
      }
    },
    remove(key) {
      try {
        window.localStorage.removeItem(key);
      } catch (error) {
        /* nada a fazer */
      }
    },
  };

  function defaultState() {
    return {
      settings: {
        sound: true,
        haptics: true,
        grid: false,
        reduceMotion: false,
        freeMode: false,
      },
      phases: PHASES.map(() => ({ bestScore: 0, stars: 0, bestTime: null, plays: 0 })),
      totalApples: 0,
      totalGames: 0,
      lastPhase: 0,
    };
  }

  function loadState() {
    const base = defaultState();
    let parsed = null;
    try {
      const raw = storage.get(STORAGE_KEY);
      if (raw) parsed = JSON.parse(raw);
    } catch (error) {
      parsed = null;
    }
    if (!parsed || typeof parsed !== "object") return base;

    if (parsed.settings && typeof parsed.settings === "object") {
      Object.keys(base.settings).forEach((key) => {
        if (typeof parsed.settings[key] === "boolean") base.settings[key] = parsed.settings[key];
      });
    }

    if (Array.isArray(parsed.phases)) {
      base.phases = base.phases.map((fallback, index) => {
        const source = parsed.phases[index];
        if (!source || typeof source !== "object") return fallback;
        const time = Number(source.bestTime);
        return {
          bestScore: toNonNegInt(source.bestScore),
          stars: clamp(toNonNegInt(source.stars), 0, 3),
          bestTime: Number.isFinite(time) && time > 0 ? time : null,
          plays: toNonNegInt(source.plays),
        };
      });
    }

    base.totalApples = toNonNegInt(parsed.totalApples);
    base.totalGames = toNonNegInt(parsed.totalGames);
    base.lastPhase = clamp(toNonNegInt(parsed.lastPhase), 0, PHASES.length - 1);
    return base;
  }

  let state = loadState();

  const readLegacyScore = () => toNonNegInt(storage.get(LEGACY_KEY));

  function overallBest() {
    const phaseBest = state.phases.reduce((max, phase) => Math.max(max, phase.bestScore), 0);
    return Math.max(phaseBest, readLegacyScore());
  }

  function saveState() {
    storage.set(STORAGE_KEY, JSON.stringify(state));
    const best = overallBest();
    if (best > readLegacyScore()) storage.set(LEGACY_KEY, String(best));
  }

  function isPhaseCompleted(index) {
    return !!state.phases[index] && state.phases[index].stars > 0;
  }

  function completedCount() {
    return PHASES.reduce((total, phase, index) => total + (isPhaseCompleted(index) ? 1 : 0), 0);
  }

  function isPhaseUnlocked(index) {
    if (index === 0) return true;
    if (state.settings.freeMode) return true;
    return isPhaseCompleted(index) || isPhaseCompleted(index - 1);
  }

  function getCurrentPhaseIndex() {
    for (let index = 0; index < PHASES.length; index += 1) {
      if (isPhaseUnlocked(index) && !isPhaseCompleted(index)) return index;
    }
    return PHASES.length - 1;
  }

  function starsMarkup(stars) {
    let markup = "";
    for (let index = 0; index < 3; index += 1) {
      markup += `<i class="ph-fill ph-star${index < stars ? " is-earned" : ""}" aria-hidden="true"></i>`;
    }
    return markup;
  }

  // ------------------------------------------------------------------------
  // Som sintetizado (Web Audio) e vibração
  // ------------------------------------------------------------------------

  class SoundEngine {
    constructor() {
      this.context = null;
    }

    ensureContext() {
      if (!state.settings.sound) return null;
      const AudioContextClass = window.AudioContext || window.webkitAudioContext;
      if (!AudioContextClass) return null;
      if (!this.context) this.context = new AudioContextClass();
      if (this.context.state === "suspended") this.context.resume().catch(() => {});
      return this.context;
    }

    tone(frequency, duration, options = {}) {
      if (!state.settings.sound) return;
      const context = this.ensureContext();
      if (!context) return;
      const { type = "sine", gain = 0.035, delay = 0, slideTo = 0 } = options;
      const start = context.currentTime + delay;
      const oscillator = context.createOscillator();
      const volume = context.createGain();
      oscillator.type = type;
      oscillator.frequency.setValueAtTime(frequency, start);
      if (slideTo) oscillator.frequency.exponentialRampToValueAtTime(Math.max(40, slideTo), start + duration);
      volume.gain.setValueAtTime(0.0001, start);
      volume.gain.exponentialRampToValueAtTime(gain, start + 0.014);
      volume.gain.exponentialRampToValueAtTime(0.0001, start + duration);
      oscillator.connect(volume);
      volume.connect(context.destination);
      oscillator.start(start);
      oscillator.stop(start + duration + 0.04);
    }

    play(name) {
      if (!state.settings.sound) return;
      switch (name) {
        case "click":
          this.tone(520, 0.06, { type: "triangle", gain: 0.03, slideTo: 680 });
          break;
        case "start":
          this.tone(392, 0.1, { type: "triangle", gain: 0.04 });
          this.tone(523.25, 0.1, { type: "triangle", gain: 0.04, delay: 0.07 });
          this.tone(659.25, 0.16, { type: "triangle", gain: 0.045, delay: 0.14 });
          break;
        case "eat":
          this.tone(740, 0.07, { type: "triangle", gain: 0.035 });
          this.tone(987.77, 0.1, { type: "triangle", gain: 0.035, delay: 0.055 });
          break;
        case "pause":
          this.tone(440, 0.09, { type: "sine", gain: 0.03, slideTo: 300 });
          break;
        case "resume":
          this.tone(330, 0.09, { type: "sine", gain: 0.03, slideTo: 460 });
          break;
        case "gameover":
          this.tone(329.63, 0.16, { type: "triangle", gain: 0.045, slideTo: 246.94 });
          this.tone(246.94, 0.18, { type: "triangle", gain: 0.045, delay: 0.14, slideTo: 185 });
          this.tone(185, 0.24, { type: "triangle", gain: 0.045, delay: 0.28, slideTo: 123.47 });
          break;
        case "win":
          [523.25, 659.25, 783.99, 1046.5].forEach((note, index) => {
            this.tone(note, 0.2, { type: "triangle", gain: 0.045, delay: index * 0.09 });
          });
          this.tone(1318.51, 0.32, { type: "sine", gain: 0.035, delay: 0.38 });
          break;
        default:
          break;
      }
    }
  }

  const sound = new SoundEngine();

  function haptic(pattern = 8) {
    if (!state.settings.haptics) return;
    if (typeof navigator.vibrate === "function") {
      try {
        navigator.vibrate(pattern);
      } catch (error) {
        /* sem suporte ou bloqueado pelo navegador */
      }
    }
  }

  const motionQuery = window.matchMedia ? window.matchMedia("(prefers-reduced-motion: reduce)") : null;

  function isReducedMotion() {
    return state.settings.reduceMotion || !!(motionQuery && motionQuery.matches);
  }

  function applyMotionPreference() {
    document.documentElement.classList.toggle("reduce-motion", isReducedMotion());
  }

  // ------------------------------------------------------------------------
  // Desenho no canvas
  // ------------------------------------------------------------------------

  function roundRectPath(ctx, x, y, width, height, radius) {
    const r = Math.min(radius, width / 2, height / 2);
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + width, y, x + width, y + height, r);
    ctx.arcTo(x + width, y + height, x, y + height, r);
    ctx.arcTo(x, y + height, x, y, r);
    ctx.arcTo(x, y, x + width, y, r);
    ctx.closePath();
  }

  function drawApple(ctx, cx, cy, radius, time, simple = false) {
    const pulse = simple ? 1 : 1 + Math.sin(time * 0.005) * 0.045;
    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(pulse, pulse);

    if (!simple) {
      const ringPulse = 0.5 + 0.5 * Math.sin(time * 0.005);
      ctx.strokeStyle = `rgba(255, 120, 120, ${(0.16 + ringPulse * 0.14).toFixed(3)})`;
      ctx.lineWidth = Math.max(1.5, radius * 0.09);
      ctx.beginPath();
      ctx.arc(0, 0, radius * (1.65 + ringPulse * 0.15), 0, TAU);
      ctx.stroke();
    }

    ctx.fillStyle = "rgba(0, 0, 0, 0.28)";
    ctx.beginPath();
    ctx.ellipse(0, radius * 0.9, radius * 0.88, radius * 0.3, 0, 0, TAU);
    ctx.fill();

    const gradient = ctx.createRadialGradient(-radius * 0.35, -radius * 0.4, radius * 0.08, 0, 0, radius * 1.2);
    gradient.addColorStop(0, "#ffb3a8");
    gradient.addColorStop(0.32, "#ff6464");
    gradient.addColorStop(0.72, "#e63a4b");
    gradient.addColorStop(1, "#a91f36");
    ctx.fillStyle = gradient;
    ctx.beginPath();
    ctx.moveTo(0, -radius * 0.62);
    ctx.bezierCurveTo(radius * 0.28, -radius * 0.98, radius * 1.02, -radius * 0.78, radius * 0.98, -radius * 0.02);
    ctx.bezierCurveTo(radius * 0.96, radius * 0.64, radius * 0.5, radius * 1.04, 0, radius * 0.86);
    ctx.bezierCurveTo(-radius * 0.5, radius * 1.04, -radius * 0.96, radius * 0.64, -radius * 0.98, -radius * 0.02);
    ctx.bezierCurveTo(-radius * 1.02, -radius * 0.78, -radius * 0.28, -radius * 0.98, 0, -radius * 0.62);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = "rgba(70, 12, 24, 0.45)";
    ctx.lineWidth = Math.max(1.2, radius * 0.09);
    ctx.stroke();

    ctx.fillStyle = "rgba(255, 255, 255, 0.42)";
    ctx.beginPath();
    ctx.ellipse(-radius * 0.4, -radius * 0.3, radius * 0.16, radius * 0.27, -0.55, 0, TAU);
    ctx.fill();

    ctx.strokeStyle = "#7b4b25";
    ctx.lineWidth = Math.max(1.5, radius * 0.14);
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(0, -radius * 0.62);
    ctx.quadraticCurveTo(radius * 0.03, -radius * 0.95, radius * 0.2, -radius * 1.08);
    ctx.stroke();

    ctx.fillStyle = "#b7f05a";
    ctx.beginPath();
    ctx.ellipse(radius * 0.44, -radius * 0.98, radius * 0.36, radius * 0.16, -0.55, 0, TAU);
    ctx.fill();
    ctx.strokeStyle = "rgba(20, 60, 20, 0.35)";
    ctx.lineWidth = Math.max(1, radius * 0.045);
    ctx.beginPath();
    ctx.moveTo(radius * 0.18, -radius * 0.92);
    ctx.quadraticCurveTo(radius * 0.44, -radius * 1.0, radius * 0.66, -radius * 0.98);
    ctx.stroke();
    ctx.restore();
  }

  function drawBoardMotif(ctx, board, offsetX, offsetY, size, cells) {
    const cell = size / cells;
    ctx.save();
    ctx.strokeStyle = board.motifColor;
    ctx.fillStyle = board.motifColor;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";

    if (board.motif === "grass") {
      ctx.lineWidth = Math.max(1, cell * 0.05);
      for (let index = 0; index < cells * 3; index += 1) {
        const gx = offsetX + (((index * 7) % cells) + 0.24) * cell;
        const gy = offsetY + (((index * 11 + Math.floor(index / cells) * 3) % cells) + 0.74) * cell;
        ctx.beginPath();
        ctx.moveTo(gx, gy);
        ctx.quadraticCurveTo(gx - cell * 0.07, gy - cell * 0.2, gx + cell * 0.02, gy - cell * 0.32);
        ctx.moveTo(gx, gy);
        ctx.quadraticCurveTo(gx + cell * 0.1, gy - cell * 0.18, gx + cell * 0.15, gy - cell * 0.28);
        ctx.stroke();
      }
    } else if (board.motif === "waves") {
      ctx.lineWidth = Math.max(1, cell * 0.055);
      const lines = Math.max(4, Math.round(cells * 0.55));
      for (let line = 0; line < lines; line += 1) {
        const baseY = offsetY + ((line + 0.5) / lines) * size;
        ctx.beginPath();
        for (let step = 0; step <= 28; step += 1) {
          const ratio = step / 28;
          const px = offsetX + ratio * size;
          const py = baseY + Math.sin(ratio * Math.PI * 6 + line * 1.4) * cell * 0.16;
          if (step === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        }
        ctx.stroke();
      }
    } else if (board.motif === "leaves") {
      for (let index = 0; index < cells * 2; index += 1) {
        const lx = offsetX + (((index * 5) % cells) + 0.4) * cell;
        const ly = offsetY + (((index * 9 + Math.floor(index / cells) * 2) % cells) + 0.45) * cell;
        ctx.save();
        ctx.translate(lx, ly);
        ctx.rotate(((index % 5) - 2) * 0.5);
        ctx.beginPath();
        ctx.ellipse(0, 0, cell * 0.24, cell * 0.1, 0, 0, TAU);
        ctx.fill();
        ctx.restore();
      }
    } else if (board.motif === "falls") {
      ctx.lineWidth = Math.max(1, cell * 0.07);
      for (let index = 0; index < cells * 2; index += 1) {
        const fx = offsetX + (((index * 3) % cells) + 0.3 + (index % 3) * 0.15) * cell;
        const startY = offsetY + ((index * 7) % cells) * cell;
        const length = cell * (1.2 + (index % 4) * 0.55);
        ctx.beginPath();
        ctx.moveTo(fx, startY);
        ctx.lineTo(fx, Math.min(offsetY + size, startY + length));
        ctx.stroke();
      }
    } else if (board.motif === "mist") {
      for (let index = 0; index < 7; index += 1) {
        const mx = offsetX + (((index * 13) % 10) + 0.5) * 0.1 * size;
        const my = offsetY + (((index * 7) % 10) + 0.5) * 0.1 * size;
        ctx.globalAlpha = 0.55 + (index % 3) * 0.15;
        ctx.beginPath();
        ctx.ellipse(mx, my, size * 0.16, size * 0.06, ((index % 3) - 1) * 0.35, 0, TAU);
        ctx.fill();
      }
    } else if (board.motif === "veins") {
      ctx.lineWidth = Math.max(1, cell * 0.05);
      for (let index = 0; index < 6; index += 1) {
        const fromLeft = index % 2 === 0;
        const startX = offsetX + (fromLeft ? cell * 1.6 : size - cell * 1.6);
        const startY = offsetY + ((index + 0.5) / 6) * size;
        const dir = fromLeft ? 1 : -1;
        ctx.beginPath();
        ctx.moveTo(startX, startY);
        ctx.quadraticCurveTo(
          startX + dir * size * 0.16,
          startY - cell * 0.3,
          startX + dir * size * 0.28,
          startY + cell * 0.15,
        );
        ctx.moveTo(startX + dir * size * 0.14, startY - cell * 0.05);
        ctx.quadraticCurveTo(
          startX + dir * size * 0.2,
          startY + cell * 0.2,
          startX + dir * size * 0.22,
          startY + cell * 0.42,
        );
        ctx.stroke();
      }
    }
    ctx.restore();
  }

  function drawObstacle(ctx, cx, cy, cell, theme) {
    const obstacle = (theme || PHASES[0].theme).obstacle;
    const style = obstacle.style;
    const size = cell * 0.78;
    const r = size * 0.26;
    ctx.save();
    ctx.translate(cx, cy);

    if (style === "river-pebble") {
      const rx = size * 0.48;
      const ry = size * 0.4;
      ctx.fillStyle = "rgba(0, 0, 0, 0.26)";
      ctx.beginPath();
      ctx.ellipse(0, ry * 0.82, rx * 0.92, ry * 0.32, 0, 0, TAU);
      ctx.fill();

      ctx.strokeStyle = obstacle.accent;
      ctx.lineWidth = Math.max(1, cell * 0.045);
      ctx.globalAlpha = 0.75;
      ctx.beginPath();
      ctx.ellipse(0, ry * 0.16, rx * 1.08, ry * 0.9, 0, 0.2, Math.PI - 0.2);
      ctx.stroke();
      ctx.globalAlpha = 0.38;
      ctx.beginPath();
      ctx.ellipse(0, ry * 0.22, rx * 1.34, ry * 1.14, 0, 0.3, Math.PI - 0.3);
      ctx.stroke();
      ctx.globalAlpha = 1;

      const gradient = ctx.createLinearGradient(0, -ry, 0, ry);
      gradient.addColorStop(0, obstacle.top);
      gradient.addColorStop(0.45, obstacle.mid);
      gradient.addColorStop(1, obstacle.bottom);
      ctx.fillStyle = gradient;
      ctx.beginPath();
      ctx.ellipse(0, 0, rx, ry, -0.16, 0, TAU);
      ctx.fill();
      ctx.strokeStyle = obstacle.edge;
      ctx.lineWidth = Math.max(1.5, cell * 0.06);
      ctx.stroke();

      ctx.fillStyle = obstacle.highlight;
      ctx.beginPath();
      ctx.ellipse(-rx * 0.28, -ry * 0.36, rx * 0.3, ry * 0.15, -0.35, 0, TAU);
      ctx.fill();

      ctx.fillStyle = obstacle.accent;
      ctx.beginPath();
      ctx.arc(rx * 0.52, ry * 0.5, size * 0.05, 0, TAU);
      ctx.arc(-rx * 0.58, ry * 0.48, size * 0.035, 0, TAU);
      ctx.fill();
      ctx.restore();
      return;
    }

    if (style === "mist-stone" || style === "ruby-stone") {
      const aura = ctx.createRadialGradient(0, 0, size * 0.18, 0, 0, size * 0.95);
      aura.addColorStop(0, obstacle.accent);
      aura.addColorStop(1, "rgba(0, 0, 0, 0)");
      ctx.globalAlpha = style === "mist-stone" ? 0.28 : 0.2;
      ctx.fillStyle = aura;
      ctx.beginPath();
      ctx.arc(0, 0, size * 0.95, 0, TAU);
      ctx.fill();
      ctx.globalAlpha = 1;
    }

    ctx.fillStyle = "rgba(0, 0, 0, 0.28)";
    ctx.beginPath();
    ctx.ellipse(0, size * 0.36, size * 0.4, size * 0.15, 0, 0, TAU);
    ctx.fill();

    const width = style === "stump" ? size * 0.88 : size;
    const height = style === "stump" ? size * 0.82 : size;
    const top = -height / 2;
    const left = -width / 2;
    const radius = style === "stump" ? size * 0.2 : r;

    roundRectPath(ctx, left, top, width, height, radius);
    const gradient = ctx.createLinearGradient(0, top, 0, height / 2);
    gradient.addColorStop(0, obstacle.top);
    gradient.addColorStop(0.42, obstacle.mid);
    gradient.addColorStop(1, obstacle.bottom);
    ctx.fillStyle = gradient;
    ctx.fill();

    ctx.save();
    ctx.clip();
    ctx.fillStyle = obstacle.highlight;
    ctx.fillRect(left, top, width, height * 0.24);
    if (style === "waterfall-rock") {
      for (let index = 0; index < 3; index += 1) {
        const streakX = left + width * (0.28 + index * 0.22);
        ctx.fillRect(streakX, top, width * 0.07, height * 0.62);
      }
    } else if (style === "stump") {
      ctx.fillStyle = obstacle.detail;
      for (let index = 0; index < 4; index += 1) {
        ctx.fillRect(left, top + height * (0.28 + index * 0.16), width, height * 0.045);
      }
    } else {
      ctx.fillStyle = obstacle.detail;
      ctx.beginPath();
      ctx.moveTo(size * 0.15, top);
      ctx.lineTo(width / 2, -height * 0.05);
      ctx.lineTo(width / 2, height / 2);
      ctx.lineTo(size * 0.05, height / 2);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();

    if (style === "stump") {
      ctx.fillStyle = obstacle.top;
      ctx.beginPath();
      ctx.ellipse(0, top + height * 0.04, width * 0.34, height * 0.14, 0, 0, TAU);
      ctx.fill();
      ctx.strokeStyle = obstacle.detail;
      ctx.lineWidth = Math.max(1, cell * 0.045);
      ctx.stroke();
      ctx.beginPath();
      ctx.ellipse(0, top + height * 0.04, width * 0.17, height * 0.07, 0, 0, TAU);
      ctx.stroke();
      ctx.fillStyle = obstacle.accent;
      ctx.beginPath();
      ctx.arc(-width * 0.3, height * 0.28, size * 0.075, 0, TAU);
      ctx.arc(width * 0.18, height * 0.36, size * 0.055, 0, TAU);
      ctx.fill();
    }

    roundRectPath(ctx, left, top, width, height, radius);
    ctx.strokeStyle = obstacle.edge;
    ctx.lineWidth = Math.max(1.5, cell * 0.065);
    ctx.stroke();

    if (style === "moss-rock") {
      ctx.fillStyle = obstacle.accent;
      ctx.beginPath();
      ctx.arc(left + width * 0.26, top + height * 0.25, size * 0.075, 0, TAU);
      ctx.arc(left + width * 0.46, top + height * 0.19, size * 0.045, 0, TAU);
      ctx.fill();
      ctx.strokeStyle = obstacle.detail;
      ctx.lineWidth = Math.max(1, cell * 0.045);
      ctx.beginPath();
      ctx.moveTo(left + width * 0.62, top + height * 0.48);
      ctx.lineTo(left + width * 0.72, top + height * 0.6);
      ctx.lineTo(left + width * 0.63, top + height * 0.72);
      ctx.stroke();
    } else if (style === "waterfall-rock") {
      ctx.fillStyle = obstacle.highlight;
      roundRectPath(ctx, left + width * 0.12, top + height * 0.04, width * 0.76, height * 0.16, size * 0.08);
      ctx.fill();
      ctx.fillStyle = obstacle.accent;
      ctx.beginPath();
      ctx.arc(left + width * 0.25, top + height * 0.82, size * 0.045, 0, TAU);
      ctx.arc(left + width * 0.76, top + height * 0.7, size * 0.035, 0, TAU);
      ctx.fill();
    } else if (style === "mist-stone") {
      ctx.strokeStyle = obstacle.accent;
      ctx.lineWidth = Math.max(1, cell * 0.045);
      ctx.globalAlpha = 0.55;
      ctx.beginPath();
      ctx.arc(0, 0, size * 0.44, Math.PI * 0.12, Math.PI * 0.72);
      ctx.stroke();
      ctx.globalAlpha = 1;
    } else if (style === "ruby-stone") {
      ctx.save();
      ctx.strokeStyle = obstacle.accent;
      ctx.shadowColor = obstacle.accent;
      ctx.shadowBlur = cell * 0.35;
      ctx.lineWidth = Math.max(1.4, cell * 0.06);
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(left + width * 0.34, top + height * 0.22);
      ctx.lineTo(left + width * 0.52, top + height * 0.44);
      ctx.lineTo(left + width * 0.44, top + height * 0.62);
      ctx.lineTo(left + width * 0.66, top + height * 0.8);
      ctx.moveTo(left + width * 0.52, top + height * 0.44);
      ctx.lineTo(left + width * 0.74, top + height * 0.34);
      ctx.stroke();
      ctx.restore();
    }
    ctx.restore();
  }

  function drawSnakeHead(ctx, cx, cy, angle, radius, time, active, theme) {
    const snakeTheme = (theme || PHASES[0].theme).snake;
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(angle);

    ctx.shadowColor = snakeTheme.headGlow;
    ctx.shadowBlur = radius * 0.9;
    const gradient = ctx.createRadialGradient(-radius * 0.25, -radius * 0.3, radius * 0.1, 0, 0, radius * 1.15);
    snakeTheme.head.forEach(([offset, color]) => gradient.addColorStop(offset, color));
    ctx.fillStyle = gradient;
    ctx.beginPath();
    ctx.ellipse(radius * 0.06, 0, radius * 1.08, radius, 0, 0, TAU);
    ctx.fill();
    ctx.shadowBlur = 0;
    ctx.shadowColor = "transparent";
    ctx.strokeStyle = snakeTheme.headStroke;
    ctx.lineWidth = Math.max(1.5, radius * 0.13);
    ctx.stroke();

    ctx.fillStyle = "rgba(255, 120, 110, 0.22)";
    ctx.beginPath();
    ctx.ellipse(radius * 0.1, -radius * 0.66, radius * 0.18, radius * 0.11, 0, 0, TAU);
    ctx.ellipse(radius * 0.1, radius * 0.66, radius * 0.18, radius * 0.11, 0, 0, TAU);
    ctx.fill();

    for (const side of [-1, 1]) {
      ctx.fillStyle = "#f8fff0";
      ctx.beginPath();
      ctx.ellipse(radius * 0.36, side * radius * 0.44, radius * 0.3, radius * 0.34, 0, 0, TAU);
      ctx.fill();
      ctx.strokeStyle = "rgba(7, 38, 20, 0.4)";
      ctx.lineWidth = Math.max(1, radius * 0.07);
      ctx.stroke();
      ctx.fillStyle = "#0a1c11";
      ctx.beginPath();
      ctx.arc(radius * 0.5, side * radius * 0.42, radius * 0.16, 0, TAU);
      ctx.fill();
      ctx.fillStyle = "#ffffff";
      ctx.beginPath();
      ctx.arc(radius * 0.55, side * radius * 0.35, radius * 0.06, 0, TAU);
      ctx.fill();
    }

    ctx.fillStyle = "rgba(8, 40, 18, 0.6)";
    ctx.beginPath();
    ctx.arc(radius * 0.92, -radius * 0.14, radius * 0.065, 0, TAU);
    ctx.arc(radius * 0.92, radius * 0.14, radius * 0.065, 0, TAU);
    ctx.fill();

    let extension = radius * 0.55;
    if (active) {
      const wave = Math.sin(time * 0.012);
      extension = wave > 0.55 ? radius * 1.05 : radius * 0.42;
    }
    ctx.strokeStyle = "#ff5a64";
    ctx.lineWidth = Math.max(1.5, radius * 0.12);
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.beginPath();
    ctx.moveTo(radius * 0.99, 0);
    ctx.lineTo(radius * 0.99 + extension, 0);
    ctx.moveTo(radius * 0.99 + extension, 0);
    ctx.lineTo(radius * 0.99 + extension + radius * 0.26, -radius * 0.2);
    ctx.moveTo(radius * 0.99 + extension, 0);
    ctx.lineTo(radius * 0.99 + extension + radius * 0.26, radius * 0.2);
    ctx.stroke();
    ctx.restore();
  }

  function drawSnakePath(ctx, points, cell, options = {}) {
    const { time = 0, active = false, dx = 0, dy = 0, theme } = options;
    const snakeTheme = (theme || PHASES[0].theme).snake;

    if (points.length > 1) {
      ctx.save();
      ctx.lineCap = "round";
      ctx.lineJoin = "round";
      const trace = () => {
        ctx.beginPath();
        ctx.moveTo(points[0].x, points[0].y);
        for (let index = 1; index < points.length; index += 1) ctx.lineTo(points[index].x, points[index].y);
      };

      ctx.save();
      ctx.shadowColor = snakeTheme.glow;
      ctx.shadowBlur = cell * 0.55;
      trace();
      ctx.strokeStyle = snakeTheme.outline;
      ctx.lineWidth = cell * 0.82;
      ctx.stroke();
      ctx.restore();

      const last = points[points.length - 1];
      const gradient = ctx.createLinearGradient(points[0].x, points[0].y, last.x, last.y);
      snakeTheme.body.forEach(([offset, color]) => gradient.addColorStop(offset, color));
      trace();
      ctx.strokeStyle = gradient;
      ctx.lineWidth = cell * 0.66;
      ctx.stroke();

      trace();
      ctx.strokeStyle = snakeTheme.sheen;
      ctx.lineWidth = cell * 0.12;
      ctx.stroke();

      ctx.fillStyle = snakeTheme.dots;
      for (let index = 1; index < points.length; index += 2) {
        ctx.beginPath();
        ctx.arc(points[index].x, points[index].y, cell * 0.085, 0, TAU);
        ctx.fill();
      }
      ctx.restore();
    } else if (points.length === 1) {
      ctx.fillStyle = snakeTheme.single;
      ctx.beginPath();
      ctx.arc(points[0].x, points[0].y, cell * 0.33, 0, TAU);
      ctx.fill();
    }

    const angle = dx || dy ? Math.atan2(dy, dx) : 0;
    drawSnakeHead(ctx, points[0].x, points[0].y, angle, cell * 0.46, time, active, theme);
  }

  // Arte de prévia das fases: tabuleiro 10 x 10 com o tema e o traçado de cada fase.
  function drawPreviewArt(canvas, phaseIndex) {
    const phase = PHASES[phaseIndex];
    const ctx = canvas.getContext("2d");
    if (!ctx || !phase) return;

    const theme = phase.theme;
    const board = theme.board;
    const width = canvas.width;
    const height = canvas.height;
    const size = Math.min(width, height);
    const cell = size / 10;
    const offsetX = (width - size) / 2;
    const offsetY = (height - size) / 2;

    const background = ctx.createLinearGradient(0, 0, 0, height);
    background.addColorStop(0, theme.previewBg[0]);
    background.addColorStop(1, theme.previewBg[1]);
    ctx.fillStyle = background;
    ctx.fillRect(0, 0, width, height);

    for (let y = 0; y < 10; y += 1) {
      for (let x = 0; x < 10; x += 1) {
        ctx.fillStyle = (x + y) % 2 === 0 ? board.even : board.odd;
        ctx.fillRect(offsetX + x * cell, offsetY + y * cell, cell + 0.5, cell + 0.5);
      }
    }

    drawBoardMotif(ctx, board, offsetX, offsetY, size, 10);

    const sheen = ctx.createRadialGradient(width * 0.5, height * 0.42, width * 0.05, width * 0.5, height * 0.5, Math.max(width, height) * 0.68);
    sheen.addColorStop(0, board.sheen[0]);
    sheen.addColorStop(0.55, board.sheen[1]);
    sheen.addColorStop(1, board.sheen[2]);
    ctx.fillStyle = sheen;
    ctx.fillRect(0, 0, width, height);

    ctx.strokeStyle = board.grid;
    ctx.lineWidth = 1;
    for (let index = 1; index < 10; index += 1) {
      ctx.beginPath();
      ctx.moveTo(offsetX + index * cell, offsetY);
      ctx.lineTo(offsetX + index * cell, offsetY + size);
      ctx.moveTo(offsetX, offsetY + index * cell);
      ctx.lineTo(offsetX + size, offsetY + index * cell);
      ctx.stroke();
    }

    const toPoint = ([x, y]) => ({
      x: offsetX + (x + 0.5) * cell,
      y: offsetY + (y + 0.5) * cell,
    });

    phase.preview.obstacles.forEach(([x, y]) => {
      drawObstacle(ctx, offsetX + (x + 0.5) * cell, offsetY + (y + 0.5) * cell, cell, theme);
    });

    const apple = toPoint(phase.preview.apple);
    drawApple(ctx, apple.x, apple.y, cell * 0.3, 0, true);

    const points = phase.preview.path.map(toPoint);
    const head = points[0];
    const body = points[1];
    drawSnakePath(ctx, points, cell, {
      dx: head.x - body.x,
      dy: head.y - body.y,
      time: 0,
      active: false,
      theme,
    });
  }

  // ------------------------------------------------------------------------
  // Motor do jogo
  // ------------------------------------------------------------------------

  let currentScreen = "home";
  let currentPhaseIndex = 0;
  let mode = "ready"; // ready | running | paused | over | won
  let snake = [];
  let prevSnake = [];
  let direction = { ...DIRS.right };
  let inputQueue = [];
  let food = { x: 14, y: 6 };
  let obstacles = [];
  let speed = 200;
  let tickAcc = 0;
  let tickProgress = 0;
  let pausedProgress = 0;
  let runElapsed = 0;
  let applesEaten = 0;
  let score = 0;
  let lastStars = 0;
  let lastWinTime = 0;
  let targetReached = false;
  let overReason = "wall";
  let particles = [];
  let shakeTime = 0;
  let shakeDuration = 220;
  let shakePower = 5;
  let rafId = null;
  let lastFrame = 0;

  const cellKey = (x, y) => `${x},${y}`;
  const cellCenter = (cell) => ({
    x: (cell.x + 0.5) * CELL,
    y: (cell.y + 0.5) * CELL,
  });

  function currentDirKey() {
    if (direction.x === 1) return "right";
    if (direction.x === -1) return "left";
    if (direction.y === -1) return "up";
    return "down";
  }

  function placeFood() {
    const snakeCells = new Set(snake.map((segment) => cellKey(segment.x, segment.y)));
    const obstacleCells = new Set(obstacles.map((rock) => cellKey(rock.x, rock.y)));
    const blocked = (x, y) =>
      x < 0 ||
      x >= GRID ||
      y < 0 ||
      y >= GRID ||
      snakeCells.has(cellKey(x, y)) ||
      obstacleCells.has(cellKey(x, y));

    const preferred = [];
    const fallback = [];
    for (let y = 0; y < GRID; y += 1) {
      for (let x = 0; x < GRID; x += 1) {
        if (blocked(x, y)) continue;
        let freeNeighbors = 0;
        Object.values(DIRS).forEach((dir) => {
          if (!blocked(x + dir.x, y + dir.y)) freeNeighbors += 1;
        });
        if (freeNeighbors >= 2) preferred.push({ x, y });
        else fallback.push({ x, y });
      }
    }

    const pool = preferred.length ? preferred : fallback;
    if (!pool.length) return false;
    food = pool[Math.floor(Math.random() * pool.length)];
    return true;
  }

  function placeObstacle() {
    const blocked = new Set();
    const add = (x, y) => {
      if (x >= 0 && x < GRID && y >= 0 && y < GRID) blocked.add(cellKey(x, y));
    };

    snake.forEach((segment) => add(segment.x, segment.y));
    obstacles.forEach((rock) => add(rock.x, rock.y));

    // Não nasce pedra colada na cabeça nem no corredor à frente dela.
    const head = snake[0];
    Object.values(DIRS).forEach((dir) => add(head.x + dir.x, head.y + dir.y));
    for (let step = 1; step <= 3; step += 1) {
      add(head.x + direction.x * step, head.y + direction.y * step);
    }

    // Nem em cima da maçã ou bloqueando todos os acessos a ela.
    add(food.x, food.y);
    Object.values(DIRS).forEach((dir) => add(food.x + dir.x, food.y + dir.y));

    for (let attempt = 0; attempt < 240; attempt += 1) {
      const x = 1 + Math.floor(Math.random() * (GRID - 2));
      const y = 1 + Math.floor(Math.random() * (GRID - 2));
      if (!blocked.has(cellKey(x, y))) {
        obstacles.push({ x, y });
        return;
      }
    }
  }

  // ---------- Partículas ----------

  function spawnBurst(x, y, colors, options = {}) {
    if (isReducedMotion()) return;
    const {
      count = 12,
      speed: speedBase = 120,
      gravity = 200,
      life = 0.55,
      size = 4,
      type = "circle",
      lift = 0,
    } = options;
    for (let index = 0; index < count; index += 1) {
      const angle = Math.random() * TAU;
      const velocity = speedBase * (0.35 + Math.random() * 0.85);
      particles.push({
        type,
        x,
        y,
        vx: Math.cos(angle) * velocity,
        vy: Math.sin(angle) * velocity - lift,
        gravity,
        life: 0,
        maxLife: life * (0.75 + Math.random() * 0.5),
        size: size * (0.65 + Math.random() * 0.7),
        color: colors[Math.floor(Math.random() * colors.length)],
        rotation: Math.random() * TAU,
        spin: (Math.random() - 0.5) * 9,
      });
    }
  }

  function spawnText(x, y, text, color = "#d8ff8a") {
    if (isReducedMotion()) return;
    particles.push({
      type: "text",
      x,
      y,
      vx: 0,
      vy: -54,
      gravity: 24,
      life: 0,
      maxLife: 0.85,
      size: 21,
      color,
      text,
      rotation: 0,
      spin: 0,
    });
  }

  function spawnEatEffect(cell) {
    const center = cellCenter(cell);
    spawnBurst(center.x, center.y, ["#ff8b8b", "#ffc857", "#c9ff6b", "#f4ffe0"], {
      count: 14,
      speed: 125,
      gravity: 230,
      life: 0.55,
      size: 4.2,
    });
    spawnText(center.x, center.y - CELL * 0.55, "+10");
  }

  function spawnDeathEffect() {
    const center = cellCenter(snake[0]);
    spawnBurst(center.x, center.y, ["#ff6b6b", "#ffc857", "#8de05a"], {
      count: 16,
      speed: 155,
      gravity: 240,
      life: 0.65,
      size: 4.4,
    });
  }

  function spawnWinConfetti() {
    if (isReducedMotion()) return;
    const colors = ["#c9ff6b", "#ffc857", "#ff8b8b", "#6fe05a", "#f4ffe0", "#b9ff5c"];
    for (let index = 0; index < 46; index += 1) {
      particles.push({
        type: "confetti",
        x: 40 + Math.random() * (BOARD - 80),
        y: -30 - Math.random() * 100,
        vx: (Math.random() - 0.5) * 130,
        vy: 70 + Math.random() * 110,
        gravity: 120,
        life: 0,
        maxLife: 1.5 + Math.random() * 1.3,
        size: 5.5 + Math.random() * 5,
        color: colors[Math.floor(Math.random() * colors.length)],
        rotation: Math.random() * TAU,
        spin: (Math.random() - 0.5) * 11,
      });
    }
  }

  function updateParticles(dt) {
    if (!particles.length) return;
    const seconds = dt / 1000;
    particles.forEach((particle) => {
      particle.life += seconds;
      particle.x += particle.vx * seconds;
      particle.y += particle.vy * seconds;
      particle.vy += particle.gravity * seconds;
      particle.rotation += particle.spin * seconds;
    });
    particles = particles.filter((particle) => particle.life < particle.maxLife);
  }

  function drawParticles(ctx) {
    if (!particles.length) return;
    ctx.save();
    particles.forEach((particle) => {
      const alpha = clamp(1 - particle.life / particle.maxLife, 0, 1);
      ctx.globalAlpha = alpha;
      if (particle.type === "text") {
        ctx.font = `800 ${particle.size}px Outfit, "Segoe UI", sans-serif`;
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.lineJoin = "round";
        ctx.strokeStyle = "rgba(4, 22, 12, 0.8)";
        ctx.lineWidth = 5;
        ctx.strokeText(particle.text, particle.x, particle.y);
        ctx.fillStyle = particle.color;
        ctx.fillText(particle.text, particle.x, particle.y);
      } else if (particle.type === "confetti") {
        ctx.save();
        ctx.translate(particle.x, particle.y);
        ctx.rotate(particle.rotation);
        ctx.fillStyle = particle.color;
        ctx.fillRect(-particle.size * 0.75, -particle.size * 0.36, particle.size * 1.5, particle.size * 0.72);
        ctx.restore();
      } else {
        ctx.fillStyle = particle.color;
        ctx.beginPath();
        ctx.arc(particle.x, particle.y, particle.size, 0, TAU);
        ctx.fill();
      }
    });
    ctx.restore();
  }

  function triggerShake(power, duration) {
    if (isReducedMotion()) return;
    shakePower = power;
    shakeDuration = duration;
    shakeTime = duration;
  }

  // ---------- Tabuleiro e cobra ----------

  function drawGameBoard(ctx) {
    const board = PHASES[currentPhaseIndex].theme.board;
    for (let y = 0; y < GRID; y += 1) {
      for (let x = 0; x < GRID; x += 1) {
        ctx.fillStyle = (x + y) % 2 === 0 ? board.even : board.odd;
        ctx.fillRect(x * CELL, y * CELL, CELL + 0.5, CELL + 0.5);
      }
    }

    drawBoardMotif(ctx, board, 0, 0, BOARD, GRID);

    const sheen = ctx.createRadialGradient(BOARD * 0.5, BOARD * 0.42, 40, BOARD * 0.5, BOARD * 0.5, BOARD * 0.72);
    sheen.addColorStop(0, board.sheen[0]);
    sheen.addColorStop(0.5, board.sheen[1]);
    sheen.addColorStop(1, board.sheen[2]);
    ctx.fillStyle = sheen;
    ctx.fillRect(0, 0, BOARD, BOARD);

    ctx.lineWidth = state.settings.grid ? 1.6 : 1;
    ctx.strokeStyle = state.settings.grid ? board.gridStrong : board.grid;
    ctx.beginPath();
    for (let index = 1; index < GRID; index += 1) {
      const position = index * CELL;
      ctx.moveTo(position, 0);
      ctx.lineTo(position, BOARD);
      ctx.moveTo(0, position);
      ctx.lineTo(BOARD, position);
    }
    ctx.stroke();
  }

  function getRenderSnakeCells() {
    let progress;
    if (mode === "running") progress = tickProgress;
    else if (mode === "paused") progress = pausedProgress;
    else if (mode === "won") progress = 1;
    else progress = 0;

    return snake.map((segment, index) => {
      const previous = prevSnake[index] || prevSnake[prevSnake.length - 1] || segment;
      return {
        x: previous.x + (segment.x - previous.x) * progress,
        y: previous.y + (segment.y - previous.y) * progress,
      };
    });
  }

  function drawGame(time) {
    const canvas = el("game-canvas");
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const reduced = isReducedMotion();
    const scale = canvas.width / BOARD;
    ctx.setTransform(scale, 0, 0, scale, 0, 0);
    ctx.clearRect(0, 0, BOARD, BOARD);

    ctx.save();
    if (!reduced && shakeTime > 0) {
      const amount = shakePower * (shakeTime / shakeDuration);
      ctx.translate((Math.random() * 2 - 1) * amount, (Math.random() * 2 - 1) * amount);
    }

    const theme = PHASES[currentPhaseIndex].theme;
    drawGameBoard(ctx);

    const appleCenter = cellCenter(food);
    drawApple(ctx, appleCenter.x, appleCenter.y, CELL * 0.34, reduced ? 0 : time, false);

    obstacles.forEach((rock) => {
      const center = cellCenter(rock);
      drawObstacle(ctx, center.x, center.y, CELL, theme);
    });

    const points = getRenderSnakeCells().map(cellCenter);
    drawSnakePath(ctx, points, CELL, {
      time: reduced ? 0 : time,
      active: mode === "running" && !reduced,
      dx: direction.x,
      dy: direction.y,
      theme,
    });

    drawParticles(ctx);
    ctx.restore();
  }

  function resizeGameCanvas() {
    const canvas = el("game-canvas");
    const rect = canvas.getBoundingClientRect();
    if (!rect.width) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const pixels = clamp(Math.round(rect.width * dpr), 280, 1600);
    if (canvas.width !== pixels || canvas.height !== pixels) {
      canvas.width = pixels;
      canvas.height = pixels;
    }
  }

  // ---------- Ciclo de uma partida ----------

  const PHASE_STYLE_VARS = [
    ["--phase-accent", (theme) => theme.accent],
    ["--phase-accent-2", (theme) => theme.accent2],
    ["--phase-glow", (theme) => theme.board.glow],
    ["--phase-ring", (theme) => theme.board.ring],
    ["--phase-board-bg", (theme) => theme.board.frameBg],
    ["--phase-board-border", (theme) => theme.board.border],
  ];

  function applyPhaseTheme(index) {
    const phase = PHASES[clamp(index, 0, PHASES.length - 1)];
    const theme = phase.theme;
    const screen = document.querySelector(".screen--game");
    const targets = [document.body];
    if (screen) targets.push(screen);
    targets.forEach((node) => {
      node.dataset.phaseTheme = theme.key;
      PHASE_STYLE_VARS.forEach(([name, read]) => node.style.setProperty(name, read(theme)));
    });
    const themeMeta = document.querySelector('meta[name="theme-color"]');
    if (themeMeta) themeMeta.setAttribute("content", theme.board.frameBg);
  }

  function clearDocumentTheme() {
    const body = document.body;
    body.removeAttribute("data-phase-theme");
    PHASE_STYLE_VARS.forEach(([name]) => body.style.removeProperty(name));
    const themeMeta = document.querySelector('meta[name="theme-color"]');
    if (themeMeta) themeMeta.setAttribute("content", "#04110c");
  }

  function syncGamePhaseUI() {
    const phase = PHASES[currentPhaseIndex];
    el("game-side-number").textContent = pad2(phase.id);
    el("game-side-name").textContent = phase.name;
    el("game-side-desc").textContent = phase.description;
    el("game-side-pace").textContent = phase.pace;
    el("game-side-target").textContent = `${phase.target} maçãs`;
    el("game-tip").textContent = phase.tip;
    el("game-stage-index").textContent = pad2(phase.id);
    el("game-stage-name").textContent = phase.name;
    el("game-target").textContent = String(phase.target);
    el("game-best-chip").textContent = `Melhor: ${formatNumber(state.phases[currentPhaseIndex].bestScore)} pts`;
    el("game-footer-note").textContent =
      currentPhaseIndex === PHASES.length - 1
        ? `Meta: ${phase.target} maçãs para fechar a temporada.`
        : `Meta: ${phase.target} maçãs para liberar a próxima fase.`;
  }

  function updateHud() {
    const phase = PHASES[currentPhaseIndex];
    const phaseState = state.phases[currentPhaseIndex];
    const record = Math.max(phaseState.bestScore, score);

    el("game-apples").textContent = String(applesEaten);
    el("game-target").textContent = String(phase.target);
    el("game-score").textContent = formatNumber(score);
    el("game-record").textContent = formatNumber(record);
    el("game-best-chip").textContent = `Melhor: ${formatNumber(phaseState.bestScore)} pts`;

    const progress = clamp(applesEaten / phase.target, 0, 1);
    el("game-progress-fill").style.transform = `scaleX(${progress})`;
    el("game-progress").setAttribute("aria-valuemax", String(phase.target));
    el("game-progress").setAttribute("aria-valuenow", String(Math.min(applesEaten, phase.target)));

    const canPause = mode === "running" || mode === "paused";
    const pauseButton = el("game-pause-btn");
    pauseButton.disabled = !canPause;
    el("game-pause-icon").className = mode === "paused" ? "ph-fill ph-play" : "ph-fill ph-pause";
    pauseButton.setAttribute("aria-label", mode === "paused" ? "Continuar jogo" : "Pausar jogo");
    pauseButton.title = mode === "paused" ? "Continuar (Esc)" : "Pausar (Esc)";
  }

  function overReasonText(reason) {
    const labels = PHASES[currentPhaseIndex].theme.labels;
    if (reason === "self") return "Você mordeu a própria cauda.";
    if (reason === "rock") return labels.obstacle;
    return labels.wall;
  }

  function overlayConfig() {
    const phase = PHASES[currentPhaseIndex];

    if (mode === "ready") {
      return {
        icon: "ph-play",
        kicker: `Fase ${pad2(phase.id)} · ${phase.pace}`,
        title: phase.name,
        text:
          currentPhaseIndex === PHASES.length - 1
            ? `Colete ${phase.target} maçãs para fechar a temporada. Depois continue até preencher o tabuleiro.`
            : `Colete ${phase.target} maçãs para liberar a próxima fase. Depois continue até preencher o tabuleiro.`,
        result: null,
        stars: null,
        primary: { label: "Começar", icon: "ph-play", action: "start" },
        secondary: null,
        hint: "ou pressione uma seta / deslize para começar",
      };
    }

    if (mode === "paused") {
      return {
        icon: "ph-pause",
        kicker: "Jogo pausado",
        title: "Respire fundo",
        text: "A selva espera por você. Continue quando estiver pronto.",
        result: null,
        stars: null,
        primary: { label: "Continuar", icon: "ph-play", action: "resume" },
        secondary: { label: "Reiniciar fase", icon: "ph-arrow-counter-clockwise", action: "restart" },
        hint: "Esc ou Espaço para continuar",
      };
    }

    if (mode === "over") {
      return {
        icon: "ph-smiley-sad",
        kicker: "Fim de jogo",
        title: score > 0 ? "Quase lá!" : "Fim de jogo",
        text: overReasonText(overReason),
        result: { score, time: formatTime(lastWinTime) },
        stars: null,
        primary: { label: "Jogar novamente", icon: "ph-arrow-counter-clockwise", action: "retry" },
        secondary: { label: "Trocar fase", icon: "ph-grid-four", action: "phases" },
        hint: "",
      };
    }

    const isLastPhase = currentPhaseIndex === PHASES.length - 1;
    const earnedStars = lastStars || 1;
    const starMessage = {
      3: "Três estrelas na meta!",
      2: "Duas estrelas na meta!",
      1: "Meta batida!",
    }[earnedStars];

    return {
      icon: "ph-trophy",
      kicker: `Fase ${pad2(phase.id)} zerada`,
      title: "Tabuleiro completo!",
      text: isLastPhase
        ? `${starMessage} Você preencheu a fase final inteira. A selva é sua!`
        : `${starMessage} Você preencheu cada casa do tabuleiro até a cobra não ter para onde ir.`,
      result: { score, time: formatTime(lastWinTime) },
      stars: earnedStars,
      primary: isLastPhase
        ? { label: "Jogar novamente", icon: "ph-arrow-counter-clockwise", action: "retry" }
        : { label: "Próxima fase", icon: "ph-arrow-right", action: "next" },
      secondary: isLastPhase
        ? { label: "Ver recordes", icon: "ph-trophy", action: "records" }
        : { label: "Voltar às fases", icon: "ph-grid-four", action: "phases" },
      hint: "",
    };
  }

  function focusOverlayPrimary() {
    requestAnimationFrame(() => {
      const overlay = el("game-overlay");
      if (currentScreen === "game" && mode !== "running" && !overlay.hidden) {
        el("overlay-primary").focus({ preventScroll: true });
      }
    });
  }

  function updateOverlayForMode() {
    const overlay = el("game-overlay");
    if (mode === "running") {
      overlay.hidden = true;
      return;
    }

    const config = overlayConfig();
    overlay.hidden = false;
    overlay.dataset.state = mode;

    el("overlay-icon").className = `ph-fill ${config.icon}`;
    el("overlay-kicker").textContent = config.kicker;
    el("overlay-title").textContent = config.title;
    el("overlay-text").textContent = config.text;

    const starsElement = el("overlay-stars");
    if (config.stars !== null && config.stars !== undefined) {
      starsElement.hidden = false;
      starsElement.setAttribute("aria-label", `${config.stars} de 3 estrelas`);
      starsElement.querySelectorAll("[data-overlay-star]").forEach((star) => {
        star.classList.toggle("is-earned", Number(star.dataset.overlayStar) < config.stars);
      });
    } else {
      starsElement.hidden = true;
      starsElement.querySelectorAll("[data-overlay-star]").forEach((star) => {
        star.classList.remove("is-earned");
      });
    }

    const resultElement = el("overlay-result");
    if (config.result) {
      resultElement.hidden = false;
      el("overlay-score").textContent = formatNumber(config.result.score);
      el("overlay-time").textContent = config.result.time;
    } else {
      resultElement.hidden = true;
    }

    const primary = el("overlay-primary");
    primary.dataset.overlayAction = config.primary.action;
    el("overlay-primary-icon").className = `ph-fill ${config.primary.icon}`;
    el("overlay-primary-label").textContent = config.primary.label;

    const secondary = el("overlay-secondary");
    if (config.secondary) {
      secondary.hidden = false;
      secondary.dataset.overlayAction = config.secondary.action;
      el("overlay-secondary-icon").className = `ph-fill ${config.secondary.icon}`;
      el("overlay-secondary-label").textContent = config.secondary.label;
    } else {
      secondary.hidden = true;
    }

    el("overlay-hint").textContent = config.hint || "";
    focusOverlayPrimary();
  }

  function live(message) {
    el("game-live").textContent = message;
  }

  function resetRun(index, options = {}) {
    currentPhaseIndex = clamp(index, 0, PHASES.length - 1);
    const phase = PHASES[currentPhaseIndex];

    snake = [
      { x: 10, y: 10 },
      { x: 9, y: 10 },
      { x: 8, y: 10 },
    ];
    prevSnake = snake.map((segment) => ({ ...segment }));
    direction = { ...DIRS.right };
    inputQueue = [];
    obstacles = [];
    food = { x: 14, y: 6 };
    speed = phase.startSpeed;
    tickAcc = 0;
    tickProgress = 0;
    pausedProgress = 0;
    runElapsed = 0;
    applesEaten = 0;
    score = 0;
    particles = [];
    shakeTime = 0;
    lastStars = 0;
    lastWinTime = 0;
    targetReached = false;
    overReason = "wall";
    mode = "ready";

    for (let count = 0; count < phase.initialObstacles; count += 1) placeObstacle();
    placeFood();

    state.lastPhase = currentPhaseIndex;
    saveState();

    applyPhaseTheme(currentPhaseIndex);
    syncGamePhaseUI();
    updateHud();
    updateTopbarStatus();
    updateOverlayForMode();
    if (options.focus === false) {
      /* quem chamou decide onde colocar o foco (ex.: início automático) */
    }
  }

  function startRun(firstDirection) {
    if (mode !== "ready") return;
    if (firstDirection && DIRS[firstDirection] && firstDirection !== OPPOSITE[currentDirKey()]) {
      direction = { ...DIRS[firstDirection] };
    }
    inputQueue = [];
    mode = "running";
    tickAcc = 0;
    tickProgress = 0;
    runElapsed = 0;
    lastFrame = performance.now();

    state.phases[currentPhaseIndex].plays += 1;
    state.totalGames += 1;
    state.lastPhase = currentPhaseIndex;
    saveState();

    el("game-overlay").hidden = true;
    updateHud();
    updateTopbarStatus();
    sound.play("start");
    haptic(8);
    el("game-canvas").focus({ preventScroll: true });
    const activePhase = PHASES[currentPhaseIndex];
    const goalText =
      currentPhaseIndex === PHASES.length - 1 ? "fechar a temporada" : "liberar a próxima fase";
    live(
      `Fase ${activePhase.name} iniciada. Colete ${activePhase.target} maçãs para ${goalText} e continue até preencher o tabuleiro.`,
    );
  }

  function resumeRun() {
    if (mode !== "paused") return;
    mode = "running";
    lastFrame = performance.now();
    el("game-overlay").hidden = true;
    updateHud();
    updateTopbarStatus();
    sound.play("resume");
    el("game-canvas").focus({ preventScroll: true });
    live("Jogo retomado.");
  }

  function togglePause() {
    if (mode === "running") {
      pausedProgress = tickProgress;
      mode = "paused";
      updateHud();
      updateTopbarStatus();
      updateOverlayForMode();
      sound.play("pause");
      live("Jogo pausado.");
    } else if (mode === "paused") {
      resumeRun();
    }
  }

  function restartRun(autoStart) {
    resetRun(currentPhaseIndex, { focus: !autoStart });
    if (autoStart) startRun();
  }

  function completeTarget() {
    const phase = PHASES[currentPhaseIndex];
    const phaseState = state.phases[currentPhaseIndex];
    targetReached = true;
    lastStars = runElapsed <= phase.parTime * 1000 ? 3 : runElapsed <= phase.parTime * 1550 ? 2 : 1;
    const wasCompleted = phaseState.stars > 0;

    phaseState.stars = Math.max(phaseState.stars, lastStars);
    if (phaseState.bestTime === null || runElapsed < phaseState.bestTime) phaseState.bestTime = runElapsed;
    if (score > phaseState.bestScore) phaseState.bestScore = score;
    state.lastPhase = currentPhaseIndex;
    saveState();

    spawnWinConfetti();
    sound.play("win");
    haptic([16, 30, 16, 30, 30]);

    const nextIndex = currentPhaseIndex + 1;
    if (nextIndex < PHASES.length) {
      if (!wasCompleted && !state.settings.freeMode) {
        showToast(
          `Fase ${nextIndex + 1} desbloqueada: ${PHASES[nextIndex].name}! Continue até preencher o tabuleiro.`,
          "lock-simple-open",
        );
      } else {
        showToast("Meta batida! Continue jogando até preencher o tabuleiro.", "sparkle");
      }
    } else {
      showToast("Meta batida! Temporada concluída. Continue até preencher o tabuleiro.", "trophy");
    }
    live(
      `Meta de ${phase.target} maçãs batida com ${lastStars} de 3 estrelas. Continue jogando até preencher o tabuleiro.`,
    );
  }

  function finishRun(result) {
    const phaseState = state.phases[currentPhaseIndex];

    if (result === "cleared") {
      mode = "won";
      overReason = "cleared";
      lastWinTime = runElapsed;
      if (!targetReached) {
        targetReached = true;
        lastStars = 3;
        phaseState.stars = Math.max(phaseState.stars, lastStars);
        if (phaseState.bestTime === null || runElapsed < phaseState.bestTime) phaseState.bestTime = runElapsed;
      }
      if (score > phaseState.bestScore) phaseState.bestScore = score;
      state.lastPhase = currentPhaseIndex;
      saveState();

      spawnWinConfetti();
      sound.play("win");
      haptic([16, 30, 16, 30, 30]);
      updateHud();
      updateTopbarStatus();
      updateOverlayForMode();
      live(`Fase zerada! Tabuleiro completo com ${applesEaten} maçãs. Pontuação ${score}.`);
      return;
    }

    mode = "over";
    overReason = result;
    lastWinTime = runElapsed;
    if (score > phaseState.bestScore) phaseState.bestScore = score;
    saveState();
    prevSnake = snake.map((segment) => ({ ...segment }));
    triggerShake(5, 220);
    spawnDeathEffect();
    sound.play("gameover");
    haptic([30, 40, 30]);
    updateHud();
    updateTopbarStatus();
    updateOverlayForMode();
    live(`Fim de jogo. ${overReasonText(result)} Pontuação ${score}.`);
  }

  function stepGame() {
    if (mode !== "running") return;

    if (inputQueue.length) {
      const nextKey = inputQueue.shift();
      if (nextKey !== OPPOSITE[currentDirKey()]) direction = { ...DIRS[nextKey] };
    }

    const head = { x: snake[0].x + direction.x, y: snake[0].y + direction.y };
    const hitWall = head.x < 0 || head.x >= GRID || head.y < 0 || head.y >= GRID;
    const willEat = !hitWall && food.x === head.x && food.y === head.y;

    const nextSnake = [head, ...snake];
    if (!willEat) nextSnake.pop();

    const hitSelf = nextSnake.some(
      (segment, index) => index > 0 && segment.x === head.x && segment.y === head.y,
    );
    const hitRock = !hitWall && obstacles.some((rock) => rock.x === head.x && rock.y === head.y);

    if (hitWall || hitSelf || hitRock) {
      finishRun(hitWall ? "wall" : hitSelf ? "self" : "rock");
      return;
    }

    prevSnake = snake.map((segment) => ({ ...segment }));
    snake = nextSnake;

    if (willEat) {
      const eaten = { x: food.x, y: food.y };
      const phase = PHASES[currentPhaseIndex];
      const phaseState = state.phases[currentPhaseIndex];

      applesEaten += 1;
      score += 10;
      state.totalApples += 1;
      if (score > phaseState.bestScore) phaseState.bestScore = score;
      saveState();

      spawnEatEffect(eaten);
      sound.play("eat");
      haptic(10);
      updateHud();
      updateTopbarStatus();

      if (!targetReached && applesEaten >= phase.target) {
        completeTarget();
      } else {
        live(
          targetReached
            ? `Maçã coletada. ${applesEaten} maçãs no total.`
            : `Maçã coletada. ${applesEaten} de ${phase.target}.`,
        );
      }

      if (!placeFood()) {
        finishRun("cleared");
        return;
      }

      speed = Math.max(phase.minSpeed, speed - phase.speedStep);
      if (applesEaten % phase.obstacleEvery === 0) placeObstacle();
    }

    tickProgress = 0;
  }

  function gameLoop(now) {
    if (currentScreen !== "game") {
      rafId = null;
      return;
    }
    rafId = requestAnimationFrame(gameLoop);

    const dt = clamp(now - lastFrame, 0, 100);
    lastFrame = now;

    if (mode === "running") {
      runElapsed += dt;
      tickAcc += dt;
      let guard = 0;
      while (mode === "running" && tickAcc >= speed && guard < 4) {
        tickAcc -= speed;
        guard += 1;
        stepGame();
      }
      if (mode === "running") tickProgress = clamp(tickAcc / speed, 0, 1);
    }

    if (mode !== "paused") {
      updateParticles(dt);
      if (shakeTime > 0) shakeTime = Math.max(0, shakeTime - dt);
    }

    drawGame(now);
  }

  function startGameLoop() {
    if (rafId !== null) return;
    lastFrame = performance.now();
    rafId = requestAnimationFrame(gameLoop);
  }

  function stopGameLoop() {
    if (rafId !== null) {
      cancelAnimationFrame(rafId);
      rafId = null;
    }
  }

  function handleDirectionInput(dirKey) {
    if (mode === "ready") {
      if (dirKey === OPPOSITE[currentDirKey()]) return false;
      startRun(dirKey);
      return true;
    }
    if (mode !== "running") return false;

    const reference = inputQueue.length ? inputQueue[inputQueue.length - 1] : currentDirKey();
    if (dirKey === reference || dirKey === OPPOSITE[reference]) return false;
    if (inputQueue.length >= 2) return false;
    inputQueue.push(dirKey);
    return true;
  }

  function handleOverlayAction(action) {
    switch (action) {
      case "start":
        startRun();
        break;
      case "resume":
        resumeRun();
        break;
      case "restart":
        restartRun(false);
        break;
      case "retry":
        restartRun(true);
        break;
      case "next":
        if (currentPhaseIndex + 1 < PHASES.length) {
          sound.play("click");
          resetRun(currentPhaseIndex + 1);
        }
        break;
      case "phases":
        showScreen("phases");
        break;
      case "records":
        showScreen("records");
        break;
      default:
        break;
    }
  }

  // ------------------------------------------------------------------------
  // Interface: telas, renderização, modal e preferências
  // ------------------------------------------------------------------------

  const SCREENS = ["home", "phases", "records", "settings"];

  let modalOpen = false;
  let modalReturnFocus = null;
  let swipeState = null;

  function setText(id, value) {
    const node = el(id);
    if (node) node.textContent = value;
  }

  function showToast(message, icon = "sparkle") {
    const stack = el("toast-stack");
    if (!stack) return;

    const toast = document.createElement("div");
    toast.className = "toast";

    const iconNode = document.createElement("i");
    iconNode.className = `ph-fill ph-${icon}`;
    iconNode.setAttribute("aria-hidden", "true");

    const text = document.createElement("span");
    text.textContent = message;

    toast.append(iconNode, text);
    stack.append(toast);

    while (stack.children.length > 3) {
      stack.firstElementChild.remove();
    }

    let removed = false;
    const removeToast = () => {
      if (removed) return;
      removed = true;
      toast.classList.add("is-leaving");
      toast.addEventListener("animationend", () => toast.remove(), { once: true });
      window.setTimeout(() => toast.remove(), 420);
    };
    window.setTimeout(removeToast, 3200);
  }

  function setScreenVisibility(name) {
    document.querySelectorAll(".screen[data-screen]").forEach((screen) => {
      screen.hidden = screen.dataset.screen !== name;
    });
    document.body.dataset.screen = name;
  }

  function renderHome() {
    const currentIndex = getCurrentPhaseIndex();
    const phase = PHASES[currentIndex];
    const phaseState = state.phases[currentIndex];
    const completed = completedCount();
    const seasonComplete = completed === PHASES.length;

    const path = el("home-phase-path");
    if (path) {
      const nodes = PHASES.map((item, index) => {
        const unlocked = isPhaseUnlocked(index);
        const done = isPhaseCompleted(index);
        const isCurrent = index === currentIndex;
        const classes = ["path-node"];
        if (done) classes.push("is-done");
        if (isCurrent) classes.push("is-current");
        if (!unlocked) classes.push("is-locked");

        const status = done ? "concluída" : unlocked ? "disponível" : "bloqueada";
        const dot = done ? '<i class="ph-fill ph-check" aria-hidden="true"></i>' : pad2(item.id);

        return `<button class="${classes.join(" ")}" type="button" data-phase="${index}"${
          unlocked ? "" : " disabled"
        }${isCurrent ? ' aria-current="step"' : ""}>
          <span class="path-node__dot">${dot}</span>
          <span class="path-node__label">${item.shortName}</span>
          <span class="sr-only">— ${item.name}, ${status}</span>
        </button>`;
      }).join("");

      path.innerHTML = `<span class="phase-path__line" aria-hidden="true"><span class="phase-path__line-fill"></span></span>${nodes}`;
      const fill = path.querySelector(".phase-path__line-fill");
      const progress = completed > 0 ? currentIndex / (PHASES.length - 1) : 0;
      if (fill) fill.style.setProperty("--path-fill", String(progress));
    }

    const starsEl = el("home-current-stars");
    if (starsEl) {
      const earned = clamp(phaseState.stars, 0, 3);
      starsEl.setAttribute("role", "img");
      starsEl.setAttribute("aria-label", `${earned} de 3 estrelas`);
      let markup = "";
      for (let index = 0; index < 3; index += 1) {
        markup += `<i class="ph-fill ph-star${index < earned ? " is-earned" : ""}" aria-hidden="true"></i>`;
      }
      markup += `<span>${earned}/3</span>`;
      starsEl.innerHTML = markup;
    }

    setText("home-progress-label", `${completed} de ${PHASES.length} fases`);
    setText("home-current-kicker", seasonComplete ? "Temporada completa" : "Fase atual");
    setText("home-current-name", phase.name);
    setText("home-current-chip", `Fase ${phase.id} de ${PHASES.length}`);
    setText("home-current-desc", phase.description);
    setText("home-current-target", `${phase.target} maçãs`);
    setText("home-current-pace", phase.pace);
    setText("home-current-best", `${formatNumber(phaseState.bestScore)} pts`);
    setText("home-record", formatNumber(overallBest()));
    setText("home-completed", String(completed));
    setText("home-apples", formatNumber(state.totalApples));

    const preview = el("home-preview-canvas");
    if (preview) drawPreviewArt(preview, currentIndex);
  }

  function renderPhases() {
    const currentIndex = getCurrentPhaseIndex();
    const completed = completedCount();
    const ring = el("phases-ring");
    const percent = Math.round((completed / PHASES.length) * 100);

    if (ring) {
      ring.style.setProperty("--value", String(percent));
      ring.setAttribute("aria-label", `${completed} de ${PHASES.length} fases concluídas`);
    }
    setText("phases-ring-label", `${completed}/${PHASES.length}`);
    setText(
      "phases-title",
      completed === PHASES.length ? "Todas as fases concluídas" : "Escolha sua fase",
    );

    const grid = el("phase-grid");
    if (grid) {
      grid.innerHTML = PHASES.map((phase, index) => {
        const unlocked = isPhaseUnlocked(index);
        const done = isPhaseCompleted(index);
        const isCurrent = index === currentIndex;
        const phaseState = state.phases[index];
        const classes = ["phase-card", unlocked ? "is-unlocked" : "is-locked"];
        if (done) classes.push("is-done");
        if (isCurrent) classes.push("is-current");

        const stateIcon = !unlocked ? "ph-lock-simple" : done ? "ph-check" : "ph-play";
        const lock = unlocked
          ? ""
          : `<span class="phase-card__lock"><i class="ph-fill ph-lock-simple" aria-hidden="true"></i><span>Conclua a fase anterior</span></span>`;
        const status = unlocked
          ? done
            ? "Fase concluída. Jogar novamente."
            : "Fase liberada. Jogar."
          : "Fase bloqueada.";

        return `<button class="${classes.join(" ")}" type="button" data-phase="${index}" style="--phase-accent:${phase.theme.accent};--phase-accent-2:${phase.theme.accent2}"${
          unlocked ? "" : " disabled"
        }>
          <span class="phase-card__art">
            <span class="phase-card__badge">Fase ${pad2(phase.id)}</span>
            <span class="phase-card__state"><i class="ph-fill ${stateIcon}" aria-hidden="true"></i></span>
            <canvas width="440" height="275" aria-hidden="true"></canvas>
            ${lock}
          </span>
          <span class="phase-card__body">
            <span class="phase-card__title-row">
              <strong class="phase-card__title">${phase.name}</strong>
              <span class="phase-card__target">${phase.target} maçãs</span>
            </span>
            <span class="phase-card__desc">${phase.description}</span>
            <span class="phase-card__footer">
              <span class="phase-card__stars" role="img" aria-label="${phaseState.stars} de 3 estrelas">${starsMarkup(phaseState.stars)}</span>
              <span class="phase-card__record">Recorde <strong>${formatNumber(phaseState.bestScore)} pts</strong></span>
            </span>
            <span class="sr-only">${status}</span>
          </span>
        </button>`;
      }).join("");

      grid.querySelectorAll("canvas").forEach((canvas, index) => {
        drawPreviewArt(canvas, index);
      });
    }

    let note = "A Fase 1 está esperando por você.";
    if (completed === PHASES.length) {
      note = "Todas as fases foram concluídas. Rejogue para buscar três estrelas em cada clareira.";
    } else if (completed > 0) {
      const next = PHASES[currentIndex];
      note = `Tudo pronto: a Fase ${pad2(next.id)} · ${next.name} está esperando por você.`;
    }
    if (state.settings.freeMode) {
      note += " Modo livre ativo: todas as fases estão liberadas.";
    }
    setText("phases-note", note);
  }

  function renderRecords() {
    const best = overallBest();
    const completed = completedCount();

    let bestIndex = -1;
    let bestPhaseScore = 0;
    state.phases.forEach((phaseState, index) => {
      if (phaseState.bestScore > bestPhaseScore) {
        bestPhaseScore = phaseState.bestScore;
        bestIndex = index;
      }
    });

    setText("records-best", formatNumber(best));
    let bestLabel = "Jogue a primeira fase para estrear o placar.";
    if (best > 0) {
      bestLabel =
        bestIndex >= 0 && bestPhaseScore === best
          ? `Melhor marca na Fase ${pad2(PHASES[bestIndex].id)} · ${PHASES[bestIndex].name}.`
          : "Recorde importado da versão anterior. Jogue para superá-lo.";
    }
    setText("records-best-label", bestLabel);

    const bestStars = bestIndex >= 0 ? state.phases[bestIndex].stars : 0;
    const starsEl = el("records-best-stars");
    if (starsEl) starsEl.innerHTML = starsMarkup(best > 0 ? bestStars : 0);

    setText("records-apples", formatNumber(state.totalApples));
    setText("records-games", formatNumber(state.totalGames));

    const completedEl = el("records-completed");
    if (completedEl) {
      completedEl.innerHTML = `${completed}<span class="summary-card__muted">/${PHASES.length}</span>`;
    }
    setText("records-count-chip", `${completed} de ${PHASES.length} concluídas`);

    const list = el("records-list");
    if (!list) return;

    const maxScore = Math.max(1, ...state.phases.map((phaseState) => phaseState.bestScore));
    list.innerHTML = PHASES.map((phase, index) => {
      const phaseState = state.phases[index];
      const done = isPhaseCompleted(index);
      const unlocked = isPhaseUnlocked(index);
      const ratio = phaseState.bestScore > 0 ? clamp(phaseState.bestScore / maxScore, 0, 1) : 0;
      const classes = ["record-row"];
      if (done) classes.push("is-done");
      if (phaseState.bestScore === 0 && phaseState.stars === 0) classes.push("is-empty");

      let subtitle;
      if (done && phaseState.bestTime) {
        subtitle = `Concluída · melhor tempo ${formatTime(phaseState.bestTime)}`;
      } else if (done) {
        subtitle = "Concluída";
      } else if (unlocked) {
        subtitle = `Meta: ${phase.target} maçãs`;
      } else {
        subtitle = "Bloqueada · conclua a fase anterior";
      }

      return `<div class="${classes.join(" ")}" data-bar="${ratio}">
        <span class="record-row__rank">${pad2(phase.id)}</span>
        <div class="record-row__info">
          <strong>${phase.name}</strong>
          <span>${subtitle}</span>
        </div>
        <div class="record-row__bar" aria-hidden="true"><span></span></div>
        <div class="record-row__score">
          <strong>${formatNumber(phaseState.bestScore)}</strong>
          <span>pts</span>
        </div>
        <div class="record-row__stars" role="img" aria-label="${phaseState.stars} de 3 estrelas">${starsMarkup(phaseState.stars)}</div>
      </div>`;
    }).join("");

    list.querySelectorAll(".record-row").forEach((row) => {
      const bar = row.querySelector(".record-row__bar span");
      if (bar) bar.style.setProperty("--bar", row.dataset.bar || "0");
    });
  }

  function isFullscreen() {
    return !!(document.fullscreenElement || document.webkitFullscreenElement);
  }

  function syncFullscreenUI() {
    const active = isFullscreen();
    const topBtn = el("fullscreen-btn");
    if (topBtn) {
      topBtn.setAttribute("aria-label", active ? "Sair da tela cheia" : "Entrar em tela cheia");
      topBtn.title = active ? "Sair da tela cheia" : "Tela cheia";
    }
    const topIcon = el("fullscreen-icon");
    if (topIcon) topIcon.className = `ph-bold ${active ? "ph-arrows-in" : "ph-arrows-out"}`;
    const settingsIcon = el("settings-fullscreen-icon");
    if (settingsIcon) settingsIcon.className = `ph-bold ${active ? "ph-arrows-in" : "ph-arrows-out"}`;
    setText("settings-fullscreen-label", active ? "Sair da tela cheia" : "Entrar em tela cheia");
  }

  function syncSettingsUI() {
    document.querySelectorAll("[data-setting]").forEach((input) => {
      const key = input.dataset.setting;
      if (key && key in state.settings) input.checked = !!state.settings[key];
    });

    applyMotionPreference();

    const soundOn = state.settings.sound;
    const soundBtn = el("sound-btn");
    if (soundBtn) {
      soundBtn.setAttribute("aria-label", soundOn ? "Desativar som" : "Ativar som");
      soundBtn.title = soundOn ? "Som ligado" : "Som desligado";
    }
    const soundIcon = el("sound-icon");
    if (soundIcon) soundIcon.className = `ph-fill ${soundOn ? "ph-speaker-high" : "ph-speaker-slash"}`;

    syncFullscreenUI();
  }

  function updateTopbarStatus() {
    const status = el("topbar-status");
    const text = el("topbar-status-text");
    if (!status || !text) return;

    status.classList.remove("is-paused", "is-danger");
    let label = "Pronto para jogar";

    if (currentScreen === "game") {
      const phase = PHASES[currentPhaseIndex];
      if (mode === "ready") {
        label = `Fase ${pad2(phase.id)} · pronta`;
      } else if (mode === "running") {
        label = targetReached
          ? `Fase ${pad2(phase.id)} · ${applesEaten} maçãs · meta batida`
          : `Fase ${pad2(phase.id)} · ${applesEaten}/${phase.target} maçãs`;
      } else if (mode === "paused") {
        label = "Jogo pausado";
        status.classList.add("is-paused");
      } else if (mode === "over") {
        label = "Fim de jogo";
        status.classList.add("is-danger");
      } else if (mode === "won") {
        label = "Tabuleiro completo!";
      }
    } else if (currentScreen === "phases") {
      label = `${completedCount()} de ${PHASES.length} fases`;
    } else if (currentScreen === "records") {
      label = `Recorde: ${formatNumber(overallBest())} pts`;
    } else if (currentScreen === "settings") {
      label = "Preferências salvas";
    }

    text.textContent = label;
  }

  function renderScreen(name) {
    if (name === "home") renderHome();
    else if (name === "phases") renderPhases();
    else if (name === "records") renderRecords();
    else if (name === "settings") syncSettingsUI();
  }

  function focusScreenHeading(name) {
    const screen = document.querySelector(`.screen[data-screen="${name}"]`);
    if (!screen) return;
    const heading = screen.querySelector("h1, h2");
    if (!heading) return;
    if (!heading.hasAttribute("tabindex")) heading.setAttribute("tabindex", "-1");
    requestAnimationFrame(() => {
      if (currentScreen === name) heading.focus({ preventScroll: true });
    });
  }

  function launchPhase(index) {
    const safeIndex = clamp(Number(index) || 0, 0, PHASES.length - 1);

    if (!isPhaseUnlocked(safeIndex)) {
      sound.play("pause");
      haptic([10, 26, 10]);
      showToast("Conclua a fase anterior para liberar esta clareira.", "lock-simple");
      return false;
    }

    stopGameLoop();
    currentScreen = "game";
    setScreenVisibility("game");
    window.scrollTo({ top: 0, left: 0, behavior: "auto" });

    resetRun(safeIndex);
    resizeGameCanvas();
    startGameLoop();
    updateTopbarStatus();
    sound.play("click");
    return true;
  }

  function showScreen(name) {
    if (name === "game") {
      launchPhase(getCurrentPhaseIndex());
      return;
    }

    const next = SCREENS.includes(name) ? name : "home";
    const previous = currentScreen;

    if (previous === "game") stopGameLoop();

    currentScreen = next;
    setScreenVisibility(next);
    clearDocumentTheme();
    renderScreen(next);
    updateTopbarStatus();
    window.scrollTo({ top: 0, left: 0, behavior: "auto" });

    if (previous !== next) focusScreenHeading(next);
  }

  function renderAll() {
    renderHome();
    renderPhases();
    renderRecords();
    syncSettingsUI();
    updateTopbarStatus();
  }

  // ---------- Ações globais ----------

  function toggleSound() {
    state.settings.sound = !state.settings.sound;
    saveState();
    syncSettingsUI();
    updateTopbarStatus();
    haptic(6);
    if (state.settings.sound) sound.play("click");
    showToast(
      state.settings.sound ? "Som ativado." : "Som desativado.",
      state.settings.sound ? "speaker-high" : "speaker-slash",
    );
  }

  function toggleFullscreen() {
    const active = isFullscreen();
    try {
      if (!active) {
        const target = document.documentElement;
        const request = target.requestFullscreen || target.webkitRequestFullscreen;
        if (!request) {
          showToast("Tela cheia não é suportada neste navegador.", "warning-circle");
          return;
        }
        const result = request.call(target);
        if (result && typeof result.catch === "function") {
          result.catch(() => showToast("Não foi possível entrar em tela cheia.", "warning-circle"));
        }
      } else {
        const exit = document.exitFullscreen || document.webkitExitFullscreen;
        if (!exit) return;
        const result = exit.call(document);
        if (result && typeof result.catch === "function") result.catch(() => {});
      }
    } catch (error) {
      showToast("Não foi possível alternar a tela cheia.", "warning-circle");
    }
  }

  function resetProgress() {
    const preferences = { ...state.settings };
    storage.remove(LEGACY_KEY);
    state = defaultState();
    state.settings = preferences;
    currentPhaseIndex = 0;
    saveState();
    applyMotionPreference();
    renderHome();
    renderPhases();
    renderRecords();
    syncSettingsUI();
    updateTopbarStatus();
    showToast("Progresso apagado. Uma nova jornada começa agora.", "trash");
  }

  // ---------- Modal de confirmação ----------

  function openConfirmModal() {
    const modal = el("confirm-modal");
    if (!modal || modalOpen) return;

    modalOpen = true;
    modalReturnFocus = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    modal.hidden = false;
    document.body.classList.add("is-locked");
    el("app").inert = true;

    requestAnimationFrame(() => {
      if (modalOpen) el("confirm-cancel").focus({ preventScroll: true });
    });
  }

  function closeConfirmModal(confirmed = false) {
    const modal = el("confirm-modal");
    if (!modal || !modalOpen) return;

    modalOpen = false;
    modal.hidden = true;
    document.body.classList.remove("is-locked");
    el("app").inert = false;

    if (modalReturnFocus && document.contains(modalReturnFocus)) {
      modalReturnFocus.focus({ preventScroll: true });
    }
    modalReturnFocus = null;

    if (confirmed) resetProgress();
  }

  function handleModalKeydown(event) {
    if (event.key === "Escape") {
      event.preventDefault();
      closeConfirmModal(false);
      return;
    }

    if (event.key !== "Tab") return;

    const modal = el("confirm-modal");
    const focusables = Array.from(modal.querySelectorAll("button:not(:disabled)"));
    if (!focusables.length) {
      event.preventDefault();
      return;
    }

    const first = focusables[0];
    const last = focusables[focusables.length - 1];
    const active = document.activeElement;

    if (event.shiftKey && (active === first || !modal.contains(active))) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && (active === last || !modal.contains(active))) {
      event.preventDefault();
      first.focus();
    }
  }

  // ------------------------------------------------------------------------
  // Inicialização e eventos
  // ------------------------------------------------------------------------

  const KEY_TO_DIR = {
    ArrowUp: "up",
    ArrowDown: "down",
    ArrowLeft: "left",
    ArrowRight: "right",
    w: "up",
    s: "down",
    a: "left",
    d: "right",
  };

  function registerClickHandlers() {
    document.addEventListener("click", (event) => {
      const target = event.target instanceof Element ? event.target : null;
      if (!target) return;

      const modalAction = target.closest("[data-modal-action]");
      if (modalAction && modalOpen) {
        event.preventDefault();
        const action = modalAction.dataset.modalAction;
        if (action === "confirm") {
          sound.play("click");
          haptic(10);
        }
        closeConfirmModal(action === "confirm");
        return;
      }

      const navTarget = target.closest("[data-nav]");
      if (navTarget) {
        event.preventDefault();
        sound.play("click");
        haptic(6);
        showScreen(navTarget.dataset.nav);
        return;
      }

      const actionTarget = target.closest("[data-action]");
      if (actionTarget) {
        const action = actionTarget.dataset.action;
        if (action === "quick-play") {
          launchPhase(getCurrentPhaseIndex());
          return;
        }
        if (action === "sound") {
          toggleSound();
          return;
        }
        if (action === "fullscreen") {
          sound.play("click");
          haptic(6);
          toggleFullscreen();
          return;
        }
        if (action === "toggle-pause") {
          if (currentScreen === "game") {
            haptic(6);
            togglePause();
          }
          return;
        }
        if (action === "reset-progress") {
          sound.play("click");
          haptic(6);
          openConfirmModal();
          return;
        }
      }

      const overlayTarget = target.closest("[data-overlay-action]");
      if (overlayTarget) {
        const action = overlayTarget.dataset.overlayAction;
        if (action === "restart" || action === "phases" || action === "records") {
          sound.play("click");
          haptic(6);
        }
        handleOverlayAction(action);
        return;
      }

      const phaseTarget = target.closest("[data-phase]");
      if (phaseTarget && !phaseTarget.disabled) {
        const index = Number(phaseTarget.dataset.phase);
        if (Number.isInteger(index)) launchPhase(index);
      }
    });
  }

  function registerSettingHandlers() {
    document.querySelectorAll("[data-setting]").forEach((input) => {
      input.addEventListener("change", () => {
        const key = input.dataset.setting;
        if (!key || !(key in state.settings)) return;

        state.settings[key] = input.checked;
        saveState();
        syncSettingsUI();
        renderHome();
        renderPhases();
        renderRecords();
        updateTopbarStatus();

        if (key === "sound") {
          if (input.checked) sound.play("click");
          showToast(
            input.checked ? "Som ativado." : "Som desativado.",
            input.checked ? "speaker-high" : "speaker-slash",
          );
        } else if (key === "haptics") {
          showToast(input.checked ? "Vibração ativada." : "Vibração desativada.", "vibrate");
        } else if (key === "grid") {
          showToast(
            input.checked ? "Grade reforçada ativada." : "Grade reforçada desativada.",
            "grid-four",
          );
        } else if (key === "reduceMotion") {
          showToast(
            input.checked ? "Movimentos reduzidos." : "Movimentos completos.",
            "sparkle",
          );
        } else if (key === "freeMode") {
          showToast(
            input.checked
              ? "Modo livre ativado: todas as fases liberadas."
              : "Modo livre desativado.",
            "lock-simple-open",
          );
        }
        haptic(key === "haptics" && input.checked ? 12 : 6);
      });
    });
  }

  function registerControlHandlers() {
    document.querySelectorAll("[data-dir]").forEach((button) => {
      const dir = button.dataset.dir;
      if (!DIRS[dir]) return;

      button.addEventListener("pointerdown", (event) => {
        if (typeof event.button === "number" && event.button !== 0) return;
        event.preventDefault();
        button.classList.add("is-pressed");
        window.setTimeout(() => button.classList.remove("is-pressed"), 140);
        if (currentScreen === "game") handleDirectionInput(dir);
      });

      button.addEventListener("click", (event) => {
        if (event.detail !== 0) return;
        if (currentScreen === "game") handleDirectionInput(dir);
      });
    });

    const frame = el("board-frame");
    if (frame) {
      frame.addEventListener("pointerdown", (event) => {
        if (currentScreen !== "game") return;
        if (event.pointerType === "mouse" && typeof event.button === "number" && event.button !== 0) return;
        const target = event.target instanceof Element ? event.target : null;
        if (target && target.closest("button")) return;
        swipeState = {
          id: event.pointerId,
          x: event.clientX,
          y: event.clientY,
          time: performance.now(),
        };
      });

      const finishSwipe = (event) => {
        if (!swipeState || event.pointerId !== swipeState.id) return;
        const start = swipeState;
        swipeState = null;
        if (currentScreen !== "game") return;

        const dx = event.clientX - start.x;
        const dy = event.clientY - start.y;
        const absX = Math.abs(dx);
        const absY = Math.abs(dy);
        if (Math.max(absX, absY) < 26) return;
        if (performance.now() - start.time > 1000) return;

        const dir = absX > absY ? (dx > 0 ? "right" : "left") : (dy > 0 ? "down" : "up");
        handleDirectionInput(dir);
      };

      window.addEventListener("pointerup", finishSwipe);
      window.addEventListener("pointercancel", (event) => {
        if (swipeState && event.pointerId === swipeState.id) swipeState = null;
      });
    }
  }

  function registerKeyboardHandler() {
    document.addEventListener("keydown", (event) => {
      if (modalOpen) {
        handleModalKeydown(event);
        return;
      }

      const target = event.target instanceof Element ? event.target : null;
      if (target && target.closest("input, textarea, select, [contenteditable='true']")) return;
      if (event.altKey || event.ctrlKey || event.metaKey) return;
      if (currentScreen !== "game") return;

      const key = event.key.length === 1 ? event.key.toLowerCase() : event.key;

      const dir = KEY_TO_DIR[key];
      if (dir) {
        if (mode === "ready" || mode === "running") {
          event.preventDefault();
          handleDirectionInput(dir);
        }
        return;
      }

      if (key === " " || key === "Spacebar") {
        if (mode === "running" || mode === "paused") {
          event.preventDefault();
          togglePause();
          haptic(6);
        }
        return;
      }

      if (key === "Enter") {
        if (mode === "ready") {
          event.preventDefault();
          startRun();
        }
        return;
      }

      if (key === "Escape") {
        event.preventDefault();
        if (mode === "running" || mode === "paused") {
          togglePause();
          haptic(6);
        } else {
          showScreen("phases");
        }
      }
    });
  }

  function registerSystemHandlers() {
    if (motionQuery) {
      const onMotionChange = () => {
        applyMotionPreference();
      };
      if (typeof motionQuery.addEventListener === "function") {
        motionQuery.addEventListener("change", onMotionChange);
      } else if (typeof motionQuery.addListener === "function") {
        motionQuery.addListener(onMotionChange);
      }
    }

    ["fullscreenchange", "webkitfullscreenchange"].forEach((eventName) => {
      document.addEventListener(eventName, () => {
        syncFullscreenUI();
        if (currentScreen === "game") {
          requestAnimationFrame(() => {
            if (currentScreen === "game") resizeGameCanvas();
          });
        }
      });
    });

    document.addEventListener("visibilitychange", () => {
      if (document.hidden && currentScreen === "game" && mode === "running") {
        togglePause();
      }
    });

    const frame = el("board-frame");
    if (frame && typeof ResizeObserver === "function") {
      const observer = new ResizeObserver(() => {
        if (currentScreen === "game") resizeGameCanvas();
      });
      observer.observe(frame);
    }

    window.addEventListener("resize", () => {
      if (currentScreen === "game") resizeGameCanvas();
    });
  }

  function init() {
    currentScreen = "home";
    setScreenVisibility("home");
    renderAll();
    registerClickHandlers();
    registerSettingHandlers();
    registerControlHandlers();
    registerKeyboardHandler();
    registerSystemHandlers();
  }

  init();
})();
