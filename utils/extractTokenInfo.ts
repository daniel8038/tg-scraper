import { getBonkTokenInfo } from "../getTokenInfo/getBonkTokenInfo.js";
import { getPumpTokenInfo } from "../getTokenInfo/getPumpTokenInfo.js";
import { checkTokenAddress } from "./checkTokenAddress.js";
import { TokenInfo } from "./tokenInfoRecord.js";

export async function extractTokenInfo(text: string, tokenAddress: string) {
    const tokenInfo: TokenInfo = {
        tokenAddress: tokenAddress,
        tokenName: "",
        marketCap: "",
        top10Holdings: "",
        holderCount: "",
        bundleAnalysis: "",
        twitter: "",
        website: "",
        telegram: ""
    };

    const nameMatch = text.match(/🪙代幣名稱:\s*(.*)/);
    if (nameMatch) {
        tokenInfo.tokenName = nameMatch[1].trim();
    }

    const marketCapMatch = text.match(/市值:\s*(\$.*?)\n/);
    if (marketCapMatch) {
        tokenInfo.marketCap = marketCapMatch[1].trim();
    }

    const top10HoldingMatch = text.match(/前十持倉:\s*(.*)/);
    if (top10HoldingMatch) {
        tokenInfo.top10Holdings = top10HoldingMatch[1].trim();
    }

    const holdersMatch = text.match(/持有者數量:\s*(.*)/);
    if (holdersMatch) {
        tokenInfo.holderCount = holdersMatch[1].trim();
    }

    const bundleAnalysisMatch = text.match(/捆綁分析:\s*(.*)/);
    if (bundleAnalysisMatch) {
        tokenInfo.bundleAnalysis = bundleAnalysisMatch[1].trim();
    }
    const checkTokenAddressData = checkTokenAddress(tokenAddress)
    if (checkTokenAddressData.launchpadType === "pump") {
        const tokenData = await getPumpTokenInfo(tokenAddress)
        if (!tokenData.success) return null;
        const data = tokenData.data!;
        tokenInfo.website = data.website || ""
        tokenInfo.telegram = data.telegram || ""
        tokenInfo.twitter = data.twitter || ""
    }
    if (checkTokenAddressData.launchpadType === "bonk") {
        const tokenData = await getBonkTokenInfo(tokenAddress)
        if (!tokenData.success) return null;
        const data = tokenData.data!;
        tokenInfo.website = data.website || ""
        tokenInfo.telegram = data.telegram || ""
        tokenInfo.twitter = data.twitter || ""
    }

    return { tokenInfo, checkTokenAddressData };

}

