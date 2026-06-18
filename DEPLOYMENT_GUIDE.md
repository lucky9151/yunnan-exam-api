# 云南考试系统 - 部署指南

## 一、后端部署到 Render（免费）

### 步骤 1：推送到 GitHub

```bash
# 1. 进入项目目录
cd C:\Users\73580\WorkBuddy\2026-06-08-13-47-14\yunnan-exam\server

# 2. 初始化 Git
git init
git add .
git commit -m "初始提交：后端 API"

# 3. 在 GitHub 创建新仓库（手动操作）
# 访问 https://github.com/new
# 仓库名：yunnan-exam-api
# 不要勾选 "Initialize with README"

# 4. 推送代码
git remote add origin https://github.com/YOUR_USERNAME/yunnan-exam-api.git
git push -u origin main
```

### 步骤 2：部署到 Render

1. 访问 [render.com](https://render.com) 注册/登录
2. 点击 **"New +"** → **"Web Service"**
3. 连接你的 GitHub 账号，选择 `yunnan-exam-api` 仓库
4. 配置如下：

| 字段 | 值 |
|------|-----|
| Name | yunnan-exam-api |
| Environment | Node |
| Build Command | `npm install && npm run build` |
| Start Command | `npm start` |
| Plan | Free |

5. 展开 **"Advanced"** → **"Add Environment Variable"**，添加：

| Key | Value |
|-----|-------|
| `NODE_ENV` | `production` |
| `JWT_SECRET` | `yunnan-exam-secret-2026` |

6. 点击 **"Create Web Service"**
7. 等待部署完成（约 2-3 分钟）
8. 复制生成的 URL，例如：`https://yunnan-exam-api.onrender.com`

---

## 二、更新前端 API 地址

部署成功后，需要把前端的 API 地址改成 Render 的 URL。

### 方法：修改 `src/services/request.ts`

```typescript
// 原代码（开发环境）
const API_BASE = '/api';

// 改为（生产环境）
const API_BASE = 'https://yunnan-exam-api.onrender.com/api';
```

然后重新构建并部署前端到 CloudStudio。

---

## 三、前端重新部署

```bash
# 1. 重新构建前端
cd C:\Users\73580\WorkBuddy\2026-06-08-13-47-14\yunnan-exam
npm run build

# 2. 重新部署到 CloudStudio（使用 WorkBuddy 部署功能）
```

---

## 四、测试

部署完成后，访问前端 URL，测试：
- 学生登录：`2025001` / `123456`
- 管理员登录：`admin` / `123456`
- 查看考试列表是否能正常加载

---

## 五、注意事项

### Render 免费版限制
- **休眠**：15 分钟无访问后自动休眠，下次访问需要等待 30-60 秒唤醒
- **文件系统临时**：`db.json` 的数据在重启后会重置（已从 `db.seed.json` 恢复）
- **每月 750 小时**免费额度（足够 24/7 运行一个服务）

### 如需持久化数据库
建议升级到 Render 付费版（+ PostgreSQL 插件），或迁移到其他数据库（如 Supabase 免费版）。
