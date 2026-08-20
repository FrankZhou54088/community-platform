# 社区平台（仿小红书社区）

一个面向高并发社交场景的前后端分离社区平台。后端采用 Spring Cloud Alibaba 微服务架构，覆盖认证、用户、笔记、互动关系、计数、评论、搜索、对象存储、分布式 ID 与数据对齐等核心链路；前端基于 Vue 3 + Vite，实现内容发现、搜索、发布与社交互动页面。

> 项目性质：本仓库用于个人学习、工程实践与求职作品展示。代码已移除个人化署名；公开发布前仍应根据实际来源补充准确的上游链接、授权说明和 LICENSE，不应将未经独立完成的部分描述为原创。

## 项目亮点

- 按业务边界拆分网关、认证、用户、笔记、关系、计数、评论、搜索等服务，并通过 Maven 多模块统一依赖版本。
- 基于 Gateway + Sa-Token 完成统一路由、认证校验和用户上下文透传。
- 使用 Redis + Caffeine 构建二级缓存，针对缓存穿透、击穿和雪崩设计保护策略。
- 点赞与收藏链路使用 Redis Roaring Bitmap、ZSET、Lua 和 RocketMQ，兼顾状态判断、原子操作与异步落库。
- 关注/取关使用 Redis 缓存、Lua 原子操作和 RocketMQ 顺序消息，消费端通过数据库唯一约束保证幂等。
- 计数服务使用 BufferTrigger 聚合变更，批量写入 Redis，并异步削峰落库。
- 数据对齐服务使用 XXL-Job、日增量表和分片广播任务补偿计数，保证最终一致性。
- 搜索服务通过 Canal 监听 MySQL Binlog，实时维护 Elasticsearch 笔记和用户索引。
- 评论链路包含 MQ 发送重试与兜底、批量消费、热度计算、二级评论分页和点赞合并写入。
- 基于美团 Leaf 实现号段与雪花两种分布式 ID 生成模式。
- 提供 Vue 3 Web 前端，通过 Gateway 统一访问后端服务，支持瀑布流、搜索、笔记详情、登录、发布、点赞、收藏、关注和评论。

## 架构概览

```mermaid
flowchart LR
    Web[Vue 3 Web 前端] -->|REST / 文件上传| Gateway[Gateway 网关]
    Gateway --> Auth[认证服务]
    Gateway --> User[用户服务]
    Gateway --> Note[笔记服务]
    Gateway --> Relation[关系服务]
    Gateway --> Comment[评论服务]

    Note --> OSS[对象存储服务]
    Note --> KV[KV 短文本服务]
    Note --> ID[分布式 ID 服务]
    Note --> MQ[RocketMQ]
    Relation --> MQ
    Comment --> MQ
    MQ --> Count[计数服务]
    MQ --> Align[数据对齐服务]

    User --> MySQL[(MySQL)]
    Note --> MySQL
    Relation --> MySQL
    Comment --> MySQL
    Count --> MySQL
    User --> Redis[(Redis)]
    Note --> Redis
    Relation --> Redis
    Count --> Redis
    KV --> Cassandra[(Cassandra)]
    Align --> XXL[XXL-Job]
    Search[搜索服务] --> ES[(Elasticsearch)]
    Canal[Canal] --> Search
    MySQL --> Canal
```

## 服务模块

| 模块 | 职责 |
| --- | --- |
| `community-framework` | 通用响应、异常、校验、用户上下文、操作日志与 Jackson Starter |
| `community-gateway` | 路由、鉴权、负载均衡、用户 ID 透传 |
| `community-auth` | 账号/验证码登录、注册、登出、密码修改与短信发送 |
| `community-user` | 用户资料、密码与二级缓存 |
| `community-note` | 笔记发布、编辑、详情、点赞、收藏与缓存一致性 |
| `community-user-relation` | 关注、取关、关注列表与粉丝列表 |
| `community-comment` | 评论发布、分页、删除、点赞与热度计算 |
| `community-count` | 粉丝、关注、点赞、收藏和评论等聚合计数 |
| `community-data-align` | 日增量记录、分片任务与计数补偿 |
| `community-search` | 笔记/用户检索与增量索引同步 |
| `community-oss` | MinIO、阿里云 OSS 可切换存储策略 |
| `community-kv` | 基于 Cassandra 的笔记正文、评论内容存储 |
| `community-distributed-id-generator` | Leaf 号段与雪花 ID |
| `community-web` | Vue 3 社区分享平台前端：发现、搜索、详情、登录、发布与互动 |

## 核心链路

### 点赞与收藏

