declare module 'annyang' {
  export function start(options?: any): void
  export function abort(): void
  export function addCallback(name: string, callback: (...args: any[]) => void): void
  export function removeCommands(): void
  const _default: any
  export default _default
}