export function shouldRegisterServiceWorker(protocol: string, pwa: boolean): boolean {
  return pwa && (protocol === 'http:' || protocol === 'https:');
}
