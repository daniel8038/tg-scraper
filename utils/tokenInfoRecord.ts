import fs from "fs/promises";
import { TOKENINFO_RECORD_FILE } from "../constants.js";
import { stringify } from "csv-stringify";
import { parse } from "csv-parse";
import logger from "../logger.js";

export interface TokenInfo {
  tokenName: string;
  tokenAddress: string;
  marketCap: string;
  top10Holdings: string;
  holderCount: string;
  bundleAnalysis: string;
  time?: string
  twitter?: string,
  website?: string
  telegram?: string
}

const readAllRecords = async (): Promise<TokenInfo[]> => {
  try {
    const fileContent = await fs.readFile(TOKENINFO_RECORD_FILE, "utf-8");
    return new Promise((resolve, reject) => {
      parse(fileContent, { columns: true, skip_empty_lines: true }, (err, records: TokenInfo[]) => {
        if (err) {
          reject(err);
          return;
        }
        resolve(records);
      });
    });
  } catch (error) {
    if (error.code === 'ENOENT') {
      return [];
    }
    throw error;
  }
};

const writeAllRecords = async (records: TokenInfo[]) => {
  const csvOutput = await new Promise<string>((resolve, reject) => {
    stringify(records, { header: true }, (err, result) => {
      if (err) {
        reject(err);
        return;
      }
      resolve(result);
    });
  });
  await fs.writeFile(TOKENINFO_RECORD_FILE, csvOutput);
};

export const getAllRecords = async (): Promise<TokenInfo[]> => {
  return readAllRecords();
};

export const getRecordByAddress = async (tokenAddress: string): Promise<TokenInfo | undefined> => {
  const records = await readAllRecords();
  return records.find(record => record.tokenAddress === tokenAddress);
};

export async function addRecord(newRecord: TokenInfo) {
  const time = new Date().toLocaleString()
  newRecord.time = time;
  const records = await readAllRecords();
  // const existingRecord = records.find(record => record.tokenAddress === newRecord.tokenAddress);
  // if (existingRecord) {
  //   logger.error(`Record with address ${newRecord.tokenAddress} already exists.`);
  //   return;
  // }
  records.push(newRecord);
  await writeAllRecords(records);
  logger.info(`Record for ${newRecord.tokenName} added successfully.`);
}

export async function deleteRecord(tokenAddress: string) {
  const records = await readAllRecords();
  const filteredRecords = records.filter(record => record.tokenAddress !== tokenAddress);

  if (records.length === filteredRecords.length) {
    logger.info(`Record with address ${tokenAddress} not found. No changes made.`);
    return;
  }

  await writeAllRecords(filteredRecords);
  logger.info(`Record for ${tokenAddress} deleted successfully.`);
}

export async function updateRecord(updatedRecord: TokenInfo) {
  const records = await readAllRecords();
  let recordFound = false;
  const updatedRecords = records.map(record => {
    if (record.tokenAddress === updatedRecord.tokenAddress) {
      recordFound = true;
      return updatedRecord;
    }
    return record;
  });

  if (!recordFound) {
    logger.info(`Record for ${updatedRecord.tokenAddress} not found. No changes made.`);
    return;
  }

  await writeAllRecords(updatedRecords);
  logger.info(`Record for ${updatedRecord.tokenName} updated successfully.`);
}