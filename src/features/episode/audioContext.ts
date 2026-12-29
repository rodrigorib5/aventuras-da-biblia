let context: AudioContext | undefined;

/**
 * Um contexto só para o app (música e bichos), acordado a cada pedido.
 * undefined: o navegador não deixa, e a brincadeira segue sem esse som.
 */
export function getAudioContext(): AudioContext | undefined {
  try {
    context ??= new AudioContext();
    context.resume().catch(console.warn);
    return context;
  } catch (error) {
    console.warn(error);
    return undefined;
  }
}
