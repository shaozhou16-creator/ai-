
# 智学大脑 AI (IntelMind AI) - 专业级 PDF 刷题系统

一款基于 Google Gemini 3 Flash 引擎开发的智能刷题平台。支持数学公式 LaTeX 级渲染、PDF 题目与解析自动对齐、英语专项训练等功能。

## 🌟 核心特性

- **数学逻辑增强**：集成 KaTeX 物理渲染引擎，精准显示复杂数学公式（分式、根号、极限等）。
- **PDF 深度解析**：支持上传题目 PDF 和解析 PDF，AI 自动进行跨文件题目匹配与逻辑对齐。
- **极速响应模式**：默认采用 `gemini-3-flash-preview` 模型，在保证识别精度的同时提供极速反馈。
- **多科目支持**：内置数学、英语、计算机考研（408）以及通用科目模板。
- **API 监控**：实时统计 API 使用量，内置阈值提醒。
- **本地化存储**：所有题库与进度均持久化保存在浏览器 LocalStorage，无服务器成本，保护隐私。

## 🚀 快速开始

1. **获取 API Key**：前往 [Google AI Studio](https://aistudio.google.com/) 获取你的 Gemini API Key。
2. **配置环境**：将 API Key 设置为环境变量 `API_KEY`。
3. **运行项目**：本系统为单页应用（SPA），可直接部署于 Vercel、GitHub Pages 或本地服务器。

## 🛠️ 技术栈

- **Frontend**: React 19, Tailwind CSS, TypeScript
- **AI Engine**: Google Generative AI (Gemini API)
- **Math**: KaTeX
- **Build**: ES Modules (ESM)

## 📄 开源协议

MIT License