1. Lua 脚本在 Redis 内完成状态检查与写入，减少网络往返并保证原子性。
2. Roaring Bitmap 保存用户的点赞/收藏集合，ZSET 支持有序列表查询。
3. RocketMQ 将高频写操作异步化，消费者使用限流器保护数据库。
4. 更新或删除数据时通过广播消息清理集群节点的本地缓存。

### 关注与取关

1. Redis + Lua 原子更新关系缓存。
2. RocketMQ 顺序消息保证同一用户关系操作的先后顺序。
3. 消费端依靠联合唯一索引实现幂等写入。
4. 关注列表和粉丝列表基于 ZSET 进行游标式分页与热点缓存。

### 计数与最终一致性

1. 计数服务消费用户行为消息，通过 BufferTrigger 按数量或时间窗口聚合。
2. 聚合数据先写 Redis，再经限流消费者批量落库。
3. 数据对齐服务记录每日变更主体，由 XXL-Job 分片任务进行离线校准。

### Web 前端交互

1. 首页以响应式瀑布流展示笔记卡片，并支持按旅行、美食、穿搭等分类筛选。
2. 搜索请求经 `/api` 代理转发至 Gateway，再调用搜索服务获取真实结果。
3. 笔记详情弹窗支持多图切换、评论加载、点赞、收藏和关注操作。
4. 登录模块支持密码与短信验证码两种方式，Token 保存在浏览器本地并随请求透传。
5. 发布模块支持最多 9 张图片预览、OSS 上传和笔记内容提交。
6. 后端暂未提供发现页推荐流接口，因此首页使用内置演示数据；搜索结果及登录后的互动操作对接真实微服务接口。

## 技术栈

- Java 17、Spring Boot 3.0.2
- Spring Cloud 2022.0.0、Spring Cloud Alibaba 2022.0.0.0
- Nacos、Gateway、OpenFeign、Sa-Token
- MyBatis、MySQL、Druid
- Redis、Caffeine、Lua、Roaring Bitmap
- RocketMQ、BufferTrigger、XXL-Job
- Elasticsearch 7.3、Canal、Cassandra、ZooKeeper
- MinIO、阿里云 OSS、Leaf
- Vue 3.5、Vite 6、原生 Fetch API、CSS 响应式布局

## 本地运行

### 1. 环境要求

- JDK 17
- Maven 3.9+
- Node.js 20+、npm 10+
- MySQL 8、Redis（需要 Bloom/Roaring Bitmap 相关模块）
- Nacos、RocketMQ、ZooKeeper
- 按需启动 Cassandra、Elasticsearch、Canal、MinIO、XXL-Job

### 2. 配置环境变量

```bash
cp .env.example .env
# 填写本机配置后，将变量导入当前终端
set -a
source .env
set +a
```

真实密码、Token 和云厂商密钥不要写入 YAML 或提交到 Git。各服务的本地默认地址位于 `application-dev.yml` 和 `bootstrap.yml`。

### 3. 构建

```bash
mvn clean package -DskipTests
```

前端单独构建：

```bash
cd community-web
npm ci
npm run build
```

### 4. 推荐启动顺序

1. MySQL、Redis、Nacos、RocketMQ、ZooKeeper 等基础设施。
2. 分布式 ID、OSS、KV、用户等基础服务。
3. 笔记、关系、评论、计数、数据对齐、搜索服务。
4. 认证服务。
5. Gateway，默认端口为 `8000`。

### 5. 启动前端

```bash
cd community-web
npm ci
npm run dev
```

访问 `http://localhost:7070`。开发服务器会将 `/api` 请求代理到 `http://127.0.0.1:8000`；如需修改网关地址，可复制 `community-web/.env.example` 为 `.env.local` 并设置 `VITE_GATEWAY_TARGET`。更多接口和演示数据说明见 [`community-web/README.md`](community-web/README.md)。

## 公开仓库说明

- 仓库不包含真实生产配置、历史日志、IDE 文件和构建产物。
- 当前未提供完整数据库初始化脚本和 Docker Compose，首次运行前需要补齐对应环境。
- 首页发现流暂时使用演示数据；搜索、认证、上传、笔记详情和互动操作已接入真实后端接口。
- 性能数字只有在同时提供压测脚本、机器配置、并发模型与原始报告时才应写入 README 或简历。
- 若代码来源于课程或上游项目，请在仓库说明中准确标注来源，并在确认授权后选择合适的开源许可证。

## Roadmap

- [ ] 补齐数据库 DDL 与初始化数据
- [ ] 提供 Docker Compose 本地开发环境
- [ ] 增加接口文档和核心链路自动化测试
- [ ] 补充可复现的 JMeter 压测脚本与报告
- [x] 增加前端演示与真实接口调用封装
- [ ] 增加前端组件测试、页面截图和在线演示地址
