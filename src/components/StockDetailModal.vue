<template>
  <div
    v-if="isOpen"
    class="fixed inset-0 z-50 overflow-y-auto"
    @click.self="$emit('close')"
  >
    <div class="flex items-center justify-center min-h-screen pt-4 px-4 pb-20 text-center sm:block sm:p-0">
      <div class="fixed inset-0 bg-gray-500 bg-opacity-75 transition-opacity"></div>

      <div class="inline-block align-bottom bg-white rounded-lg text-left overflow-hidden shadow-xl transform transition-all sm:my-8 sm:align-middle sm:max-w-4xl sm:w-full">
        <div class="bg-white px-4 pt-5 pb-4 sm:p-6 sm:pb-4">
          <!-- Header -->
          <div class="flex justify-between items-start mb-6">
            <div>
              <h3 class="text-2xl font-bold text-gray-900">{{ stock.name }}</h3>
              <p class="text-sm text-gray-500 mt-1">{{ stock.code }}</p>
            </div>
            <button
              @click="$emit('close')"
              class="bg-white rounded-md text-gray-400 hover:text-gray-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
            >
              <svg class="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>

          <!-- Price Section -->
          <div class="bg-gray-50 rounded-lg p-6 mb-6">
            <div class="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div class="text-center">
                <p class="text-sm text-gray-500 mb-2">当前价格</p>
                <p class="text-3xl font-bold" :class="getPriceColor(stock)">
                  ¥{{ stock.price.toFixed(2) }}
                </p>
                <p class="text-sm mt-1" :class="getPriceColor(stock)">
                  {{ getChangePercent(stock) }} ({{ getChangeAmount(stock) }})
                </p>
              </div>
              
              <div class="text-center">
                <p class="text-sm text-gray-500 mb-2">今日高点</p>
                <p class="text-2xl font-bold text-gray-900">¥{{ stock.high.toFixed(2) }}</p>
                <div class="mt-2">
                  <div class="flex items-center justify-center text-xs text-gray-500 mb-1">
                    <span>接近高点: {{ ((stock.price / stock.high) * 100).toFixed(1) }}%</span>
                  </div>
                  <div class="w-full bg-gray-200 rounded-full h-2">
                    <div 
                      class="bg-green-500 h-2 rounded-full"
                      :style="{ width: Math.min((stock.price / stock.high) * 100, 100) + '%' }"
                    ></div>
                  </div>
                </div>
              </div>
              
              <div class="text-center">
                <p class="text-sm text-gray-500 mb-2">换手率</p>
                <p class="text-2xl font-bold" :class="getTurnoverColor(stock.turnoverRate)">
                  {{ stock.turnoverRate.toFixed(2) }}%
                </p>
                <p class="text-xs text-gray-500 mt-1">
                  {{ getTurnoverDescription(stock.turnoverRate) }}
                </p>
              </div>
            </div>
          </div>

          <!-- Detailed Info Grid -->
          <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-6">
            <!-- 价格信息 -->
            <div class="bg-white border rounded-lg p-4">
              <h4 class="text-lg font-semibold text-gray-900 mb-3 border-b pb-2">价格信息</h4>
              <div class="space-y-3">
                <div class="flex justify-between">
                  <span class="text-gray-600">昨收:</span>
                  <span class="font-medium">¥{{ stock.prevClose.toFixed(2) }}</span>
                </div>
                <div class="flex justify-between">
                  <span class="text-gray-600">今开:</span>
                  <span class="font-medium">¥{{ (stock.open || 0).toFixed(2) }}</span>
                </div>
                <div class="flex justify-between">
                  <span class="text-gray-600">最高:</span>
                  <span class="font-medium text-red-600">¥{{ stock.high.toFixed(2) }}</span>
                </div>
                <div class="flex justify-between">
                  <span class="text-gray-600">最低:</span>
                  <span class="font-medium text-green-600">¥{{ (stock.low || 0).toFixed(2) }}</span>
                </div>
              </div>
            </div>

            <!-- 成交信息 -->
            <div class="bg-white border rounded-lg p-4">
              <h4 class="text-lg font-semibold text-gray-900 mb-3 border-b pb-2">成交信息</h4>
              <div class="space-y-3">
                <div class="flex justify-between">
                  <span class="text-gray-600">成交量:</span>
                  <span class="font-medium">{{ formatVolume(stock.volume) }}</span>
                </div>
                <div class="flex justify-between">
                  <span class="text-gray-600">成交额:</span>
                  <span class="font-medium">{{ formatAmount(stock.amount || 0) }}</span>
                </div>
                <div class="flex justify-between">
                  <span class="text-gray-600">换手率:</span>
                  <span class="font-medium" :class="getTurnoverColor(stock.turnoverRate)">
                    {{ stock.turnoverRate.toFixed(2) }}%
                  </span>
                </div>
                <div class="flex justify-between">
                  <span class="text-gray-600">振幅:</span>
                  <span class="font-medium">{{ getAmplitude(stock) }}%</span>
                </div>
              </div>
            </div>

            <!-- 市场指标 -->
            <div class="bg-white border rounded-lg p-4">
              <h4 class="text-lg font-semibold text-gray-900 mb-3 border-b pb-2">市场指标</h4>
              <div class="space-y-3">
                <div class="flex justify-between">
                  <span class="text-gray-600">市盈率:</span>
                  <span class="font-medium">{{ (stock.pe || 0).toFixed(2) }}</span>
                </div>
                <div class="flex justify-between">
                  <span class="text-gray-600">市净率:</span>
                  <span class="font-medium">{{ (stock.pb || 0).toFixed(2) }}</span>
                </div>
                <div class="flex justify-between">
                  <span class="text-gray-600">总市值:</span>
                  <span class="font-medium">{{ formatMarketCap(stock.marketCap || 0) }}</span>
                </div>
                <div class="flex justify-between">
                  <span class="text-gray-600">流通市值:</span>
                  <span class="font-medium">{{ formatMarketCap(stock.circulationMarketCap || 0) }}</span>
                </div>
              </div>
            </div>
          </div>

          <!-- 分析指标 -->
          <div class="bg-blue-50 rounded-lg p-4">
            <h4 class="text-lg font-semibold text-gray-900 mb-3">分析指标</h4>
            <div class="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
              <div class="text-center">
                <p class="text-gray-600">筛选评分</p>
                <p class="text-xl font-bold" :class="getScoreColor(getScreeningScore(stock))">
                  {{ getScreeningScore(stock) }}/100
                </p>
              </div>
              <div class="text-center">
                <p class="text-gray-600">活跃度</p>
                <p class="text-xl font-bold" :class="getActivityColor(stock.turnoverRate)">
                  {{ getActivityLevel(stock.turnoverRate) }}
                </p>
              </div>
              <div class="text-center">
                <p class="text-gray-600">价格位置</p>
                <p class="text-xl font-bold" :class="getPositionColor((stock.price / stock.high) * 100)">
                  {{ getPricePosition((stock.price / stock.high) * 100) }}
                </p>
              </div>
              <div class="text-center">
                <p class="text-gray-600">建议</p>
                <p class="text-sm font-bold" :class="getRecommendationColor(stock)">
                  {{ getRecommendation(stock) }}
                </p>
              </div>
            </div>
          </div>
        </div>

        <!-- Footer -->
        <div class="bg-gray-50 px-4 py-3 sm:px-6 sm:flex sm:flex-row-reverse">
          <button
            @click="$emit('close')"
            class="w-full inline-flex justify-center rounded-md border border-transparent shadow-sm px-4 py-2 bg-blue-600 text-base font-medium text-white hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 sm:ml-3 sm:w-auto sm:text-sm"
          >
            关闭
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import type { StockData } from '../composables/useStocks'

