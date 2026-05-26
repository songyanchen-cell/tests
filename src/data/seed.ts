import type {
  AppVersion,
  CrashCluster,
  DeviceModel,
  SupportFeedback,
  ReproductionStep,
  FixCandidate,
  StabilityScore,
  PostmortemNote
} from '@/types'

export const seedVersions: Omit<AppVersion, 'id'>[] = [
  { version: '3.2.0', releaseDate: '2024-01-15', platform: 'Android', buildNumber: '10032', note: '新年特版本' },
  { version: '3.1.8', releaseDate: '2023-12-20', platform: 'iOS', buildNumber: '8921', note: '圣诞更新' },
  { version: '3.1.7', releaseDate: '2023-11-28', platform: 'Android', buildNumber: '9876', note: '' },
  { version: '3.1.6', releaseDate: '2023-10-15', platform: 'iOS', buildNumber: '8543', note: '' },
  { version: '3.1.5', releaseDate: '2023-09-01', platform: 'Android', buildNumber: '9120', note: '' }
]

export const seedDeviceModels: Omit<DeviceModel, 'id'>[] = [
  { brand: 'Xiaomi', model: 'Mi 13 Pro', os: 'Android', osVersion: '14', marketShare: 8.5, crashCount: 156, resolution: '1440x3200', chip: 'Snapdragon 8 Gen 2' },
  { brand: 'Xiaomi', model: 'Redmi K60', os: 'Android', osVersion: '13', marketShare: 6.2, crashCount: 89, resolution: '1220x2712', chip: 'Snapdragon 8+ Gen 1' },
  { brand: 'Huawei', model: 'Mate 60 Pro', os: 'Android', osVersion: '12', marketShare: 7.8, crashCount: 234, resolution: '1260x2720', chip: 'Kirin 9000s' },
  { brand: 'Huawei', model: 'P50 Pro', os: 'Android', osVersion: '11', marketShare: 5.4, crashCount: 67, resolution: '1224x2700', chip: 'Kirin 9000' },
  { brand: 'OPPO', model: 'Find X7 Pro', os: 'Android', osVersion: '14', marketShare: 4.5, crashCount: 45, resolution: '1440x3216', chip: 'Dimensity 9300' },
  { brand: 'Vivo', model: 'X100 Pro', os: 'Android', osVersion: '14', marketShare: 4.1, crashCount: 78, resolution: '1260x2800', chip: 'Dimensity 9300' },
  { brand: 'Samsung', model: 'Galaxy S24 Ultra', os: 'Android', osVersion: '14', marketShare: 9.2, crashCount: 189, resolution: '1440x3200', chip: 'Snapdragon 8 Gen 3' },
  { brand: 'Samsung', model: 'Galaxy A54', os: 'Android', osVersion: '13', marketShare: 3.8, crashCount: 34, resolution: '1080x2340', chip: 'Exynos 1380' },
  { brand: 'Apple', model: 'iPhone 15 Pro Max', os: 'iOS', osVersion: '17.2', marketShare: 11.5, crashCount: 267, resolution: '1290x2796', chip: 'A17 Pro' },
  { brand: 'Apple', model: 'iPhone 14', os: 'iOS', osVersion: '17.2', marketShare: 8.3, crashCount: 145, resolution: '1170x2556', chip: 'A15 Bionic' },
  { brand: 'OnePlus', model: '12', os: 'Android', osVersion: '14', marketShare: 3.2, crashCount: 56, resolution: '1440x3168', chip: 'Snapdragon 8 Gen 3' },
  { brand: 'Google', model: 'Pixel 8 Pro', os: 'Android', osVersion: '14', marketShare: 2.1, crashCount: 23, resolution: '1344x2992', chip: 'Tensor G3' },
  { brand: 'Realme', model: 'GT5 Pro', os: 'Android', osVersion: '13', marketShare: 2.8, crashCount: 41, resolution: '1240x2772', chip: 'Snapdragon 8 Gen 3' },
  { brand: 'Honor', model: 'Magic6 Pro', os: 'Android', osVersion: '14', marketShare: 4.6, crashCount: 72, resolution: '1280x2800', chip: 'Snapdragon 8 Gen 3' },
  { brand: 'Xiaomi', model: 'Mix Fold 3', os: 'Android', osVersion: '14', marketShare: 1.5, crashCount: 28, resolution: '1916x2160', chip: 'Snapdragon 8 Gen 2' }
]

