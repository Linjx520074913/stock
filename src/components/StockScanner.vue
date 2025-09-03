<template>
  <div class="bg-white rounded-lg shadow">
    <!-- 控制面板 -->
    <div class="p-6 border-b border-gray-200">
      <div class="flex items-center justify-between">
        <div>
          <h2 class="text-lg font-semibold text-gray-900">股票筛选</h2>
          <p class="text-sm text-gray-500 mt-1">
            筛选条件：换手率 > 3%，当前价格 ≥ 日内最高价的95%
          </p>
        </div>
        <button
          @click="scanStocks"
          :disabled="isLoading"
          class="px-6 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors"
        >
          {{ isLoading ? '扫描中...' : '开始扫描' }}
        </button>
      </div>
      
      <!-- 进度条 -->
      <div v-if="isLoading" class="mt-4">
        <div class="flex justify-between text-sm text-gray-600 mb-2">
          <span>扫描进度</span>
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
    
    <!-- 结果展示 -->
    <div class="p-6">
      <div v-if="!isLoading && stocks.length === 0" class="text-center py-8">
        <div class="text-gray-400">
          <svg class="mx-auto h-12 w-12 mb-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
          </svg>
          <p class="text-lg font-medium">暂无数据</p>
          <p class="text-sm">点击"开始扫描"按钮开始筛选股票</p>
        </div>
      </div>
      
      <div v-else-if="stocks.length > 0">
        <div class="flex justify-between items-center mb-4">
          <h3 class="text-lg font-semibold text-gray-900">
            筛选结果 ({{ stocks.length }} 只股票)
          </h3>
        </div>
        
        <!-- 股票列表 -->
        <div class="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          <div
            v-for="stock in stocks"
            :key="stock.code"
            class="p-4 border border-gray-200 rounded-lg hover:shadow-md transition-shadow"
          >
            <div class="flex justify-between items-start mb-2">
              <div>
                <h4 class="font-semibold text-gray-900">{{ stock.name }}</h4>
                <p class="text-sm text-gray-500">{{ stock.code }}</p>
              </div>
              <div class="text-right">
                <p class="text-lg font-bold" :class="getPriceColor(stock)">
                  ¥{{ stock.price.toFixed(2) }}
                </p>
                <p class="text-xs text-gray-500">
                  {{ getChangePercent(stock) }}
                </p>
              </div>
            </div>
            
            <div class="grid grid-cols-2 gap-2 text-sm">
              <div>
                <span class="text-gray-500">换手率:</span>
                <span class="ml-1 font-medium text-orange-600">
                  {{ stock.turnoverRate.toFixed(2) }}%
                </span>
              </div>
              <div>
                <span class="text-gray-500">日内高:</span>
                <span class="ml-1 font-medium">¥{{ stock.high.toFixed(2) }}</span>
              </div>
              <div>
                <span class="text-gray-500">成交量:</span>
                <span class="ml-1 font-medium">{{ formatVolume(stock.volume) }}</span>
              </div>
              <div>
                <span class="text-gray-500">昨收:</span>
                <span class="ml-1 font-medium">¥{{ stock.prevClose.toFixed(2) }}</span>
              </div>
            </div>
            
            <!-- 价格接近高点的指示器 -->
            <div class="mt-3">
              <div class="flex items-center justify-between text-xs text-gray-500 mb-1">
                <span>接近高点</span>
                <span>{{ ((stock.price / stock.high) * 100).toFixed(1) }}%</span>
              </div>
              <div class="w-full bg-gray-200 rounded-full h-1">
                <div 
                  class="bg-green-500 h-1 rounded-full"
                  :style="{ width: Math.min((stock.price / stock.high) * 100, 100) + '%' }"
                ></div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { useStocks } from '../composables/useStocks'

const { stocks, isLoading, error, progress, total, progressPercent, scanStocks } = useStocks()

function getPriceColor(stock: any) {
  if (stock.price > stock.prevClose) return 'text-red-600'
  if (stock.price < stock.prevClose) return 'text-green-600'
  return 'text-gray-900'
}

function getChangePercent(stock: any) {
  if (stock.prevClose === 0) return '0.00%'
  const change = ((stock.price - stock.prevClose) / stock.prevClose) * 100
  const sign = change > 0 ? '+' : ''
  return `${sign}${change.toFixed(2)}%`
}

function formatVolume(volume: number) {
  if (volume >= 100000000) {
    return `${(volume / 100000000).toFixed(1)}亿`
  } else if (volume >= 10000) {
    return `${(volume / 10000).toFixed(1)}万`
  }
  return volume.toString()
}
</script>