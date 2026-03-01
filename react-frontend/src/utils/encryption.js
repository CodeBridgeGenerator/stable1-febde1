// frontend/src/utils/encryption.js
const CryptoJS = require("crypto-js");

const SECRET_KEY = process.env.REACT_APP_SECRETKEY;

export function encryptData(data) {
  try {
    if (!data) throw new Error("No data provided for encryption");
    const ciphertext = CryptoJS.AES.encrypt(
      JSON.stringify(data),
      SECRET_KEY
    ).toString();
    return ciphertext;
  } catch (error) {
    console.error("Encryption error:", error);
    throw error;
  }
}

export function decryptData(ciphertext) {
  try {
    if (!ciphertext) throw new Error("No ciphertext provided for decryption");
    const bytes = CryptoJS.AES.decrypt(ciphertext, SECRET_KEY);
    const decryptedDataString = bytes.toString(CryptoJS.enc.Utf8);
    if (!decryptedDataString) {
      console.error("Decryption resulted in empty data. Ciphertext:", ciphertext);
      return null;
    }
    return JSON.parse(decryptedDataString);
  } catch (error) {
    console.error("Decryption failed:", error);
    return null;
  }
}

// Feathers Client Hook - Decrypt Response
export const decryptResponseClientHook = async (context) => {
  if (context.result && context.result.encrypted) {
    const encrypted = context.result.encrypted;
    // console.debug("Encrypted Data:", encrypted);
    const decrypted = decryptData(encrypted);
    if (decrypted) {
      // console.debug("Decrypted Data:", decrypted);
      context.result = decrypted;
    }
  } else {
    // console.debug("No encrypted data found in response:", context.result);
  }
  return context;
};

// Feathers Client Hook - Encrypt Request
export const encryptRequestClientHook = async (context) => {
  if (context.data) {
    context.data = { encrypted: encryptData(context.data) };
  }
  return context;
};