export const seedCrashClusters: Omit<CrashCluster, 'id'>[] = [
  {
    signature: 'java.lang.NullPointerException: Attempt to invoke virtual method',
    count: 892,
    firstOccurrence: '2024-01-16T08:23:45',
    lastOccurrence: '2024-01-20T14:56:12',
    versionId: 1,
    deviceModelIds: [1, 2, 3, 4, 7],
    stackSummary: 'NullPointerException in UserProfileManager.getUserInfo()',
    isNative: false,
    severity: 'critical'
  },
  {
    signature: 'android.app.ActivityThread.performResumeActivity',
    count: 567,
    firstOccurrence: '2024-01-17T10:12:33',
    lastOccurrence: '2024-01-21T09:34:21',
    versionId: 1,
    deviceModelIds: [1, 3, 7, 9, 10],
    stackSummary: 'Activity resume failed with ANR after 5000ms',
    isNative: false,
    severity: 'high'
  },
  {
    signature: ' libc.so tgkill',
    count: 234,
    firstOccurrence: '2024-01-18T15:45:00',
    lastOccurrence: '2024-01-20T22:10:45',
    versionId: 1,
    deviceModelIds: [3, 7, 9],
    stackSummary: 'Native crash in rendering engine',
    isNative: true,
    severity: 'critical'
  },
  {
    signature: 'java.lang.OutOfMemoryError: java heap size exceeded',
    count: 189,
    firstOccurrence: '2024-01-15T20:30:00',
    lastOccurrence: '2024-01-19T08:15:30',
    versionId: 1,
    deviceModelIds: [1, 6, 7, 11],
    stackSummary: 'OOM during large image loading in GalleryFragment',
    isNative: false,
    severity: 'high'
  },
  {
    signature: 'android.media.MediaPlayer.prepareAsync',
    count: 145,
    firstOccurrence: '2024-01-19T09:00:00',
    lastOccurrence: '2024-01-21T18:45:00',
    versionId: 1,
    deviceModelIds: [2, 4, 5, 8],
    stackSummary: 'MediaPlayer callback not fired',
    isNative: false,
    severity: 'medium'
  },
  {
    signature: 'kotlinx.coroutines.Job.invoke',
    count: 321,
    firstOccurrence: '2024-01-16T11:20:00',
    lastOccurrence: '2024-01-22T16:30:00',
    versionId: 2,
    deviceModelIds: [9, 10, 13, 14],
    stackSummary: 'Coroutine cancellation exception in network request',
    isNative: false,
    severity: 'high'
  },
  {
    signature: 'com.squareup.okhttp3.Call.execute',
    count: 278,
    firstOccurrence: '2024-01-17T14:30:00',
    lastOccurrence: '2024-01-20T20:15:00',
    versionId: 2,
    deviceModelIds: [1, 5, 6, 9, 12],
    stackSummary: 'HTTP request timeout after 30s',
    isNative: false,
    severity: 'medium'
  },
  {
    signature: 'android.view.Choreographer.doFrame',
    count: 412,
    firstOccurrence: '2024-01-18T08:00:00',
    lastOccurrence: '2024-01-22T10:00:00',
    versionId: 3,
    deviceModelIds: [1, 2, 3, 4, 5, 6, 7, 8],
    stackSummary: 'Frame drop detected: skipped 12 frames in ListView scrolling',
    isNative: false,
    severity: 'medium'
  },
  {
    signature: 'java.lang.IllegalStateException: Fragment not attached to Activity',
    count: 167,
    firstOccurrence: '2024-01-19T16:45:00',
    lastOccurrence: '2024-01-21T14:20:00',
    versionId: 3,
    deviceModelIds: [2, 5, 9, 11],
    stackSummary: 'Fragment callback after destruction',
    isNative: false,
    severity: 'low'
  },
  {
    signature: 'android.content.res.AssetManager.getResourceText',
    count: 98,
    firstOccurrence: '2024-01-20T10:30:00',
    lastOccurrence: '2024-01-22T09:00:00',
    versionId: 4,
    deviceModelIds: [3, 7, 9, 10, 14],
    stackSummary: 'Resource not found: layout/main_activity_v2',
    isNative: false,
    severity: 'high'
  },
  {
    signature: 'dalvik.system.VMStack.getThreadStackTrace',
    count: 76,
    firstOccurrence: '2024-01-21T11:00:00',
    lastOccurrence: '2024-01-22T15:30:00',
    versionId: 5,
    deviceModelIds: [1, 4, 6, 8, 12],
    stackSummary: 'Thread deadlock in DatabaseManager',
    isNative: false,
    severity: 'critical'
  }
]

