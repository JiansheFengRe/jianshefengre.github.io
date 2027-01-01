/**
 * Ask Daddy · 配置文件（前端公开文件，严禁写入任何 API Key 或密钥！）
 *
 * 后续接入 Ormia 自动创作工作流的推荐最简方案：
 * 1. 部署一个极简中转 Webhook（如 Cloudflare Worker 或家庭内网安全 Tunnel），
 *    只校验「家庭口令（passcode）」并将愿望转发给 Ormia 通道，不在前端存放任何大模型/飞书 API Key。
 * 2. 将下方 webhookUrl 改为你的中转地址，并将 familyPasscodeEnabled 设为 true。
 * 3. 用户在「向 Daddy 许愿新玩法」提交后，前端会 POST：
 *    {
 *      "wish": "我想画恐龙",
 *      "page": "/iris/finger-painting/",
 *      "theme": "长颈鹿",
 *      "passcode": "用户输入的家庭口令",
 *      "createdAt": "ISO8601"
 *    }
 * 4. Ormia 收到愿望后自动生成新作品页面、更新 /iris/catalog.json 并推送部署。
 */
window.ASK_DADDY_CONFIG = {
  // 留空时自动启用「本地愿望本模式」：把愿望优雅地存在浏览器本地，并支持一键复制发给爸爸
  webhookUrl: "",

  // 接入 Webhook 后可改为 true，界面会自动显示「家庭暗号」输入框
  familyPasscodeEnabled: false,
  familyPasscodePlaceholder: "输入爸爸设定的家庭小暗号",

  // 愿望本默认快捷灵感
  quickWishes: [
    "我想画小恐龙手指画",
    "想玩数字连连看画纸",
    "想画海底小美人鱼",
    "想做彩虹贴纸小游戏"
  ]
};
