import { afterEach, expect, test, vi } from 'vitest';

afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

test('parar no meio da leitura solta o arquivo antes de revogar a URL', async () => {
  const steps: string[] = [];
  class FakeAudio {
    src = '';
    ended = false;
    play = () => Promise.resolve();
    pause = () => {};
    load = () => void steps.push('load');
    removeAttribute = (name: string) => {
      steps.push(`remove ${name}`);
      this.src = '';
    };
  }
  vi.stubGlobal('Audio', FakeAudio);
  vi.stubGlobal('fetch', () => Promise.resolve(new Response('mp3')));
  vi.spyOn(URL, 'createObjectURL').mockReturnValue('blob:fala');
  vi.spyOn(URL, 'revokeObjectURL').mockImplementation(
    () => void steps.push('revoke'),
  );
  const { playNarration, stopNarration } =
    await import('../../src/features/episode/narrationPlayer');

  void playNarration(
    [{ id: 'fala', text: 'Uma fala.', kind: 'narration' }],
    () => {},
  );
  await vi.waitFor(() => expect(URL.createObjectURL).toHaveBeenCalled());
  stopNarration();

  expect(steps).toEqual(['remove src', 'load', 'revoke']);
});
