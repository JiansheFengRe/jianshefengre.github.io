/**
 * Ask Daddy · 配置文件（前端公开文件，严禁写入任何 API Key 或密钥！）
 *
 * 当前已接入本机轻量中转服务（经 Tailscale Funnel 公网 HTTPS 暴露）：
 * - 前端仅发送「愿望内容 + 家庭小暗号」，不存放任何大模型或飞书密钥。
 * - 服务端（~/.iris-ask-daddy/server.mjs）校验家庭暗号通过后，自动将愿望转交给 Ormia，
 *   并在本机 ~/.iris-ask-daddy/wishes.jsonl 留档。
 * - 如需修改家庭暗号，只需编辑本机 ~/.iris-ask-daddy/.env 中的 ASK_DADDY_PASSCODE 并重启服务，无需改前端代码。
 */
window.ASK_DADDY_CONFIG = {
  webhookUrl: "https://jianshefengs-mac-mini.tail21ac98.ts.net/ask-daddy/wish",

  // 开启家庭小暗号校验（首次输对后自动记住在本机浏览器，无需每次重输）
  familyPasscodeEnabled: true,
  familyPasscodePlaceholder: "输入家庭小暗号（首次输入后自动记住）",

  // 愿望本默认快捷灵感
  quickWishes: [
    "我想画小恐龙手指画",
    "想玩数字连连看画纸",
    "想画海底小美人鱼",
    "想做彩虹贴纸小游戏"
  ]
};
