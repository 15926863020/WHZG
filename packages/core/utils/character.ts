// 处理脱敏
export const maskCharacter = (str, frontLen, endLen = 0) => {
  if (str === null || !str) {
    return str;
  }
  let len = str.length - frontLen - endLen;
  let xing = '';
  for (let i = 0; i < len; i++) {
    xing += '*';
  }
  return str.substring(0, frontLen) + xing + str.substring(str.length - endLen);
};

// 姓名脱敏
export const maskName = (str, frontLen = 0, endLen = 1) => {
  return maskCharacter(str, frontLen, endLen);
};

// 手机号脱敏
export const maskPhone = (phone: string, frontLen = 3, endLen = 4) => {
  return maskCharacter(phone, frontLen, endLen);
};

// 身份证号脱敏
export const maskIdCard = (idCard: string, frontLen = 1, endLen = 1) => {
  return maskCharacter(idCard, frontLen, endLen);
};
