
# Resy 移动端原型 — 餐厅预订 App

打造一个忠于 Resy 原版视觉的移动端 Web 原型，使用 mock 数据演示完整发现 → 订位 → 个人中心流程。深色系 + 衬线大标题 + Resy 标志性红色强调。

## 视觉系统
- **配色**：深色背景 (#000 / 深炭灰)、米白前景、Resy 红 (#D6332E) 作为 CTA 与强调
- **字体**：衬线字体（如 Playfair / Tiempos 风格）做大标题；无衬线 (Inter) 做正文
- **组件感**：圆角图片卡、紧凑标签 chip、底部 Tab Bar 导航、移动端居中容器（max-w-md）

## 页面与功能

### 1. 底部 Tab Bar（全局）
四个 tab：**Search · Hits · Notify · Account**

### 2. 首页 / 发现（Search Tab）
- 顶部 Hero 搜索栏：地点（city dropdown）、日期、时段 slot（5:00 PM…）、人数（party size）、Events 入口
- "Available tonight near you" 横向滚动卡片（餐厅图 + 名称 + 菜系 · 价格 · 地区 + 可订时段 chip）
- "Featured collections" 合集卡片（如 "Best New Restaurants"、"Date Night"、"Hot This Week"）
- "Notable Nearby" 列表

### 3. 餐厅详情 + 订位
- 顶部大图 carousel + 餐厅名（衬线）+ 评分 / 菜系 / 价格 / 地区
- About / Menu / Photos tabs
- **订位模块**：日期滑动选择条 + 人数选择 + 可用时段红色按钮网格（Indoor / Outdoor / Bar 标签）
- 点击时段 → 确认弹层（餐厅、日期时间、人数、座位类型、cancellation policy）→ "Complete Reservation" → 成功页

### 4. Hits（推荐合集 Tab）
- 编辑精选合集大图卡片流（"The Hit List"、"Resy's Top Rated" 等）
- 点击进入合集详情：标题 + 描述 + 餐厅列表

### 5. Notify（通知 Tab）
- "Get notified when a table opens up"
- 已设置的 Notify 列表（餐厅 + 日期 + 人数 + 状态）
- 模拟新增 Notify 流程

### 6. Account（个人 Tab）
- 头像 + 姓名 + 会员状态
- **Upcoming Reservations**（即将到来的预订卡片，含取消按钮）
- **Past Reservations**
- **Saved / Hearted Restaurants** 收藏网格
- 设置项（Notifications、Payment、About）

## 交互细节
- 所有数据 mock 在 `src/data/` 下（restaurants、collections、reservations、user）
- 心形按钮可本地切换收藏状态（useState）
- 订位成功后写入本地 upcoming reservations（useState / context）
- 路由：`/`（首页）、`/restaurant/:id`、`/hits`、`/collection/:id`、`/notify`、`/account`、`/reservation/:id/confirm`

## 文件结构
- `src/components/BottomTabBar.tsx`、`RestaurantCard.tsx`、`CollectionCard.tsx`、`SearchBar.tsx`、`TimeSlotGrid.tsx`、`MobileShell.tsx`
- `src/pages/`：Home、Restaurant、Hits、Collection、Notify、Account、ReservationConfirm
- `src/data/mockData.ts`
- `src/context/ReservationsContext.tsx`（订位 + 收藏状态）
- 更新 `index.css` 设计 token（Resy 深色 + 红色调）与 Tailwind 字体配置
