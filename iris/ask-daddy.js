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
          body: "不用追求画得像或配色标准，问问 Iris：“小长颈鹿今天想穿紫色斑点吗？”“老鼠邮差今天要给太空火箭送什么信呀？”想象力才是最棒的作品。"
        },
        {
          title: "✨ 橱窗还会越长越大",
          body: "以后 Iris 想玩恐龙、海底世界、字母或迷宫，点「向 Daddy 许愿」直接语音说出来，爸爸就能把新魔法自动挂上这面橱窗墙。"
        }
      ]
    },
    counting: {
      badge: "当前位置：0–100 十位进位查数魔法屋",
      tips: [
        {
          title: "🛗 39→40 进位小口诀：住满啦坐电梯！",
          body: "先开启「单行聚焦」，让然然看清整行 30–39 前面的绿色大字都是 3。数到 39 时问她：“3 字楼住满啦，坐电梯跳到下一楼，大字 3 变成几呀？”"
        },
        {
          title: "🎯 睡前玩 3 道「进位小闯关」",
          body: "切换到「进位小闯关 → 39→40 专项」，点大卡片猜一猜。答对撒花攒徽章，答错也不怕，顺着楼层提示再试一次就行！"
        },
        {
          title: "🖨️ 也能打印成爸爸同款彩色查数纸",
          body: "点击右上角「打印查数纸」，可直接输出十位大字彩色 + 个位小字的 A4 查数表，贴在书桌旁随时指读。"
        }
      ]
    },
    "finger-painting": {
      badge: "当前位置：手指画共创画纸",
      tips: [
        {
          title: "👆 指纹即主体：按一下就是一个小零件",
          body: "把水洗手指画颜料挤一点在平盘或湿海绵上，教 Iris 用大拇指或食指肚“亲一下”颜料，照着顶部 1→2→3→4 步骤垂直按压，直接拼出可爱小动物！"
        },
        {
          title: "🧻 换颜色不怕混糊的小技巧",
          body: "手边放一张微湿的小毛巾或湿巾：每换一种颜色就让小手指“洗个澡、擦擦干”。哪怕不小心混色了也没关系，正好聊聊变成了什么新颜色。"
        },
        {
          title: "🖨️ 第 1 排引导 + 第 2 排自主补全",
          body: "每页上方第 1 排带淡淡的单指虚线框引导，下方第 2 排不画虚线、只留极简锚点，让 Iris 熟悉后自由发挥！"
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
          "我想画小兔子手指画",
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
    const getSpeechRec = () => window.SpeechRecognition || window.webkitSpeechRecognition || null;
    const ua = navigator.userAgent || "";
    const isInAppWebView = /MicroMessenger|Lark|Feishu|Weibo|QQ\//i.test(ua);
    const isMobileOrSafari =
      /iPhone|iPad|iPod|Android/i.test(ua) ||
      (/Safari/i.test(ua) && !/Chrome|Chromium|Edg/i.test(ua));
    let dynamicTheme = null;
    let catalogItems = [];
    let recognition = null;
    let voiceState = "idle"; // "idle" | "starting" | "listening"
    let startWatchdog = null;
    let manualStop = false;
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
              <button type="button" class="daddy-voice-btn" data-voice-state="idle">
                🎙️ 点一下开始说愿望（语音转文字）
              </button>
              <span class="daddy-voice-hint" aria-live="polite">
                点一下麦克风即可语音转文字；若当前浏览器受限，会自动帮你切到输入框键盘语音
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

    function clearStartWatchdog() {
      if (startWatchdog) {
        clearTimeout(startWatchdog);
        startWatchdog = null;
      }
    }

    function setVoiceUi(state, hintText, isAlert) {
      voiceState = state;
      if (voiceBtn) {
        voiceBtn.dataset.voiceState = state;
        voiceBtn.classList.toggle("is-starting", state === "starting");
        voiceBtn.classList.toggle("is-listening", state === "listening");
        if (state === "starting") {
          voiceBtn.textContent = "⏳ 正在唤醒麦克风…（再点可取消）";
        } else if (state === "listening") {
          voiceBtn.textContent = "⏹️ 正在听 Iris 说话… 点一下停止";
        } else {
          voiceBtn.textContent = "🎙️ 点一下开始说愿望（语音转文字）";
        }
      }
      if (voiceHint && typeof hintText === "string") {
        voiceHint.textContent = hintText;
        voiceHint.classList.toggle("is-alert", Boolean(isAlert));
      }
    }

    function focusKeyboardDictation(message) {
      setVoiceUi("idle", message, true);
      if (textarea) {
        textarea.focus();
      }
    }

    function stopListening(opts) {
      const { keepHint = false, userInitiated = false } = opts || {};
      clearStartWatchdog();
      manualStop = Boolean(userInitiated);
      const activeRec = recognition;
      recognition = null;
      if (activeRec) {
        try {
          activeRec.onstart = null;
          activeRec.onresult = null;
          activeRec.onerror = null;
          activeRec.onend = null;
          activeRec.stop();
        } catch (_) {
          try {
            activeRec.abort();
          } catch (_) {
            // ignore
          }
        }
      }
      if (keepHint) {
        setVoiceUi("idle");
      } else {
        setVoiceUi(
          "idle",
          "点一下麦克风即可语音转文字；若当前浏览器受限，会自动帮你切到输入框键盘语音",
          false
        );
      }
    }

    function startListening() {
      const SpeechRec = getSpeechRec();
      if (!SpeechRec || isInAppWebView) {
        focusKeyboardDictation(
          isInAppWebView
            ? "当前内置浏览器（微信/飞书等）不支持网页直接调用麦克风。已为你定位到下方输入框，请点手机键盘上的 🎤 语音键说话，或点击右上角用 Safari / Chrome 打开！"
            : "当前浏览器暂不支持网页语音识别。已为你定位到下方输入框，可直接用键盘自带的 🎤 语音听写或打字发给 Daddy！"
        );
        return;
      }

      manualStop = false;
      // Immediate 0ms visual feedback on click so the user never sees a dead button
      setVoiceUi(
        "starting",
        "正在请求麦克风权限，请在弹窗中点「允许」；马上就能说话啦…",
        false
      );

      let rec;
      try {
        rec = new SpeechRec();
      } catch (_) {
        focusKeyboardDictation(
          "浏览器无法启动语音识别引擎。已为你定位到输入框，请直接用键盘 🎤 语音听写或打字发给 Daddy！"
        );
        return;
      }

      recognition = rec;
      rec.lang = "zh-CN";
      // iOS Safari / mobile browsers often silently abort when continuous=true
      rec.continuous = !isMobileOrSafari;
      rec.interimResults = true;
      rec.maxAlternatives = 1;
      baseTextBeforeVoice = textarea ? textarea.value.trim() : "";

      clearStartWatchdog();
      startWatchdog = setTimeout(() => {
        if (voiceState === "starting" && recognition === rec) {
          stopListening({ keepHint: true, userInitiated: false });
          focusKeyboardDictation(
            "麦克风启动超时（可能是浏览器语音服务受网络限制或系统未开听写）。已为你定位到输入框，直接点键盘上的 🎤 语音键或打字就能许愿！"
          );
        }
      }, 4500);

      rec.onstart = () => {
        if (recognition !== rec) return;
        clearStartWatchdog();
        setVoiceUi(
          "listening",
          "正在听啦！直接自然说话就行，文字会实时出现在下方愿望框里 ✨",
          false
        );
      };

      rec.onresult = (event) => {
        if (recognition !== rec || !textarea) return;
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

      rec.onerror = (event) => {
        if (recognition !== rec) return;
        const code = event && event.error ? String(event.error) : "unknown";
        stopListening({ keepHint: true, userInitiated: false });
        if (code === "not-allowed" || code === "service-not-allowed") {
          focusKeyboardDictation(
            "麦克风权限未开启（或系统未启用听写）。请在浏览器设置里允许麦克风，或直接用下方输入框键盘 🎤 语音输入！"
          );
        } else if (code === "network") {
          focusKeyboardDictation(
            "当前网络连不上浏览器在线语音服务（常见于国内网络下的 Chrome）。已为你定位到输入框，请直接用手机/电脑输入法自带的 🎤 语音听写或打字！"
          );
        } else if (code === "audio-capture") {
          focusKeyboardDictation(
            "没有检测到可用的麦克风设备，请检查麦克风连接，或直接打字告诉 Daddy 哦～"
          );
        } else if (code === "no-speech") {
          setVoiceUi(
            "idle",
            "刚才没听到声音呀～可以靠近麦克风再点一次，或直接打字告诉 Daddy！",
            true
          );
        } else if (code === "aborted") {
          if (!manualStop) {
            focusKeyboardDictation(
              "语音识别被浏览器中断了，可以再点一次，或直接用下方输入框键盘 🎤 语音输入！"
            );
          }
        } else {
          focusKeyboardDictation(
            `语音识别暂时不可用（${code}）。已为你定位到输入框，直接用键盘 🎤 语音听写或打字发给 Daddy 吧～`
          );
        }
      };

      rec.onend = () => {
        if (recognition !== rec) return;
        clearStartWatchdog();
        recognition = null;
        if (voiceState === "starting") {
          // Ended before onstart ever fired (e.g. silent rejection on Safari/iOS)
          focusKeyboardDictation(
            "浏览器未能拉起网页语音（可能未授权麦克风或未开启系统听写）。已为你定位到输入框，直接点键盘上的 🎤 语音键说话吧！"
          );
        } else if (voiceState === "listening") {
          const hasText = textarea && textarea.value.trim().length > 0;
          setVoiceUi(
            "idle",
            hasText
              ? "听写完成啦 ✨ 可以继续点麦克风补充，或直接点下方发给 Daddy！"
              : "已停止录音，点一下麦克风可以重新开始说话～",
            false
          );
        }
      };

      try {
        rec.start();
      } catch (err) {
        stopListening({ keepHint: true, userInitiated: false });
        const msg = err && err.name === "NotAllowedError"
          ? "麦克风权限被拒绝，请在浏览器地址栏允许麦克风，或直接用键盘 🎤 语音输入！"
          : "语音识别启动失败。已为你定位到输入框，直接用键盘自带的 🎤 语音听写或打字也能发给 Daddy！";
        focusKeyboardDictation(msg);
      }
    }

    if (voiceBtn) {
      voiceBtn.addEventListener("click", () => {
        if (voiceState === "listening" || voiceState === "starting") {
          stopListening({ keepHint: false, userInitiated: true });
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
