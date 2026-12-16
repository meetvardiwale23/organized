declare module 'next-pwa' {
  export default function withPWA(
    config: import('next').NextConfig
  ): import('next').NextConfig;
}

declare module 'crypto' {
  export function randomUUID(): string;
}