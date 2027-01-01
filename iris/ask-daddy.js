(function () {
  "use strict";

  const STORAGE_KEY = "iris_ask_daddy_wishes_v1";
  const PASSCODE_KEY = "iris_ask_daddy_passcode_v1";

  const DADDY_AVATAR_HTML = `
    <img class="daddy-avatar-img" src="/iris/daddy-avatar.png" alt="Daddy 卡通头像" width="48" height="48" decoding="async" />
  `;

  const WRENCH_SVG = `
    <svg class="daddy-wrench" viewBox="0 0 40 40" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <path d="M29.5 6.5C26.2 5.2 22.3 6.2 20.1 9C18.5 11.1 18.2 13.8 19.1 16.1L7.8 27.4C6.4 28.8 6.4 31.1 7.8 32.5C9.2 33.9 11.5 33.9 12.9 32.5L24.2 21.2C26.5 22.1 29.2 21.8 31.3 20.2C34.1 18 35.1 14.1 33.8 10.8L29.2 15.4L25 14.2L23.8 10L29.5 6.5Z" fill="#94A3B8" stroke="#334155" stroke-width="2.2" stroke-linejoin="round"/>
      <circle cx="10.4" cy="29.9" r="1.8" fill="#FFFDF9"/>
    </svg>
  `;

  const TIPS_BY_CONTEXT = {
    showcase: {
      badge: "当前位置：Iris 魔法创作橱窗",
      tips: [
        {
          title: "🎨 怎么选今天的小魔法？",
          body: "睡前只有 5 分钟，可以打开「彩泥颜色融合」点一点、猜一猜；周末下午想动手涂鸦，就打印「手指画共创画纸」，铺张报纸就能玩半小时！"
        },
        {
          title: "🗣️ 陪玩小秘诀：多问“你觉得呢？”",
          body: "不用追求画得像或配色标准，问问 Iris：“小长颈鹿今天想穿紫色斑点吗？”“大象喷出来的泡泡是什么味道的？”想象力才是最棒的作品。"
        },
        {
          title: "✨ 橱窗还会越长越大",
          body: "以后 Iris 想玩恐龙、海底世界、字母或迷宫，点「向 Daddy 许愿」直接语音说出来，爸爸就能把新魔法自动挂上这面橱窗墙。"
        }
      ]
    },
    "finger-painting": {
      badge: "当前位置：手指画共创画纸",
      tips: [
        {
          title: "👆 指纹即主体：按一下就是一个小零件",
          body: "把水洗手指画颜料挤一点在平盘或湿海绵上，教 Iris 用大拇指或食指肚“亲一下”颜料，照着顶部 1→2→3→4 步骤垂直按压，直接拼出小动物和公主裙！"
        },
        {
          title: "🧻 换颜色不怕混糊的小技巧",
          body: "手边放一张微湿的小毛巾或湿巾：每换一种颜色就让小手指“洗个澡、擦擦干”。哪怕不小心混色了也没关系，正好聊聊变成了什么新颜色。"
        },
        {
          title: "🖨️ 引导版 & 自由共创版怎么选？",
          body: "刚开始玩推荐「引导版 PDF」（有淡淡的单指虚线框），熟练后切到「自由共创版 PDF」，只留极简锚点让 Iris 自由发挥！"
        }
      ]
    }
  };

  function getConfig() {
    return Object.assign(
      {
        webhookUrl: "",
        familyPasscodeEnabled: false,
        familyPasscodePlaceholder: "输入家庭小暗号",
        quickWishes: [
          "我想画小恐龙手指画",
          "想玩数字连连看画纸",
          "想画海底小美人鱼",
          "想做彩虹贴纸小游戏"
        ]
      },
      window.ASK_DADDY_CONFIG || {}
    );
  }

  function loadWishes() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      const parsed = raw ? JSON.parse(raw) : [];
      return Array.isArray(parsed) ? parsed : [];
    } catch (_) {
      return [];
    }
  }

  function writeWishes(list) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(list.slice(0, 15)));
    } catch (_) {
      // ignore storage quota errors
    }
  }

  function saveWishLocal(item) {
    const list = loadWishes();
    list.unshift(item);
    writeWishes(list);
  }

  function escapeHtml(str) {
    return String(str || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function formatTime(iso) {
    try {
      const d = new Date(iso);
      const m = String(d.getMonth() + 1).padStart(2, "0");
      const day = String(d.getDate()).padStart(2, "0");
      const hh = String(d.getHours()).padStart(2, "0");
      const mm = String(d.getMinutes()).padStart(2, "0");
      return `${m}-${day} ${hh}:${mm}`;
    } catch (_) {
      return "刚刚";
    }
  }

  /**
   * 自动与 /iris/catalog.json 对齐：如果某个已许愿望对应的新作品已经上线，
   * 自动标记为 fulfilled 并附带直达链接！
   */
  function matchCatalogItem(wishObj, catalogItems) {
    if (!Array.isArray(catalogItems) || !catalogItems.length) return null;
    const text = String(wishObj.wish || "").toLowerCase();
    for (const item of catalogItems) {
      if (wishObj.id && Array.isArray(item.fulfilledWishIds) && item.fulfilledWishIds.includes(wishObj.id)) {
        return item;
      }
      const keywords = Array.isArray(item.keywords) ? item.keywords : [];
      for (const kw of keywords) {
        if (kw && text.includes(String(kw).toLowerCase())) {
          return item;
        }
      }
    }
    return null;
  }

  function mount() {
    if (document.getElementById("ask-daddy-root")) return;

    const cfg = getConfig();
    const contextKey = document.body.dataset.daddyContext || "showcase";
    const SpeechRec = window.SpeechRecognition || window.webkitSpeechRecognition || null;
    let dynamicTheme = null;
    let catalogItems = [];
    let recognition = null;
    let isListening = false;
    let baseTextBeforeVoice = "";

    const root = document.createElement("div");
    root.id = "ask-daddy-root";
    root.className = "daddy-root";
    root.innerHTML = `
      <div class="daddy-panel" role="dialog" aria-label="Ask Daddy 互动小助手" aria-hidden="true">
        <div class="daddy-header">
          <div class="daddy-header-left">
            <span class="daddy-avatar-ring">${DADDY_AVATAR_HTML}</span>
            <div>
              <h3 class="daddy-header-title">Ask Daddy · 爸爸小助手</h3>
              <p class="daddy-header-desc">语音许愿 &amp; 陪 Iris 玩耍的小课堂</p>
            </div>
          </div>
          <button type="button" class="daddy-close" aria-label="关闭">×</button>
        </div>

        <div class="daddy-tabs" role="tablist">
          <button type="button" class="daddy-tab is-active" data-tab="wish" role="tab" aria-selected="true">🎤 向 Daddy 许愿</button>
          <button type="button" class="daddy-tab" data-tab="tips" role="tab" aria-selected="false">📖 玩法小课堂</button>
        </div>

        <div class="daddy-body">
          <div class="daddy-pane is-active" data-pane="wish">
            <div class="daddy-voice-box">
              <button type="button" class="daddy-voice-btn" ${SpeechRec ? "" : "disabled"}>
                ${SpeechRec ? "🎙️ 点一下开始说愿望（语音转文字）" : "🎙️ 当前浏览器暂不支持语音，请直接打字"}
              </button>
              <span class="daddy-voice-hint">
                ${
                  SpeechRec
                    ? "默认语音模式：点一下持续说话，实时转文字，再点一下停止"
                    : "在 Safari / Chrome 中打开即可一键语音说愿望，这里直接打字也能发给爸爸哦～"
                }
              </span>
            </div>

            <div class="daddy-chips"></div>

            <form class="daddy-wish-form">
              <textarea class="daddy-textarea" placeholder="语音说完会自动填在这里，也可以直接打字，比如：我想画喷火小恐龙…" maxlength="220" required></textarea>
              ${
                cfg.familyPasscodeEnabled
                  ? `<div class="daddy-passcode-row"><input class="daddy-input" type="password" autocomplete="off" placeholder="${escapeHtml(
                      cfg.familyPasscodePlaceholder
                    )}" required /></div>`
                  : ""
              }
              <button type="submit" class="daddy-submit">✨ 把愿望发给 Daddy</button>
            </form>

            <div class="daddy-status" aria-live="polite"></div>

            <div class="daddy-workshop" aria-live="polite">
              <div class="daddy-worker-stage">
                <img class="daddy-worker-avatar" src="/iris/daddy-avatar.png" alt="Daddy 正在制作中" />
                ${WRENCH_SVG}
                <span class="daddy-spark s1">✨</span>
                <span class="daddy-spark s2">⭐</span>
                <span class="daddy-spark s3">🔧</span>
              </div>
              <div class="daddy-workshop-text">
                <h4>Daddy 正在叮叮咣咣制作中…</h4>
                <p>小扳手已经挥起来啦！等新魔法上线后，下方愿望卡会自动变成「愿望已实现 🎉」并附直达入口。</p>
              </div>
            </div>

            <div class="daddy-wish-list-slot"></div>
            <p class="daddy-footnote">
              ${
                cfg.webhookUrl
                  ? "已连接家庭许愿通道（通过家庭暗号安全中转，前端不含任何 API Key）。"
                  : "当前为家庭愿望本模式：愿望会保存在本机并支持一键复制给爸爸。"
              }
            </p>
          </div>

          <div class="daddy-pane" data-pane="tips">
            <div class="daddy-tips-slot"></div>
          </div>
        </div>
      </div>

      <button type="button" class="daddy-fab" aria-expanded="false" aria-label="打开 Ask Daddy 互动小助手">
        <span class="daddy-avatar-ring">
          ${DADDY_AVATAR_HTML}
          <span class="daddy-dot" aria-hidden="true"></span>
        </span>
        <span class="daddy-fab-text">
          <span class="daddy-fab-title">Ask Daddy</span>
          <span class="daddy-fab-sub">语音许愿 · 玩法</span>
        </span>
      </button>
    `;

    document.body.appendChild(root);

    const fab = root.querySelector(".daddy-fab");
    const panel = root.querySelector(".daddy-panel");
    const closeBtn = root.querySelector(".daddy-close");
    const tabs = Array.from(root.querySelectorAll(".daddy-tab"));
    const panes = Array.from(root.querySelectorAll(".daddy-pane"));
    const tipsSlot = root.querySelector(".daddy-tips-slot");
    const chipsSlot = root.querySelector(".daddy-chips");
    const voiceBtn = root.querySelector(".daddy-voice-btn");
    const voiceHint = root.querySelector(".daddy-voice-hint");
    const form = root.querySelector(".daddy-wish-form");
    const textarea = root.querySelector(".daddy-textarea");
    const passcodeInput = root.querySelector(".daddy-input");
    const submitBtn = root.querySelector(".daddy-submit");
    const statusBox = root.querySelector(".daddy-status");
    const workshopBox = root.querySelector(".daddy-workshop");
    const wishListSlot = root.querySelector(".daddy-wish-list-slot");

    function stopListening() {
      if (recognition && isListening) {
        try {
          recognition.stop();
        } catch (_) {
          // ignore
        }
      }
      isListening = false;
      if (voiceBtn && SpeechRec) {
        voiceBtn.classList.remove("is-listening");
        voiceBtn.textContent = "🎙️ 点一下开始说愿望（语音转文字）";
      }
      if (voiceHint && SpeechRec) {
        voiceHint.textContent = "默认语音模式：点一下持续说话，实时转文字，再点一下停止";
      }
    }

    function startListening() {
      if (!SpeechRec) return;
      try {
        recognition = new SpeechRec();
        recognition.lang = "zh-CN";
        recognition.continuous = true;
        recognition.interimResults = true;
        baseTextBeforeVoice = textarea.value.trim();

        recognition.onstart = () => {
          isListening = true;
          voiceBtn.classList.add("is-listening");
          voiceBtn.textContent = "⏹️ 正在听 Iris 说话… 点一下停止";
          voiceHint.textContent = "直接自然说话就行，文字会实时出现在下方愿望框里 ✨";
        };

        recognition.onresult = (event) => {
          let finalStr = "";
          let interimStr = "";
          for (let i = 0; i < event.results.length; i++) {
            const chunk = event.results[i][0] ? event.results[i][0].transcript : "";
            if (event.results[i].isFinal) {
              finalStr += chunk;
            } else {
              interimStr += chunk;
            }
          }
          const spoken = (finalStr + interimStr).trim();
          textarea.value = baseTextBeforeVoice ? `${baseTextBeforeVoice} ${spoken}` : spoken;
        };

        recognition.onerror = (event) => {
          const code = event && event.error ? event.error : "unknown";
          stopListening();
          if (code === "not-allowed" || code === "service-not-allowed") {
            voiceHint.textContent = "麦克风权限未开启，请允许麦克风或直接打字输入哦～";
          } else if (code !== "aborted" && code !== "no-speech") {
            voiceHint.textContent = "语音识别小歇了一会儿，可以再点一次或直接打字哦～";
          }
        };

        recognition.onend = () => {
          if (isListening) {
            stopListening();
          }
        };

        recognition.start();
      } catch (_) {
        stopListening();
        voiceHint.textContent = "语音识别暂时不可用，直接打字也可以发给 Daddy 哦～";
      }
    }

    if (voiceBtn && SpeechRec) {
      voiceBtn.addEventListener("click", () => {
        if (isListening) {
          stopListening();
        } else {
          startListening();
        }
      });
    }

    function setOpen(open) {
      root.classList.toggle("is-open", open);
      fab.setAttribute("aria-expanded", String(open));
      panel.setAttribute("aria-hidden", String(!open));
      if (!open) stopListening();
    }

    function setTab(tabName) {
      tabs.forEach((t) => {
        const active = t.dataset.tab === tabName;
        t.classList.toggle("is-active", active);
        t.setAttribute("aria-selected", String(active));
      });
      panes.forEach((p) => {
        p.classList.toggle("is-active", p.dataset.pane === tabName);
      });
      if (tabName !== "wish") stopListening();
    }

    function renderTips() {
      const base = TIPS_BY_CONTEXT[contextKey] || TIPS_BY_CONTEXT.showcase;
      const cards = [];

      if (dynamicTheme) {
        cards.push({
          title: `🎯 本页玩法 · ${dynamicTheme.title}`,
          body: dynamicTheme.daddyTip
        });
      }
      base.tips.forEach((t) => cards.push(t));

      tipsSlot.innerHTML = `
        <div class="daddy-context-pill">💡 ${escapeHtml(
          dynamicTheme ? `当前画纸：${dynamicTheme.title}` : base.badge
        )}</div>
        ${cards
          .map(
            (c) => `
          <div class="daddy-tip-card">
            <h4>${escapeHtml(c.title)}</h4>
            <p>${escapeHtml(c.body)}</p>
          </div>
        `
          )
          .join("")}
      `;
    }

    function renderChips() {
      chipsSlot.innerHTML = cfg.quickWishes
        .map(
          (w) =>
            `<button type="button" class="daddy-chip" data-wish="${escapeHtml(w)}">+ ${escapeHtml(
              w
            )}</button>`
        )
        .join("");

      chipsSlot.querySelectorAll(".daddy-chip").forEach((btn) => {
        btn.addEventListener("click", () => {
          textarea.value = btn.dataset.wish || "";
          textarea.focus();
        });
      });
    }

    function renderWishes() {
      const list = loadWishes();
      if (!list.length) {
        wishListSlot.innerHTML = "";
        return;
      }

      // Auto-sync fulfilled status against catalog.json
      let changed = false;
      const enriched = list.map((item) => {
        const matched = matchCatalogItem(item, catalogItems);
        if (matched && item.status !== "fulfilled") {
          changed = true;
          return Object.assign({}, item, {
            status: "fulfilled",
            fulfilledHref: matched.href,
            fulfilledTitle: matched.title
          });
        }
        return item;
      });
      if (changed) writeWishes(enriched);

      // Show workshop banner automatically if there is any pending/working wish
      const hasWorking = enriched.some((w) => w.status !== "fulfilled");
      if (hasWorking && workshopBox.dataset.dismissed !== "true") {
        workshopBox.classList.add("is-show");
      }

      wishListSlot.innerHTML = `
        <div class="daddy-wish-list">
          <div class="daddy-wish-list-head">
            <span>💌 Iris 的愿望清单（${enriched.length}）</span>
            <button type="button" class="daddy-copy-btn">复制最新愿望</button>
          </div>
          ${enriched
            .slice(0, 5)
            .map((item) => {
              const done = item.status === "fulfilled";
              const badge = done
                ? `<span class="daddy-badge-done">愿望已实现 🎉</span>`
                : `<span class="daddy-badge-working">🔧 Daddy 正在叮叮咣咣制作中</span>`;
              const playBtn =
                done && item.fulfilledHref
                  ? `<a class="daddy-play-link" href="${escapeHtml(item.fulfilledHref)}">去玩「${escapeHtml(
                      item.fulfilledTitle || "新魔法"
                    )}」 →</a>`
                  : "";
              return `
                <div class="daddy-wish-item ${done ? "is-fulfilled" : ""}">
                  <div class="daddy-wish-top">
                    <span>${escapeHtml(item.wish)}</span>
                    <span class="daddy-wish-time">${escapeHtml(formatTime(item.createdAt))}</span>
                  </div>
                  <div class="daddy-wish-meta">
                    ${badge}
                    ${playBtn}
                  </div>
                </div>
              `;
            })
            .join("")}
        </div>
      `;

      const copyBtn = wishListSlot.querySelector(".daddy-copy-btn");
      if (copyBtn) {
        copyBtn.addEventListener("click", async () => {
          const text = `Iris 向 Daddy 许愿：${enriched[0].wish}`;
          try {
            await navigator.clipboard.writeText(text);
            copyBtn.textContent = "已复制 ✓";
            setTimeout(() => {
              copyBtn.textContent = "复制最新愿望";
            }, 1800);
          } catch (_) {
            copyBtn.textContent = "请手动复制";
          }
        });
      }
    }

    function showStatus(msg, type) {
      statusBox.textContent = msg;
      const cls = type === "err" ? "is-err" : type === "warn" ? "is-warn" : "is-ok";
      statusBox.className = `daddy-status is-show ${cls}`;
    }

    if (passcodeInput) {
      try {
        const savedCode = localStorage.getItem(PASSCODE_KEY);
        if (savedCode) passcodeInput.value = savedCode;
      } catch (_) {
        // ignore storage errors
      }
    }

    fab.addEventListener("click", () => {
      setOpen(!root.classList.contains("is-open"));
    });

    closeBtn.addEventListener("click", () => setOpen(false));

    tabs.forEach((t) => {
      t.addEventListener("click", () => setTab(t.dataset.tab));
    });

    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      stopListening();
      const wish = textarea.value.trim();
      if (!wish) return;

      const payload = {
        wish,
        page: window.location.pathname,
        theme: dynamicTheme ? dynamicTheme.title : "",
        createdAt: new Date().toISOString(),
        status: "working"
      };

      submitBtn.disabled = true;
      submitBtn.textContent = "✨ 正在发给 Daddy…";
      if (cfg.webhookUrl) {
        try {
          const body = Object.assign({}, payload);
          const enteredPasscode = passcodeInput ? passcodeInput.value.trim() : "";
          if (cfg.familyPasscodeEnabled) {
            if (!enteredPasscode) {
              showStatus("🔐 请先输入家庭小暗号再发送哦～", "err");
              submitBtn.disabled = false;
              submitBtn.textContent = "✨ 把愿望发给 Daddy";
              passcodeInput.focus();
              return;
            }
            body.passcode = enteredPasscode;
          }

          const res = await fetch(cfg.webhookUrl, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(body)
          });
          let data = {};
          try {
            data = await res.json();
          } catch (_) {
            data = {};
          }

          if (res.status === 401 || data.code === "BAD_PASSCODE") {
            showStatus(
              data.message || "🔐 家庭小暗号不对哦，再检查一下或问问爸爸吧～",
              "err"
            );
            if (passcodeInput) {
              passcodeInput.focus();
              passcodeInput.select();
            }
            return;
          }

          if (!res.ok || data.ok === false) {
            throw new Error(data.message || `HTTP ${res.status}`);
          }

          if (enteredPasscode) {
            try {
              localStorage.setItem(PASSCODE_KEY, enteredPasscode);
            } catch (_) {
              // ignore
            }
          }
          if (data.id) payload.id = data.id;
          saveWishLocal(payload);
          textarea.value = "";
          showStatus("愿望已经发送给 Daddy 啦 ✨", "ok");
          workshopBox.classList.add("is-show");
          renderWishes();
        } catch (_) {
          saveWishLocal(payload);
          showStatus(
            "☁️ 暂时连不上家里的魔法信箱，已经先帮你记在本机愿望本里啦！也可以点下方一键复制发给爸爸。",
            "warn"
          );
          workshopBox.classList.add("is-show");
          renderWishes();
        } finally {
          submitBtn.disabled = false;
          submitBtn.textContent = "✨ 把愿望发给 Daddy";
        }
      } else {
        saveWishLocal(payload);
        textarea.value = "";
        showStatus("愿望已经发送给 Daddy 啦 ✨", "ok");
        workshopBox.classList.add("is-show");
        renderWishes();
        submitBtn.disabled = false;
        submitBtn.textContent = "✨ 把愿望发给 Daddy";
      }
    });

    // Fetch catalog.json to auto-detect fulfilled wishes
    fetch("/iris/catalog.json", { cache: "no-cache" })
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (data && Array.isArray(data.items)) {
          catalogItems = data.items;
          renderWishes();
        }
      })
      .catch(() => {});

    window.addEventListener("iris-sheet-change", (e) => {
      if (e.detail && e.detail.title) {
        dynamicTheme = e.detail;
        renderTips();
      }
    });

    window.openAskDaddy = function (tabName) {
      setOpen(true);
      if (tabName) setTab(tabName);
    };

    renderTips();
    renderChips();
    renderWishes();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", mount);
  } else {
    mount();
  }
})();
