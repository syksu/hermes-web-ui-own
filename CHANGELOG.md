# Changelog

## 1.1.0 — 2026-12-29

### 彻底删除

- 删除会话时清理该会话上传文件的引用关系；仅删除未被其他会话引用的上传文件。
- 从 Hermes Agent 与 Web UI 的应用日志中移除包含该会话 ID 的行。
- UI 数据库启用 `PRAGMA secure_delete=ON`；删除会话后执行 WAL checkpoint(TRUNCATE) 与 VACUUM，清理 WAL/空闲页残留。
- 配合 `syksu/hermes-agent-own` `v1.1.0` 清理 Hermes state.db 侧表、verification evidence 与 transcript。
- 新增 `tests/server/session-erasure.test.ts` 回归测试。

## 1.0.1 — 2026-12-29

### 修复

- 删除 Web UI 会话时，在同一事务内一并删除 `session_usage` 中对应的用量记录，修复删除后仍残留孤儿用量并继续计入统计的问题。
- 新增 `tests/server/session-delete-usage.test.ts` 回归测试，覆盖目标会话记录清理及其他会话记录保留。

## 1.0.0 — 2026-12-29

首个自维护版本，只维护 **Linux Web** 运行的 Hermes Web UI 0.6.41。

### 上游基线

- 上游：`EKKOLearnAI/ekko-studio`（曾用名 `hermes-studio` / `hermes-web-ui`）
- npm 包：`hermes-web-ui@0.6.41`
- 源码 commit：`7bcc39b3e4b2`
- 许可：BSL-1.1

### 变更

- 移除 `packages/desktop`、`packages/website`、`packages/esp32-c3`、`tests/desktop` 及对应脚本/配置。
- 保留 `packages/client`、`packages/server`、`packages/ekko-agent`（server 编译依赖）、`packages/skills`。
- 根 `package.json` 移除 desktop/website/mcu/harness 相关脚本，保留 Web 构建与服务端命令。
- 新增自维护 README、UPSTREAM、NOTICE、CHANGELOG、CI、`deploy/build-release.sh` 与 `deploy/hermes-web-ui.service`。
- 保留 BSL-1.1 许可和上游归属声明。
- 未修改 UI 运行时代码；与 `syksu/hermes-agent-own` 的 `v1.0.0`（Hermes Agent 0.20.0）配套验证。
