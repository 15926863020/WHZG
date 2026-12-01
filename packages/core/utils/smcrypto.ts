// utils/sm2.js
import { sm2, sm3, hmac } from 'sm-crypto';
export const env = import.meta.env;
// 1 = C1C3C2（国标推荐），0 = C1C2C3（旧版）
const CIPHER_MODE = 1;
const publicKey2 = env.VITE_SM2_PUBLIC_KEY;
const publicKey3 = env.VITE_SM3_PUBLIC_KEY;
const serverPrivateKey = env.VITE_SM2_SERVER_PRIVATE_KEY;
/**
 * SM2 解密
 * @param {string} encryptedHex - Hex 编码的密文（可能带额外前缀）
 * @param {string} privateKey - 私钥（Hex，64 位）
 * @param {boolean} hasPrefix - 是否需要去掉前缀（如你的数据有 4b 前缀）
 * @returns {string} 解密后的明文
 */
export function sm2Decrypt(encryptedHex, hasPrefix = false) {
  try {
    let cipherHex = encryptedHex.trim();

    // 去掉可能存在的 0x 前缀
    if (cipherHex.startsWith('0x') || cipherHex.startsWith('0X')) {
      cipherHex = cipherHex.slice(2);
    }

    // 如果密文有额外前缀（如你接口返回的 4b），去掉前 2 个 hex 字符
    if (hasPrefix && !cipherHex.startsWith('04')) {
      // 尝试去掉前 1 字节（2 个 hex 字符）
      cipherHex = cipherHex.slice(2);
    }

    // 确保是 hex 格式
    if (!/^[0-9a-fA-F]+$/.test(cipherHex)) {
      throw new Error('密文不是有效的 Hex 格式');
    }

    // 如果密文是 Base64，先转 Hex
    // cipherHex = base64ToHex(cipherHex)

    // 解密，返回的是 Hex 字符串
    const resultHex = sm2.doDecrypt(cipherHex, serverPrivateKey, CIPHER_MODE);

    return resultHex;
  } catch (error) {
    console.error('SM2 解密失败:', error);
    // throw new Error('解密失败：' + error.message);
  }
}

/**
 * 组装加密数据
 */
export function encrypt(plaintext) {
  return {
    postData: sm2Encrypt(plaintext),
    signature: sm3Encrypt(plaintext),
  };
}

/**
 * SM2 加密（用于测试生成密文）
 */
export function sm2Encrypt(plaintext) {
  const msgHex = JSON.stringify(plaintext); // utf8ToHex(plaintext);
  const cipherHex = sm2.doEncrypt(msgHex, publicKey2, CIPHER_MODE);
  return cipherHex;
}

/**
 * SM3 加密（用于测试生成密文）
 */
export function sm3Encrypt(plaintext) {
  const msgHex = JSON.stringify(plaintext); // utf8ToHex(plaintext);
  const cipherHex = sm3(msgHex, { mode: 'hmac', key: publicKey3 });
  return cipherHex;
}

// 辅助函数
function hexToUtf8(hex) {
  const bytes = new Uint8Array(hex.match(/.{1,2}/g).map(b => parseInt(b, 16)));
  return new TextDecoder().decode(bytes);
}

function utf8ToHex(str) {
  return Array.from(new TextEncoder().encode(str))
    .map(b => b.toString(16).padStart(2, '0'))
    .join('')
}

function base64ToHex(base64) {
  const raw = atob(base64);
  return Array.from(raw).map(c => c.charCodeAt(0).toString(16).padStart(2, '0')).join('');
}
