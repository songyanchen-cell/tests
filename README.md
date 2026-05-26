# 移动版本稳定性复盘驾驶舱

纯前端版本稳定性复盘工具，基于 Vue 3 + TypeScript + Vite + Element Plus 构建，使用 IndexedDB 本地存储。

## 项目结构

```
stability-cockpit/
├── src/
│   ├── main.ts              # 应用入口
│   ├── App.vue              # 根组件
│   ├── router/
│   │   └── index.ts         # 路由配置
│   ├── stores/
│   │   └── app.ts           # Pinia 状态管理
│   ├── services/
│   │   └── db.ts            # IndexedDB 数据库服务
│   ├── pages/
│   │   ├── Dashboard.vue     # 驾驶舱总览
│   │   ├── Versions.vue      # 版本管理
│   │   ├── Clusters.vue      # 崩溃簇列表
│   │   ├── ClusterDetail.vue # 崩溃簇详情
│   │   ├── Devices.vue       # 机型影响矩阵
│   │   ├── Feedbacks.vue     # 客服反馈关联
│   │   ├── Fixes.vue         # 修复候选优先级
│   │   ├── Postmortem.vue    # 复盘结论生成
│   │   └── Data.vue          # 数据导入导出
│   ├── types/
│   │   └── index.ts         # TypeScript 类型定义
│   ├── utils/
│   │   └── calculations.ts   # 领域计算工具
│   ├── data/
│   │   └── seed.ts          # 种子数据
│   └── styles/
│       └── main.scss        # 全局样式
├── tests/
│   ├── calculations.test.ts  # 计算工具测试
│   ├── seed.test.ts         # 种子数据测试
│   └── types.test.ts        # 类型测试
├── public/
│   └── favicon.svg
├── index.html
├── package.json
├── vite.config.ts
├── tsconfig.json
├── vitest.config.ts
└── README.md
```

## 核心模块

### 1. 版本稳定分总览 (Dashboard)
- 显示选定版本的稳定分、崩溃簇数量、受影响机型数
- 所有版本稳定分对比
- 评分详情（崩溃影响、机型影响、反馈影响）

### 2. 崩溃簇卡片 (Clusters)
- 崩溃签名、次数、严重性、类型
- 按版本/严重性筛选
- 堆栈摘要搜索
- 关联修复候选和复现路径

### 3. 机型影响矩阵 (Devices)
- 按影响分排序的机型列表
- 品牌分布统计
- 高市占机型标记（>5%）
- 崩溃次数和影响分可视化

### 4. 客服反馈关联 (Feedbacks)
- 工单号、摘要、状态、来源
- 与崩溃簇关联
- 按版本/状态/来源筛选

### 5. 修复候选优先级 (Fixes)
- 负责人、优先级、状态
- 与崩溃簇关联
- 复现路径状态标记
- 状态统计看板

### 6. 复现路径记录 (ClusterDetail)
- 步骤化复现流程
- 预期结果记录
- 与修复候选关联

### 7. 复盘结论生成 (Postmortem)
- 结论、根因、影响范围
- 行动项跟踪
- 完成度进度条
- 参与人员管理

### 8. 数据导入导出 (Data)
- JSON 格式导入导出
- 数据预览
- 重置为初始种子数据

## 核心实体

| 实体 | 说明 |
|------|------|
| AppVersion | 应用版本信息 |
| CrashCluster | 崩溃簇（相同堆栈摘要合并） |
| DeviceModel | 设备机型及其市占率 |
| SupportFeedback | 客服反馈工单 |
| ReproductionStep | 复现步骤 |
| FixCandidate | 修复候选 |
| StabilityScore | 稳定分计算结果 |
| PostmortemNote | 复盘结论 |

## 业务规则

1. **稳定分计算**: 根据崩溃率(权重50%)、受影响机型占比(权重35%)、客服反馈量(权重15%)
2. **高市占机型权重**: 市占率 > 5% 的机型标记为高优先级
3. **修复确认限制**: 未关联复现路径的修复候选不能标记为「已确认」
4. **崩溃簇合并**: 相同堆栈摘要的崩溃合并为一个崩溃簇

## 安装依赖

```bash
npm install
```

## 初始化数据

首次运行会自动加载 30+ 条种子数据，包括：
- 5 个应用版本
- 15 个设备机型
- 11 个崩溃簇
- 15 条客服反馈
- 12 个修复候选
- 18 条复现步骤
- 5 条稳定分记录
- 2 条复盘结论

## 启动开发服务器

```bash
npm run dev
```

访问 http://localhost:3000

## 构建生产版本

```bash
npm run build
```

## 预览生产构建

```bash
npm run preview
```

## 运行测试

```bash
npm run test
```

## 测试命令

- `npm run test` - 运行单元测试
- `npm run test:ui` - 运行测试并打开 UI

## 示例数据说明

### 版本数据
- 3.2.0 (Android) - 2024-01-15，新年特版本
- 3.1.8 (iOS) - 2023-12-20，圣诞更新
- 3.1.7 (Android) - 2023-11-28
- 3.1.6 (iOS) - 2023-10-15
- 3.1.5 (Android) - 2023-09-01

### 机型数据
覆盖主流品牌：Xiaomi、华为、OPPO、Vivo、Samsung、Apple、OnePlus、Google、Realme、Honor

### 崩溃簇数据
包含 Java 崩溃和 Native 崩溃，严重性涵盖 Critical/High/Medium/Low

### 反馈数据
工单号格式：SF2024010001 ~ SF2024010015
来源渠道：电话、App、Web、微信

## 数据重置

在「数据管理」页面点击「重置所有数据」可重新加载初始种子数据。

## 技术栈

- Vue 3.4+ (Composition API)
- TypeScript 5+
- Vite 5+
- Element Plus 2.6+
- Pinia 2.1+
- Vue Router 4+
- IndexedDB (via idb)
- Vitest 1.3+

## 浏览器兼容性

- Chrome 90+
- Firefox 90+
- Safari 15+
- Edge 90+

## License

MIT