export const seedSupportFeedbacks: Omit<SupportFeedback, 'id'>[] = [
  { ticketNo: 'SF2024010001', summary: 'APP启动后立即闪退，无法进入首页', description: '用户反映更新3.2.0后首次启动APP时出现闪退现象', crashClusterId: 1, deviceModelId: 1, appVersionId: 1, customerId: 'C10001', createTime: '2024-01-16T09:15:00', status: 'resolved', source: 'phone' },
  { ticketNo: 'SF2024010002', summary: '播放视频时随机崩溃', description: '观看视频超过5分钟后APP自动退出', crashClusterId: 5, deviceModelId: 2, appVersionId: 1, customerId: 'C10002', createTime: '2024-01-17T11:30:00', status: 'processing', source: 'app' },
  { ticketNo: 'SF2024010003', summary: '页面滑动卡顿后崩溃', description: '在商品列表页快速滑动时APP崩溃', crashClusterId: 8, deviceModelId: 4, appVersionId: 3, customerId: 'C10003', createTime: '2024-01-18T14:20:00', status: 'open', source: 'web' },
  { ticketNo: 'SF2024010004', summary: '上传图片失败后APP闪退', description: '尝试上传头像时选择大图后闪退', crashClusterId: 4, deviceModelId: 6, appVersionId: 1, customerId: 'C10004', createTime: '2024-01-19T16:45:00', status: 'resolved', source: 'wechat' },
  { ticketNo: 'SF2024010005', summary: 'iOS版本消息推送后崩溃', description: '收到推送通知后点击进入APP崩溃', crashClusterId: 6, deviceModelId: 9, appVersionId: 2, customerId: 'C10005', createTime: '2024-01-19T20:00:00', status: 'closed', source: 'phone' },
  { ticketNo: 'SF2024010006', summary: '夜间模式切换后白屏', description: '切换到深色模式后界面显示异常', crashClusterId: 9, deviceModelId: 5, appVersionId: 3, customerId: 'C10006', createTime: '2024-01-20T10:30:00', status: 'open', source: 'app' },
  { ticketNo: 'SF2024010007', summary: '华为机型特定崩溃问题', description: 'Mate60Pro用户频繁崩溃', crashClusterId: 2, deviceModelId: 3, appVersionId: 1, customerId: 'C10007', createTime: '2024-01-20T15:15:00', status: 'processing', source: 'phone' },
  { ticketNo: 'SF2024010008', summary: '网络请求超时导致APP无响应', description: '在弱网环境下APP卡死无法操作', crashClusterId: 7, deviceModelId: 7, appVersionId: 2, customerId: 'C10008', createTime: '2024-01-21T09:00:00', status: 'open', source: 'web' },
  { ticketNo: 'SF2024010009', summary: '三星S24闪退问题', description: '最新三星旗舰机频繁闪退', crashClusterId: 3, deviceModelId: 7, appVersionId: 1, customerId: 'C10009', createTime: '2024-01-21T11:30:00', status: 'resolved', source: 'app' },
  { ticketNo: 'SF2024010010', summary: '切换账号后数据异常', description: '退出登录重新登录后数据丢失', crashClusterId: 1, deviceModelId: 11, appVersionId: 1, customerId: 'C10010', createTime: '2024-01-22T14:00:00', status: 'processing', source: 'wechat' },
  { ticketNo: 'SF2024010011', summary: 'APP占用内存过高', description: '使用一段时间后内存占用超过1GB', crashClusterId: 4, deviceModelId: 1, appVersionId: 1, customerId: 'C10011', createTime: '2024-01-22T16:30:00', status: 'open', source: 'phone' },
  { ticketNo: 'SF2024010012', summary: '搜索功能无响应', description: '输入关键词搜索时APP卡住', crashClusterId: 11, deviceModelId: 4, appVersionId: 5, customerId: 'C10012', createTime: '2024-01-22T18:45:00', status: 'closed', source: 'app' },
  { ticketNo: 'SF2024010013', summary: '评论区加载失败', description: '进入评论区页面空白', crashClusterId: 7, deviceModelId: 12, appVersionId: 2, customerId: 'C10013', createTime: '2024-01-23T10:00:00', status: 'open', source: 'web' },
  { ticketNo: 'SF2024010014', summary: '支付完成后崩溃', description: '完成支付后APP闪退', crashClusterId: 1, deviceModelId: 9, appVersionId: 1, customerId: 'C10014', createTime: '2024-01-23T11:15:00', status: 'resolved', source: 'phone' },
  { ticketNo: 'SF2024010015', summary: 'Android资源加载异常', description: '部分界面显示异常', crashClusterId: 10, deviceModelId: 3, appVersionId: 4, customerId: 'C10015', createTime: '2024-01-23T14:30:00', status: 'processing', source: 'app' }
]

