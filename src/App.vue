<template>
  <el-config-provider :locale="zhCn">
    <div class="app-container">
      <el-container>
        <el-aside width="200px" class="app-aside">
          <div class="logo">
            <el-icon :size="32"><Odometer /></el-icon>
            <span>稳定性驾驶舱</span>
          </div>
          <el-menu
            :default-active="currentRoute"
            router
            class="app-menu"
            background-color="#304156"
            text-color="#bfcbd9"
            active-text-color="#409EFF"
          >
            <el-menu-item index="/dashboard">
              <el-icon><Odometer /></el-icon>
              <span>驾驶舱总览</span>
            </el-menu-item>
            <el-menu-item index="/versions">
              <el-icon><Monitor /></el-icon>
              <span>版本管理</span>
            </el-menu-item>
            <el-menu-item index="/clusters">
              <el-icon><Warning /></el-icon>
              <span>崩溃簇</span>
            </el-menu-item>
            <el-menu-item index="/devices">
              <el-icon><Cellphone /></el-icon>
              <span>机型矩阵</span>
            </el-menu-item>
            <el-menu-item index="/feedbacks">
              <el-icon><ChatLineSquare /></el-icon>
              <span>客服反馈</span>
            </el-menu-item>
            <el-menu-item index="/fixes">
              <el-icon><Tools /></el-icon>
              <span>修复候选</span>
            </el-menu-item>
            <el-menu-item index="/postmortem">
              <el-icon><Document /></el-icon>
              <span>复盘结论</span>
            </el-menu-item>
            <el-menu-item index="/data">
              <el-icon><Folder /></el-icon>
              <span>数据管理</span>
            </el-menu-item>
          </el-menu>
        </el-aside>
        <el-container>
          <el-header class="app-header">
            <div class="header-title">{{ currentTitle }}</div>
            <div class="header-actions">
              <el-button type="primary" @click="handleRefresh" :loading="store.isLoading">
                <el-icon><Refresh /></el-icon>
                刷新数据
              </el-button>
            </div>
          </el-header>
          <el-main class="app-main">
            <router-view v-if="store.isInitialized" />
            <el-empty v-else description="正在初始化数据..." />
          </el-main>
        </el-container>
      </el-container>
    </div>
  </el-config-provider>
</template>

<script setup lang="ts">
import { computed, onMounted } from 'vue'
import { useRoute } from 'vue-router'
import { ElMessage } from 'element-plus'
import { Odometer, Monitor, Warning, Cellphone, ChatLineSquare, Tools, Document, Folder, Refresh } from '@element-plus/icons-vue'
import zhCn from 'element-plus/dist/locale/zh-cn.mjs'
import { useAppStore } from '@/stores/app'

const route = useRoute()
const store = useAppStore()

const currentRoute = computed(() => route.path)
const currentTitle = computed(() => (route.meta.title as string) || '移动版本稳定性复盘驾驶舱')

onMounted(async () => {
  try {
    await store.initialize()
  } catch (error) {
    ElMessage.error('数据初始化失败')
  }
})

async function handleRefresh() {
  await store.loadAllData()
  ElMessage.success('数据已刷新')
}
</script>

<style lang="scss">
.app-container {
  height: 100vh;
  overflow: hidden;
}

.app-aside {
  background-color: #304156;
  .logo {
    display: flex;
    align-items: center;
    gap: 8px;
    padding: 20px;
    color: #fff;
    font-size: 16px;
    font-weight: bold;
  }
  .app-menu {
    border-right: none;
  }
}

.app-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  background: #fff;
  border-bottom: 1px solid #e6e6e6;
  .header-title {
    font-size: 18px;
    font-weight: 500;
  }
}

.app-main {
  background: #f5f7fa;
  padding: 16px;
  overflow-y: auto;
}
</style>
