declare module 'crypto' {
  export function randomUUID(): string;
  export function v4(): string;
  export interface Crypto {
    randomUUID: () => string;
  }
}