# 企业微信智能表格 CLI 工具

[![TypeScript](https://img.shields.io/badge/TypeScript-5.3%2B-blue)](https://www.typescriptlang.org/)
[![Node.js](https://img.shields.io/badge/Node.js-18%2B-green)](https://nodejs.org/)
[![License](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)

基于企业微信官方 CLI 封装的智能表格操作工具，支持创建、编辑、读取智能表格并发送群消息通知。

## ✨ 核心功能

- 📄 **创建智能表格** - 支持交互式定义字段结构
- 📖 **读取表格数据** - 支持表格、JSON、Excel 多种输出格式
- ✏️ **编辑表格内容** - 添加字段、记录，更新和删除记录
- 📢 **发送群消息通知** - 支持 Markdown、图文、模板卡片多种消息类型
- 🔐 **配置管理** - 安全存储企业微信凭证

## 📋 前置要求

1. **Node.js 环境** (>= 18.0.0)
2. **企业微信智能表格 API 机器人**

## 🚀 快速开始

### 安装

```bash
# 克隆项目
git clone https://github.com/kang1737/wecom-smartsheet-cli.git
cd wecom-smartsheet-cli

# 安装依赖
pnpm install

# 编译
pnpm build

# 全局链接（可选）
npm link
```

### 初始化配置

```bash
wecom-sheet init
```

按提示输入 Bot ID 和 Bot Secret。

### 创建智能表格

```bash
# 交互式创建
wecom-sheet create "项目进度表" -i

# 通过 JSON 定义字段
wecom-sheet create "项目进度表" --fields '[{"field_title": "任务名称", "field_type": "FIELD_TYPE_TEXT"}]'
```

### 读取表格

```bash
wecom-sheet read <docid>

# 导出为 Excel
wecom-sheet read <docid> --format excel --output data.xlsx
```

### 编辑表格

```bash
# 添加记录
wecom-sheet edit <docid> --action add-record --data '{"values":{"字段名":[{"type":"text","text":"内容"}]}}'
```

### 发送通知

```bash
wecom-sheet notify <docid> --webhook <webhookKey>
```

## 📖 命令参考

| 命令 | 功能 |
|------|------|
| `wecom-sheet init` | 初始化配置 |
| `wecom-sheet create <name>` | 创建智能表格 |
| `wecom-sheet read [docid]` | 读取表格 |
| `wecom-sheet edit [docid]` | 编辑表格 |
| `wecom-sheet notify [docid]` | 发送通知 |

## 📊 支持的字段类型

| 类型 | 枚举值 |
|------|--------|
| 文本 | `FIELD_TYPE_TEXT` |
| 数字 | `FIELD_TYPE_NUMBER` |
| 单选 | `FIELD_TYPE_SINGLE_SELECT` |
| 多选 | `FIELD_TYPE_MULTI_SELECT` |
| 日期时间 | `FIELD_TYPE_DATE_TIME` |
| 用户 | `FIELD_TYPE_USER` |
| URL | `FIELD_TYPE_URL` |
| 邮箱 | `FIELD_TYPE_EMAIL` |
| 手机号 | `FIELD_TYPE_PHONE` |
| 复选框 | `FIELD_TYPE_CHECKBOX` |

## 🔒 安全注意事项

1. 不要将 `.env` 文件和配置文件提交到 Git
2. 不要泄露 Webhook Key 到公开平台
3. 机器人只能编辑自己创建的文档

## 📄 许可证

[MIT](LICENSE)

## 🔗 相关链接

- [企业微信官方文档](https://developer.work.weixin.qq.com/document/)
- [智能表格 API 文档](https://developer.work.weixin.qq.com/document/path/97463)

---

Made with ❤️ by kang1737
