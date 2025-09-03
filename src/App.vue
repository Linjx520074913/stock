<script setup lang="ts">
import StockScanner from './components/StockScanner.vue'
</script>

<template>
  <div class="min-h-screen bg-gray-100">
    <header class="bg-white shadow-sm">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div class="py-4">
          <h1 class="text-2xl font-bold text-gray-900">股票尾盘筛选器</h1>
          <p class="text-sm text-gray-600 mt-1">筛选换手率>3%且接近日内高点的股票</p>
        </div>
      </div>
    </header>

    <main class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <StockScanner />
    </main>
  </div>
</template>
