import { Wallet } from "@project-serum/anchor";
import { Connection, Keypair, LAMPORTS_PER_SOL } from "@solana/web3.js";
import bs58 from "bs58";
import * as dotenv from "dotenv";
dotenv.config();
export const wallet = new Wallet(
  Keypair.fromSecretKey(bs58.decode(process.env.PRIVATE_KEY!))
);
export const connection = new Connection(
  "https://delicate-bitter-meadow.solana-mainnet.quiknode.pro/cfcf4b66ee16de962b28fb9cbed2a2cd66ed5329/"
);
export const SOL_AMOUNT = 0.03 * LAMPORTS_PER_SOL;
export const API_ID = parseInt(process.env.API_ID!); // 你的 API ID
export const API_HASH = process.env.API_HASH!; // 你的 API Hash
export const CHANNEL_ID = "2809022933";

export const TOKENINFO_RECORD_FILE = "tokenInfoRecords.csv";
export const AUTOMATIC_CLEARANCE = false;
export const EXPIRED_MS = 7 * 24 * 60 * 60 * 1000;
export const LOGGER_FILE_PATH = "logs/catchDogApp"
