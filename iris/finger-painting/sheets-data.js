/**
 * Iris 的 8 页 A4 手指画共创画纸（v2：3 岁实操版）
 *
 * 严格遵循五条红线：
 * 1. 每页 2 排 × 4 只 = 8 只同主题小动物/主体，琳琅满目；
 * 2. 第 1 排（4 只）带微弱单指独立虚线椭圆引导，第 2 排（4 只）无虚线自主补全；
 * 3. 顶部紧凑 1→2→3(→4) 分步教程（每格约 2.5cm 见方）；
 * 4. 严禁大椭圆套小椭圆同心包裹，严禁同色系深浅套色，每只仅 2~3 下（极少数 4 下）按压成型；
 * 5. 指纹即主体，只画极简非指纹锚点，绝不画外轮廓填色。
 */
window.IRIS_FINGER_SHEETS = (function () {
  "use strict";

  // Single fingertip oval descriptor in local cell coordinates (cell box: 200 x 360)
  function fp(x, y, rx, ry, rot, color, step) {
    return { x, y, rx, ry, rot: rot || 0, color, step: step || 1 };
  }

  function renderPrints(prints, opts) {
    const { isColor, maxStep = 4 } = opts;
    return prints
      .filter((p) => p.step <= maxStep)
      .map((p) => {
        const tf = p.rot ? ` transform="rotate(${p.rot} ${p.x} ${p.y})"` : "";
        if (isColor) {
          const r1x = (p.rx * 0.6).toFixed(1);
          const r1y = (p.ry * 0.6).toFixed(1);
          return `
            <g${tf}>
              <ellipse cx="${p.x}" cy="${p.y}" rx="${p.rx}" ry="${p.ry}" fill="${p.color}" fill-opacity="0.88"/>
              <ellipse cx="${p.x}" cy="${p.y}" rx="${r1x}" ry="${r1y}" fill="none" stroke="#FFFFFF" stroke-opacity="0.34" stroke-width="1.6" stroke-dasharray="10 5"/>
            </g>
          `;
        }
        return `<ellipse cx="${p.x}" cy="${p.y}" rx="${p.rx}" ry="${p.ry}"${tf} fill="none" stroke="#BFC7D4" stroke-width="2" stroke-dasharray="5 5"/>`;
      })
      .join("");
  }

  /**
   * Builds a v2 sheet with:
   * - renderStep(stepNum): compact square tutorial step (viewBox 0 0 200 220)
   * - renderMainCanvas(): 2 rows x 4 columns = 8 subjects (viewBox 0 0 800 940)
   *   Row 1 = guided (dashed fingertip ovals + anchors)
   *   Row 2 = free (anchors only, zero dashed ovals)
   */
  function buildSheet(cfg) {
    const colXs = [0, 200, 400, 600];
    // Slight playful horizontal mirror or vertical jitter for lively "琳琅满目" feel
    const row1Variants = [
      { flip: false, dy: 0 },
      { flip: true, dy: -6 },
      { flip: false, dy: 4 },
      { flip: true, dy: -2 },
    ];
    const row2Variants = [
      { flip: true, dy: 2 },
      { flip: false, dy: -4 },
      { flip: true, dy: 4 },
      { flip: false, dy: -2 },
    ];

    function renderUnit(opts) {
      const { isColor, showGuides, maxStep = 4, flip = false } = opts;
      const back = cfg.backAnchors ? cfg.backAnchors(isColor, maxStep) : "";
      const prints = isColor
        ? renderPrints(cfg.prints, { isColor: true, maxStep })
        : showGuides
        ? renderPrints(cfg.prints, { isColor: false, maxStep: 4 })
        : "";
      const front = cfg.frontAnchors ? cfg.frontAnchors(isColor, maxStep) : "";
      const inner = `${back}${prints}${front}`;
      return flip ? `<g transform="translate(200,0) scale(-1,1)">${inner}</g>` : inner;
    }

    return Object.assign({}, cfg, {
      renderStep(stepNum) {
        return `
          <svg viewBox="0 10 200 295" fill="none" xmlns="http://www.w3.org/2000/svg">
            <rect x="0" y="10" width="200" height="295" fill="${cfg.stepBg || "#FFFFFF"}"/>
            ${renderUnit({ isColor: true, showGuides: false, maxStep: stepNum })}
          </svg>
        `;
      },

      renderMainCanvas() {
        const scene1 = cfg.sceneLine ? cfg.sceneLine(398) : `<path d="M18 398H782" stroke="#1F2937" stroke-width="3.2" stroke-linecap="round"/>`;
        const scene2 = cfg.sceneLine ? cfg.sceneLine(858) : `<path d="M18 858H782" stroke="#1F2937" stroke-width="3.2" stroke-linecap="round"/>`;
        const decor = cfg.decorSvg ? cfg.decorSvg() : "";

        const row1Html = colXs
          .map((x, i) => {
            const v = row1Variants[i];
            const allowFlip = cfg.allowFlip !== false && v.flip;
            return `<g transform="translate(${x}, ${106 + v.dy})">${renderUnit({
              isColor: false,
              showGuides: true,
              flip: allowFlip,
            })}</g>`;
          })
          .join("");

        const row2Html = colXs
          .map((x, i) => {
            const v = row2Variants[i];
            const allowFlip = cfg.allowFlip !== false && v.flip;
            return `<g transform="translate(${x}, ${566 + v.dy})">${renderUnit({
              isColor: false,
              showGuides: false,
              flip: allowFlip,
            })}</g>`;
          })
          .join("");

        return `
          <svg viewBox="0 0 800 940" fill="none" xmlns="http://www.w3.org/2000/svg">
            ${decor}
            <!-- Row 1 label & scene -->
            <rect x="16" y="14" width="194" height="30" rx="15" fill="#F3F4F6"/>
            <text x="30" y="34" font-size="15" font-weight="800" fill="#4B5563">第 1 排 · 跟着虚线按一按</text>
            ${scene1}
            ${row1Html}

            <!-- Gentle divider between rows -->
            <line x1="24" y1="454" x2="776" y2="454" stroke="#E5E7EB" stroke-width="2" stroke-dasharray="6 8"/>

            <!-- Row 2 label & scene -->
            <rect x="16" y="474" width="210" height="30" rx="15" fill="#FEF3C7"/>
            <text x="30" y="494" font-size="15" font-weight="800" fill="#92400E">第 2 排 · 自己按一按补全吧</text>
            ${scene2}
            ${row2Html}
          </svg>
        `;
      },
    });
  }

  const SHEETS = [
    // ==================== 01 长颈鹿（单色明黄，3下成型，无嵌套） ====================
    buildSheet({
      id: "giraffe",
      num: "01",
      title: "长颈鹿",
      enTitle: "Giraffe",
      themeBg: "#FFF9E8",
      themeBorder: "#F3DCA6",
      stepBg: "#FFFDF6",
      accent: "#D97706",
      daddyTip:
        "只用一种明黄色就能按出整排长颈鹿！每只只需 3 下：横按 1 下身体、竖按 1 下长脖子、斜按 1 下小脑袋。先带 Iris 按完第一排虚线，第二排就让她自己发挥！",
      colors: [{ name: "明黄", hex: "#F7C948" }],
      steps: [
        { n: 1, label: "① 按身体" },
        { n: 2, label: "② 按长脖子" },
        { n: 3, label: "③ 按小脑袋" },
      ],
      prints: [
        fp(114, 212, 34, 22, -4, "#F7C948", 1),
        fp(82, 152, 14, 34, -8, "#F7C948", 2),
        fp(72, 102, 22, 15, -10, "#F7C948", 3),
      ],
      sceneLine(y) {
        return `<path d="M18 ${y}C200 ${y - 12} 600 ${y - 12} 782 ${y}" stroke="#1F2937" stroke-width="3.2" stroke-linecap="round"/>`;
      },
      decorSvg() {
        return `
          <g stroke="#CBD5E1" stroke-width="2.6" stroke-linecap="round">
            <circle cx="744" cy="48" r="18"/>
            <path d="M744 20V14M744 82V76M716 48H710M778 48H772M724 28L720 24M764 68L768 72M764 28L768 24M724 68L720 72"/>
          </g>
        `;
      },
      backAnchors() {
        return `
          <g stroke="#1F2937" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round">
            <!-- 4 thin giraffe legs -->
            <path d="M90 232L88 292M104 234L104 292M126 234L126 292M140 230L142 292"/>
            <!-- Tail -->
            <path d="M148 210C166 216 170 234 164 248"/>
            <circle cx="163" cy="251" r="4" fill="#1F2937"/>
          </g>
        `;
      },
      frontAnchors(isColor, maxStep) {
        if (isColor && maxStep < 3) return "";
        return `
          <g stroke="#1F2937" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round">
            <path d="M68 86L64 68"/>
            <circle cx="63" cy="65" r="3.5" fill="#1F2937"/>
            <path d="M82 86L86 68"/>
            <circle cx="87" cy="65" r="3.5" fill="#1F2937"/>
            <circle cx="64" cy="100" r="2.8" fill="#1F2937" stroke="none"/>
            <path d="M52 108C56 112 62 112 66 108" stroke-width="2.4"/>
          </g>
        `;
      },
    }),

    // ==================== 02 火烈鸟（单色粉红，3下成型，双椭圆微叠身体） ====================
    buildSheet({
      id: "flamingo",
      num: "02",
      title: "火烈鸟",
      enTitle: "Flamingo",
      themeBg: "#FFF0F6",
      themeBorder: "#F5C4DA",
      stepBg: "#FFF9FC",
      accent: "#E04882",
      daddyTip:
        "粉红印泥一色搞定！先并排微叠按 2 下粉红椭圆组成胖身体，再在细脖子顶端按 1 下小脑袋，整整 8 只火烈鸟在池塘排排站！",
      colors: [{ name: "粉红", hex: "#FF7EB3" }],
      steps: [
        { n: 1, label: "① 按左身体" },
        { n: 2, label: "② 叠按右身体" },
        { n: 3, label: "③ 按小脑袋" },
      ],
      prints: [
        fp(96, 198, 28, 20, -10, "#FF7EB3", 1),
        fp(128, 202, 26, 19, 10, "#FF7EB3", 2),
        fp(72, 102, 17, 14, -8, "#FF7EB3", 3),
      ],
      sceneLine(y) {
        return `<path d="M18 ${y}C76 ${y - 9} 134 ${y + 9} 192 ${y}C250 ${y - 9} 308 ${y + 9} 366 ${y}C424 ${y - 9} 482 ${y + 9} 540 ${y}C598 ${y - 9} 656 ${y + 9} 714 ${y}C746 ${y - 5} 766 ${y - 2} 782 ${y}" stroke="#1F2937" stroke-width="3" stroke-linecap="round"/>`;
      },
      backAnchors() {
        return `
          <g stroke="#1F2937" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round">
            <!-- Long standing & bent legs -->
            <path d="M108 220V292"/>
            <path d="M118 220L142 256L110 266"/>
            <!-- Graceful S-neck -->
            <path d="M78 186C64 162 72 134 86 118C92 110 88 102 82 102"/>
          </g>
        `;
      },
      frontAnchors(isColor, maxStep) {
        if (isColor && maxStep < 3) return "";
        return `
          <g stroke="#1F2937" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round">
            <path d="M56 100C44 100 38 108 40 120C42 124 47 124 50 116C52 110 56 108 60 108" fill="#1F2937"/>
            <circle cx="67" cy="100" r="2.8" fill="#1F2937" stroke="none"/>
          </g>
        `;
      },
    }),

    // ==================== 03 枝头小鸟（单色明黄/任选纯色，2下成型！） ====================
    buildSheet({
      id: "birds",
      num: "03",
      title: "枝头小鸟",
      enTitle: "Little Birds",
      themeBg: "#EFFAF3",
      themeBorder: "#C1E7CE",
      stepBg: "#F7FDF9",
      accent: "#2A9860",
      daddyTip:
        "最简单最有成就感的一页！每只小鸟只要按 2 下：1 个大指纹做身体 + 1 个小指纹做脑袋。Iris 可以每一只都换不同的纯色，印出一整棵彩虹小鸟树！",
      colors: [
        { name: "明黄", hex: "#F7C948" },
        { name: "天蓝", hex: "#3B82F6" },
        { name: "红色", hex: "#E84855" },
      ],
      steps: [
        { n: 1, label: "① 按大身体" },
        { n: 2, label: "② 按小脑袋" },
      ],
      prints: [
        fp(96, 232, 32, 22, -6, "#F7C948", 1),
        fp(122, 198, 18, 16, 6, "#F7C948", 2),
      ],
      sceneLine(y) {
        return `<path d="M18 ${y - 4}C220 ${y - 20} 580 ${y - 20} 782 ${y - 4}" stroke="#1F2937" stroke-width="4.2" stroke-linecap="round"/>`;
      },
      decorSvg() {
        return `
          <g stroke="#CBD5E1" stroke-width="2.6" stroke-linecap="round">
            <path d="M674 44C666 44 662 37 665 30C668 24 676 23 682 27C688 18 704 18 710 27C718 26 724 33 722 40C720 44 714 44 708 44H674Z"/>
          </g>
        `;
      },
      backAnchors() {
        return `
          <g stroke="#1F2937" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round">
            <!-- Bird feet & tail -->
            <path d="M90 256V278M104 256V278"/>
            <path d="M64 234L48 226M64 240L50 246"/>
          </g>
        `;
      },
      frontAnchors(isColor, maxStep) {
        if (isColor && maxStep < 2) return "";
        return `
          <g stroke="#1F2937" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">
            <path d="M140 194L153 199L140 204Z" fill="#FF8A3D"/>
            <circle cx="130" cy="195" r="2.8" fill="#1F2937" stroke="none"/>
          </g>
        `;
      },
    }),

    // ==================== 04 大象（单色天蓝，3下并排/边缘微叠，绝不大套小！） ====================
    buildSheet({
      id: "elephant",
      num: "04",
      title: "大象",
      enTitle: "Elephant",
      themeBg: "#EDF6FF",
      themeBorder: "#C1DCF7",
      stepBg: "#F6FAFF",
      accent: "#2563EB",
      daddyTip:
        "用纯天蓝色（或灰色）按 3 下：1 下胖身体 + 左边并排按 1 下脑袋 + 头顶偏后按 1 下大耳朵，完全不用大圈套小圈，3 岁宝宝一按就成功！",
      colors: [{ name: "天蓝", hex: "#3B82F6" }],
      steps: [
        { n: 1, label: "① 按胖身体" },
        { n: 2, label: "② 并排按头" },
        { n: 3, label: "③ 顶部按耳朵" },
      ],
      prints: [
        // Side-by-side / edge-touching ONLY (ZERO concentric nesting!)
        fp(128, 224, 34, 26, 0, "#3B82F6", 1),
        fp(74, 212, 23, 21, -6, "#3B82F6", 2),
        fp(96, 174, 20, 24, 16, "#3B82F6", 3),
      ],
      sceneLine(y) {
        return `<path d="M18 ${y}H782" stroke="#1F2937" stroke-width="3.2" stroke-linecap="round"/>`;
      },
      backAnchors() {
        return `
          <g stroke="#1F2937" stroke-width="3.6" stroke-linecap="round" stroke-linejoin="round">
            <!-- 4 legs + tail + curly trunk + water splash -->
            <path d="M104 250V292M120 250V292M140 250V292M154 250V292"/>
            <path d="M162 224C174 228 178 242 172 254"/>
            <path d="M52 216C36 220 26 210 28 196C30 184 38 176 36 164"/>
            <path d="M32 152L28 142M42 150L46 140M22 158L14 156" stroke-width="2.6"/>
          </g>
        `;
      },
      frontAnchors(isColor, maxStep) {
        if (isColor && maxStep < 2) return "";
        return `
          <circle cx="64" cy="208" r="3" fill="#1F2937"/>
          <path d="M54 220C59 225 66 225 70 220" stroke="#1F2937" stroke-width="2.4" stroke-linecap="round"/>
        `;
      },
    }),

    // ==================== 05 糖果罐子（红黄绿紫4颗独立糖果，8个小罐子排两排） ====================
    buildSheet({
      id: "candy-jar",
      num: "05",
      title: "糖果罐子",
      enTitle: "Candy Jar",
      themeBg: "#FFF3F0",
      themeBorder: "#F5C9C0",
      stepBg: "#FFF9F7",
      accent: "#E04F4F",
      allowFlip: false,
      daddyTip:
        "每个小玻璃罐里按 4 颗不同颜色的纯色指纹糖果（红、黄、绿、紫）！两排共 8 个糖果罐，Iris 可以帮爸爸开一家彩虹糖果店！",
      colors: [
        { name: "红色", hex: "#E84855" },
        { name: "明黄", hex: "#F7C948" },
        { name: "翠绿", hex: "#2FA46B" },
        { name: "紫色", hex: "#8B5CF6" },
      ],
      steps: [
        { n: 1, label: "① 按红糖果" },
        { n: 2, label: "② 按黄糖果" },
        { n: 3, label: "③ 按绿糖果" },
        { n: 4, label: "④ 按紫糖果" },
      ],
      prints: [
        fp(78, 252, 18, 16, -8, "#E84855", 1),
        fp(122, 252, 18, 16, 8, "#F7C948", 2),
        fp(80, 206, 18, 16, 10, "#2FA46B", 3),
        fp(122, 206, 18, 16, -10, "#8B5CF6", 4),
      ],
      sceneLine(y) {
        return `<path d="M18 ${y}H782" stroke="#1F2937" stroke-width="3.2" stroke-linecap="round"/>`;
      },
      backAnchors() {
        return `
          <g stroke="#1F2937" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round">
            <!-- Mini jar lid + bow + open base curve (NO heavy coloring box) -->
            <circle cx="100" cy="112" r="10"/>
            <path d="M56 144C56 128 72 122 100 122C128 122 144 128 144 144Z"/>
            <path d="M62 144V162H138V144"/>
            <path d="M100 153C88 143 76 146 78 155C80 163 90 162 100 153Z"/>
            <path d="M100 153C112 143 124 146 122 155C120 163 110 162 100 153Z"/>
            <path d="M62 162C46 172 40 188 40 210" stroke="#6B7280" stroke-width="2.6"/>
            <path d="M138 162C154 172 160 188 160 210" stroke="#6B7280" stroke-width="2.6"/>
            <path d="M44 256C50 282 68 288 100 288C132 288 150 282 156 256" stroke="#6B7280" stroke-width="2.6"/>
          </g>
        `;
      },
    }),

    // ==================== 06 老鼠邮差（棕色身体+耳朵 + 红色气球，4下无嵌套） ====================
    buildSheet({
      id: "mouse-postman",
      num: "06",
      title: "老鼠邮差",
      enTitle: "Mouse Postman",
      themeBg: "#F4F1FF",
      themeBorder: "#D6CBFA",
      stepBg: "#FAF8FF",
      accent: "#7C5CE6",
      daddyTip:
        "棕色按 1 下竖椭圆做老鼠身体、头顶左右各按 1 下做大圆耳朵，再换红色在气球线顶端按 1 颗红气球！8 只小老鼠一起送快递啦！",
      colors: [
        { name: "棕色", hex: "#8D5524" },
        { name: "红色", hex: "#E84855" },
      ],
      steps: [
        { n: 1, label: "① 按棕身体" },
        { n: 2, label: "② 按左耳朵" },
        { n: 3, label: "③ 按右耳朵" },
        { n: 4, label: "④ 按红气球" },
      ],
      prints: [
        fp(88, 224, 28, 36, 0, "#8D5524", 1),
        fp(64, 178, 15, 15, -10, "#8D5524", 2),
        fp(112, 178, 15, 15, 10, "#8D5524", 3),
        fp(152, 104, 20, 25, 10, "#E84855", 4),
      ],
      sceneLine(y) {
        return `<path d="M18 ${y}H782" stroke="#1F2937" stroke-width="3.2" stroke-linecap="round"/>`;
      },
      backAnchors() {
        return `
          <g stroke="#1F2937" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round">
            <!-- Curly tail, tiny feet, balloon string -->
            <path d="M60 250C40 256 32 242 40 228C46 218 56 222 52 232"/>
            <path d="M74 262V288H64M102 262V288H112"/>
            <path d="M114 218C128 192 142 160 150 130" stroke-width="2.6"/>
          </g>
        `;
      },
      frontAnchors(isColor, maxStep) {
        if (isColor && maxStep < 1) return "";
        return `
          <g stroke="#1F2937" stroke-width="2.8" stroke-linecap="round">
            <circle cx="79" cy="206" r="2.6" fill="#1F2937" stroke="none"/>
            <circle cx="97" cy="206" r="2.6" fill="#1F2937" stroke="none"/>
            <circle cx="88" cy="216" r="3.4" fill="#FF7EB3"/>
            <path d="M56 212H72M58 220H72M104 212H120M104 220H118" stroke-width="2.2"/>
          </g>
        `;
      },
    }),

    // ==================== 07 艾莎（纯天蓝，3下成型：双裙摆+魔杖雪花） ====================
    buildSheet({
      id: "elsa",
      num: "07",
      title: "艾莎",
      enTitle: "Elsa",
      themeBg: "#EDF8FF",
      themeBorder: "#BCE2FA",
      stepBg: "#F5FBFF",
      accent: "#2998D5",
      daddyTip:
        "只用一种天蓝色就能变出冰雪公主！并排斜按 2 下拼出飘逸的蓝色长裙，再在星星魔杖上方按 1 颗魔法雪花，8 位小艾莎一起施展冰雪魔法！",
      colors: [{ name: "天蓝", hex: "#3B82F6" }],
      steps: [
        { n: 1, label: "① 按左裙摆" },
        { n: 2, label: "② 按右裙摆" },
        { n: 3, label: "③ 按魔法雪花" },
      ],
      prints: [
        fp(84, 232, 22, 42, 12, "#3B82F6", 1),
        fp(116, 232, 22, 42, -12, "#3B82F6", 2),
        fp(36, 118, 16, 16, 0, "#3B82F6", 3),
      ],
      sceneLine(y) {
        return `<path d="M18 ${y}H782" stroke="#93C5FD" stroke-width="2.6" stroke-dasharray="8 8" stroke-linecap="round"/>`;
      },
      backAnchors() {
        return `
          <g stroke="#1F2937" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round">
            <!-- Crown, neck, arms + star wand, side braid line -->
            <path d="M80 112L88 94L100 105L112 94L120 112Z" fill="#E0F2FE"/>
            <path d="M95 170V186M105 170V186"/>
            <path d="M82 194C64 196 52 190 42 178"/>
            <path d="M118 194C136 196 148 192 156 184"/>
            <path d="M42 178L36 150" stroke-width="2.6"/>
            <path d="M36 140L39 147L46 148L41 153L42 160L36 156L30 160L31 153L26 148L33 147Z" fill="#BAE6FD" stroke-width="2"/>
            <!-- Simple side braid curve -->
            <path d="M126 154C138 172 136 196 130 214" stroke-width="3"/>
          </g>
        `;
      },
      frontAnchors(isColor) {
        return `
          <g stroke="#1F2937" stroke-width="3.2" stroke-linecap="round">
            <circle cx="100" cy="142" r="28" fill="${isColor ? "#FFE8D6" : "#FFFFFF"}"/>
            <circle cx="90" cy="144" r="2.8" fill="#1F2937" stroke="none"/>
            <circle cx="110" cy="144" r="2.8" fill="#1F2937" stroke="none"/>
            <path d="M93 155C97 160 103 160 107 155" stroke-width="2.4"/>
          </g>
        `;
      },
    }),

    // ==================== 08 安娜（玫红披风 + 翠绿裙摆，3下无嵌套，双纯色） ====================
    buildSheet({
      id: "anna",
      num: "08",
      title: "安娜",
      enTitle: "Anna",
      themeBg: "#FFF5EC",
      themeBorder: "#F5CFAF",
      stepBg: "#FFFBF5",
      accent: "#D96B27",
      daddyTip:
        "用两种家里常备纯色：先用玫红色横按 1 下做安娜的暖暖披风，再用翠绿色在下方并排按 2 下做长裙，3 下就能按出可爱的安娜公主！",
      colors: [
        { name: "玫红", hex: "#E83E8C" },
        { name: "翠绿", hex: "#2FA46B" },
      ],
      steps: [
        { n: 1, label: "① 按玫红披风" },
        { n: 2, label: "② 按左绿裙" },
        { n: 3, label: "③ 按右绿裙" },
      ],
      prints: [
        fp(100, 198, 30, 18, 0, "#E83E8C", 1),
        fp(84, 248, 20, 34, 8, "#2FA46B", 2),
        fp(116, 248, 20, 34, -8, "#2FA46B", 3),
      ],
      sceneLine(y) {
        return `<path d="M18 ${y}H782" stroke="#1F2937" stroke-width="3.2" stroke-linecap="round"/>`;
      },
      backAnchors() {
        return `
          <g stroke="#1F2937" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round">
            <!-- Twin braid lines + neck -->
            <path d="M74 156C66 174 66 190 72 204"/>
            <path d="M126 156C134 174 134 190 128 204"/>
            <path d="M95 170V182M105 170V182"/>
          </g>
        `;
      },
      frontAnchors(isColor) {
        return `
          <g stroke="#1F2937" stroke-width="3.2" stroke-linecap="round">
            <circle cx="100" cy="142" r="28" fill="${isColor ? "#FFE8D6" : "#FFFFFF"}"/>
            <path d="M74 134C82 118 92 116 100 124C108 116 118 118 126 134" fill="none"/>
            <circle cx="90" cy="144" r="2.8" fill="#1F2937" stroke="none"/>
            <circle cx="110" cy="144" r="2.8" fill="#1F2937" stroke="none"/>
            <path d="M93 155C97 160 103 160 107 155" stroke-width="2.4"/>
            <circle cx="100" cy="184" r="4.5" fill="#F7C948" stroke-width="2.2"/>
          </g>
        `;
      },
    }),
  ];

  return SHEETS;
})();
