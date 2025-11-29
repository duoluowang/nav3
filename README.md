# 极简导航站点

## 功能

- 首页按分类展示导航卡片，卡片含图标、标题、描述、链接
- 登录后可添加/删除/修改分类与导航项
- 分类与导航项都支持排序与自定义顺序
- 图标支持上传文件、外链地址或默认内置图标
- 站内搜索（标题/描述），首页集成百度/必应/谷歌搜索框
- 响应式设计，适配桌面与移动端

## 体验
- [极简导航](https://wangbin.myds.me:3000)

## Docker 部署
```
# 拉取最新镜像
docker pull wangbin0227/nav3:latest
```

## 技术栈

- 前端：React + Vite + TailwindCSS
- 后端：Express（TypeScript）
- 数据库：NeDB（文件型轻量数据库，无二进制依赖）

## 开发运行

```bash
npm install
npm run dev
# 前端: http://localhost:5173  后端API: http://localhost:3000
```

默认开发模式允许跨域（5173 → 3000）。首次使用请在登录页注册一个账户。

## 构建与生产运行

```bash
npm run build
npm start
# 后端会同时托管 client/dist 静态资源
# 本地生产运行：打开 http://localhost:3000
# Docker 映射默认：打开 http://localhost:8080
```

## Docker 部署

### 构建镜像

```bash
docker build -t nav3:latest .
```

### 运行容器（含数据卷映射）

```bash
# 创建持久化数据卷（首次执行）
docker volume create nav3_data

# 运行服务（默认映射到宿主 8080 端口）
docker run -d \
  -p 8080:3000 \
  -e PORT=3000 \
  -e DATA_DIR="/app/data" \
  -e JWT_SECRET="请设置一个随机密钥" \
  -v nav3_data:/app/data \
  --name nav3 nav3:latest
```

启动后访问 `http://localhost:8080`。

### 镜像保存与加载

```bash
# 将镜像保存为文件（用于分发/备份）
docker save -o nav3-image.tar nav3:latest

# 从文件加载镜像
docker load -i nav3-image.tar
```

可选：推送到镜像仓库

```bash
docker tag nav3:latest <registry>/<namespace>/nav3:latest
docker push <registry>/<namespace>/nav3:latest
```

### 快速运维命令

```bash
# 查看日志
docker logs nav3 --tail 100

# 停止 / 启动 / 重启
docker stop nav3
docker start nav3
docker restart nav3

# 删除容器（不删除数据卷）
docker rm -f nav3
```

### 端口冲突处理

- 若 `3000` 端口被占用，请在运行时将宿主端口映射到其他端口，例如 `8080`：
  - `docker run -d -p 8080:3000 ... nav3:latest`
- 访问地址随之变更为 `http://localhost:8080`。

### 备份与恢复数据

```bash
# 将命名卷数据打包到当前目录（Linux/macOS）
docker run --rm -v nav3_data:/app/data -v $(pwd):/backup alpine \
  tar czf /backup/nav3-data.tgz -C /app data

# Windows PowerShell（当前目录）
docker run --rm -v nav3_data:/app/data -v ${PWD}:/backup alpine \
  tar czf /backup/nav3-data.tgz -C /app data

# 恢复（容器需停止）
docker run --rm -v nav3_data:/app/data -v $(pwd):/backup alpine \
  sh -c "rm -rf /app/data/* && tar xzf /backup/nav3-data.tgz -C /"
```

### Docker Compose 示例

```yaml
version: "3.8"
services:
  nav3:
    image: nav3:latest
    container_name: nav3
    ports:
      - "8080:3000"
    environment:
      - PORT=3000
      - DATA_DIR=/app/data
      - JWT_SECRET=请设置一个随机密钥
      - DEV_ORIGIN=http://localhost:8080
    volumes:
      - nav3_data:/app/data
volumes:
  nav3_data:
```

启动 Compose：

```bash
docker compose up -d
```

### 环境变量说明（生产）

- `PORT`：服务端监听端口，默认 `3000`
- `DATA_DIR`：数据目录，镜像默认 `/app/data`
- `JWT_SECRET`：登录态签名密钥，务必使用强随机值
- `DEV_ORIGIN`：仅用于开发跨域调试；生产由后端直接托管前端静态资源时，可设置为站点域名或与端口一致（如 `http://localhost:8080`）

## 数据库存储路径说明（用于卷映射）

- 目录由环境变量 `DATA_DIR` 控制，默认值：`/app/data`
- 实际文件：
  - `users.db` 用户数据
  - `categories.db` 分类数据
  - `links.db` 导航项数据
  - `uploads/icons/` 图标上传目录

推荐将主机路径映射到容器内 `/app/data`，以实现持久化存储与备份。

## 配置项

- `PORT` 服务端端口（默认 `3000`）
- `DATA_DIR` 数据存储根目录（默认 `./data`，Docker 镜像中为 `/app/data`）
- `JWT_SECRET` 登录态签名密钥（请在生产环境设置为强随机值）

## 使用建议

- 生产环境建议通过反向代理（如 Nginx）启用 HTTPS
- 定期备份 `DATA_DIR` 下的 `.db` 文件与 `uploads/icons` 目录
- 如需迁移，只需复制上述目录到新环境并保持 `DATA_DIR` 指向即可