interface Props {
  stock: StockData
  isOpen: boolean
}

defineProps<Props>()
defineEmits<{
  close: []
}>()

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

function getChangeAmount(stock: StockData) {
  const change = stock.price - stock.prevClose
  const sign = change > 0 ? '+' : ''
  return `${sign}¥${change.toFixed(2)}`
}

function getTurnoverColor(turnover: number) {
  if (turnover > 10) return 'text-red-600'
  if (turnover > 5) return 'text-orange-600'
  if (turnover > 3) return 'text-blue-600'
  return 'text-gray-600'
}

function getTurnoverDescription(turnover: number) {
  if (turnover > 15) return '极度活跃'
  if (turnover > 10) return '非常活跃'
  if (turnover > 5) return '活跃'
  if (turnover > 3) return '较活跃'
  if (turnover > 1) return '一般'
  return '不活跃'
}

function getAmplitude(stock: StockData) {
  if (!stock.low || stock.high === 0) return '0.00'
  return (((stock.high - stock.low) / stock.prevClose) * 100).toFixed(2)
}

function formatVolume(volume: number) {
  if (volume >= 100000000) {
    return `${(volume / 100000000).toFixed(1)}亿手`
  } else if (volume >= 10000) {
    return `${(volume / 10000).toFixed(1)}万手`
  }
  return `${volume}手`
}

