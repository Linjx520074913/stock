<script setup lang="ts">
import { useRoute } from 'vue-router'
import { computed } from 'vue'

const route = useRoute()

const pageTitle = computed(() => {
  return route.meta.title || '股票分析系统'
})

const pageDescription = computed(() => {
  switch (route.name) {
    case 'Scanner':
      return '筛选换手率>3%且接近日内高点的股票'
    case 'AllStocks':
      return '浏览全部A股市场股票信息'
    default:
      return '专业股票分析工具'
  }
})
</script>

<template>
  <div class="min-h-screen bg-gray-100">
    <header class="bg-white shadow-sm">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div class="py-4">
          <div class="flex justify-between items-center">
            <div>
              <h1 class="text-2xl font-bold text-gray-900">{{ pageTitle }}</h1>
              <p class="text-sm text-gray-600 mt-1">{{ pageDescription }}</p>
            </div>
            
            <!-- 导航菜单 -->
            <nav class="flex space-x-4">
              <router-link
                to="/"
                class="px-4 py-2 rounded-md text-sm font-medium transition-colors"
                :class="$route.name === 'Scanner' 
                  ? 'bg-blue-100 text-blue-700' 
                  : 'text-gray-600 hover:text-gray-900 hover:bg-gray-100'"
              >
                股票筛选
              </router-link>
              <router-link
                to="/all-stocks"
                class="px-4 py-2 rounded-md text-sm font-medium transition-colors"
                :class="$route.name === 'AllStocks' 
                  ? 'bg-blue-100 text-blue-700' 
                  : 'text-gray-600 hover:text-gray-900 hover:bg-gray-100'"
              >
                全部A股
              </router-link>
            </nav>
          </div>
        </div>
      </div>
    </header>

    <main class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <router-view />
    </main>
  </div>
</template>
