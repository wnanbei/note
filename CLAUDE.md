# 个人 Markdown 知识库

本项目是**个人的 Markdown 知识库**，用于存储笔记、阅读清单和结构化知识文档，由 AI 辅助管理。

## 目录约定

| 目录 | 用途 |
|------|------|
| `CLAUDE.md` | 主指令真实源（`AGENTS.md` / `CODEBUDDY.md` 软链接到此） |
| `.claude/` | agents / skills / agents-codex 真实源（各工具软链接到此） |
| `*.md` | 知识笔记和文档 |
| `skills-lock.json` | CodeBuddy 已安装的 skill（不要手动修改） |

## 写作风格与规范

- 笔记内容使用**中文**，除非原始资料为英文
- 文件名、frontmatter 键名、技术术语使用**英文**
- 标题层级：`#` 用于标题，`##` 用于章节，`###` 用于小节
- 内容简洁、准确，避免冗余填充
- 列举用无序列表，对比用表格
- 新建笔记时添加 frontmatter：
  ```yaml
  ---
  title: 笔记标题
  date: YYYY-MM-DD
  tags: [标签1, 标签2]
  ---
  ```

## AI 代理行为规范

### 应该做

- 编辑时保留原有的笔记结构和格式
- 修改精准克制，只改被要求的部分
- 沿用周围内容的写作风格
- 新建笔记时遵循上述 frontmatter 规范
- 摘要或提取内容时忠实于原始资料

### 不应该做

- 不要对未涉及的笔记进行重新排版或重构
- 不要自行添加章节、免责声明或额外元数据
- 除非明确要求，不要翻译内容
- 除非明确要求，不要创建新文件
- 不要直接修改 `skills-lock.json`

## 常见工作流

### 新建笔记
1. 创建带有 frontmatter 的 `.md` 文件
2. 遵循写作风格规范
3. 在合适的地方用相对路径链接相关笔记

### 更新现有笔记
1. 编辑前先完整阅读笔记
2. 只做针对性修改
3. 保留原始结构和语气

### 阅读清单管理
通过 `Reading List Manager` skill 管理，遵循该 skill 的规范。

### 知识操作
通过 `knowledge-ops` skill 管理，遵循该 skill 的规范。

## 能力体系

能力分两类，对应三个 AI 工具（Codex / Claude Code / CodeBuddy）的两套机制。

### 角色（agents）——定义工作视角与方法

- **knowledge-base-assistant** 知识库助手：新建与编辑笔记、整理归类知识文档、管理阅读清单、知识检索与关联。

> agents 真实源有两份等价副本：`.claude/agents/`（markdown，Claude/CodeBuddy 共享）与 `.claude/agents-codex/`（toml，Codex 专用，因格式不兼容无法与 md 共享同一文件）。修改角色时两份都要同步。

### 流程（skills）——端到端产出物

以 Agent Skills 开放标准的 `SKILL.md` 形态提供，三个工具共享同一份真实源 `.claude/skills/`。

- **kb-polish**：笔记润色，优化表达、统一风格
- **kb-structure**：知识库目录结构设计与管理
- **knowledge-ops**：知识库增删改查与多层级同步
- **reading-list-manager**：阅读清单追踪与管理
- **fishing-content-creator**：浮光渔场自媒体内容创作（小红书/抖音）
