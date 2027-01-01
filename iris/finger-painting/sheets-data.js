/**
 * Iris 的 8 页 A4 手指画魔法画纸数据与矢量插画生成器
 * 所有画布统一采用 viewBox="0 0 600 660"：
 * - mode === "template"：粗黑线简笔画底稿 + 浅灰虚线手指印提示圈（超大留白，适合 3 岁+ 小朋友按指纹）
 * - mode === "example" ：彩色完成示例小图（清晰示范手指印按在哪里、按出什么形象）
 */
window.IRIS_FINGER_SHEETS = (function () {
  "use strict";

  function fp(x, y, rx, ry, rot, color, opacity) {
    return { x, y, rx: rx || 22, ry: ry || 28, rot: rot || 0, color, opacity: opacity || 0.88 };
  }

  function renderFingerprints(prints, mode) {
    return prints
      .map((p) => {
        const tf = p.rot ? ` transform="rotate(${p.rot} ${p.x} ${p.y})"` : "";
        if (mode === "example") {
          const hx = p.x - p.rx * 0.28;
          const hy = p.y - p.ry * 0.28;
          return `
            <g${tf}>
              <ellipse cx="${p.x}" cy="${p.y}" rx="${p.rx}" ry="${p.ry}" fill="${p.color}" fill-opacity="${p.opacity}" stroke="${p.color}" stroke-width="1.5" stroke-opacity="0.35"/>
              <ellipse cx="${hx.toFixed(1)}" cy="${hy.toFixed(1)}" rx="${(p.rx * 0.28).toFixed(1)}" ry="${(p.ry * 0.22).toFixed(1)}" fill="#FFFFFF" fill-opacity="0.36"/>
            </g>
          `;
        }
        return `<ellipse cx="${p.x}" cy="${p.y}" rx="${p.rx}" ry="${p.ry}"${tf} fill="none" stroke="#B7C0CC" stroke-width="2.5" stroke-dasharray="7 6"/>`;
      })
      .join("");
  }

  const SHEETS = [
    {
      id: "giraffe",
      num: "01",
      title: "长颈鹿",
      enTitle: "Giraffe",
      prompt: "用黄色、橙色和咖啡色小手指，给长颈鹿按上可爱的斑点，再点亮暖暖的太阳！",
      daddyTip: "可以让 Iris 先用食指蘸橙色或咖啡色，数着“1、2、3…”沿着长颈鹿长长的脖子往下按斑点，最后用亮黄色给右上角的小太阳按出光芒！",
      themeBg: "#FFF9E8",
      themeBorder: "#F5DFAA",
      accent: "#E68A1E",
      colors: [
        { name: "明黄", hex: "#FFD13B" },
        { name: "橘橙", hex: "#FF8A3D" },
        { name: "咖啡", hex: "#8D5524" }
      ],
      prints: [
        // Neck spots
        fp(258, 224, 18, 22, -10, "#FF8A3D"),
        fp(274, 286, 19, 23, 8, "#8D5524"),
        fp(260, 350, 20, 24, -6, "#FFD13B"),
        // Body spots
        fp(275, 428, 23, 27, -12, "#8D5524"),
        fp(340, 412, 24, 28, 10, "#FF8A3D"),
        fp(405, 430, 23, 27, -8, "#FFD13B"),
        fp(322, 480, 22, 25, 14, "#FFD13B"),
        fp(385, 484, 22, 25, -10, "#8D5524"),
        fp(446, 466, 20, 24, 12, "#FF8A3D"),
        // Sun rays
        fp(488, 60, 15, 21, 0, "#FFD13B"),
        fp(542, 82, 15, 21, 45, "#FF8A3D"),
        fp(562, 134, 15, 21, 90, "#FFD13B"),
        fp(540, 186, 15, 21, 135, "#FF8A3D"),
        fp(488, 206, 15, 21, 180, "#FFD13B"),
        fp(436, 184, 15, 21, -135, "#FF8A3D"),
        fp(416, 134, 15, 21, -90, "#FFD13B"),
        fp(438, 82, 15, 21, -45, "#FF8A3D")
      ],
      renderSvg(mode) {
        const isEx = mode === "example";
        return `
          <svg viewBox="0 0 600 660" fill="none" xmlns="http://www.w3.org/2000/svg">
            ${isEx ? `<rect width="600" height="660" fill="#FFFDF4"/>` : ""}
            <!-- Ground hill -->
            <path d="M24 612C150 578 440 578 576 612" stroke="#1F2937" stroke-width="4.5" stroke-linecap="round" fill="${isEx ? "#DFF5D8" : "none"}"/>
            <!-- Sun center -->
            <circle cx="488" cy="134" r="36" fill="${isEx ? "#FFE066" : "#FFFFFF"}" stroke="#1F2937" stroke-width="4.5"/>
            <circle cx="477" cy="128" r="3.5" fill="#1F2937"/>
            <circle cx="499" cy="128" r="3.5" fill="#1F2937"/>
            <path d="M478 142C483 148 493 148 498 142" stroke="#1F2937" stroke-width="3.5" stroke-linecap="round"/>

            <!-- Giraffe body fill (in example mode) -->
            <g stroke="#1F2937" stroke-width="4.8" stroke-linecap="round" stroke-linejoin="round">
              <!-- Ossicones (horns) -->
              <path d="M232 98L222 66"/>
              <circle cx="220" cy="58" r="10" fill="${isEx ? "#8D5524" : "#FFFFFF"}"/>
              <path d="M266 96L274 64"/>
              <circle cx="276" cy="56" r="10" fill="${isEx ? "#8D5524" : "#FFFFFF"}"/>
              <!-- Ears -->
              <path d="M206 116C180 102 168 122 186 138C194 144 205 140 212 134" fill="${isEx ? "#FFF1B8" : "#FFFFFF"}"/>
              <path d="M292 116C318 102 330 122 312 138C304 144 293 140 286 134" fill="${isEx ? "#FFF1B8" : "#FFFFFF"}"/>
              <!-- Tail -->
              <path d="M476 446C514 452 528 486 520 518" fill="none"/>
              <path d="M510 514C506 532 526 540 532 522C536 510 522 504 510 514Z" fill="${isEx ? "#8D5524" : "#FFFFFF"}"/>
              <!-- Back legs -->
              <path d="M254 516L250 604" stroke-width="5.5"/>
              <path d="M284 522L282 604" stroke-width="5.5"/>
              <path d="M412 520L412 604" stroke-width="5.5"/>
              <path d="M446 512L450 604" stroke-width="5.5"/>
              <!-- Main neck + body silhouette -->
              <path d="M214 168C218 242 222 334 222 418C222 490 250 532 346 532C442 532 486 492 486 436C486 382 440 356 364 358C332 359 312 356 304 344C294 282 292 214 292 168" fill="${isEx ? "#FFF3C4" : "#FFFFFF"}"/>
              <!-- Head -->
              <path d="M204 142C204 102 228 88 252 88C280 88 302 104 302 142C302 174 280 194 248 194C216 194 204 174 204 142Z" fill="${isEx ? "#FFF3C4" : "#FFFFFF"}"/>
              <!-- Cute snout -->
              <ellipse cx="232" cy="166" rx="36" ry="24" fill="${isEx ? "#FFE3A3" : "#FFFFFF"}"/>
              <!-- Eyes -->
              <circle cx="232" cy="126" r="5" fill="#1F2937" stroke="none"/>
              <circle cx="272" cy="126" r="5" fill="#1F2937" stroke="none"/>
              <!-- Nostrils & smile -->
              <circle cx="220" cy="161" r="2.8" fill="#1F2937" stroke="none"/>
              <circle cx="244" cy="161" r="2.8" fill="#1F2937" stroke="none"/>
              <path d="M218 175C226 183 238 183 246 175" stroke-width="3.5" fill="none"/>
            </g>

            <!-- Fingerprint guides or colorful prints -->
            ${renderFingerprints(this.prints, mode)}
          </svg>
        `;
      }
    },

    {
      id: "flamingo",
      num: "02",
      title: "火烈鸟",
      enTitle: "Flamingo",
      prompt: "用粉红色和玫红色按出蓬松的羽毛，再用天蓝色给小池塘点出亮晶晶的水波！",
      daddyTip: "火烈鸟单脚站立的样子最可爱！可以让 Iris 先给大翅膀按满粉红、玫红小指纹，再换天蓝色在下方水面按出波纹泡泡。",
      themeBg: "#FFF0F6",
      themeBorder: "#F7C8DC",
      accent: "#E04882",
      colors: [
        { name: "粉红", hex: "#FF85B3" },
        { name: "玫红", hex: "#E83E8C" },
        { name: "天蓝", hex: "#5BC0EB" }
      ],
      prints: [
        // Wing feathers
        fp(258, 326, 23, 28, -22, "#FF85B3"),
        fp(312, 316, 24, 29, -10, "#E83E8C"),
        fp(368, 324, 24, 29, 8, "#FF85B3"),
        fp(422, 344, 22, 27, 22, "#E83E8C"),
        fp(272, 382, 23, 28, -16, "#E83E8C"),
        fp(328, 378, 25, 29, 0, "#FF85B3"),
        fp(384, 382, 24, 28, 12, "#E83E8C"),
        fp(436, 396, 21, 25, 28, "#FF85B3"),
        fp(314, 430, 22, 25, -8, "#FF85B3"),
        fp(372, 432, 22, 25, 10, "#E83E8C"),
        // Water ripples
        fp(120, 588, 25, 16, 0, "#5BC0EB"),
        fp(205, 606, 25, 16, 0, "#5BC0EB"),
        fp(300, 594, 25, 16, 0, "#5BC0EB"),
        fp(395, 608, 25, 16, 0, "#5BC0EB"),
        fp(484, 588, 25, 16, 0, "#5BC0EB")
      ],
      renderSvg(mode) {
        const isEx = mode === "example";
        return `
          <svg viewBox="0 0 600 660" fill="none" xmlns="http://www.w3.org/2000/svg">
            ${isEx ? `<rect width="600" height="660" fill="#FFF8FB"/>` : ""}
            <!-- Water surface -->
            <path d="M34 558C90 544 150 572 214 558C278 544 334 572 398 558C462 544 516 570 568 556" stroke="#1F2937" stroke-width="4.2" stroke-linecap="round"/>

            <g stroke="#1F2937" stroke-width="4.8" stroke-linecap="round" stroke-linejoin="round">
              <!-- Standing leg -->
              <path d="M332 454L332 586"/>
              <!-- Bent tucked leg -->
              <path d="M352 454L394 504L334 522"/>
              <!-- Long S-neck + Body -->
              <path d="M242 296C222 254 218 190 244 148C268 108 242 66 202 74C172 80 156 104 162 128C168 150 198 150 206 132C212 118 228 118 224 140C214 186 190 242 204 314C212 362 232 458 346 458C446 458 492 406 492 356C492 304 426 270 330 276C284 278 256 286 242 296Z" fill="${isEx ? "#FFD6E7" : "#FFFFFF"}"/>
              <!-- Cute curved beak -->
              <path d="M162 112C136 112 120 128 122 152C123 160 132 162 138 152C144 140 154 134 166 134" fill="${isEx ? "#3D2C2E" : "#FFFFFF"}"/>
              <!-- Eye & blush -->
              <circle cx="188" cy="108" r="5" fill="#1F2937" stroke="none"/>
              <path d="M178 122C184 126 192 126 196 122" stroke-width="3" fill="none"/>
              <!-- Tail feather tip -->
              <path d="M482 332C510 334 528 352 536 376C514 382 496 382 480 374" fill="${isEx ? "#FFC2DC" : "#FFFFFF"}"/>
            </g>

            ${renderFingerprints(this.prints, mode)}
          </svg>
        `;
      }
    },

    {
      id: "birds",
      num: "03",
      title: "枝头小鸟",
      enTitle: "Little Birds",
      prompt: "把手指按在树枝上的圆圈里，变出圆滚滚的彩色小鸟，再按满翠绿的树叶！",
      daddyTip: "小鸟的尖嘴巴、小眼睛和小爪子爸爸已经先画好啦！Iris 每按下一个彩色指纹，就会立刻变出一只圆滚滚的彩色小鸟，超有成就感！",
      themeBg: "#EFFAF3",
      themeBorder: "#C5E9D2",
      accent: "#2E9B63",
      colors: [
        { name: "天蓝", hex: "#4DA6FF" },
        { name: "明黄", hex: "#FFD13B" },
        { name: "红色", hex: "#FF5A5F" },
        { name: "翠绿", hex: "#4CAF50" }
      ],
      prints: [
        // 5 chubby birds along the branches
        fp(130, 294, 30, 24, -8, "#4DA6FF"),
        fp(258, 268, 30, 24, 6, "#FFD13B"),
        fp(392, 264, 30, 24, -6, "#FF5A5F"),
        fp(492, 292, 28, 23, 8, "#4DA6FF"),
        fp(312, 434, 30, 24, -4, "#FF8A3D"),
        // Green leaves
        fp(64, 204, 18, 24, -30, "#4CAF50"),
        fp(184, 174, 18, 24, 24, "#4CAF50"),
        fp(322, 166, 18, 24, -22, "#4CAF50"),
        fp(458, 180, 18, 24, 32, "#4CAF50"),
        fp(554, 228, 18, 24, 42, "#4CAF50"),
        fp(162, 486, 18, 24, -40, "#4CAF50"),
        fp(446, 472, 18, 24, 36, "#4CAF50"),
        fp(226, 536, 18, 24, -18, "#4CAF50")
      ],
      renderSvg(mode) {
        const isEx = mode === "example";
        return `
          <svg viewBox="0 0 600 660" fill="none" xmlns="http://www.w3.org/2000/svg">
            ${isEx ? `<rect width="600" height="660" fill="#F8FDF9"/>` : ""}
            <!-- Clouds -->
            <path d="M74 96C62 96 54 86 58 76C62 66 74 62 84 68C90 54 114 54 122 68C134 66 144 76 142 88C140 96 130 96 122 96H74Z" stroke="#1F2937" stroke-width="3.6" fill="#FFFFFF"/>
            <path d="M442 88C432 88 424 78 428 68C432 58 444 54 454 60C462 46 486 46 494 60C506 58 516 68 514 80C512 88 502 88 494 88H442Z" stroke="#1F2937" stroke-width="3.6" fill="#FFFFFF"/>

            <!-- Main sweeping branches -->
            <g stroke="#1F2937" stroke-width="5.5" stroke-linecap="round" stroke-linejoin="round">
              <path d="M24 348C148 312 374 294 574 344"/>
              <path d="M26 364C152 328 372 310 572 356" stroke-width="4"/>
              <!-- Lower branch -->
              <path d="M114 522C232 478 368 468 494 510"/>
              <!-- Twigs for leaves -->
              <path d="M70 338L66 228" stroke-width="3.8"/>
              <path d="M198 310L186 198" stroke-width="3.8"/>
              <path d="M332 302L324 190" stroke-width="3.8"/>
              <path d="M442 314L456 204" stroke-width="3.8"/>
              <path d="M538 336L550 252" stroke-width="3.8"/>
              <path d="M204 494L174 504" stroke-width="3.8"/>
              <path d="M416 488L438 482" stroke-width="3.8"/>
              <path d="M260 486L236 520" stroke-width="3.8"/>
            </g>

            <!-- Fingerprints (rendered beneath beaks/eyes/feet so birds look alive in example mode) -->
            ${renderFingerprints(this.prints, mode)}

            <!-- Little beaks, eyes, tails & feet for all 5 birds -->
            <g stroke="#1F2937" stroke-width="3.8" stroke-linecap="round" stroke-linejoin="round">
              <!-- Bird 1 -->
              <path d="M124 318L124 334M136 318L136 332"/>
              <path d="M160 288L174 294L160 300Z" fill="#FF9F1C"/>
              <circle cx="146" cy="288" r="3.2" fill="#1F2937" stroke="none"/>
              <path d="M100 296L82 288M100 302L84 306"/>

              <!-- Bird 2 -->
              <path d="M252 292L252 308M264 292L264 307"/>
              <path d="M288 262L302 268L288 274Z" fill="#FF9F1C"/>
              <circle cx="274" cy="262" r="3.2" fill="#1F2937" stroke="none"/>
              <path d="M228 268L210 262M228 274L212 278"/>

              <!-- Bird 3 (facing left to chat with Bird 2!) -->
              <path d="M386 288L386 306M398 288L398 308"/>
              <path d="M362 258L348 264L362 270Z" fill="#FF9F1C"/>
              <circle cx="376" cy="258" r="3.2" fill="#1F2937" stroke="none"/>
              <path d="M422 264L440 256M422 270L438 274"/>

              <!-- Bird 4 -->
              <path d="M486 315L486 330M498 315L498 332"/>
              <path d="M464 286L450 292L464 298Z" fill="#FF9F1C"/>
              <circle cx="478" cy="286" r="3.2" fill="#1F2937" stroke="none"/>
              <path d="M520 294L536 288M520 300L534 304"/>

              <!-- Bird 5 (lower branch) -->
              <path d="M306 458L306 476M318 458L318 476"/>
              <path d="M342 428L356 434L342 440Z" fill="#FF9F1C"/>
              <circle cx="328" cy="428" r="3.2" fill="#1F2937" stroke="none"/>
              <path d="M282 434L264 426M282 440L266 444"/>
            </g>
          </svg>
        `;
      }
    },

    {
      id: "elephant",
      num: "04",
      title: "大象",
      enTitle: "Elephant",
      prompt: "给大象的大耳朵按上灰蓝指纹，再用五彩颜料按出鼻子喷出的彩虹水泡泡！",
      daddyTip: "大象鼻子喷泡泡超好玩！问问 Iris：“大象喷出来的泡泡是什么颜色、什么味道的？”鼓励她换不同的颜色把天空按满泡泡。",
      themeBg: "#EDF6FF",
      themeBorder: "#C5DFF9",
      accent: "#3B82F6",
      colors: [
        { name: "浅灰", hex: "#9AA5B1" },
        { name: "天蓝", hex: "#4DA6FF" },
        { name: "粉红", hex: "#FF7EB3" },
        { name: "明黄", hex: "#FFD13B" },
        { name: "浅紫", hex: "#A78BFA" }
      ],
      prints: [
        // Ear & tummy prints
        fp(312, 344, 24, 30, -8, "#9AA5B1"),
        fp(358, 396, 24, 28, 10, "#9AA5B1"),
        fp(446, 424, 25, 29, 0, "#9AA5B1"),
        fp(418, 476, 23, 27, -10, "#4DA6FF"),
        // Rainbow water bubbles spraying from trunk
        fp(152, 244, 20, 22, -12, "#4DA6FF"),
        fp(118, 186, 22, 24, 8, "#FF7EB3"),
        fp(188, 174, 23, 25, -10, "#FFD13B"),
        fp(256, 198, 21, 23, 14, "#A78BFA"),
        fp(146, 110, 24, 26, -6, "#4DA6FF"),
        fp(226, 102, 25, 27, 10, "#FF7EB3"),
        fp(308, 128, 23, 25, -14, "#FFD13B"),
        fp(378, 168, 21, 23, 12, "#4DA6FF"),
        fp(296, 60, 20, 22, 6, "#A78BFA"),
        fp(382, 86, 22, 24, -8, "#FF7EB3")
      ],
      renderSvg(mode) {
        const isEx = mode === "example";
        return `
          <svg viewBox="0 0 600 660" fill="none" xmlns="http://www.w3.org/2000/svg">
            ${isEx ? `<rect width="600" height="660" fill="#F6FAFF"/>` : ""}
            <!-- Ground -->
            <path d="M40 602H560" stroke="#1F2937" stroke-width="4.2" stroke-linecap="round"/>
            <!-- Spray splash lines -->
            <path d="M168 292L156 274M188 286L194 266M148 308L128 302" stroke="#1F2937" stroke-width="3.6" stroke-linecap="round"/>

            <g stroke="#1F2937" stroke-width="4.8" stroke-linecap="round" stroke-linejoin="round">
              <!-- Tail -->
              <path d="M518 456C548 462 558 490 546 516"/>
              <path d="M540 512L554 522" stroke-width="4"/>
              <!-- Body + Legs -->
              <path d="M262 528L262 598H318L318 548H418L418 598H474L474 524C506 508 524 472 524 426C524 352 468 312 390 312C350 312 326 322 308 334" fill="${isEx ? "#DCE4EC" : "#FFFFFF"}"/>
              <!-- Head + Raised Trunk -->
              <path d="M314 316C296 292 254 294 226 326C204 352 198 378 188 376C174 374 176 340 192 316C198 306 184 292 170 302C138 326 132 384 160 412C186 438 226 426 244 402C246 462 256 510 262 528" fill="${isEx ? "#DCE4EC" : "#FFFFFF"}"/>
              <!-- Big lovable ear -->
              <path d="M302 316C348 292 406 320 406 384C406 438 364 468 322 454C294 444 282 414 286 376" fill="${isEx ? "#E8EEF5" : "#FFFFFF"}"/>
              <!-- Happy eye & smile -->
              <circle cx="248" cy="364" r="5.2" fill="#1F2937" stroke="none"/>
              <path d="M224 404C236 414 252 414 260 404" stroke-width="3.6" fill="none"/>
              <!-- Cute toenails -->
              <path d="M276 598C276 588 288 588 288 598M296 598C296 588 308 588 308 598" stroke-width="3.2"/>
              <path d="M432 598C432 588 444 588 444 598M452 598C452 588 464 588 464 598" stroke-width="3.2"/>
            </g>

            ${renderFingerprints(this.prints, mode)}
          </svg>
        `;
      }
    },

    {
      id: "candy-jar",
      num: "05",
      title: "糖果罐子",
      enTitle: "Candy Jar",
      prompt: "把红、黄、绿、紫、橙五彩手指印按进透明玻璃罐，装满一罐甜甜的彩虹糖果！",
      daddyTip: "这是一个特别棒的颜色分类与数数游戏！可以和 Iris 约定：“放 3 颗草莓红糖果、3 颗柠檬黄糖果、3 颗葡萄紫糖果…”",
      themeBg: "#FFF3F0",
      themeBorder: "#F7CEC5",
      accent: "#EF5B5B",
      colors: [
        { name: "红色", hex: "#FF5A5F" },
        { name: "明黄", hex: "#FFD13B" },
        { name: "翠绿", hex: "#4CAF50" },
        { name: "紫色", hex: "#9B6BFF" },
        { name: "橘橙", hex: "#FF8A3D" }
      ],
      prints: [
        // Row 1 (bottom)
        fp(184, 540, 26, 26, -10, "#FF5A5F"),
        fp(262, 546, 26, 26, 8, "#FFD13B"),
        fp(340, 546, 26, 26, -6, "#4CAF50"),
        fp(416, 540, 26, 26, 12, "#9B6BFF"),
        // Row 2
        fp(172, 464, 26, 26, 14, "#FF8A3D"),
        fp(248, 468, 26, 26, -8, "#9B6BFF"),
        fp(326, 466, 26, 26, 6, "#FF5A5F"),
        fp(404, 464, 26, 26, -12, "#FFD13B"),
        // Row 3
        fp(192, 388, 26, 26, -6, "#4CAF50"),
        fp(274, 388, 26, 26, 10, "#FF8A3D"),
        fp(354, 390, 26, 26, -10, "#9B6BFF"),
        fp(426, 386, 24, 24, 8, "#FF5A5F"),
        // Row 4 (top inside jar)
        fp(224, 314, 25, 25, 8, "#FFD13B"),
        fp(302, 312, 25, 25, -8, "#4CAF50"),
        fp(380, 314, 25, 25, 10, "#FF8A3D")
      ],
      renderSvg(mode) {
        const isEx = mode === "example";
        return `
          <svg viewBox="0 0 600 660" fill="none" xmlns="http://www.w3.org/2000/svg">
            ${isEx ? `<rect width="600" height="660" fill="#FFF9F7"/>` : ""}
            <!-- Table line -->
            <path d="M54 606H546" stroke="#1F2937" stroke-width="4.2" stroke-linecap="round"/>

            <!-- Glass jar -->
            <g stroke="#1F2937" stroke-width="5" stroke-linecap="round" stroke-linejoin="round">
              <!-- Lid knob -->
              <circle cx="300" cy="76" r="24" fill="${isEx ? "#FFE3A3" : "#FFFFFF"}"/>
              <!-- Lid dome -->
              <path d="M186 150C186 112 224 98 300 98C376 98 414 112 414 150Z" fill="${isEx ? "#FFD1DC" : "#FFFFFF"}"/>
              <!-- Jar neck -->
              <rect x="196" y="150" width="208" height="44" rx="14" fill="${isEx ? "#FFFFFF" : "#FFFFFF"}"/>
              <!-- Jar body -->
              <path d="M204 194C138 220 118 282 118 390C118 524 148 598 300 598C452 598 482 524 482 390C482 282 462 220 396 194Z" fill="${isEx ? "#FFFFFF" : "#FFFFFF"}"/>
              <!-- Ribbon & bow on neck -->
              <path d="M196 172H404" stroke-width="6"/>
              <path d="M300 172C274 150 246 156 248 176C250 194 276 192 300 172Z" fill="${isEx ? "#FF7EB3" : "#FFFFFF"}"/>
              <path d="M300 172C326 150 354 156 352 176C350 194 324 192 300 172Z" fill="${isEx ? "#FF7EB3" : "#FFFFFF"}"/>
              <path d="M294 182L272 224M306 182L328 224" stroke-width="4.2"/>
              <!-- Glass shine lines -->
              <path d="M150 294C142 330 140 374 144 414" stroke="#9CA3AF" stroke-width="4"/>
              <path d="M148 440C150 454 152 464 155 474" stroke="#9CA3AF" stroke-width="4"/>
            </g>

            ${renderFingerprints(this.prints, mode)}
          </svg>
        `;
      }
    },

    {
      id: "mouse-postman",
      num: "06",
      title: "老鼠邮差",
      enTitle: "Mouse Postman",
      prompt: "给小老鼠邮差按上耳朵和圆肚子，再按出五彩的气球和信封上的魔法邮票！",
      daddyTip: "可以让 Iris 给小老鼠当“小小邮递员”：每按一个彩色气球或邮票，就说一句“这封信要寄给谁呀？”（妈妈、奶奶、小熊…）",
      themeBg: "#F4F1FF",
      themeBorder: "#D9CEFB",
      accent: "#7C5CE6",
      colors: [
        { name: "咖啡", hex: "#A67C52" },
        { name: "浅灰", hex: "#9AA5B1" },
        { name: "红色", hex: "#FF5A5F" },
        { name: "天蓝", hex: "#4DA6FF" },
        { name: "明黄", hex: "#FFD13B" }
      ],
      prints: [
        // Mouse ears & tummy
        fp(172, 344, 24, 24, -10, "#A67C52"),
        fp(258, 344, 24, 24, 10, "#A67C52"),
        fp(216, 488, 28, 32, 0, "#9AA5B1"),
        // 5 Floating Balloons (clean fan arc with zero crossing strings)
        fp(276, 134, 27, 33, -16, "#FF5A5F"),
        fp(346, 98, 27, 33, -6, "#FFD13B"),
        fp(420, 98, 27, 33, 6, "#4DA6FF"),
        fp(488, 136, 27, 33, 16, "#4CAF50"),
        fp(528, 206, 26, 32, 24, "#9B6BFF"),
        // Envelope postage stamps (neatly placed in lower-right clear space)
        fp(500, 458, 18, 20, 0, "#FF5A5F"),
        fp(500, 562, 18, 20, 0, "#4DA6FF")
      ],
      renderSvg(mode) {
        const isEx = mode === "example";
        return `
          <svg viewBox="0 0 600 660" fill="none" xmlns="http://www.w3.org/2000/svg">
            ${isEx ? `<rect width="600" height="660" fill="#FAF8FF"/>` : ""}
            <!-- Ground -->
            <path d="M36 608H564" stroke="#1F2937" stroke-width="4.2" stroke-linecap="round"/>

            <!-- Balloon strings converging to mouse hand -->
            <g stroke="#1F2937" stroke-width="3.2" stroke-linecap="round">
              <path d="M282 166C296 248 302 332 298 416"/>
              <path d="M348 130C342 230 322 328 298 416"/>
              <path d="M416 130C384 234 344 330 298 416"/>
              <path d="M478 166C430 256 362 340 298 416"/>
              <path d="M510 232C448 304 374 364 298 416"/>
            </g>

            <!-- Cute Mouse Postman -->
            <g stroke="#1F2937" stroke-width="4.6" stroke-linecap="round" stroke-linejoin="round">
              <!-- Curly tail -->
              <path d="M138 548C94 554 70 524 84 494C96 470 120 478 114 498" fill="none"/>
              <!-- Big round ears -->
              <circle cx="170" cy="344" r="36" fill="${isEx ? "#E8D5C4" : "#FFFFFF"}"/>
              <circle cx="260" cy="344" r="36" fill="${isEx ? "#E8D5C4" : "#FFFFFF"}"/>
              <!-- Postman cap -->
              <path d="M182 346C186 312 246 312 250 346Z" fill="${isEx ? "#4DA6FF" : "#FFFFFF"}"/>
              <path d="M174 346H264" stroke-width="5"/>
              <!-- Body -->
              <path d="M150 486C150 434 176 410 216 410C256 410 282 434 282 486C282 548 258 584 216 584C174 584 150 548 150 486Z" fill="${isEx ? "#E5E7EB" : "#FFFFFF"}"/>
              <!-- Head -->
              <ellipse cx="216" cy="390" rx="54" ry="44" fill="${isEx ? "#E5E7EB" : "#FFFFFF"}"/>
              <!-- Eyes, nose, whiskers -->
              <circle cx="198" cy="382" r="4.5" fill="#1F2937" stroke="none"/>
              <circle cx="234" cy="382" r="4.5" fill="#1F2937" stroke="none"/>
              <circle cx="216" cy="398" r="6" fill="#FF7EB3"/>
              <path d="M204 410C210 416 222 416 228 410" stroke-width="3.2" fill="none"/>
              <path d="M150 392H178M152 406H180M254 392H282M252 406H280" stroke-width="2.8"/>
              <!-- Right arm holding balloon strings -->
              <path d="M270 452C290 444 302 432 298 416"/>
              <!-- Feet -->
              <ellipse cx="186" cy="596" rx="22" ry="11" fill="${isEx ? "#D1D5DB" : "#FFFFFF"}"/>
              <ellipse cx="246" cy="596" rx="22" ry="11" fill="${isEx ? "#D1D5DB" : "#FFFFFF"}"/>
            </g>

            <!-- Two cute envelopes on the right -->
            <g stroke="#1F2937" stroke-width="4.2" stroke-linecap="round" stroke-linejoin="round">
              <!-- Envelope 1 -->
              <rect x="372" y="396" width="164" height="92" rx="12" fill="#FFFFFF"/>
              <path d="M376 404L448 452L532 404"/>
              <path d="M394 468H446M394 452H426" stroke-width="3.2"/>
              <!-- Envelope 2 -->
              <rect x="372" y="500" width="164" height="92" rx="12" fill="#FFFFFF"/>
              <path d="M376 508L448 556L532 508"/>
              <path d="M394 572H446M394 556H426" stroke-width="3.2"/>
            </g>

            ${renderFingerprints(this.prints, mode)}
          </svg>
        `;
      }
    },

    {
      id: "elsa",
      num: "07",
      title: "艾莎",
      enTitle: "Elsa",
      prompt: "用冰蓝、淡紫和银白手指印，在艾莎的魔法手心变出闪亮雪花，装点冰雪公主裙！",
      daddyTip: "可以一边按雪花一边哼《Let It Go》！如果家里没有银白色颜料，用淡蓝或水稀释一点浅蓝，按出来也是晶莹剔透的冰雪魔法哦。",
      themeBg: "#EDF8FF",
      themeBorder: "#BFE4FA",
      accent: "#2998D5",
      colors: [
        { name: "冰蓝", hex: "#67D4F5" },
        { name: "淡紫", hex: "#B8A1FF" },
        { name: "天蓝", hex: "#3B82F6" },
        { name: "银白", hex: "#CBD5E1" }
      ],
      prints: [
        // Swirling snowflakes around magic hands
        fp(102, 236, 22, 22, 0, "#67D4F5"),
        fp(144, 152, 20, 20, 0, "#B8A1FF"),
        fp(214, 102, 18, 18, 0, "#CBD5E1"),
        fp(496, 236, 22, 22, 0, "#67D4F5"),
        fp(454, 152, 20, 20, 0, "#3B82F6"),
        fp(386, 102, 18, 18, 0, "#B8A1FF"),
        fp(126, 336, 20, 20, 0, "#3B82F6"),
        fp(474, 336, 20, 20, 0, "#CBD5E1"),
        // Gown sparkles
        fp(262, 434, 21, 25, -10, "#67D4F5"),
        fp(338, 434, 21, 25, 10, "#B8A1FF"),
        fp(226, 510, 22, 26, -12, "#3B82F6"),
        fp(300, 498, 22, 26, 0, "#67D4F5"),
        fp(374, 510, 22, 26, 12, "#B8A1FF"),
        fp(204, 574, 21, 24, -8, "#67D4F5"),
        fp(274, 574, 21, 24, 4, "#CBD5E1"),
        fp(346, 574, 21, 24, -4, "#3B82F6"),
        fp(408, 572, 20, 24, 10, "#67D4F5")
      ],
      renderSvg(mode) {
        const isEx = mode === "example";
        return `
          <svg viewBox="0 0 600 660" fill="none" xmlns="http://www.w3.org/2000/svg">
            ${isEx ? `<rect width="600" height="660" fill="#F4FBFF"/>` : ""}
            <!-- Magic swirl dotted arcs -->
            <path d="M168 308C124 276 112 204 166 142" stroke="#93C5FD" stroke-width="3" stroke-dasharray="6 8" stroke-linecap="round"/>
            <path d="M432 308C476 276 488 204 434 142" stroke="#93C5FD" stroke-width="3" stroke-dasharray="6 8" stroke-linecap="round"/>

            <g stroke="#1F2937" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round">
              <!-- Long flowing side braid -->
              <path d="M352 214C376 238 380 264 364 286C382 306 376 334 358 352C372 372 364 398 348 412C338 398 334 374 344 354C330 334 334 306 346 286C334 268 336 242 352 214Z" fill="${isEx ? "#FFF2B2" : "#FFFFFF"}"/>
              <!-- Tiara -->
              <path d="M262 128L276 96L300 114L324 96L338 128Z" fill="${isEx ? "#BAE6FD" : "#FFFFFF"}"/>
              <!-- Hair back -->
              <path d="M236 184C234 128 264 110 300 110C336 110 366 128 364 184" fill="${isEx ? "#FFF2B2" : "#FFFFFF"}"/>
              <!-- Flowing ice cape behind dress -->
              <path d="M250 282C190 366 146 476 136 592C194 610 406 610 464 592C454 476 410 366 350 282" fill="${isEx ? "#E0F2FE" : "#FFFFFF"}"/>
              <!-- Outstretched magic arms -->
              <path d="M256 292C222 306 196 306 172 292"/>
              <path d="M344 292C378 306 404 306 428 292"/>
              <!-- Princess bodice & wide skirt -->
              <path d="M258 278H342L334 354C386 416 426 510 434 606H166C174 510 214 416 266 354L258 278Z" fill="${isEx ? "#CFEFFF" : "#FFFFFF"}"/>
              <path d="M266 354H334" stroke-width="3.6"/>
              <!-- Neck -->
              <path d="M288 254V278M312 254V278"/>
              <!-- Kawaii Head -->
              <circle cx="300" cy="196" r="58" fill="${isEx ? "#FFE8D6" : "#FFFFFF"}"/>
              <!-- Swept bangs -->
              <path d="M244 184C266 154 316 144 356 178C346 134 318 118 294 118C262 118 242 146 244 184Z" fill="${isEx ? "#FFF2B2" : "#FFFFFF"}"/>
              <!-- Eyes & smile -->
              <circle cx="280" cy="202" r="5" fill="#1F2937" stroke="none"/>
              <circle cx="320" cy="202" r="5" fill="#1F2937" stroke="none"/>
              <path d="M288 224C295 232 305 232 312 224" stroke-width="3.4" fill="none"/>
            </g>

            ${renderFingerprints(this.prints, mode)}
          </svg>
        `;
      }
    },

    {
      id: "anna",
      num: "08",
      title: "安娜",
      enTitle: "Anna",
      prompt: "用暖橙、金黄按出盛开的向日葵，再用玫红和翠绿给安娜的披风按上美丽花纹！",
      daddyTip: "安娜特别喜欢温暖的花朵！可以让 Iris 先用金黄和暖橙给左右两株向日葵按出大花盘，再用玫红和翠绿装点安娜温暖的小披风和裙摆。",
      themeBg: "#FFF5EC",
      themeBorder: "#F7D3B5",
      accent: "#D96B27",
      colors: [
        { name: "暖橙", hex: "#FF8A3D" },
        { name: "金黄", hex: "#FFD13B" },
        { name: "玫红", hex: "#E83E8C" },
        { name: "翠绿", hex: "#2FA48B" }
      ],
      prints: [
        // Left sunflower petals
        fp(108, 224, 18, 23, 0, "#FFD13B"),
        fp(152, 260, 18, 23, 72, "#FF8A3D"),
        fp(134, 310, 18, 23, 144, "#FFD13B"),
        fp(82, 310, 18, 23, -144, "#FF8A3D"),
        fp(64, 260, 18, 23, -72, "#FFD13B"),
        // Right sunflower petals
        fp(492, 224, 18, 23, 0, "#FFD13B"),
        fp(536, 260, 18, 23, 72, "#FF8A3D"),
        fp(518, 310, 18, 23, 144, "#FFD13B"),
        fp(466, 310, 18, 23, -144, "#FF8A3D"),
        fp(448, 260, 18, 23, -72, "#FFD13B"),
        // Cape & dress floral patterns
        fp(240, 350, 18, 22, -16, "#E83E8C"),
        fp(360, 350, 18, 22, 16, "#E83E8C"),
        fp(248, 466, 20, 24, -10, "#2FA48B"),
        fp(352, 466, 20, 24, 10, "#2FA48B"),
        fp(212, 558, 20, 24, -8, "#E83E8C"),
        fp(270, 562, 20, 24, 0, "#FFD13B"),
        fp(330, 562, 20, 24, 0, "#2FA48B"),
        fp(388, 558, 20, 24, 8, "#E83E8C")
      ],
      renderSvg(mode) {
        const isEx = mode === "example";
        return `
          <svg viewBox="0 0 600 660" fill="none" xmlns="http://www.w3.org/2000/svg">
            ${isEx ? `<rect width="600" height="660" fill="#FFFBF5"/>` : ""}
            <!-- Ground -->
            <path d="M36 608H564" stroke="#1F2937" stroke-width="4.2" stroke-linecap="round"/>

            <!-- Two Tall Sunflowers -->
            <g stroke="#1F2937" stroke-width="4.4" stroke-linecap="round" stroke-linejoin="round">
              <!-- Left stem & leaves -->
              <path d="M108 310V606"/>
              <path d="M108 468C72 454 62 426 86 418C104 414 112 442 108 468Z" fill="${isEx ? "#8CE0C5" : "#FFFFFF"}"/>
              <path d="M108 524C144 510 154 482 130 474C112 470 104 498 108 524Z" fill="${isEx ? "#8CE0C5" : "#FFFFFF"}"/>
              <circle cx="108" cy="274" r="24" fill="${isEx ? "#8D5524" : "#FFFFFF"}"/>
              <!-- Right stem & leaves -->
              <path d="M492 310V606"/>
              <path d="M492 468C456 454 446 426 470 418C488 414 496 442 492 468Z" fill="${isEx ? "#8CE0C5" : "#FFFFFF"}"/>
              <path d="M492 524C528 510 538 482 514 474C496 470 488 498 492 524Z" fill="${isEx ? "#8CE0C5" : "#FFFFFF"}"/>
              <circle cx="492" cy="274" r="24" fill="${isEx ? "#8D5524" : "#FFFFFF"}"/>
            </g>

            <!-- Cute Princess Anna -->
            <g stroke="#1F2937" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round">
              <!-- Twin braids -->
              <path d="M242 222C222 254 222 290 236 318C248 310 256 286 254 252" fill="${isEx ? "#D97742" : "#FFFFFF"}"/>
              <path d="M358 222C378 254 378 290 364 318C352 310 344 286 346 252" fill="${isEx ? "#D97742" : "#FFFFFF"}"/>
              <!-- Hair back -->
              <path d="M236 184C236 126 266 108 300 108C334 108 364 126 364 184" fill="${isEx ? "#D97742" : "#FFFFFF"}"/>
              <!-- Skirt -->
              <path d="M256 364C212 430 184 516 176 606H424C416 516 388 430 344 364Z" fill="${isEx ? "#C7EFE3" : "#FFFFFF"}"/>
              <!-- Cozy Cape -->
              <path d="M252 276H348C384 300 404 344 402 394H198C196 344 216 300 252 276Z" fill="${isEx ? "#FBCFE8" : "#FFFFFF"}"/>
              <!-- Cape clasp & center line -->
              <path d="M300 278V394" stroke-width="3.6"/>
              <circle cx="300" cy="296" r="9" fill="${isEx ? "#FFD13B" : "#FFFFFF"}"/>
              <!-- Neck -->
              <path d="M288 254V276M312 254V276"/>
              <!-- Kawaii Head -->
              <circle cx="300" cy="196" r="58" fill="${isEx ? "#FFE8D6" : "#FFFFFF"}"/>
              <!-- Center-parted bangs -->
              <path d="M244 186C256 144 282 134 300 148C318 134 344 144 356 186C352 132 328 112 300 112C272 112 248 132 244 186Z" fill="${isEx ? "#D97742" : "#FFFFFF"}"/>
              <!-- Eyes, freckles & cheerful smile -->
              <circle cx="280" cy="202" r="5" fill="#1F2937" stroke="none"/>
              <circle cx="320" cy="202" r="5" fill="#1F2937" stroke="none"/>
              <circle cx="268" cy="214" r="2" fill="#D97742" stroke="none"/>
              <circle cx="274" cy="217" r="2" fill="#D97742" stroke="none"/>
              <circle cx="332" cy="214" r="2" fill="#D97742" stroke="none"/>
              <circle cx="326" cy="217" r="2" fill="#D97742" stroke="none"/>
              <path d="M286 224C294 234 306 234 314 224" stroke-width="3.5" fill="none"/>
            </g>

            ${renderFingerprints(this.prints, mode)}
          </svg>
        `;
      }
    }
  ];

  return SHEETS;
})();
