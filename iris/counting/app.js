(function () {
  "use strict";

  const STORAGE_KEY = "iris_counting_state_v1";

  const DECADES = [
    { d: 0, color: "#FF7B54", bg: "#FFF3EC", bd: "#FFD4BF", floor: "0 字楼", family: "个位宝宝" },
    { d: 1, color: "#E85D75", bg: "#FFF0F3", bd: "#FFC7D2", floor: "1 字楼", family: "10 家族" },
    { d: 2, color: "#D97706", bg: "#FFF9E6", bd: "#FDE293", floor: "2 字楼", family: "20 家族" },
    { d: 3, color: "#059669", bg: "#ECFDF5", bd: "#A7F3D0", floor: "3 字楼", family: "30 家族" },
    { d: 4, color: "#2563EB", bg: "#EFF6FF", bd: "#BFDBFE", floor: "4 字楼", family: "40 家族" },
    { d: 5, color: "#7C3AED", bg: "#F5F3FF", bd: "#DDD6FE", floor: "5 字楼", family: "50 家族" },
    { d: 6, color: "#DB2777", bg: "#FDF2F8", bd: "#FBCFE8", floor: "6 字楼", family: "60 家族" },
    { d: 7, color: "#0891B2", bg: "#ECFEFF", bd: "#A5F3FC", floor: "7 字楼", family: "70 家族" },
    { d: 8, color: "#EA580C", bg: "#FFF7ED", bd: "#FED7AA", floor: "8 字楼", family: "80 家族" },
    { d: 9, color: "#4F46E5", bg: "#EEF2FF", bd: "#C7D2FE", floor: "9 字楼", family: "90 家族" }
  ];

  const BADGES = [
    {
      id: "carry_10",
      name: "10 家族小达人",
      desc: "学会从 9 坐电梯进位到 10！",
      hint: "从 9 进位到 10 解锁",
      color: "#E85D75",
      label: "10",
      emoji: "🌸"
    },
    {
      id: "carry_20",
      name: "20 家族小达人",
      desc: "19 住满啦，顺利跳进 2 字楼 20！",
      hint: "从 19 进位到 20 解锁",
      color: "#D97706",
      label: "20",
      emoji: "🌻"
    },
    {
      id: "carry_30",
      name: "30 家族小达人",
      desc: "29 后面是 30，然然越来越厉害！",
      hint: "从 29 进位到 30 解锁",
      color: "#059669",
      label: "30",
      emoji: "🍀"
    },
    {
      id: "carry_40",
      name: "39→40 进位小英雄",
      desc: "攻克最关键的 39→40 进位大关！十位 3 变成 4 啦！",
      hint: "从 39 进位到 40 解锁",
      color: "#2563EB",
      label: "39→40",
      emoji: "🦸‍♀️"
    },
    {
      id: "carry_50",
      name: "50 半程小勇士",
      desc: "49 坐电梯到 50，已经数到一半啦！",
      hint: "从 49 进位到 50 解锁",
      color: "#7C3AED",
      label: "50",
      emoji: "🚀"
    },
    {
      id: "carry_60",
      name: "60 彩虹小画家",
      desc: "59 进位到 60，解锁彩虹 6 字楼！",
      hint: "从 59 进位到 60 解锁",
      color: "#DB2777",
      label: "60",
      emoji: "🌈"
    },
    {
      id: "carry_70",
      name: "70 海洋小船长",
      desc: "69 进位到 70，乘风破浪向前数！",
      hint: "从 69 进位到 70 解锁",
      color: "#0891B2",
      label: "70",
      emoji: "⛵"
    },
    {
      id: "carry_80",
      name: "80 太阳小精灵",
      desc: "79 进位到 80，离 100 越来越近啦！",
      hint: "从 79 进位到 80 解锁",
      color: "#EA580C",
      label: "80",
      emoji: "☀️"
    },
    {
      id: "carry_90",
      name: "90 星空飞行员",
      desc: "89 进位到 90，冲刺最后一排！",
      hint: "从 89 进位到 90 解锁",
      color: "#4F46E5",
      label: "90",
      emoji: "🛸"
    },
    {
      id: "king_100",
      name: "百数大王",
      desc: "从 99 冲进 100 终点站，然然是超级百数大王！",
      hint: "抵达 100 终点站解锁",
      color: "#E11D48",
      label: "100",
      emoji: "👑"
    },
    {
      id: "quiz_3",
      name: "进位闯关小明星",
      desc: "在「进位小闯关」里答对 3 道题！",
      hint: "进位闯关累计答对 3 题",
      color: "#F59E0B",
      label: "★×3",
      emoji: "⭐"
    },
    {
      id: "quiz_8",
      name: "进位超级大师",
      desc: "在「进位小闯关」里答对 8 道题，进位完全难不倒然然！",
      hint: "进位闯关累计答对 8 题",
      color: "#8B5CF6",
      label: "MASTER",
      emoji: "🏆"
    }
  ];

  // ==================== PERSISTENT STATE ====================
  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        return {
          badges: Array.isArray(parsed.badges) ? parsed.badges : [],
          quizTotalCorrect: Number(parsed.quizTotalCorrect) || 0
        };
      }
    } catch (_) {
      // ignore
    }
    return { badges: [], quizTotalCorrect: 0 };
  }

  function saveState() {
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({
          badges: Array.from(unlockedBadges),
          quizTotalCorrect
        })
      );
    } catch (_) {
      // ignore
    }
  }

  const persisted = loadState();
  const unlockedBadges = new Set(persisted.badges);
  let quizTotalCorrect = persisted.quizTotalCorrect;

  // ==================== RUNTIME STATE ====================
  let currentNum = 0;
  let visited = new Set([0]);
  let soundEnabled = true;
  let focusMode = true;
  let activeMode = "free";
  let quizPool = "all"; // "all" | "focus39"
  let quizStreak = 0;
  let currentQuiz = null;
  let quizSolved = false;
  let elevTimer = null;
  let audioCtx = null;

  // ==================== DOM REFS ====================
  const boardEl = document.getElementById("number-board");
  const cell100El = document.getElementById("cell-100");
  const spotFloorChip = document.getElementById("spot-floor-chip");
  const spotDigits = document.getElementById("spot-digits");
  const spotReading = document.getElementById("spot-reading");
  const spotTip = document.getElementById("spot-tip");
  const spotStage = document.getElementById("spot-number-stage");

  const btnNext = document.getElementById("btn-next");
  const btnPrev = document.getElementById("btn-prev");
  const btnSpeak = document.getElementById("btn-speak");
  const btnReset = document.getElementById("btn-reset");
  const btnFocusToggle = document.getElementById("btn-focus-toggle");

  const btnSound = document.getElementById("btn-sound");
  const soundIcon = document.getElementById("sound-icon");
  const soundLabel = document.getElementById("sound-label");
  const btnOpenBadges = document.getElementById("btn-open-badges");
  const badgeCountPill = document.getElementById("badge-count-pill");
  const btnPrint = document.getElementById("btn-print");

  const elevatorBanner = document.getElementById("elevator-banner");
  const elevFromEl = document.getElementById("elev-from");
  const elevToEl = document.getElementById("elev-to");
  const elevMsgEl = document.getElementById("elev-msg");
  const btnCloseElev = document.getElementById("btn-close-elev");

  const tabFree = document.getElementById("tab-free");
  const tabQuiz = document.getElementById("tab-quiz");
  const viewFree = document.getElementById("view-free");
  const viewQuiz = document.getElementById("view-quiz");

  const quizStreakEl = document.getElementById("quiz-streak");
  const quizTotalEl = document.getElementById("quiz-total");
  const quizFromBox = document.getElementById("quiz-from-box");
  const quizTargetBox = document.getElementById("quiz-target-box");
  const quizQuestionEl = document.getElementById("quiz-question");
  const quizKickerEl = document.getElementById("quiz-kicker");
  const quizOptionsEl = document.getElementById("quiz-options");
  const quizFeedbackEl = document.getElementById("quiz-feedback");
  const quizLadderEl = document.getElementById("quiz-ladder");
  const btnQuizReplay = document.getElementById("btn-quiz-replay");
  const poolAllBtn = document.getElementById("pool-all");
  const pool39Btn = document.getElementById("pool-39");

  const unlockModal = document.getElementById("unlock-modal");
  const unlockBadgeArt = document.getElementById("unlock-badge-art");
  const unlockTitle = document.getElementById("unlock-title");
  const unlockDesc = document.getElementById("unlock-desc");
  const btnCloseUnlock = document.getElementById("btn-close-unlock");

  const wallModal = document.getElementById("wall-modal");
  const badgeGrid = document.getElementById("badge-grid");
  const btnCloseWall = document.getElementById("btn-close-wall");

  // ==================== CHINESE NUMBER READING ====================
  const CN_DIGITS = ["零", "一", "二", "三", "四", "五", "六", "七", "八", "九"];

  function numberToChinese(n) {
    if (n === 0) return "零";
    if (n === 100) return "一百";
    if (n < 10) return CN_DIGITS[n];
    const tens = Math.floor(n / 10);
    const ones = n % 10;
    const tensStr = tens === 1 ? "十" : CN_DIGITS[tens] + "十";
    return ones === 0 ? tensStr : tensStr + CN_DIGITS[ones];
  }

  function renderSplitDigitsHTML(n) {
    if (n === 100) {
      return `<span class="d-hundreds">1</span><span class="d-tens" style="color:#F59E0B">0</span><span class="d-ones">0</span>`;
    }
    if (n < 10) {
      return `<span class="d-ones" style="color:${DECADES[0].color}">${n}</span>`;
    }
    const t = Math.floor(n / 10);
    const o = n % 10;
    return `<span class="d-tens" style="color:${DECADES[t].color}">${t}</span><span class="d-ones">${o}</span>`;
  }

  // ==================== WEB SPEECH API (zh-CN) ====================
  function speak(text, opts = {}) {
    if (!soundEnabled) return;
    if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
    try {
      window.speechSynthesis.cancel();
      const utter = new SpeechSynthesisUtterance(text);
      utter.lang = "zh-CN";
      utter.rate = opts.rate || 0.88;
      utter.pitch = opts.pitch || 1.08;
      utter.volume = 1;
      const voices = window.speechSynthesis.getVoices();
      const zhVoice =
        voices.find((v) => /zh[-_]?CN/i.test(v.lang) && /Tingting|Meijia|Xiaoxiao|Google|Microsoft/i.test(v.name)) ||
        voices.find((v) => /zh[-_]?CN/i.test(v.lang)) ||
        voices.find((v) => /^zh/i.test(v.lang));
      if (zhVoice) utter.voice = zhVoice;
      window.speechSynthesis.speak(utter);
    } catch (_) {
      // ignore speech errors in headless / restricted environments
    }
  }

  // ==================== WEB AUDIO SYNTHESIZER ====================
  function getAudioCtx() {
    if (!soundEnabled) return null;
    try {
      if (!audioCtx) {
        const AC = window.AudioContext || window["webkitAudioContext"];
        if (AC) audioCtx = new AC();
      }
      if (audioCtx && audioCtx.state === "suspended") {
        audioCtx.resume();
      }
      return audioCtx;
    } catch (_) {
      return null;
    }
  }

  function playTone(freq, duration, startOffset = 0, type = "sine", gainVal = 0.14) {
    const ctx = getAudioCtx();
    if (!ctx) return;
    try {
      const now = ctx.currentTime + startOffset;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, now);
      gain.gain.setValueAtTime(0.001, now);
      gain.gain.exponentialRampToValueAtTime(gainVal, now + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.001, now + duration);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + duration + 0.02);
    } catch (_) {
      // ignore
    }
  }

  function playTapSound(n) {
    // Gentle pentatonic marimba scale mapped to ones digit
    const scale = [392, 440, 493.88, 523.25, 587.33, 659.25, 698.46, 783.99, 880, 987.77];
    const freq = scale[n % 10] || 523.25;
    playTone(freq, 0.18, 0, "triangle", 0.14);
  }

  function playCarryElevatorSound() {
    // Ding-dong + bright ascending arpeggio
    playTone(659.25, 0.22, 0, "sine", 0.16);
    playTone(523.25, 0.26, 0.14, "sine", 0.14);
    playTone(587.33, 0.18, 0.34, "triangle", 0.15);
    playTone(783.99, 0.22, 0.46, "triangle", 0.16);
    playTone(1046.5, 0.42, 0.58, "triangle", 0.18);
  }

  function playSuccessSound() {
    playTone(523.25, 0.16, 0, "triangle", 0.16);
    playTone(659.25, 0.16, 0.11, "triangle", 0.16);
    playTone(783.99, 0.18, 0.22, "triangle", 0.16);
    playTone(1046.5, 0.38, 0.34, "triangle", 0.18);
  }

  function playGentleHintSound() {
    playTone(330, 0.18, 0, "sine", 0.11);
    playTone(293.66, 0.24, 0.15, "sine", 0.11);
  }

  function playFanfare100() {
    const notes = [523.25, 659.25, 783.99, 1046.5, 783.99, 1046.5, 1318.5];
    const times = [0, 0.12, 0.24, 0.36, 0.54, 0.66, 0.8];
    notes.forEach((f, i) => playTone(f, 0.28, times[i], "triangle", 0.17));
  }

  // ==================== CONFETTI ====================
  const confettiCanvas = document.getElementById("confetti-canvas");
  const cCtx = confettiCanvas ? confettiCanvas.getContext("2d") : null;
  let confettiPieces = [];
  let confettiRaf = null;

  function resizeConfetti() {
    if (!confettiCanvas) return;
    confettiCanvas.width = window.innerWidth;
    confettiCanvas.height = window.innerHeight;
  }
  resizeConfetti();
  window.addEventListener("resize", resizeConfetti);

  function launchConfetti(count = 65) {
    if (!cCtx) return;
    const colors = ["#FF7B54", "#FFD15C", "#10B981", "#3B82F6", "#EC4899", "#8B5CF6", "#F59E0B"];
    for (let i = 0; i < count; i++) {
      confettiPieces.push({
        x: window.innerWidth * (0.2 + Math.random() * 0.6),
        y: window.innerHeight * 0.28,
        vx: (Math.random() - 0.5) * 12,
        vy: -Math.random() * 10 - 3,
        size: Math.random() * 7 + 5,
        color: colors[i % colors.length],
        rot: Math.random() * Math.PI * 2,
        vrot: (Math.random() - 0.5) * 0.25,
        life: 1
      });
    }
    if (!confettiRaf) animateConfetti();
  }

  function animateConfetti() {
    if (!cCtx) return;
    cCtx.clearRect(0, 0, confettiCanvas.width, confettiCanvas.height);
    confettiPieces = confettiPieces.filter((p) => p.life > 0.02 && p.y < confettiCanvas.height + 30);
    for (const p of confettiPieces) {
      p.x += p.vx;
      p.y += p.vy;
      p.vy += 0.32;
      p.rot += p.vrot;
      p.life -= 0.012;
      cCtx.save();
      cCtx.globalAlpha = Math.max(0, p.life);
      cCtx.translate(p.x, p.y);
      cCtx.rotate(p.rot);
      cCtx.fillStyle = p.color;
      cCtx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size * 0.62);
      cCtx.restore();
    }
    if (confettiPieces.length > 0) {
      confettiRaf = requestAnimationFrame(animateConfetti);
    } else {
      confettiRaf = null;
    }
  }

  // ==================== BADGE SVG GENERATOR ====================
  function createBadgeSVG(badge) {
    const isKing = badge.id === "king_100" || badge.id === "quiz_8";
    const isHero = badge.id === "carry_40";
    const iconSvg = isKing
      ? `<path d="M44 59L48 43L55 51L60 40L65 51L72 43L76 59H44Z" fill="#F59E0B" stroke="#B45309" stroke-width="2" stroke-linejoin="round"/>`
      : isHero
      ? `<path d="M60 36L64.8 46.2L76 47.7L67.8 55.4L69.9 66.4L60 61L50.1 66.4L52.2 55.4L44 47.7L55.2 46.2L60 36Z" fill="#F59E0B" stroke="#D97706" stroke-width="1.8" stroke-linejoin="round"/>`
      : `<path d="M60 38L64 46.5L73.5 47.8L66.5 54.4L68.2 63.8L60 59.3L51.8 63.8L53.5 54.4L46.5 47.8L56 46.5L60 38Z" fill="${badge.color}"/>`;

    return `
      <svg viewBox="0 0 120 120" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
        <circle cx="60" cy="60" r="54" fill="${badge.color}" fill-opacity="0.14"/>
        <path d="M60 10L70.5 23.5L87.5 21.5L90.5 38.5L106 46L100 62L106 78L90.5 85.5L87.5 102.5L70.5 100.5L60 114L49.5 100.5L32.5 102.5L29.5 85.5L14 78L20 62L14 46L29.5 38.5L32.5 21.5L49.5 23.5L60 10Z" fill="${badge.color}" stroke="#FFFFFF" stroke-width="3.5" stroke-linejoin="round"/>
        <circle cx="60" cy="62" r="35" fill="#FFFFFF" fill-opacity="0.96"/>
        ${iconSvg}
        <text x="60" y="84" text-anchor="middle" font-size="${badge.label.length > 4 ? 12 : 16}" font-weight="900" fill="${badge.color}" font-family="PingFang SC, system-ui, sans-serif">${badge.label}</text>
      </svg>
    `;
  }

  function updateBadgeCounter() {
    badgeCountPill.textContent = `${unlockedBadges.size}/${BADGES.length}`;
  }

  function renderBadgeWall() {
    badgeGrid.innerHTML = BADGES.map((b) => {
      const unlocked = unlockedBadges.has(b.id);
      return `
        <div class="badge-item ${unlocked ? "is-unlocked" : "is-locked"}">
          <div class="badge-svg-wrap">${createBadgeSVG(b)}</div>
          <div class="badge-name">${b.name}</div>
          <div class="badge-hint">${unlocked ? "✅ 已点亮！" : b.hint}</div>
        </div>
      `;
    }).join("");
  }

  function tryUnlockBadge(badgeId) {
    if (unlockedBadges.has(badgeId)) return false;
    const badge = BADGES.find((b) => b.id === badgeId);
    if (!badge) return false;
    unlockedBadges.add(badgeId);
    saveState();
    updateBadgeCounter();

    unlockBadgeArt.innerHTML = createBadgeSVG(badge);
    unlockTitle.textContent = badge.name;
    unlockDesc.textContent = badge.desc;
    unlockModal.hidden = false;
    launchConfetti(85);
    return true;
  }

  // ==================== BUILD 0-99 BOARD ====================
  function buildBoard() {
    const frag = document.createDocumentFragment();
    DECADES.forEach((dec) => {
      const row = document.createElement("div");
      row.className = "decade-row";
      row.dataset.decade = String(dec.d);
      row.style.setProperty("--row-color", dec.color);
      row.style.setProperty("--row-bg", dec.bg);
      row.style.setProperty("--row-bd", dec.bd);

      const plate = document.createElement("button");
      plate.type = "button";
      plate.className = "row-doorplate";
      plate.innerHTML = `<span class="door-floor">${dec.floor}</span><span class="door-family">${dec.family}</span>`;
      plate.addEventListener("click", () => {
        const startNum = dec.d * 10;
        selectNumber(startNum, { fromDoorplate: true });
      });
      row.appendChild(plate);

      for (let ones = 0; ones <= 9; ones++) {
        const n = dec.d * 10 + ones;
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "num-cell" + (ones === 9 ? " is-nine" : "");
        btn.dataset.num = String(n);
        btn.id = `cell-${n}`;
        btn.setAttribute("aria-label", `${n}，读作${numberToChinese(n)}`);

        if (dec.d === 0) {
          btn.innerHTML = `<span class="d-ones">${ones}</span>${ones === 9 ? `<span class="nine-tag" aria-hidden="true">🛗</span>` : ""}`;
        } else {
          btn.innerHTML = `<span class="d-tens">${dec.d}</span><span class="d-ones">${ones}</span>${ones === 9 ? `<span class="nine-tag" aria-hidden="true">🛗</span>` : ""}`;
        }

        btn.addEventListener("click", () => selectNumber(n));
        row.appendChild(btn);
      }

      frag.appendChild(row);
    });
    boardEl.innerHTML = "";
    boardEl.appendChild(frag);
  }

  // ==================== FREE COUNTING INTERACTION ====================
  function showElevatorBanner(fromNum, toNum) {
    if (elevTimer) clearTimeout(elevTimer);
    elevFromEl.innerHTML = renderSplitDigitsHTML(fromNum);
    elevToEl.innerHTML = renderSplitDigitsHTML(toNum);

    let msg = "";
    if (toNum === 100) {
      msg = "99 住满啦！叮咚坐电梯冲向终点站，一百来啦！然然是百数大王！";
    } else if (fromNum === 9) {
      msg = "0 字楼住满到 9 啦！叮咚，坐电梯跳到 1 字楼，十位变成 1，10 来啦！";
    } else {
      const oldT = Math.floor(fromNum / 10);
      const newT = Math.floor(toNum / 10);
      msg = `${fromNum} 这一行住满啦！叮咚，坐电梯跳到下一行，十位 ${oldT} 变成 ${newT}，${toNum} 来啦！`;
    }

    elevMsgEl.textContent = msg;
    elevatorBanner.hidden = false;

    // Flash the newly entered row
    if (toNum < 100) {
      const newRow = boardEl.querySelector(`.decade-row[data-decade="${Math.floor(toNum / 10)}"]`);
      if (newRow) {
        newRow.classList.remove("is-carry-flash");
        void newRow.offsetWidth;
        newRow.classList.add("is-carry-flash");
      }
    }

    elevTimer = setTimeout(() => {
      elevatorBanner.hidden = true;
    }, 6500);

    return msg;
  }

  function updateBoardVisuals() {
    const activeDecade = currentNum === 100 ? 9 : Math.floor(currentNum / 10);

    boardEl.querySelectorAll(".decade-row").forEach((row) => {
      const d = Number(row.dataset.decade);
      row.classList.toggle("is-active-row", currentNum < 100 && d === activeDecade);
      row.classList.toggle("is-next-row", currentNum < 100 && d === activeDecade + 1);
    });

    boardEl.querySelectorAll(".num-cell").forEach((cell) => {
      const n = Number(cell.dataset.num);
      cell.classList.toggle("is-current", n === currentNum);
      cell.classList.toggle("is-visited", visited.has(n));
    });

    cell100El.classList.toggle("is-current", currentNum === 100);

    // Update spotlight card
    if (currentNum === 100) {
      spotFloorChip.textContent = "🏆 100 惊喜终点站";
      spotFloorChip.style.background = "#FFF1F2";
      spotFloorChip.style.color = "#E11D48";
      spotFloorChip.style.borderColor = "#FECDD3";
    } else {
      const dec = DECADES[activeDecade];
      spotFloorChip.textContent = `${dec.floor} · ${dec.family}`;
      spotFloorChip.style.background = dec.bg;
      spotFloorChip.style.color = dec.color;
      spotFloorChip.style.borderColor = dec.bd;
    }

    spotDigits.innerHTML = renderSplitDigitsHTML(currentNum);
    spotReading.textContent = numberToChinese(currentNum);

    // Contextual tip & Next button carry cue
    const isAtNine = currentNum < 100 && currentNum % 10 === 9;
    btnNext.classList.toggle("is-carry-ready", isAtNine);

    if (currentNum === 100) {
      btnNext.querySelector(".btn-big-text").textContent = "再数一遍";
      spotTip.textContent = "太棒啦！然然数到 100 啦！点「再数一遍」重新出发，或去玩进位小闯关！";
    } else if (isAtNine) {
      const nextNum = currentNum + 1;
      btnNext.querySelector(".btn-big-text").textContent = `坐电梯 → ${nextNum}`;
      if (currentNum === 9) {
        spotTip.textContent = "提示：个位到 9 住满啦！按右边按钮，坐电梯进位到 10！";
      } else if (currentNum === 99) {
        spotTip.textContent = "提示：99 住满啦！按右边按钮，冲刺 100 终点站！";
      } else {
        const oldT = Math.floor(currentNum / 10);
        const newT = oldT + 1;
        spotTip.textContent = `提示：${currentNum} 住满啦！马上坐电梯跳到下一行，十位 ${oldT} 要变成 ${newT} 哦！`;
      }
    } else {
      btnNext.querySelector(".btn-big-text").textContent = "下一个";
      if (currentNum < 10) {
        spotTip.textContent = "0 字楼的个位宝宝排成一排，数到 9 就住满啦！";
      } else {
        const t = Math.floor(currentNum / 10);
        spotTip.textContent = `你看！这一整行前面的大字十位都是 ${t}，只变后面的个位哦。`;
      }
    }
  }

  function selectNumber(targetNum, opts = {}) {
    const prevNum = currentNum;
    const isCarryStep = targetNum === prevNum + 1 && prevNum % 10 === 9 && targetNum >= 10;

    currentNum = targetNum;
    visited.add(targetNum);
    updateBoardVisuals();

    // Smoothly keep active row in view if off-screen
    if (!opts.silent) {
      const targetEl = targetNum === 100 ? cell100El : document.getElementById(`cell-${targetNum}`);
      if (targetEl && typeof targetEl.scrollIntoView === "function") {
        const rect = targetEl.getBoundingClientRect();
        if (rect.top < 70 || rect.bottom > window.innerHeight - 60) {
          targetEl.scrollIntoView({ behavior: "smooth", block: "center" });
        }
      }
    }

    if (opts.silent) return;

    if (isCarryStep) {
      const speechMsg = showElevatorBanner(prevNum, targetNum);
      if (targetNum === 100) {
        playFanfare100();
        launchConfetti(100);
        speak(speechMsg, { rate: 0.9 });
        tryUnlockBadge("king_100");
      } else {
        playCarryElevatorSound();
        launchConfetti(45);
        speak(speechMsg, { rate: 0.9 });
        tryUnlockBadge(`carry_${targetNum}`);
      }
      return;
    }

    // Hide elevator banner on normal taps
    elevatorBanner.hidden = true;

    if (opts.fromDoorplate) {
      const dec = DECADES[Math.floor(targetNum / 10)];
      playTapSound(targetNum);
      speak(`欢迎来到${dec.floor}，${dec.family}！${numberToChinese(targetNum)}`);
      return;
    }

    if (targetNum === 100) {
      playFanfare100();
      launchConfetti(90);
      speak("一百！然然抵达百数终点站啦！");
      tryUnlockBadge("king_100");
    } else {
      playTapSound(targetNum);
      speak(numberToChinese(targetNum));
    }
  }

  // ==================== CARRY-OVER QUIZ MODE ====================
  const ALL_CARRY_PROMPTS = [9, 19, 29, 39, 49, 59, 69, 79, 89, 99];
  const FOCUS39_PROMPTS = [19, 29, 39, 39, 49, 39];
  let lastQuizFrom = null;

  function buildQuizDistractors(fromNum, answer) {
    const set = new Set([answer]);
    const tens = Math.floor(fromNum / 10);
    const candidates = [];

    if (answer === 100) {
      candidates.push(90, 10, 91, 80);
    } else if (answer === 10) {
      candidates.push(20, 11, 19, 8);
    } else {
      // Classic 3-year-old confusion: stays on same decade (e.g. 30 instead of 40), jumps +2 decades (50), or off-by-one (41)
      candidates.push(tens * 10);
      if (answer + 10 <= 90) candidates.push(answer + 10);
      candidates.push(answer + 1);
      if (answer - 20 >= 10) candidates.push(answer - 20);
    }

    for (const c of candidates) {
      if (set.size >= 3) break;
      if (c !== fromNum && c >= 0 && c <= 100) set.add(c);
    }
    return Array.from(set).sort(() => Math.random() - 0.5);
  }

  function nextQuizQuestion(autoSpeak = true) {
    quizSolved = false;
    const pool = quizPool === "focus39" ? FOCUS39_PROMPTS : ALL_CARRY_PROMPTS;
    let pick = pool[Math.floor(Math.random() * pool.length)];
    if (pool.length > 1 && pick === lastQuizFrom) {
      pick = pool[(pool.indexOf(pick) + 1) % pool.length];
    }
    lastQuizFrom = pick;

    const answer = pick + 1;
    const options = buildQuizDistractors(pick, answer);
    currentQuiz = { from: pick, answer, options };

    quizFromBox.innerHTML = renderSplitDigitsHTML(pick);
    quizTargetBox.className = "quiz-target-box";
    quizTargetBox.textContent = "?";

    const fromCN = numberToChinese(pick);
    quizQuestionEl.textContent = `${pick}（${fromCN}）后面是谁呀？`;
    quizKickerEl.textContent =
      pick === 99
        ? "🏆 冲刺终点站！99 坐电梯后面是谁呀？"
        : `🛗 ${pick} 这一行住满啦，坐电梯跳到下一楼！`;

    quizFeedbackEl.className = "quiz-feedback";
    quizFeedbackEl.innerHTML = "";

    // Render visual floor hint ladder
    const oldT = Math.floor(pick / 10);
    const oldDec = DECADES[oldT];
    if (answer === 100) {
      quizLadderEl.innerHTML = `
        <span>小提示：</span>
        <span class="ladder-floor" style="background:${oldDec.color}">${oldDec.floor} (${pick})</span>
        <span>🛗 ➜</span>
        <span class="ladder-floor" style="background:#E11D48">🏆 终点站 (???)</span>
      `;
    } else {
      const nextDec = DECADES[oldT + 1];
      quizLadderEl.innerHTML = `
        <span>小提示：</span>
        <span class="ladder-floor" style="background:${oldDec.color}">${oldDec.floor}</span>
        <span>住满啦 🛗 ➜ 下一层是</span>
        <span class="ladder-floor" style="background:${nextDec.color}">${nextDec.floor}</span>
      `;
    }

    quizOptionsEl.innerHTML = "";
    options.forEach((opt) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "quiz-opt-btn";
      btn.dataset.val = String(opt);
      btn.innerHTML = `
        <span class="quiz-opt-digits">${renderSplitDigitsHTML(opt)}</span>
        <span class="quiz-opt-sub">${numberToChinese(opt)}</span>
      `;
      btn.addEventListener("click", () => handleQuizAnswer(opt, btn));
      quizOptionsEl.appendChild(btn);
    });

    if (autoSpeak) {
      speak(`${fromCN}住满啦，坐电梯到下一楼，后面是谁呀？`);
    }
  }

  function handleQuizAnswer(choice, btnEl) {
    if (quizSolved || !currentQuiz) return;
    const { from, answer } = currentQuiz;

    if (choice === answer) {
      quizSolved = true;
      quizStreak += 1;
      quizTotalCorrect += 1;
      saveState();

      quizStreakEl.textContent = `⭐ 连续答对：${quizStreak}`;
      quizTotalEl.textContent = `🎯 累计闯关：${quizTotalCorrect}`;

      btnEl.classList.add("is-correct");
      quizTargetBox.classList.add("is-solved");
      quizTargetBox.innerHTML = renderSplitDigitsHTML(answer);

      playSuccessSound();
      launchConfetti(60);

      const ansCN = numberToChinese(answer);
      const fromCN = numberToChinese(from);
      const praise = `太棒啦！${from} 坐电梯变成 ${answer}（${ansCN}）！`;
      quizFeedbackEl.className = "quiz-feedback is-good";
      quizFeedbackEl.innerHTML = `
        <span>🎉 ${praise}</span>
        <button type="button" class="btn-quiz-next" id="btn-quiz-next-q">下一题 ➡️</button>
      `;
      document.getElementById("btn-quiz-next-q").addEventListener("click", () => nextQuizQuestion(true));

      speak(`太棒啦！${fromCN}坐电梯变成${ansCN}！`);

      // Unlock badges on milestones
      if (from === 39 && answer === 40) tryUnlockBadge("carry_40");
      if (answer === 100) tryUnlockBadge("king_100");
      if (quizTotalCorrect >= 3) tryUnlockBadge("quiz_3");
      if (quizTotalCorrect >= 8) tryUnlockBadge("quiz_8");
    } else {
      quizStreak = 0;
      quizStreakEl.textContent = `⭐ 连续答对：0`;
      btnEl.classList.remove("is-wrong");
      void btnEl.offsetWidth;
      btnEl.classList.add("is-wrong");

      playGentleHintSound();

      let hintText = "";
      if (answer === 100) {
        hintText = "再想想哦，99 住满啦，冲进最大的三位数终点站是谁呀？";
      } else {
        const oldT = Math.floor(from / 10);
        const newT = oldT + 1;
        hintText = `差一点点哦！${oldT} 字楼住满啦，看看下一行的十位变成了 ${newT} 哦！`;
      }
      quizFeedbackEl.className = "quiz-feedback is-hint";
      quizFeedbackEl.textContent = `💡 ${hintText}`;
      speak(hintText, { rate: 0.88 });
    }
  }

  // ==================== MODE SWITCHING ====================
  function setMode(mode) {
    activeMode = mode;
    const isFree = mode === "free";
    tabFree.classList.toggle("is-active", isFree);
    tabQuiz.classList.toggle("is-active", !isFree);
    viewFree.hidden = !isFree;
    viewQuiz.hidden = isFree;

    if (!isFree) {
      quizTotalEl.textContent = `🎯 累计闯关：${quizTotalCorrect}`;
      quizStreakEl.textContent = `⭐ 连续答对：${quizStreak}`;
      nextQuizQuestion(true);
    }
  }

  // ==================== EVENT BINDINGS ====================
  btnNext.addEventListener("click", () => {
    if (currentNum >= 100) {
      visited = new Set([0]);
      selectNumber(0);
    } else {
      selectNumber(currentNum + 1);
    }
  });

  btnPrev.addEventListener("click", () => {
    if (currentNum > 0) selectNumber(currentNum - 1);
  });

  btnSpeak.addEventListener("click", () => {
    playTapSound(currentNum);
    speak(numberToChinese(currentNum));
  });

  spotStage.addEventListener("click", () => {
    playTapSound(currentNum);
    speak(numberToChinese(currentNum));
  });

  btnReset.addEventListener("click", () => {
    visited = new Set([0]);
    selectNumber(0);
  });

  btnFocusToggle.addEventListener("click", () => {
    focusMode = !focusMode;
    boardEl.classList.toggle("is-focus-mode", focusMode);
    btnFocusToggle.classList.toggle("is-on", focusMode);
    btnFocusToggle.setAttribute("aria-pressed", String(focusMode));
    btnFocusToggle.textContent = focusMode ? "🔦 单行聚焦：开" : "🔦 单行聚焦：关";
  });

  cell100El.addEventListener("click", () => selectNumber(100));

  btnCloseElev.addEventListener("click", () => {
    elevatorBanner.hidden = true;
  });

  btnSound.addEventListener("click", () => {
    soundEnabled = !soundEnabled;
    btnSound.setAttribute("aria-pressed", String(soundEnabled));
    soundIcon.textContent = soundEnabled ? "🔊" : "🔇";
    soundLabel.textContent = soundEnabled ? "语音已开" : "已静音";
    if (!soundEnabled && "speechSynthesis" in window) {
      window.speechSynthesis.cancel();
    }
  });

  btnPrint.addEventListener("click", () => {
    window.print();
  });

  btnOpenBadges.addEventListener("click", () => {
    renderBadgeWall();
    wallModal.hidden = false;
  });

  btnCloseWall.addEventListener("click", () => {
    wallModal.hidden = true;
  });

  wallModal.addEventListener("click", (e) => {
    if (e.target === wallModal) wallModal.hidden = true;
  });

  btnCloseUnlock.addEventListener("click", () => {
    unlockModal.hidden = true;
  });

  unlockModal.addEventListener("click", (e) => {
    if (e.target === unlockModal) unlockModal.hidden = true;
  });

  tabFree.addEventListener("click", () => setMode("free"));
  tabQuiz.addEventListener("click", () => setMode("quiz"));

  btnQuizReplay.addEventListener("click", () => {
    if (!currentQuiz) return;
    speak(`${numberToChinese(currentQuiz.from)}住满啦，坐电梯到下一楼，后面是谁呀？`);
  });

  poolAllBtn.addEventListener("click", () => {
    quizPool = "all";
    poolAllBtn.classList.add("is-active");
    pool39Btn.classList.remove("is-active");
    nextQuizQuestion(true);
  });

  pool39Btn.addEventListener("click", () => {
    quizPool = "focus39";
    pool39Btn.classList.add("is-active");
    poolAllBtn.classList.remove("is-active");
    nextQuizQuestion(true);
  });

  // Keyboard shortcuts for desktop parent/child co-play
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      unlockModal.hidden = true;
      wallModal.hidden = true;
      return;
    }
    if (activeMode !== "free" || !unlockModal.hidden || !wallModal.hidden) return;
    if (e.target && /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName)) return;
    if (e.key === "ArrowRight" || e.key === " ") {
      e.preventDefault();
      btnNext.click();
    } else if (e.key === "ArrowLeft") {
      e.preventDefault();
      btnPrev.click();
    }
  });

  // ==================== INIT ====================
  buildBoard();
  updateBadgeCounter();
  selectNumber(0, { silent: true });
})();
