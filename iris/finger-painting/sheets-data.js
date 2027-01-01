/**
 * Iris 的 8 页 A4 手指画共创画纸（True Fingerprint Painting Engine）
 *
 * 严格遵循「指纹即主体（Fingerprint IS the Form）」原则：
 * - 严禁画大外轮廓让孩子填色！所有主体由独立的单个指肚椭圆指纹构成。
 * - 主画布只保留极简锚点线条（腿、嘴、细脖、树枝、气球线、小皇冠与五官等）+ 角落 1 个真实指纹小示范伙伴。
 * - 顶部提供 1 → 2 → 3 → 4 真实指纹分步按压教程 + 推荐颜料色卡。
 * - 支持双模式：
 *   - "guided"（引导版）：显示极淡的单个指肚独立虚线椭圆（一框一按）
 *   - "free"  （自由共创版）：隐藏所有虚线椭圆，仅留极简锚点与角落小示范伙伴
 */
window.IRIS_FINGER_SHEETS = (function () {
  "use strict";

  function fp(x, y, rx, ry, rot, color, step, opacity) {
    return {
      x,
      y,
      rx: rx || 22,
      ry: ry || 30,
      rot: rot || 0,
      color,
      step: step || 1,
      opacity: opacity || 0.88,
    };
  }

  /**
   * 渲染真实指肚椭圆：
   * - isColor=true ：彩色半透明指肚 + 细腻指纹同心弧线 + 柔和柔光高光
   * - isColor=false：微弱独立单指虚线椭圆（引导版一框一按）
   */
  function renderPrints(prints, opts) {
    const { isColor, maxStep = 4 } = opts;
    return prints
      .filter((p) => p.step <= maxStep)
      .map((p) => {
        const tf = p.rot ? ` transform="rotate(${p.rot} ${p.x} ${p.y})"` : "";
        if (isColor) {
          const r1x = (p.rx * 0.62).toFixed(1);
          const r1y = (p.ry * 0.62).toFixed(1);
          const r2x = (p.rx * 0.34).toFixed(1);
          const r2y = (p.ry * 0.34).toFixed(1);
          return `
            <g${tf}>
              <ellipse cx="${p.x}" cy="${p.y}" rx="${p.rx}" ry="${p.ry}" fill="${p.color}" fill-opacity="${p.opacity}"/>
              <ellipse cx="${p.x}" cy="${p.y}" rx="${r1x}" ry="${r1y}" fill="none" stroke="#FFFFFF" stroke-opacity="0.34" stroke-width="1.6" stroke-dasharray="14 6"/>
              <ellipse cx="${p.x}" cy="${p.y}" rx="${r2x}" ry="${r2y}" fill="none" stroke="#FFFFFF" stroke-opacity="0.28" stroke-width="1.4"/>
            </g>
          `;
        }
        return `<ellipse cx="${p.x}" cy="${p.y}" rx="${p.rx}" ry="${p.ry}"${tf} fill="none" stroke="#C5CDD8" stroke-width="2" stroke-dasharray="5 6"/>`;
      })
      .join("");
  }

  /**
   * 通用主画布与分步教程渲染器：
   * - mode: "guided" | "free" | "step1" | "step2" | "step3" | "step4"
   */
  function buildSheet(cfg) {
    return Object.assign({}, cfg, {
      renderCanvas(mode) {
        const isStep = mode.startsWith("step");
        const stepNum = isStep ? Number(mode.slice(4)) : 4;
        const showGuides = mode === "guided";

        const bgRect = isStep
          ? `<rect width="600" height="620" fill="${cfg.stepBg || "#FFFFFF"}"/>`
          : "";

        const printsHtml = isStep
          ? renderPrints(cfg.prints, { isColor: true, maxStep: stepNum })
          : showGuides
          ? renderPrints(cfg.prints, { isColor: false, maxStep: 4 })
          : "";

        const partnerHtml = !isStep && cfg.partnerSvg ? cfg.partnerSvg : "";

        // Anchors rendered on top of fingerprints so eyes/beaks/legs/crowns stay razor sharp
        const backAnchors = cfg.backAnchors ? cfg.backAnchors(isStep, stepNum) : "";
        const frontAnchors = cfg.frontAnchors ? cfg.frontAnchors(isStep, stepNum) : "";

        return `
          <svg viewBox="0 0 600 620" fill="none" xmlns="http://www.w3.org/2000/svg">
            ${bgRect}
            ${backAnchors}
            ${printsHtml}
            ${frontAnchors}
            ${partnerHtml}
          </svg>
        `;
      },
    });
  }

  const SHEETS = [
    // ==================== 01 长颈鹿 ====================
    buildSheet({
      id: "giraffe",
      num: "01",
      title: "长颈鹿",
      enTitle: "Giraffe",
      themeBg: "#FFF9E8",
      themeBorder: "#F4DDA8",
      stepBg: "#FFFDF5",
      accent: "#E0821B",
      daddyTip:
        "先用大拇指蘸黄色横按出长颈鹿的圆身体，再用食指往上叠按 2 个长脖子指纹和 1 个小脑袋，最后用小指尖点几颗咖啡色斑点！左下角爸爸已经先按了一只小长颈鹿陪 Iris 哦。",
      colors: [
        { name: "明黄", hex: "#FFD13B" },
        { name: "橘橙", hex: "#FF8A3D" },
        { name: "咖啡", hex: "#8D5524" },
      ],
      stepLabels: ["① 按大身体", "② 接脖子头", "③ 点斑点太阳", "④ 完成啦!"],
      prints: [
        // Step 1: 1 big thumbprint body
        fp(358, 392, 58, 38, -6, "#FFD13B", 1),
        // Step 2: 2 neck fingertips + 1 head fingertip
        fp(302, 310, 22, 36, -6, "#FFD13B", 2),
        fp(296, 232, 22, 36, -4, "#FFD13B", 2),
        fp(284, 162, 34, 24, -10, "#FFD13B", 2),
        // Step 3: brown pinky spots + orange sun rays
        fp(340, 386, 10, 12, 8, "#8D5524", 3),
        fp(380, 400, 10, 12, -10, "#8D5524", 3),
        fp(302, 286, 9, 10, 0, "#8D5524", 3),
        fp(492, 70, 13, 19, 0, "#FF8A3D", 3),
        fp(542, 102, 13, 19, 55, "#FFD13B", 3),
        fp(538, 158, 13, 19, 125, "#FF8A3D", 3),
        fp(486, 182, 13, 19, 180, "#FFD13B", 3),
        fp(436, 148, 13, 19, -120, "#FF8A3D", 3),
        fp(442, 94, 13, 19, -55, "#FFD13B", 3),
      ],
      backAnchors() {
        return `
          <!-- Grassy ground -->
          <path d="M26 566C164 536 436 536 574 566" stroke="#1F2937" stroke-width="4" stroke-linecap="round"/>
          <!-- 4 thin giraffe legs + hooves (NO body outline!) -->
          <g stroke="#1F2937" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round">
            <path d="M318 430L314 548"/>
            <path d="M342 432L340 548"/>
            <path d="M382 430L382 548"/>
            <path d="M406 424L410 548"/>
            <!-- Tail anchor -->
            <path d="M418 386C448 394 456 424 446 446"/>
            <circle cx="444" cy="450" r="6" fill="#1F2937"/>
          </g>
        `;
      },
      frontAnchors(isStep, stepNum) {
        const showDetail = !isStep || stepNum >= 2;
        return `
          <!-- Sun center anchor -->
          <circle cx="490" cy="126" r="26" fill="${isStep ? "#FFE57F" : "#FFFFFF"}" stroke="#1F2937" stroke-width="3.8"/>
          <circle cx="482" cy="122" r="2.8" fill="#1F2937"/>
          <circle cx="498" cy="122" r="2.8" fill="#1F2937"/>
          <path d="M482 133C486 138 494 138 498 133" stroke="#1F2937" stroke-width="2.8" stroke-linecap="round"/>

          ${
            showDetail
              ? `
            <!-- Minimal head anchors: tiny horns, ears, eyes & smile (NO head outline!) -->
            <g stroke="#1F2937" stroke-width="3.8" stroke-linecap="round" stroke-linejoin="round">
              <path d="M276 136L270 112"/>
              <circle cx="269" cy="108" r="5" fill="#1F2937"/>
              <path d="M296 134L302 110"/>
              <circle cx="303" cy="106" r="5" fill="#1F2937"/>
              <path d="M314 146C326 138 334 148 322 156"/>
              <circle cx="272" cy="158" r="3.6" fill="#1F2937" stroke="none"/>
              <path d="M254 170C260 176 268 176 274 170" stroke-width="3"/>
            </g>
          `
              : ""
          }
        `;
      },
      partnerSvg: `
        <!-- Daddy's mini co-creation partner (real fingerprint baby giraffe) -->
        <g transform="translate(52, 340) scale(0.42)">
          <ellipse cx="148" cy="360" rx="54" ry="34" transform="rotate(-6 148 360)" fill="#FFD13B" fill-opacity="0.88"/>
          <ellipse cx="102" cy="284" rx="20" ry="34" transform="rotate(-5 102 284)" fill="#FFD13B" fill-opacity="0.88"/>
          <ellipse cx="94" cy="214" rx="30" ry="22" transform="rotate(-10 94 214)" fill="#FFD13B" fill-opacity="0.88"/>
          <ellipse cx="136" cy="356" rx="10" ry="11" fill="#8D5524" fill-opacity="0.85"/>
          <ellipse cx="168" cy="366" rx="10" ry="11" fill="#8D5524" fill-opacity="0.85"/>
          <g stroke="#1F2937" stroke-width="7" stroke-linecap="round">
            <path d="M116 392L114 486M136 394L136 486M166 392L166 486M186 388L188 486"/>
            <path d="M202 356C226 364 232 390 222 410"/>
            <path d="M88 190L82 168M104 188L110 166"/>
            <circle cx="82" cy="212" r="5" fill="#1F2937" stroke="none"/>
          </g>
        </g>
        <text x="68" y="588" font-size="13" font-weight="700" fill="#9CA3AF">爸爸先按的小伙伴</text>
      `,
    }),

    // ==================== 02 火烈鸟 ====================
    buildSheet({
      id: "flamingo",
      num: "02",
      title: "火烈鸟",
      enTitle: "Flamingo",
      themeBg: "#FFF0F6",
      themeBorder: "#F5C6DB",
      stepBg: "#FFF9FC",
      accent: "#E04882",
      daddyTip:
        "火烈鸟的身体不用画框，直接用大拇指蘸粉红色叠按 2 下，圆鼓鼓的身体就变出来啦！再按 1 个小脑袋指纹和 2 个玫红尾巴指纹，最后按上天蓝水波。",
      colors: [
        { name: "粉红", hex: "#FF85B3" },
        { name: "玫红", hex: "#E83E8C" },
        { name: "天蓝", hex: "#5BC0EB" },
      ],
      stepLabels: ["① 叠按两下身体", "② 按小脑袋", "③ 按尾巴羽毛", "④ 点蓝水波"],
      prints: [
        // Step 1: 2 overlapping pink thumbprints form the body
        fp(312, 336, 52, 36, -12, "#FF85B3", 1),
        fp(362, 344, 52, 36, 10, "#FF85B3", 1),
        // Step 2: 1 small pink fingertip for head
        fp(256, 134, 24, 20, -8, "#FF85B3", 2),
        // Step 3: 2 magenta feather fingertips on tail/wing
        fp(414, 346, 26, 18, 18, "#E83E8C", 3),
        fp(344, 334, 28, 18, -6, "#E83E8C", 3),
        // Step 4: blue water ripple fingertips
        fp(236, 548, 28, 15, 0, "#5BC0EB", 4),
        fp(332, 560, 28, 15, 0, "#5BC0EB", 4),
        fp(436, 548, 28, 15, 0, "#5BC0EB", 4),
      ],
      backAnchors() {
        return `
          <!-- Water line -->
          <path d="M34 522C102 510 176 534 252 522C328 510 402 534 478 522C522 516 550 520 572 518" stroke="#1F2937" stroke-width="3.8" stroke-linecap="round"/>
          <!-- Long flamingo legs & graceful S-neck (NO body outline!) -->
          <g stroke="#1F2937" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round">
            <path d="M332 376L332 522"/>
            <path d="M352 376L392 436L334 456"/>
            <path d="M276 318C254 274 260 218 282 182C296 160 290 134 274 132"/>
          </g>
        `;
      },
      frontAnchors(isStep, stepNum) {
        const showHead = !isStep || stepNum >= 2;
        return showHead
          ? `
            <!-- Beak & eye anchors only -->
            <g stroke="#1F2937" stroke-width="4" stroke-linecap="round" stroke-linejoin="round">
              <path d="M234 130C214 130 202 142 204 162C206 168 214 168 218 158C222 148 228 144 238 144" fill="#1F2937"/>
              <circle cx="248" cy="130" r="3.8" fill="#1F2937" stroke="none"/>
            </g>
          `
          : "";
      },
      partnerSvg: `
        <!-- Daddy's mini fingerprint baby flamingo -->
        <g transform="translate(46, 330) scale(0.42)">
          <g stroke="#1F2937" stroke-width="7.5" stroke-linecap="round" stroke-linejoin="round">
            <path d="M180 280L180 456"/>
            <path d="M196 280L228 336L182 356"/>
            <path d="M132 230C114 190 122 148 140 120C150 104 146 86 132 86"/>
          </g>
          <ellipse cx="164" cy="248" rx="48" ry="32" transform="rotate(-10 164 248)" fill="#FF85B3" fill-opacity="0.88"/>
          <ellipse cx="206" cy="254" rx="44" ry="30" transform="rotate(10 206 254)" fill="#E83E8C" fill-opacity="0.82"/>
          <ellipse cx="118" cy="88" rx="22" ry="18" fill="#FF85B3" fill-opacity="0.9"/>
          <path d="M98 86C82 86 74 96 76 112" stroke="#1F2937" stroke-width="8" stroke-linecap="round"/>
          <circle cx="112" cy="84" r="5" fill="#1F2937"/>
        </g>
        <text x="64" y="588" font-size="13" font-weight="700" fill="#9CA3AF">爸爸先按的小伙伴</text>
      `,
    }),

    // ==================== 03 枝头小鸟 ====================
    buildSheet({
      id: "birds",
      num: "03",
      title: "枝头小鸟",
      enTitle: "Little Birds",
      themeBg: "#EFFAF3",
      themeBorder: "#C2E8D0",
      stepBg: "#F7FDF9",
      accent: "#2A9860",
      daddyTip:
        "每只小鸟都由「1 个大身体指纹 + 1 个小脑袋指纹」组成！树枝上已经画好了小爪子和尖嘴巴，Iris 按下去的一瞬间，小鸟就会在枝头叽叽喳喳唱歌啦！",
      colors: [
        { name: "明黄", hex: "#FFD13B" },
        { name: "天蓝", hex: "#4DA6FF" },
        { name: "红色", hex: "#FF5A5F" },
        { name: "翠绿", hex: "#4CAF50" },
      ],
      stepLabels: ["① 按小鸟身体", "② 按小脑袋", "③ 多按几只伙伴", "④ 按绿树叶"],
      prints: [
        // Step 1: Bird A body (yellow)
        fp(258, 286, 36, 26, -8, "#FFD13B", 1),
        // Step 2: Bird A head (yellow)
        fp(286, 248, 20, 18, 6, "#FFD13B", 2),
        // Step 3: Bird B (red) + Bird C (blue, lower branch)
        fp(422, 284, 36, 26, 8, "#FF5A5F", 3),
        fp(394, 246, 20, 18, -6, "#FF5A5F", 3),
        fp(332, 444, 36, 26, -6, "#4DA6FF", 3),
        fp(360, 406, 20, 18, 6, "#4DA6FF", 3),
        // Step 4: Green fingertip leaves
        fp(176, 174, 16, 24, -26, "#4CAF50", 4),
        fp(340, 164, 16, 24, 18, "#4CAF50", 4),
        fp(496, 186, 16, 24, 32, "#4CAF50", 4),
        fp(542, 242, 16, 24, 48, "#4CAF50", 4),
        fp(204, 496, 16, 24, -36, "#4CAF50", 4),
        fp(464, 476, 16, 24, 32, "#4CAF50", 4),
      ],
      backAnchors() {
        return `
          <!-- Clouds -->
          <path d="M74 86C62 86 56 76 60 66C64 56 76 54 84 60C92 46 114 46 122 60C134 58 142 68 140 78C138 86 128 86 120 86H74Z" stroke="#1F2937" stroke-width="3.2"/>
          <path d="M446 80C436 80 430 70 434 60C438 50 450 48 458 54C466 40 488 40 496 54C508 52 516 62 514 72C512 80 502 80 494 80H446Z" stroke="#1F2937" stroke-width="3.2"/>
          <!-- Main branches & twigs -->
          <g stroke="#1F2937" stroke-width="5" stroke-linecap="round">
            <path d="M26 346C166 306 382 292 574 342"/>
            <path d="M138 518C248 476 378 468 504 510"/>
            <path d="M196 312L180 198" stroke-width="3.5"/>
            <path d="M336 304L340 188" stroke-width="3.5"/>
            <path d="M472 318L492 210" stroke-width="3.5"/>
            <path d="M524 330L538 264" stroke-width="3.5"/>
            <path d="M230 492L212 498" stroke-width="3.5"/>
            <path d="M442 490L456 484" stroke-width="3.5"/>
          </g>
        `;
      },
      frontAnchors(isStep, stepNum) {
        return `
          <g stroke="#1F2937" stroke-width="3.6" stroke-linecap="round" stroke-linejoin="round">
            <!-- Bird A anchors (beak, eye, tail, feet) -->
            <path d="M252 312L252 326M264 312L264 326"/>
            <path d="M222 290L204 282M222 296L206 302"/>
            ${
              !isStep || stepNum >= 2
                ? `<path d="M306 244L320 249L306 254Z" fill="#FF9F1C"/><circle cx="294" cy="245" r="3" fill="#1F2937" stroke="none"/>`
                : ""
            }

            <!-- Bird B anchors -->
            ${
              !isStep || stepNum >= 3
                ? `
              <path d="M416 310L416 324M428 310L428 326"/>
              <path d="M458 288L476 280M458 294L474 300"/>
              <path d="M374 242L360 247L374 252Z" fill="#FF9F1C"/>
              <circle cx="386" cy="243" r="3" fill="#1F2937" stroke="none"/>

              <!-- Bird C anchors (lower branch) -->
              <path d="M326 470L326 486M338 470L338 486"/>
              <path d="M296 448L278 440M296 454L280 460"/>
              <path d="M380 402L394 407L380 412Z" fill="#FF9F1C"/>
              <circle cx="368" cy="403" r="3" fill="#1F2937" stroke="none"/>
            `
                : ""
            }
          </g>
        `;
      },
      partnerSvg: `
        <!-- Daddy's finished fingerprint bluebird on left branch -->
        <g>
          <ellipse cx="106" cy="296" rx="28" ry="20" transform="rotate(-10 106 296)" fill="#4DA6FF" fill-opacity="0.88"/>
          <ellipse cx="128" cy="268" rx="16" ry="14" fill="#4DA6FF" fill-opacity="0.9"/>
          <path d="M100 316L100 330M112 316L112 328" stroke="#1F2937" stroke-width="3.4" stroke-linecap="round"/>
          <path d="M78 300L64 294M78 304L66 310" stroke="#1F2937" stroke-width="3.2" stroke-linecap="round"/>
          <path d="M144 264L155 268L144 272Z" fill="#FF9F1C" stroke="#1F2937" stroke-width="2.6" stroke-linejoin="round"/>
          <circle cx="134" cy="265" r="2.8" fill="#1F2937"/>
          <text x="58" y="366" font-size="13" font-weight="700" fill="#9CA3AF">爸爸先按的小鸟</text>
        </g>
      `,
    }),

    // ==================== 04 大象 ====================
    buildSheet({
      id: "elephant",
      num: "04",
      title: "大象",
      enTitle: "Elephant",
      themeBg: "#EDF6FF",
      themeBorder: "#C2DDF8",
      stepBg: "#F6FAFF",
      accent: "#3B82F6",
      daddyTip:
        "大象也是用指纹直接拼出来的哦！先用大拇指蘸灰色按出胖胖的大身体，再按 1 个脑袋和 1 个大耳朵，最后换彩色颜料在长鼻子上方按满彩虹水泡泡！",
      colors: [
        { name: "浅灰", hex: "#9AA5B1" },
        { name: "天蓝", hex: "#4DA6FF" },
        { name: "粉红", hex: "#FF7EB3" },
        { name: "明黄", hex: "#FFD13B" },
        { name: "浅紫", hex: "#A78BFA" },
      ],
      stepLabels: ["① 按胖身体", "② 按头和大耳朵", "③ 喷蓝色水花", "④ 满天彩泡泡"],
      prints: [
        // Step 1: Big thumbprint body
        fp(408, 434, 68, 52, 0, "#9AA5B1", 1),
        // Step 2: Head + big floppy ear
        fp(308, 412, 42, 38, -8, "#9AA5B1", 2),
        fp(358, 404, 34, 44, 12, "#7E8C9B", 2),
        // Step 3: Blue water spray from trunk
        fp(216, 266, 20, 24, -14, "#4DA6FF", 3),
        fp(256, 212, 22, 24, 10, "#4DA6FF", 3),
        // Step 4: Rainbow bubbles in sky
        fp(184, 192, 22, 24, -8, "#FF7EB3", 4),
        fp(312, 166, 23, 25, 8, "#FFD13B", 4),
        fp(234, 124, 24, 26, -6, "#A78BFA", 4),
        fp(386, 196, 22, 24, 12, "#FF7EB3", 4),
        fp(326, 94, 21, 23, -10, "#4DA6FF", 4),
        fp(436, 126, 22, 24, 8, "#FFD13B", 4),
      ],
      backAnchors() {
        return `
          <!-- Ground -->
          <path d="M34 562H566" stroke="#1F2937" stroke-width="4" stroke-linecap="round"/>
          <!-- Minimal elephant anchors ONLY: 4 stubby legs, tiny tail, curled trunk line (NO body/head/ear outline!) -->
          <g stroke="#1F2937" stroke-width="4.6" stroke-linecap="round" stroke-linejoin="round">
            <path d="M356 486V560M384 486V560"/>
            <path d="M430 486V560M458 486V560"/>
            <path d="M476 436C504 442 512 468 502 490"/>
            <!-- Curled trunk line -->
            <path d="M270 422C242 430 218 416 218 390C218 366 236 346 230 318"/>
            <!-- Spray lines -->
            <path d="M224 300L218 286M238 298L244 282M210 312L196 308" stroke-width="3.2"/>
          </g>
        `;
      },
      frontAnchors(isStep, stepNum) {
        return !isStep || stepNum >= 2
          ? `
            <circle cx="294" cy="402" r="4.5" fill="#1F2937"/>
            <path d="M274 426C282 434 294 434 300 426" stroke="#1F2937" stroke-width="3.2" stroke-linecap="round"/>
          `
          : "";
      },
      partnerSvg: `
        <!-- Daddy's mini fingerprint baby elephant -->
        <g transform="translate(38, 396) scale(0.42)">
          <g stroke="#1F2937" stroke-width="8" stroke-linecap="round">
            <path d="M168 308V392M196 308V392M234 308V392M260 308V392"/>
            <path d="M98 250C74 254 58 242 60 220C62 202 74 188 70 166"/>
            <path d="M278 262C302 268 308 290 298 310"/>
          </g>
          <ellipse cx="218" cy="264" rx="64" ry="48" fill="#9AA5B1" fill-opacity="0.88"/>
          <ellipse cx="132" cy="244" rx="38" ry="34" fill="#9AA5B1" fill-opacity="0.9"/>
          <ellipse cx="176" cy="238" rx="30" ry="38" transform="rotate(12 176 238)" fill="#7E8C9B" fill-opacity="0.86"/>
          <circle cx="118" cy="236" r="6" fill="#1F2937"/>
          <ellipse cx="64" cy="118" rx="22" ry="24" fill="#4DA6FF" fill-opacity="0.85"/>
          <ellipse cx="114" cy="86" rx="20" ry="22" fill="#FF7EB3" fill-opacity="0.85"/>
        </g>
        <text x="58" y="588" font-size="13" font-weight="700" fill="#9CA3AF">爸爸先按的小象</text>
      `,
    }),

    // ==================== 05 糖果罐子 ====================
    buildSheet({
      id: "candy-jar",
      num: "05",
      title: "糖果罐子",
      enTitle: "Candy Jar",
      themeBg: "#FFF3F0",
      themeBorder: "#F5CAC1",
      stepBg: "#FFF9F7",
      accent: "#E85454",
      daddyTip:
        "一颗指纹就是一颗甜甜的糖果！玻璃罐只有罐口蝴蝶结和底座锚点，让 Iris 换着红、黄、绿、紫、橙五种颜色，一颗一颗把糖果罐按得满满当当吧！",
      colors: [
        { name: "红色", hex: "#FF5A5F" },
        { name: "明黄", hex: "#FFD13B" },
        { name: "翠绿", hex: "#4CAF50" },
        { name: "紫色", hex: "#9B6BFF" },
        { name: "橘橙", hex: "#FF8A3D" },
      ],
      stepLabels: ["① 铺底层糖果", "② 叠中间糖果", "③ 装满顶层", "④ 彩虹糖罐!"],
      prints: [
        // Step 1: Bottom row
        fp(224, 514, 26, 24, -10, "#FF5A5F", 1),
        fp(296, 518, 26, 24, 6, "#FFD13B", 1),
        fp(368, 518, 26, 24, -8, "#4CAF50", 1),
        fp(438, 512, 26, 24, 12, "#9B6BFF", 1),
        // Step 2: Middle row
        fp(210, 444, 26, 24, 14, "#FF8A3D", 2),
        fp(284, 446, 26, 24, -6, "#9B6BFF", 2),
        fp(358, 446, 26, 24, 8, "#FF5A5F", 2),
        fp(432, 444, 26, 24, -10, "#FFD13B", 2),
        // Step 3: Upper row
        fp(234, 374, 26, 24, -8, "#4CAF50", 3),
        fp(312, 374, 26, 24, 10, "#FF8A3D", 3),
        fp(390, 376, 26, 24, -6, "#9B6BFF", 3),
        fp(454, 374, 24, 22, 12, "#FF5A5F", 3),
        // Step 4: Top candies near neck
        fp(276, 306, 25, 22, 8, "#FFD13B", 4),
        fp(352, 304, 25, 22, -8, "#4CAF50", 4),
        fp(418, 308, 24, 22, 10, "#FF8A3D", 4),
      ],
      backAnchors() {
        return `
          <!-- Table line -->
          <path d="M40 564H560" stroke="#1F2937" stroke-width="4" stroke-linecap="round"/>
          <!-- Minimal glass jar anchors ONLY: lid, bow, base curve & subtle glass glint arcs (no heavy coloring box) -->
          <g stroke="#1F2937" stroke-width="4.4" stroke-linecap="round" stroke-linejoin="round">
            <!-- Lid knob & dome -->
            <circle cx="332" cy="76" r="20"/>
            <path d="M226 144C226 110 262 96 332 96C402 96 438 110 438 144Z"/>
            <!-- Neck + ribbon bow -->
            <path d="M236 144V186H428V144"/>
            <path d="M332 166C308 146 284 152 286 170C288 186 310 184 332 166Z"/>
            <path d="M332 166C356 146 380 152 378 170C376 186 354 184 332 166Z"/>
            <path d="M326 176L308 212M338 176L356 212" stroke-width="3.6"/>
            <!-- Open glass shoulder/base hints (light, breathable, not a closed coloring outline) -->
            <path d="M236 186C188 206 168 244 164 294" stroke="#6B7280" stroke-width="3.4"/>
            <path d="M428 186C476 206 496 244 500 294" stroke="#6B7280" stroke-width="3.4"/>
            <path d="M168 478C178 538 220 558 332 558C444 558 486 538 496 478" stroke="#6B7280" stroke-width="3.4"/>
            <!-- Tiny glass shine -->
            <path d="M188 318C184 352 184 388 188 418" stroke="#9CA3AF" stroke-width="3.2"/>
          </g>
        `;
      },
      partnerSvg: `
        <!-- Daddy's 2 finished wrapped candies resting beside jar -->
        <g>
          <path d="M62 530L46 518V542Z" stroke="#1F2937" stroke-width="2.8" stroke-linejoin="round"/>
          <path d="M114 530L130 518V542Z" stroke="#1F2937" stroke-width="2.8" stroke-linejoin="round"/>
          <ellipse cx="88" cy="530" rx="24" ry="18" fill="#FF5A5F" fill-opacity="0.88"/>
          <path d="M74 484L60 474V494Z" stroke="#1F2937" stroke-width="2.8" stroke-linejoin="round"/>
          <path d="M122 484L136 474V494Z" stroke="#1F2937" stroke-width="2.8" stroke-linejoin="round"/>
          <ellipse cx="98" cy="484" rx="22" ry="16" fill="#FFD13B" fill-opacity="0.9"/>
          <text x="48" y="588" font-size="13" font-weight="700" fill="#9CA3AF">爸爸放的小糖果</text>
        </g>
      `,
    }),

    // ==================== 06 老鼠邮差 ====================
    buildSheet({
      id: "mouse-postman",
      num: "06",
      title: "老鼠邮差",
      enTitle: "Mouse Postman",
      themeBg: "#F4F1FF",
      themeBorder: "#D7CCFA",
      stepBg: "#FAF8FF",
      accent: "#7C5CE6",
      daddyTip:
        "先用大拇指蘸灰色按出小老鼠胖乎乎的身体，再用食指蘸咖啡色按出两只大圆耳朵，最后在气球细线顶端按出五彩气球，在信封角落按出小邮票！",
      colors: [
        { name: "浅灰", hex: "#9AA5B1" },
        { name: "咖啡", hex: "#A67C52" },
        { name: "红色", hex: "#FF5A5F" },
        { name: "天蓝", hex: "#4DA6FF" },
        { name: "明黄", hex: "#FFD13B" },
      ],
      stepLabels: ["① 按老鼠身体", "② 按两只大耳朵", "③ 按五彩气球", "④ 按信封邮票"],
      prints: [
        // Step 1: 1 big thumbprint = mouse body
        fp(226, 458, 52, 66, 0, "#9AA5B1", 1),
        // Step 2: 2 round fingertip ears
        fp(182, 376, 24, 24, -12, "#A67C52", 2),
        fp(270, 376, 24, 24, 12, "#A67C52", 2),
        // Step 3: 5 colorful balloons at top of strings
        fp(284, 134, 27, 34, -14, "#FF5A5F", 3),
        fp(354, 98, 27, 34, -4, "#FFD13B", 3),
        fp(426, 98, 27, 34, 6, "#4DA6FF", 3),
        fp(492, 136, 27, 34, 16, "#4CAF50", 3),
        fp(530, 204, 26, 32, 24, "#9B6BFF", 3),
        // Step 4: 2 postage stamps on envelopes
        fp(500, 444, 18, 20, 0, "#FF5A5F", 4),
        fp(500, 526, 18, 20, 0, "#4DA6FF", 4),
      ],
      backAnchors() {
        return `
          <!-- Ground -->
          <path d="M36 566H564" stroke="#1F2937" stroke-width="4" stroke-linecap="round"/>
          <!-- Balloon strings converging to mouse hand -->
          <g stroke="#1F2937" stroke-width="3.2" stroke-linecap="round">
            <path d="M290 168C300 246 306 330 296 414"/>
            <path d="M356 132C348 228 326 326 296 414"/>
            <path d="M422 132C388 232 346 328 296 414"/>
            <path d="M482 168C434 256 364 338 296 414"/>
            <path d="M512 230C450 300 374 362 296 414"/>
          </g>
          <!-- Minimal mouse anchors ONLY: curly tail, tiny feet, outstretched paw (NO body/ear outline!) -->
          <g stroke="#1F2937" stroke-width="4.4" stroke-linecap="round" stroke-linejoin="round">
            <path d="M174 504C132 512 114 484 126 458C136 438 156 446 150 462"/>
            <path d="M196 526V554H180M254 526V554H270"/>
            <path d="M276 436C288 430 296 424 296 414"/>
          </g>
          <!-- Two minimal envelopes -->
          <g stroke="#1F2937" stroke-width="3.8" stroke-linecap="round" stroke-linejoin="round">
            <rect x="380" y="388" width="154" height="76" rx="10"/>
            <path d="M384 394L452 434L530 394"/>
            <rect x="380" y="472" width="154" height="76" rx="10"/>
            <path d="M384 478L452 518L530 478"/>
          </g>
        `;
      },
      frontAnchors(isStep, stepNum) {
        return !isStep || stepNum >= 1
          ? `
            <!-- Postman cap, eyes, pink nose & whiskers -->
            <g stroke="#1F2937" stroke-width="3.8" stroke-linecap="round" stroke-linejoin="round">
              <path d="M200 388C204 362 248 362 252 388Z" fill="${isStep ? "#4DA6FF" : "#FFFFFF"}"/>
              <path d="M192 388H264" stroke-width="4.4"/>
              <circle cx="212" cy="414" r="3.8" fill="#1F2937" stroke="none"/>
              <circle cx="240" cy="414" r="3.8" fill="#1F2937" stroke="none"/>
              <circle cx="226" cy="428" r="5.5" fill="#FF7EB3"/>
              <path d="M216 438C222 444 230 444 236 438" stroke-width="3"/>
              <path d="M168 424H194M170 436H196M256 424H282M254 436H280" stroke-width="2.6"/>
            </g>
          `
          : "";
      },
      partnerSvg: `
        <!-- Daddy's mini fingerprint baby mouse on far left -->
        <g transform="translate(18, 434) scale(0.45)">
          <ellipse cx="110" cy="176" rx="44" ry="52" fill="#9AA5B1" fill-opacity="0.88"/>
          <ellipse cx="74" cy="116" rx="22" ry="22" fill="#A67C52" fill-opacity="0.88"/>
          <ellipse cx="146" cy="116" rx="22" ry="22" fill="#A67C52" fill-opacity="0.88"/>
          <circle cx="96" cy="152" r="5" fill="#1F2937"/>
          <circle cx="124" cy="152" r="5" fill="#1F2937"/>
          <circle cx="110" cy="166" r="6" fill="#FF7EB3"/>
          <path d="M68 206C36 212 24 190 36 172" stroke="#1F2937" stroke-width="7" stroke-linecap="round"/>
          <path d="M150 156L190 96" stroke="#1F2937" stroke-width="5" stroke-linecap="round"/>
          <ellipse cx="198" cy="64" rx="24" ry="30" transform="rotate(12 198 64)" fill="#FF5A5F" fill-opacity="0.88"/>
        </g>
        <text x="38" y="588" font-size="13" font-weight="700" fill="#9CA3AF">爸爸按的小老鼠</text>
      `,
    }),

    // ==================== 07 艾莎 ====================
    buildSheet({
      id: "elsa",
      num: "07",
      title: "艾莎",
      enTitle: "Elsa",
      themeBg: "#EDF8FF",
      themeBorder: "#BCE3FA",
      stepBg: "#F5FBFF",
      accent: "#2998D5",
      daddyTip:
        "这次艾莎的冰雪公主裙完全由 Iris 的手指印拼出来！先按 1 个冰蓝上衣，再往下扇形按出 5 个长裙指纹、用黄色按出侧边麻花辫，最后在魔杖周围按满冰雪雪花！",
      colors: [
        { name: "冰蓝", hex: "#67D4F5" },
        { name: "淡紫", hex: "#B8A1FF" },
        { name: "天蓝", hex: "#3B82F6" },
        { name: "明黄", hex: "#FFE066" },
      ],
      stepLabels: ["① 按冰雪上衣", "② 扇形按公主裙", "③ 按金色麻花辫", "④ 施展雪花魔法"],
      prints: [
        // Step 1: 1 ice-blue thumbprint bodice
        fp(300, 314, 30, 42, 0, "#67D4F5", 1),
        // Step 2: 5 fanning thumbprints forming flowing princess skirt
        fp(258, 412, 32, 54, 16, "#67D4F5", 2),
        fp(300, 416, 32, 56, 0, "#B8A1FF", 2),
        fp(342, 412, 32, 54, -16, "#67D4F5", 2),
        fp(224, 502, 30, 48, 22, "#3B82F6", 2),
        fp(376, 502, 30, 48, -22, "#3B82F6", 2),
        fp(276, 514, 30, 48, 8, "#67D4F5", 2),
        fp(324, 514, 30, 48, -8, "#B8A1FF", 2),
        // Step 3: 3 yellow fingertips = Elsa's side braid
        fp(354, 224, 16, 20, -14, "#FFE066", 3),
        fp(364, 264, 16, 20, -10, "#FFE066", 3),
        fp(366, 304, 15, 19, -4, "#FFE066", 3),
        // Step 4: Swirling magic snowflakes around wand
        fp(118, 228, 20, 20, 0, "#67D4F5", 4),
        fp(162, 146, 19, 19, 0, "#B8A1FF", 4),
        fp(482, 228, 20, 20, 0, "#67D4F5", 4),
        fp(440, 146, 19, 19, 0, "#3B82F6", 4),
        fp(144, 320, 18, 18, 0, "#3B82F6", 4),
        fp(458, 320, 18, 18, 0, "#B8A1FF", 4),
      ],
      backAnchors() {
        return `
          <!-- Dotted magic swirl trails -->
          <path d="M188 288C144 256 136 196 174 148" stroke="#93C5FD" stroke-width="2.8" stroke-dasharray="6 8" stroke-linecap="round"/>
          <path d="M412 288C456 256 464 196 426 148" stroke="#93C5FD" stroke-width="2.8" stroke-dasharray="6 8" stroke-linecap="round"/>
          <!-- Minimal Elsa anchors ONLY: tiara, smiling head, neck, outstretched arms + star wand (NO dress/braid outline!) -->
          <g stroke="#1F2937" stroke-width="4.2" stroke-linecap="round" stroke-linejoin="round">
            <!-- Outstretched arms + tiny star wand -->
            <path d="M270 288C240 296 216 296 196 284"/>
            <path d="M330 288C360 296 384 296 404 284"/>
            <path d="M196 284L174 252" stroke-width="3.4"/>
            <path d="M174 238L178 248L188 250L180 256L182 266L174 260L166 266L168 256L160 250L170 248Z" fill="#BAE6FD" stroke-width="2.6"/>
            <!-- Neck -->
            <path d="M292 246V268M308 246V268"/>
            <!-- Tiara -->
            <path d="M266 136L278 106L300 124L322 106L334 136Z" fill="#E0F2FE"/>
          </g>
        `;
      },
      frontAnchors(isStep) {
        return `
          <!-- Kawaii smiling face anchor -->
          <g stroke="#1F2937" stroke-width="4.2" stroke-linecap="round" stroke-linejoin="round">
            <circle cx="300" cy="196" r="50" fill="${isStep ? "#FFE8D6" : "#FFFFFF"}"/>
            <path d="M254 182C274 156 318 150 348 180" fill="none"/>
            <circle cx="282" cy="200" r="4.5" fill="#1F2937" stroke="none"/>
            <circle cx="318" cy="200" r="4.5" fill="#1F2937" stroke="none"/>
            <path d="M288 220C294 228 306 228 312 220" stroke-width="3.2" fill="none"/>
          </g>
        `;
      },
      partnerSvg: `
        <!-- Daddy's mini fingerprint snowman buddy in bottom-left corner -->
        <g transform="translate(34, 422)">
          <ellipse cx="48" cy="110" rx="28" ry="26" fill="#CBD5E1" fill-opacity="0.72"/>
          <ellipse cx="48" cy="68" rx="22" ry="20" fill="#CBD5E1" fill-opacity="0.78"/>
          <circle cx="41" cy="64" r="2.8" fill="#1F2937"/>
          <circle cx="55" cy="64" r="2.8" fill="#1F2937"/>
          <path d="M48 70L64 73L48 76Z" fill="#FF8A3D"/>
          <circle cx="48" cy="100" r="3" fill="#1F2937"/>
          <circle cx="48" cy="116" r="3" fill="#1F2937"/>
          <path d="M22 96L4 84M74 96L92 84" stroke="#8D5524" stroke-width="3" stroke-linecap="round"/>
          <text x="8" y="160" font-size="13" font-weight="700" fill="#9CA3AF">爸爸按的小雪人</text>
        </g>
      `,
    }),

    // ==================== 08 安娜 ====================
    buildSheet({
      id: "anna",
      num: "08",
      title: "安娜",
      enTitle: "Anna",
      themeBg: "#FFF5EC",
      themeBorder: "#F5D0B2",
      stepBg: "#FFFBF5",
      accent: "#D96B27",
      daddyTip:
        "先用玫红色按出安娜温暖的小披风，再用翠绿色往下扇形按出漂亮的裙摆，最后用金黄和暖橙给左右两株向日葵按出盛开的花瓣！",
      colors: [
        { name: "玫红", hex: "#E83E8C" },
        { name: "翠绿", hex: "#2FA48B" },
        { name: "金黄", hex: "#FFD13B" },
        { name: "暖橙", hex: "#FF8A3D" },
      ],
      stepLabels: ["① 按玫红披风", "② 按翠绿裙摆", "③ 按向日葵花瓣", "④ 完成啦!"],
      prints: [
        // Step 1: 2 magenta thumbprints = Anna's cozy cape
        fp(272, 318, 32, 44, 16, "#E83E8C", 1),
        fp(328, 318, 32, 44, -16, "#E83E8C", 1),
        // Step 2: 5 emerald/teal thumbprints = Anna's skirt
        fp(256, 424, 32, 52, 14, "#2FA48B", 2),
        fp(300, 428, 32, 54, 0, "#2FA48B", 2),
        fp(344, 424, 32, 52, -14, "#2FA48B", 2),
        fp(240, 514, 30, 44, 10, "#2FA48B", 2),
        fp(300, 516, 30, 44, 0, "#2FA48B", 2),
        fp(360, 514, 30, 44, -10, "#2FA48B", 2),
        // Step 3: Left & right sunflower petals
        fp(106, 224, 16, 22, 0, "#FFD13B", 3),
        fp(146, 256, 16, 22, 72, "#FF8A3D", 3),
        fp(130, 302, 16, 22, 144, "#FFD13B", 3),
        fp(82, 302, 16, 22, -144, "#FF8A3D", 3),
        fp(66, 256, 16, 22, -72, "#FFD13B", 3),
        fp(494, 224, 16, 22, 0, "#FFD13B", 3),
        fp(534, 256, 16, 22, 72, "#FF8A3D", 3),
        fp(518, 302, 16, 22, 144, "#FFD13B", 3),
        fp(470, 302, 16, 22, -144, "#FF8A3D", 3),
        fp(454, 256, 16, 22, -72, "#FFD13B", 3),
        // Step 4: Tiny gold floral accents on cape/skirt hem
        fp(240, 534, 11, 11, 0, "#FFD13B", 4),
        fp(300, 538, 11, 11, 0, "#E83E8C", 4),
        fp(360, 534, 11, 11, 0, "#FFD13B", 4),
      ],
      backAnchors(isStep) {
        return `
          <!-- Ground -->
          <path d="M36 566H564" stroke="#1F2937" stroke-width="4" stroke-linecap="round"/>
          <!-- Two minimal sunflower stems + centers (NO petal outline!) -->
          <g stroke="#1F2937" stroke-width="4" stroke-linecap="round" stroke-linejoin="round">
            <path d="M106 296V564"/>
            <path d="M106 456C74 444 68 418 88 414C102 410 110 434 106 456Z" fill="${isStep ? "#8CE0C5" : "#FFFFFF"}"/>
            <circle cx="106" cy="268" r="20" fill="${isStep ? "#8D5524" : "#FFFFFF"}"/>
            <path d="M494 296V564"/>
            <path d="M494 456C526 444 532 418 512 414C498 410 490 434 494 456Z" fill="${isStep ? "#8CE0C5" : "#FFFFFF"}"/>
            <circle cx="494" cy="268" r="20" fill="${isStep ? "#8D5524" : "#FFFFFF"}"/>
          </g>
          <!-- Minimal Anna anchors ONLY: twin braid ribbons, neck, cape clasp (NO cape/skirt outline!) -->
          <g stroke="#1F2937" stroke-width="4" stroke-linecap="round" stroke-linejoin="round">
            <path d="M250 226C236 254 236 280 246 302"/>
            <path d="M350 226C364 254 364 280 354 302"/>
            <path d="M292 246V268M308 246V268"/>
          </g>
        `;
      },
      frontAnchors(isStep) {
        return `
          <g stroke="#1F2937" stroke-width="4.2" stroke-linecap="round" stroke-linejoin="round">
            <circle cx="300" cy="196" r="50" fill="${isStep ? "#FFE8D6" : "#FFFFFF"}"/>
            <path d="M254 184C266 150 286 142 300 156C314 142 334 150 346 184" fill="none"/>
            <circle cx="282" cy="200" r="4.5" fill="#1F2937" stroke="none"/>
            <circle cx="318" cy="200" r="4.5" fill="#1F2937" stroke="none"/>
            <circle cx="270" cy="212" r="2" fill="#D97742" stroke="none"/>
            <circle cx="330" cy="212" r="2" fill="#D97742" stroke="none"/>
            <path d="M286 220C294 229 306 229 314 220" stroke-width="3.2" fill="none"/>
            <!-- Tiny gold cape clasp -->
            <circle cx="300" cy="280" r="8" fill="#FFD13B" stroke-width="3"/>
          </g>
        `;
      },
      partnerSvg: `
        <!-- Daddy's mini fingerprint sunflower in bottom-right corner -->
        <g transform="translate(496, 464) scale(0.5)">
          <path d="M60 88V200" stroke="#1F2937" stroke-width="6" stroke-linecap="round"/>
          <ellipse cx="60" cy="36" rx="16" ry="22" fill="#FFD13B" fill-opacity="0.9"/>
          <ellipse cx="96" cy="64" rx="16" ry="22" transform="rotate(72 96 64)" fill="#FF8A3D" fill-opacity="0.88"/>
          <ellipse cx="82" cy="106" rx="16" ry="22" transform="rotate(144 82 106)" fill="#FFD13B" fill-opacity="0.9"/>
          <ellipse cx="38" cy="106" rx="16" ry="22" transform="rotate(-144 38 106)" fill="#FF8A3D" fill-opacity="0.88"/>
          <ellipse cx="24" cy="64" rx="16" ry="22" transform="rotate(-72 24 64)" fill="#FFD13B" fill-opacity="0.9"/>
          <circle cx="60" cy="74" r="18" fill="#8D5524" stroke="#1F2937" stroke-width="5"/>
        </g>
        <text x="480" y="588" font-size="13" font-weight="700" fill="#9CA3AF">爸爸按的小花</text>
      `,
    }),
  ];

  return SHEETS;
})();
