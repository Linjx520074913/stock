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
    // 获取全市场 A 股列表（分页获取）
    // ==========================
    async function getAllAStocks(): Promise<StockBasic[]> {
        const allStocks: StockBasic[] = [];
        let pageNum = 1;
        const pageSize = 100;
        
        // 使用更宽泛的筛选条件，只获取主板A股
        // m:0 = 深市, m:1 = 沪市
        // t:6 = A股, t:80 = 存托凭证等
        const baseUrl = "https://push2.eastmoney.com/api/qt/clist/get";
        
        while (true) {
            const url = `${baseUrl}?pn=${pageNum}&pz=${pageSize}&fs=m:0+t:6,m:0+t:80,m:1+t:2,m:1+t:23&fields=f12,f14`;
            
            try {
                const res = await axios.get(url);
                const data = res.data.data;
                
                if (!data || !data.diff) break;
                
                const diffData = data.diff;
                const stocks = Object.values(diffData).map((item: any) => ({
                    code: item.f12,
                    name: item.f14,
                }));
                
                allStocks.push(...stocks);
                
                // 更新进度
                progress.value = allStocks.length;
                if (data.total) {
                    total.value = Math.min(data.total, 5000); // 限制最大数量避免请求过多
                }
                
                // 如果获取的数据少于页面大小，说明已经是最后一页
                if (stocks.length < pageSize) break;
                
                // 限制最大获取数量，避免请求过多导致封IP
                if (allStocks.length >= 5000) break;
                
                pageNum++;
                
                // 避免请求过快
                await new Promise(r => setTimeout(r, 100));
                
            } catch (error) {
                console.error(`获取第${pageNum}页数据失败:`, error);
                break;
            }
        }
        
        return allStocks;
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