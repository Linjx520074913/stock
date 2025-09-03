import axios from "axios";
import { ref, computed, type Ref } from "vue";

// ==========================
// 数据结构
// ==========================
export interface StockBasic {
    code: string; // 股票代码
    name: string; // 股票名称
}

export interface StockData {
    code: string;
    name: string;
    price: number;       // 最新价
    high: number;        // 最高
    low?: number;        // 最低
    open?: number;       // 开盘价
    prevClose: number;   // 昨收
    volume: number;      // 成交量
    amount?: number;     // 成交额
    turnoverRate: number;// 换手率 %
    pe?: number;         // 市盈率
    pb?: number;         // 市净率
    marketCap?: number;  // 总市值
    circulationMarketCap?: number; // 流通市值
}

export function useStocks() {
    const stocks: Ref<StockData[]> = ref([]);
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
    // 获取单只股票实时行情
    // ==========================
    async function getRealtimeStock(code: string): Promise<StockData | null> {
        try {
            const marketPrefix = code.startsWith("6") ? "1" : "0"; // 上证=1，深证=0
            // Add more fields to get turnover rate: f168 is turnover rate
            const url = `https://push2.eastmoney.com/api/qt/stock/get?secid=${marketPrefix}.${code}&fields=f57,f58,f43,f44,f60,f47,f168`;

            const res = await axios.get(url);
            const data = res.data.data;
            if (!data) return null;

            // Handle the data - some values might be "-" for unavailable
            const price = data.f43 === "-" ? 0 : data.f43 / 100;
            const high = data.f44 === "-" ? 0 : data.f44 / 100;
            const prevClose = data.f60 === "-" ? 0 : data.f60 / 100;
            const turnoverRate = data.f168 === "-" ? 0 : parseFloat(data.f168) || 0;

            return {
                code: data.f57,
                name: data.f58,
                price,
                high,
                prevClose,
                volume: data.f47 || 0,
                turnoverRate
            };
        } catch {
            return null;
        }
    }

    // ==========================
    // 筛选规则
    // ==========================
    function filterStocks(stock: StockData): boolean {
        const closeNearHigh = stock.price >= stock.high * 0.95;
        return stock.turnoverRate > 3 && closeNearHigh;
    }

    // ==========================
    // 批量获取 & 筛选
    // ==========================
    async function pickStocks(codes: string[], batchSize = 50) {
        const results: StockData[] = [];
        total.value = codes.length;
        progress.value = 0;

        for (let i = 0; i < codes.length; i += batchSize) {
            const batch = codes.slice(i, i + batchSize);

            const tasks = batch.map(code => getRealtimeStock(code));
            const stocksData = await Promise.all(tasks);

            for (const s of stocksData) {
                if (s && filterStocks(s)) {
                    results.push(s);
                }
            }

            progress.value = i + batchSize;
            
            // 避免请求过快被封
            await new Promise(r => setTimeout(r, 500));
        }

        return results;
    }

    // ==========================
    // 主要筛选函数
    // ==========================
    async function scanStocks() {
        try {
            isLoading.value = true;
            error.value = "";
            stocks.value = [];

            const allStocks = await getAllAStocks();
            const results = await pickStocks(allStocks.map(s => s.code));
            
            stocks.value = results;
        } catch (err) {
            error.value = err instanceof Error ? err.message : "Unknown error";
        } finally {
            isLoading.value = false;
        }
    }

    const progressPercent = computed(() => {
        if (total.value === 0) return 0;
        return Math.round((progress.value / total.value) * 100);
    });

    return {
        stocks,
        isLoading,
        error,
        progress,
        total,
        progressPercent,
        scanStocks
    };
}