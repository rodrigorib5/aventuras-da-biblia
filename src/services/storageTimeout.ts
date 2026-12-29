/** Há aparelhos em que o IndexedDB não responde nem falha. */
export const STORAGE_TIMEOUT = 5_000; // o mesmo prazo da resposta do Service Worker

/** Rejeita no prazo. O trabalho continua e pode terminar depois. */
export function withTimeout<T>(work: Promise<T>): Promise<T> {
  return new Promise((resolve, reject) => {
    const timer = setTimeout(
      () => reject(new Error('O armazenamento não respondeu a tempo')),
      STORAGE_TIMEOUT,
    );
    void work.then(resolve, reject).finally(() => clearTimeout(timer));
  });
}
