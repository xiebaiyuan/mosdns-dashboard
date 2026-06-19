# mosdns Dashboard

多实例 mosdns 监控面板，自动识别 Prometheus 指标格式。

## 功能

- 多实例管理，服务端配置全设备共享
- 自动识别 v4 (`mosdns_plugin_*`) 和 v5 (`mosdns_cache_*{tag}`) 两种指标格式
- 深色/浅色主题自适应系统 + 手动切换
- 移动端响应式布局
- 概览卡片 → 点击展开完整 dashboard
- 完全离线可用（Chart.js 已本地化）

## 截图

> 欢迎 PR 添加截图

## 快速开始

### Docker（推荐）

```bash
docker compose up -d --build
```

访问 `http://<your-ip>:49240`

### 直接运行

```bash
# 需要 Node.js >= 18
npm install
CONFIG_PATH=./config.json PORT=49240 npm start
```

## 配置

编辑 `config.json` 或通过 Web UI 设置页面操作：

```json
{
  "instances": [
    { "id": "unique-id", "name": "显示名称", "url": "http://192.168.x.x:8080/metrics" }
  ]
}
```

## API

| 端点 | 方法 | 说明 |
|------|------|------|
| `/api/config` | GET | 获取实例配置 |
| `/api/config` | POST | 保存实例配置 `{ instances: [...] }` |
| `/api/metrics?url=<url>` | GET | 代理获取 metrics 数据 |

> **安全说明**: `/api/metrics` 仅允许访问私有/保留 IP 地址（RFC 1918、link-local 等），不支持公网 URL。

## 环境变量

| 变量 | 默认值 | 说明 |
|------|--------|------|
| `PORT` | `49240` | 监听端口 |
| `CONFIG_PATH` | `/data/config.json` | 配置文件路径 |

## 文件结构

```
├── server.js              # Express 代理服务
├── utils.js               # IP 校验工具
├── public/
│   ├── index.html         # 单页前端
│   └── vendor/
│       └── chart.umd.min.js  # Chart.js（本地化）
├── config.json            # 实例配置
├── Dockerfile
├── docker-compose.yml
└── package.json
```

## License

[MIT](LICENSE)
