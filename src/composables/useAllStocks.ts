import { ref, computed, type Ref } from "vue";
import type { StockBasic, StockData } from './useStocks';
import axios from "axios";

export function useAllStocks() {
    const allStocks: Ref<StockData[]> = ref([]);
    const isLoading = ref(false);
    const error = ref("");
    const progress = ref(0);
    const total = ref(0);

    // ==========================
    // 获取全市场 A 股列表
    // ==========================
    async function getAllAStocks(): Promise<StockBasic[]> {
        const url =
            "https://push2.eastmoney.com/api/qt/clist/get?pn=1&pz=5000&fs=m:0+t:6,m:0+t:13,m:1+t:2,m:1+t:23&fields=f12,f14";

        const res = await axios.get(url);
        const diffData = res.data.data?.diff || {};

        // Convert object to array
        const list = Object.values(diffData);

        return list.map((item: any) => ({
            code: item.f12,
            name: item.f14,
        }));
    }

    // ==========================
    // 获取单只股票实时行情（增强版）
    // ==========================
    async function getRealtimeStockEnhanced(code: string): Promise<StockData | null> {
        try {
            const marketPrefix = code.startsWith("6") ? "1" : "0"; // 上证=1，深证=0
            // Extended fields for more comprehensive data
            const url = `https://push2.eastmoney.com/api/qt/stock/get?secid=${marketPrefix}.${code}&fields=f57,f58,f43,f44,f45,f46,f60,f47,f48,f168,f9,f23,f116,f117`;

            const res = await axios.get(url);
            const data = res.data.data;
            if (!data) return null;

            // Handle the data - some values might be "-" for unavailable
            const price = data.f43 === "-" ? 0 : data.f43 / 100;
            const high = data.f44 === "-" ? 0 : data.f44 / 100;
            const low = data.f45 === "-" ? 0 : data.f45 / 100;
            const open = data.f46 === "-" ? 0 : data.f46 / 100;
            const prevClose = data.f60 === "-" ? 0 : data.f60 / 100;
            const turnoverRate = data.f168 === "-" ? 0 : parseFloat(data.f168) || 0;
            const amount = data.f48 === "-" ? 0 : data.f48 || 0;
            const pe = data.f9 === "-" ? 0 : parseFloat(data.f9) || 0;
            const pb = data.f23 === "-" ? 0 : parseFloat(data.f23) || 0;
            const marketCap = data.f116 === "-" ? 0 : data.f116 || 0;
            const circulationMarketCap = data.f117 === "-" ? 0 : data.f117 || 0;

            return {
                code: data.f57,
                name: data.f58,
                price,
                high,
                low,
                open,
                prevClose,
                volume: data.f47 || 0,
                amount,
                turnoverRate,
                pe,
                pb,
                marketCap,
                circulationMarketCap
            };
        } catch {
            return null;
        }
    }

    // ==========================
    // 批量获取所有股票数据
    // ==========================
    async function loadAllStocksData(codes: string[], batchSize = 30) {
        const results: StockData[] = [];
        total.value = codes.length;
        progress.value = 0;

        for (let i = 0; i < codes.length; i += batchSize) {
            const batch = codes.slice(i, i + batchSize);

            const tasks = batch.map(code => getRealtimeStockEnhanced(code));
            const stocksData = await Promise.all(tasks);

            for (const s of stocksData) {
                if (s && s.price > 0) { // Only include stocks with valid price data
                    results.push(s);
                }
            }

            progress.value = Math.min(i + batchSize, codes.length);
            
            // 避免请求过快被封，调整为更短的延迟
            await new Promise(r => setTimeout(r, 300));
        }

        return results;
    }

    // ==========================
    // 主要加载函数
    // ==========================
    async function loadAllStocks() {
        try {
            isLoading.value = true;
            error.value = "";
            allStocks.value = [];

            const stockList = await getAllAStocks();
            const results = await loadAllStocksData(stockList.map(s => s.code));
            
            // 按名称排序
            results.sort((a, b) => a.name.localeCompare(b.name, 'zh-CN'));
            
            allStocks.value = results;
        } catch (err) {
            error.value = err instanceof Error ? err.message : "加载股票数据失败";
        } finally {
            isLoading.value = false;
        }
    }

    const progressPercent = computed(() => {
        if (total.value === 0) return 0;
        return Math.round((progress.value / total.value) * 100);
    });

    return {
        allStocks,
        isLoading,
        error,
        progress,
        total,
        progressPercent,
        loadAllStocks
    };
}