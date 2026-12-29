# Changelog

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
