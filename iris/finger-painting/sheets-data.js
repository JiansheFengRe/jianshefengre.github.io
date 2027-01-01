/**
 * Iris 的 6 页 A4 手指画共创画纸（v4：3 岁实操版）
 *
 * 严格遵循核心原则：
 * 1. 支持按主题采用 2 排 × 4 只整齐排布，或错落有致的场景化非规则排布（6~8 只）；
 * 2. 一部分带微弱单指独立虚线椭圆引导，一部分无虚线自主补全；
 * 3. 顶部紧凑 1→2→3(→4) 分步教程（每格约 2.5cm 见方）；
 * 4. 严禁大椭圆套小椭圆同心包裹，严禁同色系深浅套色，每只仅 2~4 下按压成型；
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
        if (typeof cfg.customMainCanvas === "function") {
          return cfg.customMainCanvas(renderUnit);
        }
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

    // ==================== 04 糖果罐子（红黄绿紫4颗独立糖果，8个小罐子排两排） ====================
    buildSheet({
      id: "candy-jar",
      num: "04",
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

    // ==================== 05 老鼠邮差（蓝色基调 + 蜿蜒小路 + 平板推车 + 太空火箭大冒险场景） ====================
    buildSheet({
      id: "mouse-postman",
      num: "05",
      title: "老鼠邮差",
      enTitle: "Mr. Postmouse",
      themeBg: "#EDF5FF",
      themeBorder: "#B9D7FA",
      stepBg: "#F6FAFF",
      accent: "#1D4ED8",
      footerHint: "上半程虚线引导 + 下半程自主补全 · 送信大冒险场景",
      daddyTip:
        "致敬经典绘本《老鼠邮差》的蓝色基调！只用一种邮差蓝按 4 下：蓝制服、小鼠头、大鼠耳、邮差帽。6 只老鼠邮差沿着蜿蜒小路出发，拉着装满包裹的平板车，一路送到太空火箭和路边邮筒！上半程带虚线引导，下半程留给 Iris 自由按压！",
      colors: [{ name: "邮差蓝", hex: "#2563EB" }],
      steps: [
        { n: 1, label: "① 按蓝制服" },
        { n: 2, label: "② 按小鼠头" },
        { n: 3, label: "③ 按大鼠耳" },
        { n: 4, label: "④ 按邮差帽" },
      ],
      prints: [
        // 4 distinct blue fingerprints: uniform, head, big round mouse ear, blue postman cap
        fp(96, 224, 27, 34, 0, "#2563EB", 1),
        fp(82, 166, 24, 19, -4, "#2563EB", 2),
        fp(112, 142, 16, 16, 10, "#2563EB", 3),
        fp(74, 134, 21, 12, -10, "#2563EB", 4),
      ],
      customMainCanvas(renderUnit) {
        // 6 organically scattered Mr. Postmouse figures along the winding delivery path:
        // Upper 3 = guided (subtle dashed fingertip ovals); Lower 3 = free (anchors only)
        const placements = [
          { tx: 162, ty: 80, scale: 0.95, flip: true, showGuides: true },
          { tx: 376, ty: 120, scale: 0.92, flip: true, showGuides: true },
          { tx: 602, ty: 170, scale: 0.92, flip: false, showGuides: true },
          { tx: 160, ty: 294, scale: 0.95, flip: false, showGuides: false },
          { tx: 84, ty: 522, scale: 0.94, flip: true, showGuides: false },
          { tx: 372, ty: 572, scale: 1.0, flip: true, showGuides: false },
        ];

        const miceHtml = placements
          .map(
            (m) =>
              `<g transform="translate(${m.tx}, ${m.ty}) scale(${m.scale})">${renderUnit({
                isColor: false,
                showGuides: m.showGuides,
                flip: m.flip,
              })}</g>`
          )
          .join("");

        return `
          <svg viewBox="0 0 800 940" fill="none" xmlns="http://www.w3.org/2000/svg">
            <!-- Gentle top legend pills -->
            <rect x="16" y="14" width="186" height="28" rx="14" fill="#F3F4F6"/>
            <text x="30" y="33" font-size="13.5" font-weight="800" fill="#4B5563">上半程 · 跟着虚线按一按</text>
            <rect x="212" y="14" width="194" height="28" rx="14" fill="#FEF3C7"/>
            <text x="226" y="33" font-size="13.5" font-weight="800" fill="#92400E">下半程 · 自己按一按补全</text>

            <!-- ===== Sky & Whimsical Space Corner (top-center & top-right) ===== -->
            <g stroke="#64748B" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round">
              <!-- Fluffy clouds -->
              <path d="M238 86C228 86 222 79 225 71C228 64 237 63 244 67C251 56 269 56 277 67C286 65 294 72 292 80C290 86 283 86 276 86H238Z" fill="#FFFFFF"/>
              <path d="M518 148C510 148 506 143 508 137C510 132 517 131 522 134C527 126 540 126 546 134C553 133 558 138 557 144C555 148 550 148 545 148H518Z" fill="#FFFFFF"/>

              <!-- Ringed Saturn Planet -->
              <g transform="translate(462, 66)">
                <ellipse cx="0" cy="2" rx="34" ry="9" transform="rotate(-16)" stroke="#64748B" stroke-width="2.4" fill="none"/>
                <circle cx="0" cy="0" r="18" fill="#EFF6FF" stroke="#475569" stroke-width="2.4"/>
                <path d="M-31 11C-14 14 16 6 31 -7" stroke="#64748B" stroke-width="2.4"/>
              </g>

              <!-- Twinkling stars & crescent moon -->
              <path d="M366 44L369 52L377 55L369 58L366 66L363 58L355 55L363 52Z" fill="#FEF9C3" stroke="#64748B" stroke-width="1.8"/>
              <path d="M566 38L568 44L574 46L568 48L566 54L564 48L558 46L564 44Z" fill="#FEF9C3" stroke="#64748B" stroke-width="1.8"/>
              <path d="M758 142L760 148L766 150L760 152L758 158L756 152L750 150L756 148Z" fill="#FEF9C3" stroke="#64748B" stroke-width="1.8"/>
              <circle cx="404" cy="78" r="3" fill="#94A3B8" stroke="none"/>
              <circle cx="536" cy="96" r="2.6" fill="#94A3B8" stroke="none"/>
              <circle cx="606" cy="74" r="2.8" fill="#94A3B8" stroke="none"/>
            </g>

            <!-- Cute Space Rocket blasting off in top-right sky -->
            <g transform="translate(696, 84) rotate(36)" stroke="#1F2937" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round">
              <!-- Soft smoke puffs trailing behind -->
              <circle cx="0" cy="64" r="9" fill="#F1F5F9" stroke="#94A3B8" stroke-width="2"/>
              <circle cx="-11" cy="78" r="7" fill="#F1F5F9" stroke="#94A3B8" stroke-width="2"/>
              <circle cx="9" cy="82" r="6" fill="#F1F5F9" stroke="#94A3B8" stroke-width="2"/>
              <!-- Flame -->
              <path d="M-8 38C-10 50 -4 56 0 60C4 56 10 50 8 38Z" fill="#FEF08A" stroke="#1F2937" stroke-width="2.2"/>
              <!-- Left & right rocket fins -->
              <path d="M-16 14L-30 34L-14 34Z" fill="#DBEAFE"/>
              <path d="M16 14L30 34L14 34Z" fill="#DBEAFE"/>
              <!-- Rocket body -->
              <path d="M0 -42C16 -26 20 -2 16 34H-16C-20 -2 -16 -26 0 -42Z" fill="#FFFFFF"/>
              <!-- Nose cone line & porthole window -->
              <path d="M-12 -20H12" stroke-width="2.4"/>
              <circle cx="0" cy="2" r="9" fill="#DBEAFE"/>
              <circle cx="0" cy="2" r="4.5" fill="#FFFFFF" stroke-width="1.8"/>
              <!-- Nozzle -->
              <path d="M-10 34L-13 40H13L10 34Z" fill="#E2E8F0"/>
            </g>

            <!-- ===== Cozy Post Office Cottage (top-left start of road) ===== -->
            <g transform="translate(24, 92)" stroke="#1F2937" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round">
              <!-- Chimney & tiny smoke curl -->
              <rect x="86" y="14" width="16" height="28" rx="2" fill="#E2E8F0"/>
              <path d="M94 8C94 2 102 0 104 -6" stroke="#94A3B8" stroke-width="2.2"/>
              <!-- Cottage roof -->
              <path d="M4 58L62 12L120 58Z" fill="#DBEAFE"/>
              <!-- Cottage wall -->
              <rect x="16" y="58" width="92" height="72" rx="4" fill="#FFFFFF"/>
              <!-- Little round attic window -->
              <circle cx="62" cy="40" r="9" fill="#FFFFFF"/>
              <path d="M62 31V49M53 40H71" stroke-width="1.8"/>
              <!-- Arched wooden door -->
              <path d="M46 130V92C46 82 54 76 62 76C70 76 78 82 78 92V130Z" fill="#F8FAFC"/>
              <circle cx="71" cy="106" r="2.2" fill="#1F2937" stroke="none"/>
              <!-- Tiny envelope post-office emblem above door -->
              <rect x="24" y="76" width="16" height="12" rx="2" fill="#FFFFFF" stroke-width="2"/>
              <path d="M25 77L32 83L39 77" stroke-width="1.6"/>
              <!-- Small window on right -->
              <rect x="84" y="78" width="16" height="16" rx="2" fill="#EFF6FF" stroke-width="2"/>
              <!-- Little bushes beside cottage -->
              <path d="M4 130C4 118 14 114 20 120C24 114 34 118 32 130Z" fill="#FFFFFF" stroke-width="2.2"/>
              <path d="M100 130C100 120 110 116 116 122C122 118 128 122 126 130Z" fill="#FFFFFF" stroke-width="2.2"/>
            </g>

            <!-- ===== Winding S-Curve Storybook Footpath ===== -->
            <!-- Soft road surface tint -->
            <path d="M 86 232
                     C 94 316, 178 352, 344 374
                     C 510 396, 704 416, 710 494
                     C 716 566, 520 568, 344 568
                     C 188 568, 56 584, 56 688
                     C 56 792, 184 824, 386 854
                     C 526 874, 636 882, 744 878"
                  stroke="#F1F5F9" stroke-width="50" stroke-linecap="round" stroke-linejoin="round" fill="none"/>
            <!-- Crisp outer road edges -->
            <path d="M 62 232
                     C 68 334, 166 374, 340 398
                     C 496 420, 682 434, 686 494
                     C 690 544, 514 544, 344 544
                     C 172 544, 32 564, 32 688
                     C 32 812, 174 846, 382 878
                     C 524 898, 636 906, 746 902"
                  stroke="#1F2937" stroke-width="3" stroke-linecap="round" fill="none"/>
            <path d="M 110 232
                     C 120 296, 192 328, 348 350
                     C 526 374, 728 398, 734 494
                     C 740 588, 526 592, 344 592
                     C 202 592, 80 606, 80 688
                     C 80 770, 196 802, 390 830
                     C 528 850, 636 858, 742 854"
                  stroke="#1F2937" stroke-width="3" stroke-linecap="round" fill="none"/>
            <!-- Playful dashed center trail -->
            <path d="M 86 238
                     C 94 316, 178 352, 344 374
                     C 510 396, 704 416, 710 494
                     C 716 566, 520 568, 344 568
                     C 188 568, 56 584, 56 688
                     C 56 792, 184 824, 386 854
                     C 526 874, 636 882, 744 878"
                  stroke="#94A3B8" stroke-width="2.4" stroke-dasharray="10 12" stroke-linecap="round" fill="none"/>

            <!-- Little grass tufts, flowers & pebbles along the path -->
            <g stroke="#64748B" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
              <path d="M134 396L130 385M134 396L140 387M134 396L124 390"/>
              <path d="M624 370L620 360M624 370L630 362"/>
              <path d="M294 630L290 619M294 630L300 621M294 630L284 624"/>
              <path d="M622 652L618 642M622 652L628 644"/>
              <path d="M242 868L238 857M242 868L248 859"/>
              <circle cx="576" cy="634" r="5" fill="#FFFFFF"/>
              <circle cx="576" cy="634" r="1.8" fill="#64748B" stroke="none"/>
              <path d="M576 639V652"/>
              <circle cx="132" cy="482" r="4.5" fill="#FFFFFF"/>
              <circle cx="132" cy="482" r="1.6" fill="#64748B" stroke="none"/>
              <path d="M132 487V498"/>
            </g>

            <!-- ===== Flatbed Push/Pull Mail Cart (loaded with parcels & letters on the middle path) ===== -->
            <g transform="translate(362, 458)" stroke="#1F2937" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">
              <!-- Pull handle reaching left toward Mouse #4 -->
              <path d="M12 68L-20 46"/>
              <circle cx="-23" cy="44" r="5" fill="#FFFFFF"/>
              <!-- Push bar at back-right of flatbed -->
              <path d="M142 68L150 28H160"/>
              <!-- Stacked wrapped parcels & envelopes on the cart -->
              <!-- Big parcel left -->
              <rect x="20" y="28" width="54" height="40" rx="5" fill="#EFF6FF"/>
              <path d="M47 28V68M20 48H74" stroke-width="2.4"/>
              <path d="M47 28C41 20 33 22 36 28M47 28C53 20 61 22 58 28" stroke-width="2.2"/>
              <!-- Tall parcel right -->
              <rect x="80" y="18" width="52" height="50" rx="5" fill="#FFFFFF"/>
              <path d="M106 18V68M80 42H132" stroke-width="2.4"/>
              <!-- Tilted envelopes tucked on top -->
              <g transform="translate(34, 4) rotate(-8)">
                <rect x="0" y="0" width="38" height="24" rx="3" fill="#FFFFFF" stroke-width="2.4"/>
                <path d="M1 2L19 14L37 2" stroke-width="2"/>
              </g>
              <g transform="translate(88, -2) rotate(7)">
                <rect x="0" y="0" width="34" height="22" rx="3" fill="#DBEAFE" stroke-width="2.4"/>
                <path d="M1 2L17 13L33 2" stroke-width="2"/>
              </g>
              <!-- Flatbed wooden deck -->
              <rect x="8" y="68" width="138" height="14" rx="6" fill="#DBEAFE"/>
              <!-- Spoked wheels resting on the path -->
              <circle cx="38" cy="92" r="15" fill="#FFFFFF"/>
              <circle cx="38" cy="92" r="5" fill="#E2E8F0" stroke-width="2"/>
              <path d="M38 77V87M38 97V107M23 92H33M43 92H53" stroke-width="2"/>
              <circle cx="116" cy="92" r="15" fill="#FFFFFF"/>
              <circle cx="116" cy="92" r="5" fill="#E2E8F0" stroke-width="2"/>
              <path d="M116 77V87M116 97V107M101 92H111M121 92H131" stroke-width="2"/>
            </g>

            <!-- ===== Destination Roadside Mailbox (bottom-right) ===== -->
            <g transform="translate(652, 718)" stroke="#1F2937" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">
              <!-- Wooden post -->
              <rect x="38" y="68" width="16" height="82" rx="3" fill="#F8FAFC"/>
              <!-- Grass tuft at base -->
              <path d="M22 150C24 140 32 138 38 144C44 136 56 138 60 144C66 138 74 142 74 150Z" fill="#FFFFFF" stroke-width="2.4"/>
              <!-- Classic curved mailbox body -->
              <path d="M14 68V38C14 20 26 12 44 12H68C84 12 94 22 94 38V68Z" fill="#DBEAFE"/>
              <!-- Front mailbox door (open slightly with peeking letter) -->
              <path d="M14 68V38C14 22 24 12 38 12C50 12 58 22 58 38V68Z" fill="#FFFFFF"/>
              <!-- Peeking envelope inside mailbox -->
              <rect x="20" y="34" width="32" height="22" rx="2.5" fill="#EFF6FF" stroke-width="2.2"/>
              <path d="M21 36L36 46L51 36" stroke-width="2"/>
              <!-- Raised little mailbox flag -->
              <path d="M74 44V16H94V28H74" fill="#FFFFFF" stroke-width="2.6"/>
              <circle cx="74" cy="44" r="4" fill="#1F2937" stroke="none"/>
            </g>

            <!-- ===== 6 Organically Placed Mr. Postmouse Figures (3 Guided + 3 Free) ===== -->
            ${miceHtml}
          </svg>
        `;
      },
      backAnchors(isColor) {
        const bagFill = isColor ? "#DBEAFE" : "#FFFFFF";
        const envFill = "#FFFFFF";
        return `
          <g stroke="#1F2937" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round">
            <!-- Long curly mouse tail -->
            <path d="M122 252C148 262 168 254 170 238C172 226 160 222 156 232"/>
            <!-- Little mouse boots/feet walking -->
            <path d="M84 256V282H68"/>
            <path d="M108 256V282H122"/>
            <!-- Front arm holding a little letter -->
            <path d="M70 212C58 214 50 210 44 202"/>
            <rect x="20" y="188" width="28" height="20" rx="3" fill="${envFill}" stroke-width="2.6"/>
            <path d="M21 190L34 200L47 190" stroke-width="2.2"/>
            <!-- Mail satchel / postman bag hanging at the back-right hip -->
            <rect x="124" y="198" width="38" height="34" rx="7" fill="${bagFill}" stroke-width="3"/>
            <path d="M124 208L143 218L162 208" stroke-width="2.6"/>
            <!-- Envelope peeking out of mail satchel -->
            <path d="M132 198V184H156V198" fill="${envFill}" stroke-width="2.6"/>
            <path d="M133 185L144 193L155 185" stroke-width="2"/>
          </g>
        `;
      },
      frontAnchors(isColor, maxStep) {
        const capVisor =
          !isColor || maxStep >= 4
            ? `
              <!-- Iconic peaked postman cap visor/brim & badge -->
              <path d="M54 139L36 144C40 150 52 149 62 145Z" fill="#1E40AF" stroke="#1F2937" stroke-width="2.6" stroke-linejoin="round"/>
              <circle cx="74" cy="133" r="4" fill="#FDE047" stroke="#1F2937" stroke-width="1.8"/>
            `
            : "";
        const face =
          !isColor || maxStep >= 2
            ? `
              <!-- Pointed mouse snout, cute nose, eye & whiskers -->
              <path d="M60 160L42 170L60 178" fill="${isColor ? "#DBEAFE" : "#FFFFFF"}" stroke="#1F2937" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>
              <circle cx="40" cy="170" r="4" fill="#1F2937" stroke="none"/>
              <circle cx="67" cy="162" r="2.8" fill="#1F2937" stroke="none"/>
              <path d="M44 162L28 158M44 170L26 170M46 178L30 183" stroke="#1F2937" stroke-width="2.2" stroke-linecap="round"/>
            `
            : "";
        const uniformDetails =
          !isColor || maxStep >= 1
            ? `
              <!-- Crossbody satchel strap + postman collar -->
              <path d="M84 192L126 218" stroke="#1F2937" stroke-width="3.2" stroke-linecap="round"/>
              <path d="M86 190L96 198L106 190" fill="#FFFFFF" stroke="#1F2937" stroke-width="2.4" stroke-linejoin="round"/>
            `
            : "";
        return `${uniformDetails}${face}${capVisor}`;
      },
    }),

    // ==================== 06 小恐龙（单色翠绿，3下成型：胖身体+长脖子+小脑袋，无套色） ====================
    buildSheet({
      id: "dinosaur",
      num: "06",
      title: "小恐龙",
      enTitle: "Little Dinosaur",
      themeBg: "#ECFDF3",
      themeBorder: "#B7EBD0",
      stepBg: "#F6FEF9",
      accent: "#1F8A56",
      daddyTip:
        "只用一种翠绿色按 3 下就能变出整排小恐龙！先横按 1 下胖身体，再斜按 1 下长脖子，最后按 1 下圆脑袋，配上小背刺和小爪子超可爱！",
      colors: [{ name: "翠绿", hex: "#2FA46B" }],
      steps: [
        { n: 1, label: "① 按胖身体" },
        { n: 2, label: "② 按长脖子" },
        { n: 3, label: "③ 按小脑袋" },
      ],
      prints: [
        // 3 simple single-color green presses (ZERO concentric nesting!)
        fp(108, 224, 34, 24, -4, "#2FA46B", 1),
        fp(72, 174, 15, 26, -14, "#2FA46B", 2),
        fp(56, 134, 23, 16, -4, "#2FA46B", 3),
      ],
      sceneLine(y) {
        return `<path d="M18 ${y}C180 ${y - 8} 380 ${y + 6} 580 ${y - 6}C660 ${y - 10} 730 ${y - 4} 782 ${y}" stroke="#1F2937" stroke-width="3.2" stroke-linecap="round"/>`;
      },
      decorSvg() {
        return `
          <g stroke="#CBD5E1" stroke-width="2.4" stroke-linecap="round">
            <path d="M680 42C672 42 668 35 671 28C674 22 682 21 688 25C694 16 710 16 716 25C724 24 730 31 728 38C726 42 720 42 714 42H680Z"/>
          </g>
        `;
      },
      backAnchors(isColor) {
        const accentFill = isColor ? "#BBF7D0" : "#FFFFFF";
        return `
          <g stroke="#1F2937" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round">
            <!-- Cute triangular dorsal spikes along neck and back -->
            <path d="M78 148L90 144L84 158Z" fill="${accentFill}" stroke-width="2.6"/>
            <path d="M84 168L97 166L89 180Z" fill="${accentFill}" stroke-width="2.6"/>
            <path d="M96 198L108 186L116 198Z" fill="${accentFill}" stroke-width="2.6"/>
            <path d="M118 198L130 188L136 202Z" fill="${accentFill}" stroke-width="2.6"/>
            <!-- Pointed wagging dino tail -->
            <path d="M140 218C158 220 174 212 184 200C178 224 160 238 138 238Z" fill="${accentFill}"/>
            <!-- Chubby dino legs with cute little claws -->
            <path d="M84 246V284H100V248" fill="${accentFill}"/>
            <path d="M84 284C80 284 78 281 80 278" stroke-width="2.4"/>
            <path d="M118 246V284H134V244" fill="${accentFill}"/>
            <path d="M118 284C114 284 112 281 114 278" stroke-width="2.4"/>
            <!-- Tiny grass tufts on ground -->
            <path d="M36 286L32 275M36 286L42 277M164 286L160 276M164 286L170 277" stroke-width="2.4"/>
          </g>
        `;
      },
      frontAnchors(isColor, maxStep) {
        if (isColor && maxStep < 3) return "";
        return `
          <g stroke="#1F2937" stroke-width="2.6" stroke-linecap="round">
            <circle cx="48" cy="130" r="3" fill="#1F2937" stroke="none"/>
            <circle cx="38" cy="133" r="1.6" fill="#1F2937" stroke="none"/>
            <path d="M36 140C42 145 50 145 56 140" stroke-width="2.4"/>
          </g>
        `;
      },
    }),
  ];

  return SHEETS;
})();
