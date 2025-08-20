interface RaydiumTokenInfo {
    mint: string;
    name: string;
    symbol: string;
    description: string;
    twitter: string | null;
    website: string | null;
    telegram: string | null;
    imgUrl: string;
    marketCap: number;
    creator: string;
    createAt: number;
}

interface ApiResponse<T> {
    success: boolean;
    data?: T;
    error?: string;
}

export async function getBonkTokenInfo(tokenAddress: string): Promise<ApiResponse<RaydiumTokenInfo>> {
    try {
        const response = await fetch(`https://launch-mint-v1.raydium.io/get/by/mints?ids=${tokenAddress}`);

        if (!response.ok) {
            if (response.status === 404) {
                return { success: false, error: 'Token not found' };
            }
            return { success: false, error: `HTTP ${response.status}` };
        }

        const result = await response.json();

        if (!result.success || !result.data?.rows?.length) {
            return { success: false, error: 'No token data found' };
        }

        const data = result.data.rows[0];

        return {
            success: true,
            data: {
                mint: data.mint,
                name: data.name,
                symbol: data.symbol,
                description: data.description || '',
                twitter: data.twitter,
                website: data.website,
                telegram: data.telegram,
                imgUrl: data.imgUrl || '',
                marketCap: data.marketCap || 0,
                creator: data.creator,
                createAt: data.createAt
            }
        };

    } catch (error) {
        return {
            success: false,
            error: error instanceof Error ? error.message : 'Network error'
        };
    }
}