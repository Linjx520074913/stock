import { createRouter, createWebHistory } from 'vue-router'
import StockScanner from '../components/StockScanner.vue'
import AllStocks from '../components/AllStocks.vue'

const routes = [
  {
    path: '/',
    name: 'Scanner',
    component: StockScanner,
    meta: { title: '股票筛选器' }
  },
  {
    path: '/all-stocks',
    name: 'AllStocks',
    component: AllStocks,
    meta: { title: '全部A股' }
  }
]

const router = createRouter({
  history: createWebHistory(),
  routes
})

export default router