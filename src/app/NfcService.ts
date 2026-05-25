import NfcManager, { NfcTech } from 'react-native-nfc-manager';

// Define the structure of the data returned to the UI
export interface ScanResult {
  success: boolean;
  cardName: string;
  balance: number;
  error: string | null;
}

// Define the structure of a card configuration profile
interface CardConfig {
  name: string;
  aid: number[];
  readCmd: number[];
  parseBalance: (res: number[]) => number;
}

const CARDS: CardConfig[] = [
  {
    name: 'Mandiri E-Money',
    aid: [0x00, 0xA4, 0x04, 0x00, 0x07, 0xA0, 0x00, 0x00, 0x06, 0x23, 0x10, 0x10],
    readCmd: [0x00, 0xB0, 0x00, 0x00, 0x04],
    parseBalance: (res: number[]) => (res[0] * 16777216) + (res[1] * 65536) + (res[2] * 256) + res[3],
  },
  {
    name: 'BCA Flazz',
    aid: [0x00, 0xA4, 0x04, 0x00, 0x07, 0xA0, 0x00, 0x00, 0x00, 0x04, 0x10, 0x10],
    readCmd: [0x00, 0xB0, 0x82, 0x00, 0x10],
    parseBalance: (res: number[]) => (res[0] * 16777216) + (res[1] * 65536) + (res[2] * 256) + res[3], 
  },
  {
    name: 'BRI Brizzi',
    aid: [0x00, 0xA4, 0x04, 0x00, 0x07, 0xA0, 0x00, 0x00, 0x06, 0x23, 0x20, 0x10],
    readCmd: [0x00, 0xB0, 0x00, 0x00, 0x04],
    parseBalance: (res: number[]) => (res[0] * 16777216) + (res[1] * 65536) + (res[2] * 256) + res[3],
  },
  {
    name: 'BNI TapCash',
    aid: [0x00, 0xA4, 0x04, 0x00, 0x07, 0xA0, 0x00, 0x00, 0x06, 0x23, 0x30, 0x10],
    readCmd: [0x00, 0xB0, 0x00, 0x00, 0x04],
    parseBalance: (res: number[]) => (res[0] * 16777216) + (res[1] * 65536) + (res[2] * 256) + res[3],
  },
  {
    name: 'Bank DKI JakCard',
    aid: [0x00, 0xA4, 0x04, 0x00, 0x07, 0xA0, 0x00, 0x00, 0x06, 0x23, 0x60, 0x10],
    readCmd: [0x00, 0xB0, 0x00, 0x00, 0x04],
    parseBalance: (res: number[]) => (res[0] * 16777216) + (res[1] * 65536) + (res[2] * 256) + res[3],
  }
];

export const scanCard = async (): Promise<ScanResult> => {
  let result: ScanResult = { 
    success: false, 
    cardName: '', 
    balance: 0, 
    error: null 
  };

  try {
    await NfcManager.requestTechnology(NfcTech.IsoDep);

    for (const card of CARDS) {
      try {
        const selectResponse: number[] = await NfcManager.isoDepHandler.transceive(card.aid);
        
        const isSelectSuccess: boolean = 
          selectResponse[selectResponse.length - 2] === 0x90 && 
          selectResponse[selectResponse.length - 1] === 0x00;

        if (isSelectSuccess) {
          const readResponse: number[] = await NfcManager.isoDepHandler.transceive(card.readCmd);
          
          const isReadSuccess: boolean = 
            readResponse[readResponse.length - 2] === 0x90 && 
            readResponse[readResponse.length - 1] === 0x00;

          if (isReadSuccess) {
            result = {
              success: true,
              cardName: card.name,
              balance: card.parseBalance(readResponse),
              error: null
            };
            break; 
          }
        }
      } catch (err) {
        // Continue loop if APDU command fails (likely wrong card profile)
        continue; 
      }
    }

    if (!result.success) {
      result.error = 'Unrecognized card or read failure.';
    }

  } catch (error) {
    result.error = 'NFC session cancelled or failed.';
  } finally {
    await NfcManager.cancelTechnologyRequest();
  }

  return result;
};