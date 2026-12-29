# Hermes Web UI 0.6.41（Linux Web 自维护版）

基于上游 [EKKOLearnAI/ekko-studio](https://github.com/EKKOLearnAI/ekko-studio)（曾用名 `hermes-studio` / `hermes-web-ui`）的 `hermes-web-ui` `0.6.41`（源码提交 `7bcc39b3e4b2`，2026-08-10）的自维护版本，只维护 Linux 上的 Web 前端、服务端与 agent-bridge。

当前版本：`1.0.0`（上游 `0.6.41`）

## 维护范围

- 保留：`packages/client`（Vue 前端）、`packages/server`（Koa/Socket.IO 服务端与 agent-bridge）、`packages/ekko-agent`（server 编译依赖）、`packages/skills`（构建打包使用）、`bin`、`scripts/build-server.mjs`、`docs/openapi.json`。
- 已移除：`packages/desktop`、`packages/website`、`packages/esp32-c3`、`tests/desktop` 及对应脚本/配置。
- 不保证与 Hermes Agent 0.21+ / 1.x 兼容；配套 [syksu/hermes-agent-own](https://github.com/syksu/hermes-agent-own) `v1.0.0`（Hermes Agent 0.20.0）。
- UI 的 `package.json` 版本保持上游 `0.6.41`；仓库发布 tag 使用独立版本号 `v1.0.0`。

## 环境

- Node.js `24.24.0`（要求 `>=23`）
- npm `11.21.3`
- Linux x86_64
- `node-pty` 等原生依赖需要 `build-essential`、`python3`

## 构建

```sh
npm ci
npm run build
```

构建产物在 `dist/`（`dist/client`、`dist/server`、`dist/server/agent-bridge/python`、`dist/skills`）。

## 安装与运行

```sh
npm install -g .
hermes-web-ui start 8648 --no-open
```

本机需要可用的 Hermes Agent 0.20.0（例如 `syksu/hermes-agent-own` `v1.0.0`）。关键环境变量：

- `HERMES_HOME`：Hermes 数据目录，例如 `/root/.hermes`
- `HERMES_AGENT_ROOT`：Hermes Agent 源码目录，例如 `/usr/local/lib/hermes-agent`
- `HERMES_BIN`：`hermes` CLI，例如 `/usr/local/bin/hermes`
- `HERMES_AGENT_BRIDGE_UV` / `UV`：`uv` 路径，例如 `/root/.hermes/bin/uv`
- `HERMES_WEB_UI_HOME`：UI 数据目录，例如 `/root/.hermes-web-ui`
- `PORT`：默认 `8648`
- `BIND_HOST`：默认 `127.0.0.1`（需要局域网访问时改为 `0.0.0.0`）

systemd 模板见 [`deploy/hermes-web-ui.service`](deploy/hermes-web-ui.service)。

## 发布

```sh
bash deploy/build-release.sh 1.0.0
```

产物在 `release/`：`hermes-web-ui-own-<VERSION>.tgz` 和 `SHA256SUMS-<VERSION>`。

## 彻底删除

从 Web UI 删除会话时会同时清理：

- UI DB 的 sessions / messages / session_usage / 压缩快照 / workspace run changes；
- Hermes `state.db` 的会话、消息、FTS、用量、委派记录、压缩锁与 transcript；
- 该会话上传且未被其他会话引用的文件；
- Hermes Agent 与 Web UI 日志中包含该会话 ID 的行；
- SQLite 残留：`secure_delete=ON`，删除后执行 checkpoint(TRUNCATE) 与 VACUUM。

历史备份/外部副本不在自动清理范围内；如存在旧 DB 备份，需要单独清除。Hermes 侧清理需配套 `syksu/hermes-agent-own` `v1.1.0`。

## 许可

沿用上游 **Business Source License 1.1**，完整条款见 [LICENSE](LICENSE)。Additional Use Grant 只允许非商业用途；商业用途（销售、授权、SaaS 托管、嵌入商业产品等）需要向 EKKOLearnAI 取得单独商业授权。Change Date 为 2029-05-10，之后转为 Apache 2.0。修改与归属说明见 [NOTICE](NOTICE) 和 [UPSTREAM.md](UPSTREAM.md)。
