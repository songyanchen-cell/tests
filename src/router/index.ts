import { createRouter, createWebHistory } from 'vue-router'
import type { RouteRecordRaw } from 'vue-router'

const routes: RouteRecordRaw[] = [
  {
    path: '/',
    redirect: '/dashboard'
  },
  {
    path: '/dashboard',
    name: 'Dashboard',
    component: () => import('@/pages/Dashboard.vue'),
    meta: { title: '驾驶舱总览', icon: 'Odometer' }
  },
  {
    path: '/versions',
    name: 'Versions',
    component: () => import('@/pages/Versions.vue'),
    meta: { title: '版本管理', icon: 'Monitor' }
  },
  {
    path: '/clusters',
    name: 'Clusters',
    component: () => import('@/pages/Clusters.vue'),
    meta: { title: '崩溃簇', icon: 'Warning' }
  },
  {
    path: '/clusters/:id',
    name: 'ClusterDetail',
    component: () => import('@/pages/ClusterDetail.vue'),
    meta: { title: '崩溃簇详情', hidden: true }
  },
  {
    path: '/devices',
    name: 'Devices',
    component: () => import('@/pages/Devices.vue'),
    meta: { title: '机型影响矩阵', icon: 'Cellphone' }
  },
  {
    path: '/feedbacks',
    name: 'Feedbacks',
    component: () => import('@/pages/Feedbacks.vue'),
    meta: { title: '客服反馈', icon: 'ChatLineSquare' }
  },
  {
    path: '/fixes',
    name: 'Fixes',
    component: () => import('@/pages/Fixes.vue'),
    meta: { title: '修复候选', icon: 'Tools' }
  },
  {
    path: '/postmortem',
    name: 'Postmortem',
    component: () => import('@/pages/Postmortem.vue'),
    meta: { title: '复盘结论', icon: 'Document' }
  },
  {
    path: '/data',
    name: 'Data',
    component: () => import('@/pages/Data.vue'),
    meta: { title: '数据管理', icon: 'Folder' }
  }
]

const router = createRouter({
  history: createWebHistory(),
  routes
})

router.beforeEach((to, _from, next) => {
  if (to.meta.title) {
    document.title = `${to.meta.title} - 移动版本稳定性复盘驾驶舱`
  }
  next()
})

export default router
