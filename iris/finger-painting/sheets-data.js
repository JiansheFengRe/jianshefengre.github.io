/**
 * Iris 的 7 页 A4 手指画共创画纸（v3：3 岁实操版）
 *
 * 严格遵循五条红线：
 * 1. 每页 2 排 × 4 只 = 8 只同主题小动物/主体，琳琅满目；
 * 2. 第 1 排（4 只）带微弱单指独立虚线椭圆引导，第 2 排（4 只）无虚线自主补全；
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

    // ==================== 04 大象（单色天蓝，4下饱满组合 + 粗象鼻，绝不大套小！） ====================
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
        "用纯天蓝色按 4 下就能拼出圆滚滚的大象：并排按 2 下组成胖胖大身体，左边按 1 下圆脑袋，头顶偏后按 1 下大扇耳，配上粗粗翘起的长鼻子一眼就能认出来！",
      colors: [{ name: "天蓝", hex: "#3B82F6" }],
      steps: [
        { n: 1, label: "① 按前身" },
        { n: 2, label: "② 按后身" },
        { n: 3, label: "③ 按圆脑袋" },
        { n: 4, label: "④ 按大耳朵" },
      ],
      prints: [
        // 4 distinct side-by-side / edge-touching fingerprints (ZERO concentric nesting!)
        fp(114, 218, 28, 25, -4, "#3B82F6", 1),
        fp(152, 222, 25, 24, 6, "#3B82F6", 2),
        fp(72, 196, 24, 22, -6, "#3B82F6", 3),
        fp(102, 178, 22, 26, 14, "#3B82F6", 4),
      ],
      sceneLine(y) {
        return `<path d="M18 ${y}H782" stroke="#1F2937" stroke-width="3.2" stroke-linecap="round"/>`;
      },
      backAnchors(isColor) {
        const trunkFill = isColor ? "#DBEAFE" : "#FFFFFF";
        return `
          <g stroke="#1F2937" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round">
            <!-- 4 sturdy elephant pillar legs with tiny toenails -->
            <path d="M96 242V286H112V244" fill="${trunkFill}"/>
            <path d="M118 244V286H132V244" fill="${trunkFill}"/>
            <path d="M140 244V286H154V244" fill="${trunkFill}"/>
            <path d="M158 242V286H172V240" fill="${trunkFill}"/>
            <!-- Cute elephant tail with tuft -->
            <path d="M175 222C186 226 190 240 184 252"/>
            <path d="M184 252L180 260M184 252L188 260" stroke-width="2.6"/>
            <!-- Thick, bold, unmistakable curved elephant trunk -->
            <path d="M54 192C38 196 32 190 32 178C32 168 38 164 34 158C26 156 16 166 15 182C14 204 28 220 52 214Z" fill="${trunkFill}"/>
            <!-- Trunk wrinkles -->
            <path d="M26 196C30 198 34 198 37 196" stroke-width="2.2"/>
            <path d="M22 184C26 186 30 186 32 184" stroke-width="2.2"/>
            <!-- Small cute white tusk -->
            <path d="M52 210C44 214 38 218 36 224C44 224 52 220 56 214Z" fill="#FFFFFF" stroke-width="2.6"/>
            <!-- Cheerful water droplets spraying from trunk -->
            <path d="M26 148L22 136M34 146L39 135M17 154L9 148" stroke-width="2.6"/>
          </g>
        `;
      },
      frontAnchors(isColor, maxStep) {
        if (isColor && maxStep < 3) return "";
        return `
          <circle cx="64" cy="190" r="3.2" fill="#1F2937"/>
          <path d="M56 202C60 206 66 206 70 202" stroke="#1F2937" stroke-width="2.4" stroke-linecap="round"/>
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

    // ==================== 06 老鼠邮差（经典绘本蓝色基调：蓝制服+蓝邮差帽+大鼠耳+送信包，4下无嵌套） ====================
    buildSheet({
      id: "mouse-postman",
      num: "06",
      title: "老鼠邮差",
      enTitle: "Mr. Postmouse",
      themeBg: "#EDF5FF",
      themeBorder: "#B9D7FA",
      stepBg: "#F6FAFF",
      accent: "#1D4ED8",
      daddyTip:
        "致敬经典绘本《老鼠邮差》的蓝色基调！只用一种邮差蓝按 4 下：1 下蓝色制服、1 下小鼠脑袋、1 下大圆鼠耳、头顶再按 1 下蓝色邮差帽，背上送信包出发派信啦！",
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
      sceneLine(y) {
        return `<path d="M18 ${y}H782" stroke="#1F2937" stroke-width="3.2" stroke-linecap="round"/>`;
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

    // ==================== 07 小恐龙（单色翠绿，3下成型：胖身体+长脖子+小脑袋，无套色） ====================
    buildSheet({
      id: "dinosaur",
      num: "07",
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