export const seedReproductionSteps: Omit<ReproductionStep, 'id'>[] = [
  { clusterId: 1, stepOrder: 1, description: '首次启动APP', expectedResult: '正常显示启动页' },
  { clusterId: 1, stepOrder: 2, description: '点击同意隐私政策', expectedResult: '进入主页面' },
  { clusterId: 1, stepOrder: 3, description: '等待3秒', expectedResult: 'APP闪退' },
  { clusterId: 2, stepOrder: 1, description: '打开任意视频播放页', expectedResult: '视频正常加载' },
  { clusterId: 2, stepOrder: 2, description: '播放视频超过5分钟', expectedResult: 'APP崩溃' },
  { clusterId: 4, stepOrder: 1, description: '进入个人中心', expectedResult: '正常显示' },
  { clusterId: 4, stepOrder: 2, description: '点击头像选择图片', expectedResult: '打开相册' },
  { clusterId: 4, stepOrder: 3, description: '选择超过5MB的图片', expectedResult: 'APP闪退' },
  { clusterId: 6, stepOrder: 1, description: '收到推送通知', expectedResult: '通知显示正常' },
  { clusterId: 6, stepOrder: 2, description: '点击通知', expectedResult: 'APP崩溃' },
  { clusterId: 7, stepOrder: 1, description: '在设置中开启飞行模式', expectedResult: '网络断开' },
  { clusterId: 7, stepOrder: 2, description: '尝试刷新首页', expectedResult: '显示加载超时' },
  { clusterId: 7, stepOrder: 3, description: '等待30秒', expectedResult: 'APP无响应' },
  { clusterId: 8, stepOrder: 1, description: '进入商品列表页', expectedResult: '列表正常显示' },
  { clusterId: 8, stepOrder: 2, description: '快速上下滑动列表', expectedResult: 'APP崩溃' },
  { clusterId: 11, stepOrder: 1, description: '打开数据库操作页面', expectedResult: '正常显示' },
  { clusterId: 11, stepOrder: 2, description: '执行批量删除操作', expectedResult: '死锁发生' },
  { clusterId: 11, stepOrder: 3, description: '尝试其他数据库操作', expectedResult: 'APP卡死' }
]

