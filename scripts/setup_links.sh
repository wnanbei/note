#!/usr/bin/env bash
# 重建所有 AI 工具的软链接，使其共享 .claude/ 与根 CLAUDE.md 真实源。
#
# 真实源：
#   CLAUDE.md                     ← 公共主指令（根目录实体文件）
#   .claude/skills/               ← Agent Skills 开放标准（流程型），三个工具共享
#   .claude/agents/               ← markdown agents（角色型），Claude/CodeBuddy 共享
#   .claude/agents-codex/         ← toml agents（角色型），Codex 专用（格式不兼容 md）
#
# 软链接入口：
#   主指令：AGENTS.md / CODEBUDDY.md            -> CLAUDE.md
#   skills：.codebuddy/skills /.agents/skills   -> ../.claude/skills
#   agents：.codebuddy/agents                   -> ../.claude/agents
#           .codex/agents                       -> ../.claude/agents-codex
#
# 用法：在项目根目录执行  bash scripts/setup_links.sh
# Windows 提示：需开启「开发者模式」或以管理员身份运行，git bash 才能创建 symlink。

set -euo pipefail

# Windows：强制使用原生 symlink（需管理员或开发者模式），否则 Git Bash 会降级为 copy
export MSYS=winsymlinks:nativestrict

cd "$(dirname "$0")/.."  # 切到项目根
ROOT="$(pwd)"
echo "project root: $ROOT"

# 让 git 跟踪 symlink
git config core.symlinks true

# ---- 主指令文件（CLAUDE.md 为真实源，其余链接到它）----
for f in AGENTS.md CODEBUDDY.md; do
  rm -f "$f"
  ln -s "CLAUDE.md" "$f"
  echo "linked $f -> CLAUDE.md"
done

# ---- skills 目录（流程型，三者共享开放标准）----
# .claude/skills 为真实源，其余工具链接到它
for d in .codebuddy .agents; do
  mkdir -p "$d"
  rm -rf "$d/skills"
  ln -s "../.claude/skills" "$d/skills"
  echo "linked $d/skills -> ../.claude/skills"
done

# ---- agents 目录（角色型）----
# .claude/agents 为真实源（markdown），CodeBuddy 链接到它
mkdir -p .codebuddy
rm -rf .codebuddy/agents
ln -s "../.claude/agents" ".codebuddy/agents"
echo "linked .codebuddy/agents -> ../.claude/agents"

# Codex 用 toml（格式不兼容 md），指向 .claude/agents-codex
mkdir -p .codex
rm -rf .codex/agents
ln -s "../.claude/agents-codex" ".codex/agents"
echo "linked .codex/agents -> ../.claude/agents-codex"

echo "done. verify with: ls -la AGENTS.md .codebuddy/skills .codebuddy/agents .codex/agents"
