import * as Crypto from 'expo-crypto';

export const randomUUID = () => {
  return Crypto.randomUUID();
};