export const seedFixCandidates: Omit<FixCandidate, 'id'>[] = [
  { clusterId: 1, title: '修复UserProfileManager空指针异常', description: '增加空值判断处理', owner: '张三', status: 'fixed', priority: 'P0', fixVersion: '3.2.1', hasReproductionPath: true, createdAt: '2024-01-16T10:00:00', updatedAt: '2024-01-18T16:00:00' },
  { clusterId: 2, title: '优化ActivityResume超时问题', description: '增加超时监控和降级策略', owner: '李四', status: 'confirmed', priority: 'P1', hasReproductionPath: true, createdAt: '2024-01-17T11:00:00', updatedAt: '2024-01-19T14:00:00' },
  { clusterId: 3, title: '修复渲染引擎Native崩溃', description: '更新OpenGL ES版本', owner: '王五', status: 'investigating', priority: 'P0', hasReproductionPath: false, createdAt: '2024-01-18T16:00:00', updatedAt: '2024-01-20T10:00:00' },
  { clusterId: 4, title: '优化大图加载内存管理', description: '实现图片压缩和缓存淘汰策略', owner: '赵六', status: 'confirmed', priority: 'P1', hasReproductionPath: true, createdAt: '2024-01-19T09:00:00', updatedAt: '2024-01-21T11:00:00' },
  { clusterId: 5, title: '修复MediaPlayer回调问题', description: '增加回调状态校验', owner: '钱七', status: 'fixing', priority: 'P2', hasReproductionPath: true, createdAt: '2024-01-20T14:00:00', updatedAt: '2024-01-22T09:00:00' },
  { clusterId: 6, title: '修复协程取消异常处理', description: '优化协程异常捕获逻辑', owner: '孙八', status: 'confirmed', priority: 'P1', fixVersion: '3.1.9', hasReproductionPath: true, createdAt: '2024-01-19T12:00:00', updatedAt: '2024-01-21T15:00:00' },
  { clusterId: 7, title: '优化HTTP请求超时处理', description: '增加重试和熔断机制', owner: '周九', status: 'pending', priority: 'P2', hasReproductionPath: true, createdAt: '2024-01-21T10:00:00', updatedAt: '2024-01-21T10:00:00' },
  { clusterId: 8, title: '优化ListView渲染性能', description: '使用RecyclerView替代并优化adapter', owner: '吴十', status: 'investigating', priority: 'P2', hasReproductionPath: false, createdAt: '2024-01-22T09:00:00', updatedAt: '2024-01-22T09:00:00' },
  { clusterId: 9, title: '修复Fragment生命周期问题', description: '增加Fragment attach检查', owner: '郑十一', status: 'wontfix', priority: 'P3', hasReproductionPath: true, createdAt: '2024-01-20T16:00:00', updatedAt: '2024-01-22T11:00:00' },
  { clusterId: 10, title: '修复资源文件缺失问题', description: '补充缺失的layout文件', owner: '王十二', status: 'fixed', priority: 'P1', fixVersion: '3.1.7', hasReproductionPath: true, createdAt: '2024-01-21T13:00:00', updatedAt: '2024-01-23T10:00:00' },
  { clusterId: 11, title: '修复数据库死锁问题', description: '优化事务隔离级别', owner: '刘十三', status: 'confirmed', priority: 'P0', hasReproductionPath: true, createdAt: '2024-01-22T15:00:00', updatedAt: '2024-01-23T09:00:00' },
  { clusterId: 1, title: '增加启动页错误边界', description: '捕获异常防止闪退', owner: '陈十四', status: 'pending', priority: 'P1', hasReproductionPath: false, createdAt: '2024-01-23T11:00:00', updatedAt: '2024-01-23T11:00:00' }
]

