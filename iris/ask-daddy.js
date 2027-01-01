(function () {
  "use strict";

  const STORAGE_KEY = "iris_ask_daddy_wishes_v1";
  const PASSCODE_KEY = "iris_ask_daddy_passcode_v1";

  const DADDY_AVATAR_HTML = `
    <img class="daddy-avatar-img" src="/iris/daddy-avatar.png" alt="Daddy 卡通头像" width="48" height="48" decoding="async" />
  `;

  const TIPS_BY_CONTEXT = {
    showcase: {
      badge: "当前位置：Iris 魔法创作橱窗",
      tips: [
        {
          title: "🎨 怎么选今天的小魔法？",
          body: "睡前只有 5 分钟，可以打开「彩泥颜色融合」点一点、猜一猜；周末下午想动手涂鸦，就打印「手指画魔法画纸」，铺张报纸就能玩半小时！"
        },
        {
          title: "🗣️ 陪玩小秘诀：多问“你觉得呢？”",
          body: "不用追求画得像或配色标准，问问 Iris：“小长颈鹿今天想穿紫色斑点吗？”“大象喷出来的泡泡是什么味道的？”想象力才是最棒的作品。"
        },
        {
          title: "✨ 橱窗还会越长越大",
          body: "以后 Iris 想玩恐龙、海底世界、字母或迷宫，点右上角「向 Daddy 许愿」，爸爸就能把新魔法自动挂上这面橱窗墙。"
        }
      ]
    },
    "finger-painting": {
      badge: "当前位置：手指画魔法画纸",
      tips: [
        {
          title: "👆 蘸颜料口诀：轻轻点、不要抠",
          body: "把水洗手指画颜料挤一点在平盘或湿海绵上，教 Iris 用食指或大拇指肚“亲一下”颜料，再垂直按到虚线圆圈里，抬手就能印出圆滚滚的指纹！"
        },
        {
          title: "🧻 换颜色不怕混糊的小技巧",
          body: "手边放一张微湿的小毛巾或湿巾：每换一种颜色就让小手指“洗个澡、擦擦干”。哪怕不小心混色了也没关系，正好聊聊变成了什么新颜色。"
        },
        {
          title: "🖨️ 怎么打印最清晰？",
          body: "手机/iPad 建议直接点顶部「一键下载整套 A4 PDF」再打印，排版绝对不会跑偏；电脑端也可以直接点「打印当前页」或「打印整套 8 页」。"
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
          "想画海底小美人鱼"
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

  function saveWishLocal(item) {
    const list = loadWishes();
    list.unshift(item);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(list.slice(0, 12)));
    } catch (_) {
      // ignore storage quota errors
    }
  }

  function escapeHtml(str) {
    return String(str)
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

  function mount() {
    if (document.getElementById("ask-daddy-root")) return;

    const cfg = getConfig();
    const contextKey = document.body.dataset.daddyContext || "showcase";
    let dynamicTheme = null;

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
              <p class="daddy-header-desc">陪 Iris 玩耍的小课堂 &amp; 许愿树洞</p>
            </div>
          </div>
          <button type="button" class="daddy-close" aria-label="关闭">×</button>
        </div>

        <div class="daddy-tabs" role="tablist">
          <button type="button" class="daddy-tab is-active" data-tab="tips" role="tab" aria-selected="true">📖 Daddy 玩法小课堂</button>
          <button type="button" class="daddy-tab" data-tab="wish" role="tab" aria-selected="false">🌟 向 Daddy 许愿</button>
        </div>

        <div class="daddy-body">
          <div class="daddy-pane is-active" data-pane="tips">
            <div class="daddy-tips-slot"></div>
          </div>

          <div class="daddy-pane" data-pane="wish">
            <p class="daddy-wish-intro">Iris 或妈妈有新的画画/游戏点子？写下来，爸爸看到后会变出新的专属页面挂上橱窗！</p>
            <div class="daddy-chips"></div>
            <form class="daddy-wish-form">
              <textarea class="daddy-textarea" placeholder="比如：我想画喷火小恐龙，或者彩虹独角兽手指画…" maxlength="200" required></textarea>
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
            <div class="daddy-wish-list-slot"></div>
            <p class="daddy-footnote">
              ${
                cfg.webhookUrl
                  ? "已连接家庭许愿通道（通过安全中转，不含任何前端密钥）。"
                  : "当前为家庭愿望本模式：愿望会保存在本机并支持一键复制给爸爸；配置 /iris/config.js 的安全 Webhook 后即可直连 Ormia 自动创作。"
              }
            </p>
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
          <span class="daddy-fab-sub">玩法 · 许愿</span>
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
    const form = root.querySelector(".daddy-wish-form");
    const textarea = root.querySelector(".daddy-textarea");
    const passcodeInput = root.querySelector(".daddy-input");
    const submitBtn = root.querySelector(".daddy-submit");
    const statusBox = root.querySelector(".daddy-status");
    const wishListSlot = root.querySelector(".daddy-wish-list-slot");

    function setOpen(open) {
      root.classList.toggle("is-open", open);
      fab.setAttribute("aria-expanded", String(open));
      panel.setAttribute("aria-hidden", String(!open));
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
      wishListSlot.innerHTML = `
        <div class="daddy-wish-list">
          <div class="daddy-wish-list-head">
            <span>💌 已经记下的愿望（${list.length}）</span>
            <button type="button" class="daddy-copy-btn">复制最新愿望给爸爸</button>
          </div>
          ${list
            .slice(0, 4)
            .map(
              (item) => `
            <div class="daddy-wish-item">
              <span>${escapeHtml(item.wish)}</span>
              <span class="daddy-wish-time">${escapeHtml(formatTime(item.createdAt))}</span>
            </div>
          `
            )
            .join("")}
        </div>
      `;

      const copyBtn = wishListSlot.querySelector(".daddy-copy-btn");
      if (copyBtn) {
        copyBtn.addEventListener("click", async () => {
          const text = `Iris 向 Daddy 许愿：${list[0].wish}`;
          try {
            await navigator.clipboard.writeText(text);
            copyBtn.textContent = "已复制 ✓";
            setTimeout(() => {
              copyBtn.textContent = "复制最新愿望给爸爸";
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
      const wish = textarea.value.trim();
      if (!wish) return;

      const payload = {
        wish,
        page: window.location.pathname,
        theme: dynamicTheme ? dynamicTheme.title : "",
        createdAt: new Date().toISOString()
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
          saveWishLocal(payload);
          textarea.value = "";
          showStatus(
            data.message || "愿望已经飞到 Daddy 的魔法信箱啦！很快就会长出新玩法 ✨",
            "ok"
          );
          renderWishes();
        } catch (_) {
          saveWishLocal(payload);
          showStatus(
            "☁️ 暂时连不上家里的魔法信箱，已经先帮你记在本机愿望本里啦！也可以点下方一键复制发给爸爸。",
            "warn"
          );
          renderWishes();
        } finally {
          submitBtn.disabled = false;
          submitBtn.textContent = "✨ 把愿望发给 Daddy";
        }
      } else {
        saveWishLocal(payload);
        textarea.value = "";
        showStatus("已记下愿望 ✨ 爸爸看到后会为 Iris 变出新的小魔法！（也可以点下方一键复制发给爸爸）", "ok");
        renderWishes();
        submitBtn.disabled = false;
        submitBtn.textContent = "✨ 把愿望发给 Daddy";
      }
    });

    // Listen to finger-painting active sheet changes
    window.addEventListener("iris-sheet-change", (e) => {
      if (e.detail && e.detail.title) {
        dynamicTheme = e.detail;
        renderTips();
      }
    });

    // Expose tiny helper so page buttons can open Ask Daddy directly on Wish tab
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
