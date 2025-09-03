<template>
  <div class="bg-white rounded-lg shadow">
    <!-- 控制面板 -->
    <div class="p-6 border-b border-gray-200">
      <div class="flex items-center justify-between">
        <div>
          <h2 class="text-lg font-semibold text-gray-900">全部A股</h2>
          <p class="text-sm text-gray-500 mt-1">
            浏览所有A股市场股票，点击查看详情
          </p>
        </div>
        <div class="flex space-x-4">
          <!-- 搜索框 -->
          <div class="relative">
            <input
              v-model="searchQuery"
              type="text"
              placeholder="搜索股票代码或名称..."
              class="w-64 px-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            />
            <div class="absolute inset-y-0 right-0 pr-3 flex items-center">
              <svg class="h-5 w-5 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
            </div>
          </div>
          
          <button
            @click="loadAllStocks"
            :disabled="isLoading"
            class="px-6 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors"
          >
            {{ isLoading ? '加载中...' : '加载股票' }}
          </button>
        </div>
      </div>
      
      <!-- 进度条 -->
      <div v-if="isLoading" class="mt-4">
        <div class="flex justify-between text-sm text-gray-600 mb-2">
          <span>加载进度</span>
          <span>{{ progress }}/{{ total }} ({{ progressPercent }}%)</span>
        </div>
        <div class="w-full bg-gray-200 rounded-full h-2">
          <div 
            class="bg-blue-600 h-2 rounded-full transition-all duration-300"
            :style="{ width: progressPercent + '%' }"
          ></div>
        </div>
      </div>
      
      <!-- 错误信息 -->
      <div v-if="error" class="mt-4 p-4 bg-red-50 border border-red-200 rounded-md">
        <p class="text-red-800">{{ error }}</p>
      </div>
    </div>
    
    <!-- 股票列表 -->
    <div class="p-6">
      <div v-if="!isLoading && allStocks.length === 0" class="text-center py-8">
        <div class="text-gray-400">
          <svg class="mx-auto h-12 w-12 mb-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
          </svg>
          <p class="text-lg font-medium">暂无数据</p>
          <p class="text-sm">点击"加载股票"按钮获取全部A股数据</p>
        </div>
      </div>
      
      <div v-else-if="filteredStocks.length > 0">
        <div class="flex justify-between items-center mb-4">
          <h3 class="text-lg font-semibold text-gray-900">
            A股列表 ({{ filteredStocks.length }} / {{ allStocks.length }} 只股票)
          </h3>
        </div>
        
        <!-- 股票网格 -->
        <div class="grid gap-4 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          <div
            v-for="stock in paginatedStocks"
            :key="stock.code"
            @click="selectStock(stock)"
            class="p-4 border border-gray-200 rounded-lg hover:shadow-md hover:border-blue-300 cursor-pointer transition-all"
          >
            <div class="flex justify-between items-start mb-2">
              <div>
                <h4 class="font-semibold text-gray-900 text-sm">{{ stock.name }}</h4>
                <p class="text-xs text-gray-500">{{ stock.code }}</p>
              </div>
              <div class="text-right">
                <p class="text-sm font-bold" :class="getPriceColor(stock)">
                  ¥{{ stock.price.toFixed(2) }}
                </p>
                <p class="text-xs text-gray-500">
                  {{ getChangePercent(stock) }}
                </p>
              </div>
            </div>
            
            <div class="grid grid-cols-2 gap-1 text-xs">
              <div>
                <span class="text-gray-500">换手:</span>
                <span class="ml-1 font-medium">{{ stock.turnoverRate.toFixed(1) }}%</span>
              </div>
              <div>
                <span class="text-gray-500">高:</span>
                <span class="ml-1 font-medium">¥{{ stock.high.toFixed(2) }}</span>
              </div>
            </div>
          </div>
        </div>
        
        <!-- 分页 -->
        <div v-if="totalPages > 1" class="mt-6 flex justify-center">
          <nav class="relative z-0 inline-flex rounded-md shadow-sm -space-x-px">
            <button
              @click="currentPage = Math.max(1, currentPage - 1)"
              :disabled="currentPage === 1"
              class="relative inline-flex items-center px-2 py-2 rounded-l-md border border-gray-300 bg-white text-sm font-medium text-gray-500 hover:bg-gray-50 disabled:bg-gray-100 disabled:cursor-not-allowed"
            >
              上一页
            </button>
            
            <template v-for="page in visiblePages" :key="page">
              <button
                v-if="page !== '...'"
                @click="currentPage = typeof page === 'number' ? page : currentPage"
                :class="[
                  'relative inline-flex items-center px-4 py-2 border text-sm font-medium',
                  page === currentPage
                    ? 'z-10 bg-blue-50 border-blue-500 text-blue-600'
                    : 'bg-white border-gray-300 text-gray-500 hover:bg-gray-50'
                ]"
              >
                {{ page }}
              </button>
              <span v-else class="relative inline-flex items-center px-4 py-2 border border-gray-300 bg-white text-sm font-medium text-gray-700">
                ...
              </span>
            </template>
            
            <button
              @click="currentPage = Math.min(totalPages, currentPage + 1)"
              :disabled="currentPage === totalPages"
              class="relative inline-flex items-center px-2 py-2 rounded-r-md border border-gray-300 bg-white text-sm font-medium text-gray-500 hover:bg-gray-50 disabled:bg-gray-100 disabled:cursor-not-allowed"
            >
              下一页
            </button>
          </nav>
        </div>
      </div>
      
      <div v-else-if="allStocks.length > 0 && filteredStocks.length === 0" class="text-center py-8">
        <div class="text-gray-400">
          <svg class="mx-auto h-12 w-12 mb-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
          <p class="text-lg font-medium">未找到匹配的股票</p>
          <p class="text-sm">请尝试其他搜索条件</p>
        </div>
      </div>
    </div>
  </div>
  
  <!-- 股票详情模态框 -->
  <StockDetailModal
    v-if="selectedStock"
    :stock="selectedStock"
    :is-open="showDetailModal"
    @close="closeDetailModal"
  />
