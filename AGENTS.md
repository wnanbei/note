# AGENTS.md — 个人 Markdown 知识库

本文件为 AI 编程代理（Codex、GitHub Copilot、Cursor、Windsurf、Amp 等）提供操作指南。

## 项目概述

这是一个**个人 Markdown 知识库**，用于存储笔记、阅读清单和结构化知识文档，由 AI 辅助管理。

## 目录结构

- `*.md` — 知识笔记和文档
- `skills-lock.json` — CodeBuddy 已安装的 skill（不要手动修改）
- `.codebuddy/` — CodeBuddy Code 配置目录（agents、skills、memory）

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