function formatAmount(amount: number) {
  if (amount >= 100000000) {
    return `${(amount / 100000000).toFixed(1)}亿元`
  } else if (amount >= 10000) {
    return `${(amount / 10000).toFixed(1)}万元`
  }
  return `${amount.toFixed(0)}元`
}

function formatMarketCap(cap: number) {
  if (cap >= 100000000) {
    return `${(cap / 100000000).toFixed(1)}亿`
  } else if (cap >= 10000) {
    return `${(cap / 10000).toFixed(1)}万`
  }
  return cap.toString()
}

function getScreeningScore(stock: StockData) {
  let score = 0
  
  // 换手率得分 (40分)
  if (stock.turnoverRate > 10) score += 40
  else if (stock.turnoverRate > 5) score += 30
  else if (stock.turnoverRate > 3) score += 20
  else if (stock.turnoverRate > 1) score += 10
  
  // 价格位置得分 (30分)
  const pricePosition = (stock.price / stock.high) * 100
  if (pricePosition >= 95) score += 30
  else if (pricePosition >= 90) score += 25
  else if (pricePosition >= 80) score += 20
  else if (pricePosition >= 70) score += 15
  else if (pricePosition >= 50) score += 10
  
  // 涨跌幅得分 (20分)
  const changePercent = ((stock.price - stock.prevClose) / stock.prevClose) * 100
  if (changePercent > 5) score += 20
  else if (changePercent > 2) score += 15
  else if (changePercent > 0) score += 10
  else if (changePercent > -2) score += 5
  
  // 成交量得分 (10分)
  if (stock.volume > 100000000) score += 10
  else if (stock.volume > 50000000) score += 8
  else if (stock.volume > 10000000) score += 5
  
  return Math.min(100, score)
}

function getScoreColor(score: number) {
  if (score >= 80) return 'text-red-600'
  if (score >= 60) return 'text-orange-600'
  if (score >= 40) return 'text-blue-600'
  return 'text-gray-600'
}

function getActivityLevel(turnover: number) {
  if (turnover > 15) return '极高'
  if (turnover > 10) return '很高'
  if (turnover > 5) return '高'
  if (turnover > 3) return '中等'
  if (turnover > 1) return '低'
  return '很低'
}

function getActivityColor(turnover: number) {
  if (turnover > 10) return 'text-red-600'
  if (turnover > 5) return 'text-orange-600'
  if (turnover > 3) return 'text-blue-600'
  return 'text-gray-600'
}

function getPricePosition(position: number) {
  if (position >= 95) return '极高'
  if (position >= 90) return '很高'
  if (position >= 80) return '高'
  if (position >= 70) return '中高'
  if (position >= 50) return '中等'
  return '较低'
}

function getPositionColor(position: number) {
  if (position >= 90) return 'text-red-600'
  if (position >= 80) return 'text-orange-600'
  if (position >= 70) return 'text-blue-600'
  return 'text-gray-600'
}

function getRecommendation(stock: StockData) {
  const score = getScreeningScore(stock)
  const position = (stock.price / stock.high) * 100
  
  if (score >= 80 && position >= 95 && stock.turnoverRate > 5) return '强烈关注'
  if (score >= 60 && position >= 90) return '值得关注'
  if (score >= 40) return '观察'
  return '暂无建议'
}

function getRecommendationColor(stock: StockData) {
  const recommendation = getRecommendation(stock)
  if (recommendation === '强烈关注') return 'text-red-600'
  if (recommendation === '值得关注') return 'text-orange-600'
  if (recommendation === '观察') return 'text-blue-600'
  return 'text-gray-600'
}
</script>