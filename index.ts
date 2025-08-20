import { Api, TelegramClient } from "telegram";
import readline from "readline";
import { StringSession } from "telegram/sessions/index.js";
import { NewMessage, NewMessageEvent } from "telegram/events/index.js";
import { executeJupiterSwap, SwapParams } from "./jupSwap.js";
import { PublicKey } from "@solana/web3.js";
import { API_HASH, API_ID, CHANNEL_ID, SOL_AMOUNT } from "./constants.js";
import { getTokenBalance } from "./utils/getTokenBalance.js";
import { checkTokenAddress } from "./utils/checkTokenAddress.js";
import logger from "./logger.js";
import { extractTokenInfo } from "./utils/extractTokenInfo.js";
import { addRecord } from "./utils/tokenInfoRecord.js";

const stringSession = new StringSession(
  "1BQANOTEuMTA4LjU2LjExMwG7ZMUh46bd7lOdmfNE9hGFQTkJ8F82RNYT05WpGJEvapykddowoleAEQhjUJ/a3I9wYVlrVGrJazCXm8AJNB+rUNNgkX2v9edeqxaVFI2ZahM5LtATW/SNVyeGcL497dFfYESak7jcpmZKd/AdZmj50POLZTffDEs2ynS+Chn76Q3QxBGnRVA0LKAoLzbWvEbFkzgJf2UGkt//So+kvYUkmWNz4wvmDPwifZ2hK3D0BRkpl+olxyxIL83wwu4KrCPLFbo62qyMnG8L7j0ylrDabCsxtu8xHFPDCF2iRiAU/7SbddNnq7iyg9MXr5Zr7lMVRnKh0Qo1ZGYZ+UiddPtygw=="
);

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout,
});

async function eventHandler(event: NewMessageEvent) {
  const message = event.message;

  if (message.peerId?.className !== "PeerChannel" || message.peerId?.channelId.toString() !== CHANNEL_ID) return;

  // Sell
  if (
    message.message.includes("漲幅") &&
    message.message.includes("查看CA詳情")
  ) {
    const tokenAddress = extractTokenAddress(message);
    const isMatch = await checkTokenAddress(tokenAddress)
    if (!tokenAddress || !isMatch) return;
    const percentageMatch = message.message.match(/漲幅: (\d+\.\d{2})%/);
    if (!percentageMatch) return;

    const percentage = parseFloat(percentageMatch[1]);
    const oneX = percentage >= 100 && percentage <= 170;

    const balanceData = await getTokenBalance(new PublicKey(tokenAddress));
    if (!balanceData.balance) return;

    let shouldSellAmount: bigint = oneX ? balanceData.balance / 2n : balanceData.balance / 10n * 2n

    const swapParams: SwapParams = {
      inputMint: tokenAddress,
      outputMint: "So11111111111111111111111111111111111111112",
      amount: +shouldSellAmount.toString(),
      slippageBps: 4000,
    };

    logger.info(`------------------[🔔${oneX ? '1x' : '10x'}] Sell ${oneX ? '50%' : '100%'}-----------------------`);
    logger.info(`tokenAddress: ${tokenAddress}`);
    try {
      await executeJupiterSwap(swapParams);
    } catch (error) {
      logger.error('Swap failed:', error);
    }
  }

  // Buy
  if (
    message.message &&
    message.message.includes("代幣名稱") &&
    message.message.includes("查看CA詳情") &&
    message.message.includes("潛力金狗提醒")
  ) {
    const tokenAddress = extractTokenAddress(message);
    const { tokenInfo, checkTokenAddressData } = await extractTokenInfo(message.message, tokenAddress)
    addRecord(tokenInfo)
    const { isMatch, launchpadType } = checkTokenAddressData
    if (!tokenAddress || !isMatch) return;

    // 必须有一个社交媒体
    const haveOneShowShow = !!(tokenInfo.website || tokenInfo.twitter || tokenInfo.telegram);
    if (!haveOneShowShow) return;

    const swapParams: SwapParams = {
      inputMint: "So11111111111111111111111111111111111111112",
      outputMint: tokenAddress,
      amount: SOL_AMOUNT,
      slippageBps: 4000,
    };
    logger.info(`-------------------Buy-----------------------`);
    logger.info(`tokenAddress: ${tokenAddress}`);
    try {
      await executeJupiterSwap(swapParams);
    } catch (error) {
      logger.error('Swap failed:', error);
    }
  }
}

function extractTokenAddress(message: Api.Message): string | null {
  if (!message.entities || !Array.isArray(message.entities)) {
    return null;
  }
  for (const entity of message.entities) {
    if (
      entity.className === "MessageEntityTextUrl" &&
      entity.url?.startsWith("https://gmgn.ai/sol/token/")
    ) {
      const leastText = entity.url.replace("https://gmgn.ai/sol/token/", "");
      const [prefix, tokenAddress] = leastText.split("_");

      return tokenAddress;
    }
  }
  return null;
}

const main = async () => {
  logger.info("setUp App.....");
  const client = new TelegramClient(stringSession, API_ID, API_HASH, {
    connectionRetries: 5,
  });

  await client.start({
    phoneNumber: async () =>
      new Promise((resolve) =>
        rl.question("Please enter your number: ", resolve)
      ),
    password: async () =>
      new Promise((resolve) =>
        rl.question("Please enter your password: ", resolve)
      ),
    phoneCode: async () =>
      new Promise((resolve) =>
        rl.question("Please enter the code you received: ", resolve)
      ),
    onError: (err) => { logger.error(err) },
  });
  client.session.save(); // Save this string to avoid logging in again
  logger.info("SetUp App Successful...");
  client.addEventHandler(eventHandler, new NewMessage());
};
main().catch((err) => { logger.error(err) });
