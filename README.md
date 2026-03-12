# 对话即实验 (Conversation-as-Experiment)

**多轮 LLM 对话的「假设探索」工作台**

CaE 将多轮 LLM 对话视为因果链。通过在对话的任意节点进行分叉，改变一个变量——不同的提问方式、语气或框架——用户可以在对话中进行受控的「如果……会怎样」实验。

- **分支** 是一个实验条件
- **分叉点** 是自变量
- **后续对话** 是因变量结果
- **对比分析** 是实验观察

## 快速开始

```bash
npm install
npm run dev
```

打开 [http://localhost:3000](http://localhost:3000)。

## 配置

在项目根目录创建 `.env.local` 并填入你的 Azure OpenAI 凭证：

```
AZURE_OPENAI_ENDPOINT=https://your-endpoint.openai.azure.com/
AZURE_OPENAI_API_KEY=your-api-key
AZURE_OPENAI_DEPLOYMENT=your-deployment-name
AZURE_OPENAI_API_VERSION=2024-10-01-preview
```

## 项目结构

```
src/
├── app/                  Next.js App Router
│   ├── api/              服务端 LLM API 路由
│   │   ├── chat/         对话补全
│   │   ├── annotate/     节点自动标注
│   │   ├── compare/      分支语义对比
│   │   ├── diagnose/     二分搜索质量诊断
│   │   ├── consistency/  跨分支事实一致性检查
│   │   └── auto-branch/  首次对话自动分叉分析
│   ├── layout.tsx
│   ├── page.tsx          主界面三栏布局
│   └── globals.css
├── components/
│   ├── Toolbar.tsx
│   ├── ConversationPanel/
│   │   ├── ConversationPanel.tsx  对话面板
│   │   ├── BranchTabBar.tsx       分支标签栏
│   │   ├── BranchHeader.tsx       分支头部信息
│   │   ├── MessageBubble.tsx      消息气泡
│   │   └── ChatInput.tsx          输入框（含自动分叉触发）
│   ├── GraphPanel/
│   │   ├── GraphPanel.tsx         React Flow 有向无环图（轮次合并视图）
│   │   └── GraphNodeCard.tsx      轮次节点卡片（用户+AI合并）
│   ├── AnalysisPanel/
│   │   ├── AnalysisPanel.tsx      底部分析面板
│   │   ├── CompareView.tsx        并排对比 + 摘要卡片
│   │   ├── DiagnoseView.tsx       二分搜索拐点定位
│   │   ├── SearchView.tsx         跨分支全文搜索
│   │   └── ConsistencyView.tsx    事实矛盾检测
│   └── dialogs/
│       ├── ForkDialog.tsx         多路径分叉对话框
│       ├── BookmarkDialog.tsx     收藏对话框
│       └── TransplantPreview.tsx  节点引用预览
├── engines/              客户端逻辑编排
│   ├── contextManager.ts    祖先链上下文构建
│   ├── annotationEngine.ts  异步节点标注
│   ├── diffEngine.ts        基于 LLM 的语义对比
│   ├── multiForkEngine.ts   并行分支生成
│   ├── autoBranchEngine.ts  首次对话自动分叉
│   ├── diagnoseEngine.ts    二分搜索诊断
│   └── searchEngine.ts      内存全文搜索
├── store/
│   └── conversationStore.ts  Zustand 状态管理
├── hooks/
│   └── useKeyboardShortcuts.ts  快捷键绑定
├── types/
│   └── index.ts              完整数据模型
└── lib/
    ├── llm.ts                Azure OpenAI 客户端
    └── utils.ts              ID生成、颜色、工具函数
```

## 核心操作

| 操作 | 说明 | 触发方式 |
|------|------|----------|
| **自动分叉** | 首次对话后自动识别并创建探索分支 | 首条消息发送后自动执行 |
| **手动分叉** | 从任意节点创建 2–4 条实验分支 | 右键节点 / `⌘B` |
| **对比分析** | LLM 生成两条分支的语义差异分析 | 选中 2 条分支 + `⌘D` |
| **自动标注** | 每条消息自动生成标题、摘要、关键元素 | 每次发送后自动执行 |
| **收藏** | 将节点标记为决策点、里程碑、待改进等 | 悬停操作 / `⌘⇧B` |
| **引用** | 将某条分支的节点复制到另一条分支 | 拖拽或悬停操作 |
| **诊断** | 二分搜索定位对话偏离预期的拐点 | 分析面板 |
| **搜索** | 跨所有分支的全文检索 | `⌘F` |
| **一致性检查** | 检测跨分支的事实矛盾 | 分析面板 |

## 快捷键

| 快捷键 | 功能 |
|--------|------|
| `⌘B` | 从当前节点分叉 |
| `⌘D` | 对比选中的分支 |
| `⌘F` | 跨分支搜索 |
| `⌘1`–`⌘4` | 切换到分支 1–4 |
| `⌘⇧B` | 收藏当前节点 |
| `Escape` | 关闭对话框 / 面板 |

## 特色功能

### 自动分叉

首次发送消息后，系统会自动分析对话内容，识别有价值的探索方向，并自动创建分支。这意味着用户只需描述一个场景，系统就能帮助初始化整个实验结构。

### 轮次合并图谱

对话图谱将每一轮对话（用户提问 + AI回复）合并为一个节点显示，使图谱更加紧凑、信息密度更高。支持贝塞尔曲线连接，拖动节点时连线保持平滑。

## 技术栈

- **框架：** Next.js 14 (App Router)
- **语言：** TypeScript
- **状态管理：** Zustand
- **图可视化：** React Flow + dagre 布局算法
- **样式：** Tailwind CSS
- **大模型：** Azure OpenAI (GPT-5.2)

## 设计参考

完整功能规格、数据模型、UI 线框图和开发优先级，请参阅 `CaE_System_Design_v0.3.md`。

## 许可

研究原型 — UIST 2026.