</template>

<script setup lang="ts">
import { ref, computed, watch } from 'vue'
import { useAllStocks } from '../composables/useAllStocks'
import StockDetailModal from './StockDetailModal.vue'
import type { StockData } from '../composables/useStocks'

const { allStocks, isLoading, error, progress, total, progressPercent, loadAllStocks } = useAllStocks()

// 搜索和筛选
const searchQuery = ref('')
const selectedStock = ref<StockData | null>(null)
const showDetailModal = ref(false)

// 分页
const currentPage = ref(1)
const itemsPerPage = 24

const filteredStocks = computed(() => {
  if (!searchQuery.value) return allStocks.value
  
  const query = searchQuery.value.toLowerCase()
  return allStocks.value.filter(stock => 
    stock.name.toLowerCase().includes(query) || 
    stock.code.includes(query)
  )
})

const totalPages = computed(() => Math.ceil(filteredStocks.value.length / itemsPerPage))

const paginatedStocks = computed(() => {
  const start = (currentPage.value - 1) * itemsPerPage
  const end = start + itemsPerPage
  return filteredStocks.value.slice(start, end)
})

const visiblePages = computed(() => {
  const pages = []
  const current = currentPage.value
  const total = totalPages.value
  
  if (total <= 7) {
    for (let i = 1; i <= total; i++) {
      pages.push(i)
    }
  } else {
    if (current <= 4) {
      for (let i = 1; i <= 5; i++) {
        pages.push(i)
      }
      pages.push('...')
      pages.push(total)
    } else if (current >= total - 3) {
      pages.push(1)
      pages.push('...')
      for (let i = total - 4; i <= total; i++) {
        pages.push(i)
      }
    } else {
      pages.push(1)
      pages.push('...')
      for (let i = current - 1; i <= current + 1; i++) {
        pages.push(i)
      }
      pages.push('...')
      pages.push(total)
    }
  }
  
  return pages
})

// 监听搜索查询，重置页码
watch(searchQuery, () => {
  currentPage.value = 1
})

function selectStock(stock: StockData) {
  selectedStock.value = stock
  showDetailModal.value = true
}

function closeDetailModal() {
  showDetailModal.value = false
  selectedStock.value = null
}

function getPriceColor(stock: StockData) {
  if (stock.price > stock.prevClose) return 'text-red-600'
  if (stock.price < stock.prevClose) return 'text-green-600'
  return 'text-gray-900'
}

function getChangePercent(stock: StockData) {
  if (stock.prevClose === 0) return '0.00%'
  const change = ((stock.price - stock.prevClose) / stock.prevClose) * 100
  const sign = change > 0 ? '+' : ''
  return `${sign}${change.toFixed(2)}%`
}
</script>