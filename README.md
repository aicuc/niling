<div align="center">

# 🌿 逆龄 · NILING — 日常暴露组与生理时钟 AI 实验室
### Daily Exposome, Biological Clock & Dual-Mode AI Rejuvenation Simulator

[**🇨🇳 简体中文**](./README.md) · [**🇺🇸 English**](./README.en.md)

[![Live Exposome Lab](https://img.shields.io/badge/🌿_开启今日逆龄推演-Live_Exposome_Lab-0d946b?style=for-the-badge)](https://niling.hicuc.com/)
[![GitHub Stars](https://img.shields.io/github/stars/aicuc/niling?style=for-the-badge&logo=github&color=a7f3d0)](https://github.com/aicuc/niling/stargazers)
[![GitHub Forks](https://img.shields.io/github/forks/aicuc/niling?style=for-the-badge&logo=github&color=0c728d)](https://github.com/aicuc/niling/network/members)
[![CI & Pages](https://img.shields.io/github/actions/workflow/status/aicuc/niling/deploy-pages.yml?branch=main&style=for-the-badge&label=Tests_%26_Pages)](https://github.com/aicuc/niling/actions/workflows/deploy-pages.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-10b981?style=for-the-badge)](./LICENSE)

**基于现代医学「暴露组学（Exposome）」与表观遗传衰老时钟理念构建的日常环境生理模拟器**  
*记录你今天吃了什么、去过哪些场所、跟外界做了哪些社交互动，实时推演细胞层面的五维生化反应，指出今天让你变得更年轻还是更老，并生成明日靶向弥补处方。*

[**👉 立即在线体验中文版 (Live Demo)**](https://niling.hicuc.com/) · [**🌐 English Live Demo (`?lang=en`)**](https://niling.hicuc.com/?lang=en)

</div>

---

## 📸 实机界面预览 · Bio-Wellness Interface Preview

![逆龄 NILING 日常暴露组与生理时钟实验室实机预览](./public/preview.png)

---

## ✨ 核心特性 · Highlights

- 🧬 **三维 42 项科学暴露组因子 + 自然语言语义捕捉（Hybrid Exposome Studio）**
  - 涵盖 **饮食代谢（15 项）**、**场所微环境（14 项）**、**社会与神经互动（13 项）** 共 42 个附带学术通路引用的日常因子，支持关键词搜索、极性筛选与 `×1.5` 重度暴露切换；
  - 支持直接输入中英文日常流水账日记，内置语义引擎实时识别环境信号并与卡片自动去重融合；内置 **5 套典型一日剧本**（高压打工人爆肝日、周末公园逆龄修复日、深夜烧烤烟酒应酬局、暴晒特种兵逛吃日、居家轻断食心流充电日）一键快测。
- ⚡ **跨维度生化协同与放大效应检测（Cross-Domain Synergy Engine）**
  - 真实生理反应并非简单线性相加——引擎会自动捕捉 **「光老化 × 糖化双重暴击」**（未防晒紫外线 + 高糖饮食）、**「糖皮质风暴」**（职场争执高皮质醇 + 精制糖诱发急性胰岛素抵抗）、**「夜间自噬阻断」**（夜宵/酒精 + 蓝光熬夜）以及 **「血清素 × 催产素双频共振」**（阳光运动 + 温暖社交）。
- 🫀 **五维细胞遥测雷达 + 人体五大系统映射（5-Axis Radar & Organ Telemetry）**
  - 实时量化 **抗糖化与胶原稳态**、**系统抗炎防御力**、**皮质醇与迷走神经稳态**、**氧化应激与解毒屏障**、**昼夜节律与细胞自噬**，支持在「详细遥测条」与「五维生理包络雷达图（含前一日对照虚线环）」之间一键切换；
  - 点击交互式人体剪影上的五大系统节点（神经内分泌、皮肤胶原、心血管微循环、消化线粒体、免疫与端粒自噬）查看微观机制与学术文献出处。
- ⏱️ **年轻指数 × 长寿指数双轨模型 + 次日弥补打卡闭环（Dual Indices & Offset Loop）**
  - **年轻指数（Youth Index, 0–100）**：反映短期外显活力、皮肤水肿糖化与神经饱满度，输出当日生理时钟偏移（精确至 `±天数 / 小时`）与**测算生理年龄**；
  - **长寿指数（Longevity Index, 0–100）**：采用跨日惯性平滑算法，反映慢性炎症控制与细胞自噬底盘；
  - **明日逆龄弥补处方**：针对今日受损最明显的薄弱维度定制 3 条次日对冲行动，支持 **What-If 回血效果实时预览**，并可一键推进至新一天载入打卡回血。
- 🧠 **双模 AI 驱动（内置零依赖仿真引擎 + 可选 BYOK 大模型）**
  - **100% 免配置开箱即用**：内置确定性暴露组生理仿真引擎 v2.4，毫秒级响应；
  - **接入真实大模型**：支持在右上角配置 `DeepSeek`、`OpenAI`、`Kimi (Moonshot)`、`SiliconFlow` 或 `Google Gemini` API Key（密钥仅保存在本地浏览器 `localStorage`），失败自动平滑回退。
- 🖼️ **高清 PNG 日签海报生成 + 本地 JSON 备份 + 中英双语 (`?lang=en`)**
  - 纯原生 HTML5 `<canvas>` 渲染高清「今日逆龄生理时钟日签海报」一键下载分享；支持多日档案 JSON 导出备份与导入恢复。

---

## 🚀 本地运行与构建 · Quick Start

```bash
# 1. 克隆仓库并安装依赖
git clone https://github.com/aicuc/niling.git
cd niling
npm install

# 2. 启动本地开发服务 (http://127.0.0.1:5173)
npm run dev

# 3. 运行暴露组生理引擎单元测试
npm test

# 4. 构建静态生产包 (输出至 ./dist)
npm run build
```

---

## ⚖️ 免责声明 · Disclaimer

本项目基于现代暴露组学（Exposome）、营养学与昼夜节律生理学文献进行教育科普级数字化建模与生活习惯推演，**不构成任何临床医疗诊断或处方建议**。如有器质性不适请咨询专业医师。

## 📄 开源协议 · License

本项目采用 [MIT License](./LICENSE) 开源发布 · Made by [@aicuc](https://github.com/aicuc) ([hicuc.com](https://hicuc.com))
