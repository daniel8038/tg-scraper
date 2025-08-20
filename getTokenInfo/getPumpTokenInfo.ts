interface PumpFunTokenInfo {
    mint: string;
    name: string;
    symbol: string;
    description: string;
    image_uri: string;
    twitter: string | null;
    telegram: string | null;
    website: string | null;
    usd_market_cap: number;
    created_timestamp: number;
    creator: string;
    complete: boolean;
    nsfw: boolean;
    market_cap: number;
    last_trade_timestamp: number;
}

interface ApiResult<T> {
    success: boolean;
    data?: T;
    error?: string;
    status?: number;
    timestamp: number;
}
export async function getPumpTokenInfo(tokenAddress: string): Promise<ApiResult<PumpFunTokenInfo>> {
    try {
        const response = await fetch(`https://frontend-api-v3.pump.fun/coins/${tokenAddress}`);

        if (!response.ok) {
            throw new Error(`HTTP ${response.status}: ${response.statusText}`);
        }

        const data = await response.json();
        console.log(data)
        return {
            success: true,
            data: data,
            timestamp: Date.now()
        };
    } catch (error) {
        return {
            success: false,
            error: error instanceof Error ? error.message : 'Unknown error',
            timestamp: Date.now()
        };
    }
}
