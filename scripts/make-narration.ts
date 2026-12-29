/**
 * Gera public/audio/noe/*.mp3 com o Piper (voz pt_BR cadu, dados CC0).
 *
 *   PIPER_VENV=/caminho/venv PIPER_MODEL=/caminho/pt_BR-cadu-medium.onnx \
 *     npm run narration
 *
 * O venv precisa de `pip install piper-tts lameenc`. O modelo não entra no git.
 */
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import {
  existsSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  readdirSync,
  rmSync,
  writeFileSync,
} from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { allLines } from '../src/content/noe.ts';
import { quizLines } from '../src/content/noe-quiz.ts';

const { PIPER_VENV, PIPER_MODEL } = process.env;
if (!PIPER_VENV || !PIPER_MODEL) {
  throw new Error('Defina PIPER_VENV e PIPER_MODEL.');
}

/** Grafia só para a voz, se ela errar um nome. O texto da tela não muda. */
const PRONUNCIATION: Record<string, string> = {};

const TO_MP3 = `
import sys, wave, lameenc
with wave.open(sys.argv[1], 'rb') as w:
    enc = lameenc.Encoder()
    enc.set_bit_rate(48)
    enc.set_in_sample_rate(w.getframerate())
    enc.set_channels(w.getnchannels())
    enc.set_quality(2)
    data = enc.encode(w.readframes(w.getnframes())) + enc.flush()
open(sys.argv[2], 'wb').write(data)
`;

const root = fileURLToPath(new URL('../', import.meta.url));
const outDir = join(root, 'public/audio/noe');
const temp = mkdtempSync(join(tmpdir(), 'narracao-'));
const manifestFile = join(root, 'src/content/noe-audio.json');
const previous = JSON.parse(readFileSync(manifestFile, 'utf8')) as Record<
  string,
  string
>;
mkdirSync(outDir, { recursive: true });

const manifest: Record<string, string> = {};
for (const { id, text } of [...allLines(), ...quizLines()]) {
  // Do texto da tela: o teste acusa áudio velho quando o texto muda.
  manifest[id] = createHash('sha256').update(text).digest('hex');
  const file = join(outDir, `${id}.mp3`);
  // Mudou só a pronúncia? Apague o arquivo para refazer.
  if (previous[id] === manifest[id] && existsSync(file)) continue;
  const input = Object.entries(PRONUNCIATION).reduce(
    (result, [word, spoken]) => result.replaceAll(word, spoken),
    text,
  );
  const wav = join(temp, `${id}.wav`);
  execFileSync(
    join(PIPER_VENV, 'bin/piper'),
    [
      ...['--model', PIPER_MODEL, '--output_file', wav],
      ...['--length-scale', '1.15', '--sentence-silence', '0.5'],
    ],
    { input, stdio: ['pipe', 'ignore', 'inherit'] },
  );
  execFileSync(join(PIPER_VENV, 'bin/python'), [
    ...['-I', '-c', TO_MP3, wav, file],
  ]);
  console.log(id);
}
rmSync(temp, { recursive: true });
for (const name of readdirSync(outDir)) {
  if (!(name.replace('.mp3', '') in manifest)) rmSync(join(outDir, name));
}
writeFileSync(manifestFile, `${JSON.stringify(manifest, null, 2)}\n`);