export const seedStabilityScores: Omit<StabilityScore, 'id'>[] = [
  { versionId: 1, score: 65, crashRate: 0.023, affectedDeviceRatio: 0.42, feedbackCount: 8, calculatedAt: '2024-01-23T00:00:00', breakdown: { crashWeight: 35, deviceWeight: 20, feedbackWeight: 10 } },
  { versionId: 2, score: 72, crashRate: 0.015, affectedDeviceRatio: 0.35, feedbackCount: 4, calculatedAt: '2024-01-23T00:00:00', breakdown: { crashWeight: 30, deviceWeight: 27, feedbackWeight: 15 } },
  { versionId: 3, score: 78, crashRate: 0.012, affectedDeviceRatio: 0.55, feedbackCount: 2, calculatedAt: '2024-01-23T00:00:00', breakdown: { crashWeight: 28, deviceWeight: 35, feedbackWeight: 15 } },
  { versionId: 4, score: 85, crashRate: 0.006, affectedDeviceRatio: 0.28, feedbackCount: 1, calculatedAt: '2024-01-23T00:00:00', breakdown: { crashWeight: 25, deviceWeight: 40, feedbackWeight: 20 } },
  { versionId: 5, score: 55, crashRate: 0.031, affectedDeviceRatio: 0.38, feedbackCount: 1, calculatedAt: '2024-01-23T00:00:00', breakdown: { crashWeight: 40, deviceWeight: 10, feedbackWeight: 5 } }
]

export const seedPostmortemNotes: Omit<PostmortemNote, 'id'>[] = [
  {
    versionId: 1,
    conclusion: '3.2.0版本稳定性较差，主要问题集中在启动阶段空指针异常和渲染引擎Native崩溃。',
    rootCause: '发布前代码审查不充分，缺少对边缘机型的兼容性测试。',
    impact: '影响用户约12万次启动，约8%的高端机型用户受影响。',
    actions: [
      { id: 'a1', description: '建立启动流程专项测试用例', owner: '测试组', dueDate: '2024-02-01', status: 'in_progress' },
      { id: 'a2', description: '增加Native崩溃监监控告警', owner: '客户端组', dueDate: '2024-01-30', status: 'completed' },
      { id: 'a3', description: '发布前增加3款高市占机型兼容性测试', owner: 'QA组', dueDate: '2024-02-05', status: 'open' }
    ],
    participants: ['张三(客户端)', '李四(测试)', '王五(产品)'],
    meetingDate: '2024-01-24',
    createdAt: '2024-01-24T10:00:00',
    updatedAt: '2024-01-24T15:00:00'
  },
  {
    versionId: 2,
    conclusion: 'iOS版本协程使用不当导致部分场景崩溃，已确认修复方案。',
    rootCause: '协程取消时未正确处理异常边界情况。',
    impact: '影响推送场景用户约3万人次。',
    actions: [
      { id: 'b1', description: 'Review所有协程使用代码', owner: 'iOS组', dueDate: '2024-01-31', status: 'in_progress' }
    ],
    participants: ['孙八(iOS)', '周九(iOS)'],
    meetingDate: '2024-01-22',
    createdAt: '2024-01-22T14:00:00',
    updatedAt: '2024-01-22T18:00:00'
  }
]

export function generateAllSeedData() {
  return {
    appVersions: seedVersions,
    crashClusters: seedCrashClusters,
    deviceModels: seedDeviceModels,
    supportFeedbacks: seedSupportFeedbacks,
    reproductionSteps: seedReproductionSteps,
    fixCandidates: seedFixCandidates,
    stabilityScores: seedStabilityScores,
    postmortemNotes: seedPostmortemNotes
  }
}
