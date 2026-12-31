import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  cueLine,
  touchLine,
  type Gift,
  type StoryId,
} from '../../content/episode';
import { episodes } from '../../content/episodes';
import { MemoryView } from './MemoryView';
import { PuzzleView } from './PuzzleView';
import { playAnimalSound } from './animalSounds';
import { QuizView } from './QuizView';
import { SceneStage } from './SceneStage';
import { SceneFrame } from './SceneFrame';
import { useNarration } from './useNarration';
import { narratingId } from './narrationPlayer';
import { useMusic } from './useMusic';
import { GatherView } from './GatherView';
import { LevelMap } from './LevelMap';
import type { GameCommand } from '../../game/gameEvents';
import {
  loadActivities,
  loadProgress,
  restartProgress,
  saveActivity,
  saveProgress,
  startStory,
} from '../../services/progressService';
import { afterScene, listenOnly } from '../../services/phaseFlow';
import { newGifts } from '../../services/rewards';
import { useProfileStore } from '../../stores/profileStore';
import { initSound } from '../../stores/soundStore';
import { EpisodeBar, Nav, type SceneViewProps } from './parts';
import { handDue } from './handDue';
import { IconButton } from '../../ui/TopBar';
import { BackIcon } from '../../ui/icons';
import { useBackLevel } from '../../ui/useBackLevel';

export function EpisodeScreen({
  story,
  onExit,
}: {
  story: StoryId;
  onExit: () => void;
}) {
  const episode = episodes[story];
  const { celebrations, gifts } = episode;
  const { scenes } = episode.story;
  const storage = useProfileStore((state) => state.storage);
  const profileId = useProfileStore((state) => state.activeProfileId);
  const [completed, setCompleted] = useState<number>();
  // O nome é dito só ao chegar pelo início ou por "Histórias", e não de volta
  // de uma fase.
  const [arriving, setArriving] = useState(true);
  const [activities, setActivities] = useState<string[]>([]);
  // A fase cuja atividade está na tela, entre a cena e o desafio.
  const [building, setBuilding] = useState<number>();
  const [phase, setPhase] = useState<number>();
  // A fase que acabou de ser concluída: o mapa comemora e Noé anda dali.
  const [finished, setFinished] = useState<number>();
  // O presente que essa conclusão abriu; jogando de novo, nenhum.
  const [earned, setEarned] = useState<Gift>();
  // A fase cujos desafios estão na tela, entre a cena e o mapa.
  const [asking, setAsking] = useState<number>();

  useEffect(() => {
    if (storage === 'loading') return;
    let cancelled = false;
    // O som também: com a narração desligada, o mapa não começa a falar.
    void Promise.all([
      loadProgress(story, profileId),
      loadActivities(story, profileId),
      initSound(),
    ]).then(([value, done]) => {
      if (cancelled) return;
      setActivities(done);
      setCompleted(value);
    });
    return () => {
      cancelled = true;
    };
  }, [story, storage, profileId]);

  // Silêncio nas partes sobre o juízo: cena, desafio e cartão (§4.1).
  const part = asking ?? building ?? phase ?? finished;
  const sober = part !== undefined && celebrations[part].sober;
  const music = useMusic(completed !== undefined && !sober);

  function save(value: number) {
    setCompleted(value);
    void saveProgress(story, profileId, value);
  }

  const scene = phase === undefined ? undefined : scenes[phase];
  const game = building === undefined ? undefined : scenes[building].game;
  const View = scene && episode.gatherOf(scene) ? GatherView : SceneView;
  const Game = game?.type === 'memory' ? MemoryView : PuzzleView;

  // O "Mapa" de cada parte, que o voltar do aparelho também usa.
  function leaveGame() {
    setFinished(building);
    setBuilding(undefined);
  }
  function leaveQuiz() {
    setFinished(asking);
    setAsking(undefined);
  }
  const leaveScene = () => setPhase(undefined);
  useBackLevel(
    2,
    game
      ? leaveGame
      : asking !== undefined
        ? leaveQuiz
        : scene
          ? leaveScene
          : undefined,
  );

  return (
    <main className="noe-screen" data-music={music ? 'on' : 'off'}>
      {completed === undefined ? (
        <>
          <EpisodeBar
            story={story}
            title={episode.story.title}
            start={
              <IconButton label="Início" onClick={onExit}>
                <BackIcon />
              </IconButton>
            }
          />
          <p className="loading">Carregando…</p>
        </>
      ) : game ? (
        <Game
          key={building}
          episode={episode}
          game={game}
          gift={
            newGifts(
              gifts,
              { completed, activities },
              { completed, activities: [...activities, game.id] },
            )[0]
          }
          onComplete={() => {
            setActivities([...activities, game.id]);
            void saveActivity(story, profileId, game.id);
          }}
          onDone={() => {
            setAsking(building);
            setBuilding(undefined);
          }}
          onMap={leaveGame}
        />
      ) : asking !== undefined ? (
        <QuizView
          key={asking}
          episode={episode}
          questions={episode.questionsOf(asking)}
          sober={celebrations[asking].sober}
          onDone={leaveQuiz}
        />
      ) : scene ? (
        // A key zera o progresso e o desenho a cada fase.
        <View
          key={scene.id}
          story={story}
          scene={scene}
          position={`${phase! + 1} de ${scenes.length}`}
          listen={listenOnly(episode, phase!)}
          onMap={leaveScene}
          onFinish={() => {
            const next = Math.max(completed, phase! + 1);
            setEarned(
              newGifts(
                gifts,
                { completed, activities },
                { completed: next, activities },
              )[0],
            );
            if (next > completed) save(next);
            const after = afterScene(episode, phase!);
            if (after === 'game') setBuilding(phase);
            else if (after === 'quiz') setAsking(phase);
            else setFinished(phase);
            setPhase(undefined);
          }}
        />
      ) : (
        <LevelMap
          episode={episode}
          completed={completed}
          greeting={arriving ? episode.nameLine : undefined}
          finished={finished}
          newGift={finished === undefined ? undefined : earned}
          onExit={onExit}
          onProceed={() => setFinished(undefined)}
          onPlay={(index) => {
            setArriving(false);
            void startStory(story, profileId);
            setFinished(undefined);
            setPhase(index);
          }}
          onRestart={() => {
            setFinished(undefined);
            setCompleted(0);
            setActivities([]);
            void restartProgress(story, profileId);
          }}
        />
      )}
    </main>
  );
}

function SceneView({
  story,
  scene,
  position,
  onMap,
  onFinish,
  listen,
}: SceneViewProps) {
  const { introLines, tapLines, look } = episodes[story];
  const [found, setFound] = useState<string[]>([]);
  const foundRef = useRef<string[]>([]);
  const narration = useNarration();
  const { play } = narration;
  const { activity } = scene;
  // O que se toca na cena: os alvos escritos ou, sem eles, os toques sem fala.
  const ids = useMemo(
    () =>
      activity?.hotspots.map((spot) => spot.id) ??
      Array.from(
        { length: look.touches?.[scene.id] ?? 0 },
        (_, i) => `toque-${i + 1}`,
      ),
    [scene.id, activity, look],
  );
  const silent = !activity && ids.length > 0;
  const sendRef = useRef<((command: GameCommand) => void) | null>(null);
  const [ready, setReady] = useState(false);
  const onReady = useCallback(() => setReady(true), []);
  // Sem o desenho, "Ajudar" conta o próximo alvo direto pelos dados.
  const [failed, setFailed] = useState(false);
  const onFail = useCallback(() => setFailed(true), []);

  const complete = found.length === ids.length;
  // A última fala ouvida: um toque sem fala não troca o que está no painel.
  const latest = found
    .map((id) => activity?.hotspots.find((spot) => spot.id === id))
    .findLast((spot) => spot?.say);
  const lines = useMemo(
    () => (latest ? tapLines(scene, latest, complete) : introLines(scene)),
    [scene, latest, complete, introLines, tapLines],
  );
  // Com o botão liberado, a fala termina dizendo onde tocar.
  const aloud = useCallback(
    (next: typeof lines, free: boolean) =>
      play(free ? [...next, cueLine] : next),
    [play],
  );
  // Com toques sem fala, o que vem depois da história se decide no fim dela.
  const tell = useCallback(
    (next: typeof lines) =>
      void play(next).then((ended) => {
        if (!ended) return;
        const left = foundRef.current.length < ids.length;
        void play([left ? touchLine : cueLine]);
      }),
    [play, ids],
  );
  // Ao trocar de cena este componente sai, e useNarration para o áudio.
  useEffect(() => {
    if (silent) tell(introLines(scene));
    else void aloud(introLines(scene), !scene.activity);
  }, [scene, silent, tell, aloud, introLines]);

  // Numa parte que se ouve, cada passo espera a voz terminar, ou a falta dela.
  // Ouvida uma vez, "Ouvir de novo" não volta a fechar o passo.
  const [heard, setHeard] = useState(-1);
  if (
    listen &&
    (ready || failed) &&
    handDue(narration.current) &&
    heard !== found.length
  ) {
    setHeard(found.length);
  }
  const free = !listen || heard === found.length;
  // A cena só mostra o próximo alvo quando o app solta.
  useEffect(() => {
    if (listen && ready && free) sendRef.current?.({ type: 'RELEASE' });
  }, [listen, ready, free, found.length]);

  const tap = useCallback(
    (id: string) => {
      if (!ids.includes(id) || foundRef.current.includes(id)) return;
      foundRef.current = [...foundRef.current, id];
      setFound(foundRef.current);
      const finished = foundRef.current.length === ids.length;
      const spot = activity?.hotspots.find((item) => item.id === id);
      // Depois de o toque contar: sem áudio, a fase segue igual.
      if (spot?.sound) playAnimalSound(spot.sound);
      // Um toque sem fala não corta o que está sendo narrado.
      if (spot && (spot.say || finished)) {
        void aloud(tapLines(scene, spot, finished), finished);
      }
      // Sem fala, o toque não corta a história: a mão só é chamada aqui se ela
      // já acabou.
      else if (
        !spot &&
        finished &&
        (narratingId() ?? touchLine.id) === touchLine.id
      ) {
        void play([cueLine]);
      }
    },
    [scene, ids, activity, aloud, play, tapLines],
  );

  function help() {
    if (!free) return;
    if (!failed) return sendRef.current?.({ type: 'TAP_NEXT' });
    const next = ids.find((id) => !foundRef.current.includes(id));
    if (next) tap(next);
  }

  return (
    <SceneFrame
      story={story}
      title={scene.title}
      onMap={onMap}
      narration={narration}
      onRepeat={() => (silent ? tell(lines) : void aloud(lines, complete))}
      failed={failed}
      reference={`${scene.reference} · cena ${position}`}
      lines={lines}
      hint={
        activity &&
        // Antes da primeira fala de um toque, o painel já traz a instrução.
        latest &&
        found.length < (activity.instructionTaps ?? ids.length)
          ? activity.instruction
          : undefined
      }
      stage={
        <SceneStage
          story={story}
          scene={scene}
          onTap={tap}
          onReady={onReady}
          onFail={onFail}
          sendRef={sendRef}
        />
      }
    >
      {(ready || failed) && !complete && (
        <div className="noe-actions">
          <p>
            {found.length} de {ids.length}
          </p>
          <button
            type="button"
            className="button-primary"
            aria-disabled={!free}
            onClick={help}
          >
            Ajudar
          </button>
        </div>
      )}
      <Nav
        complete={complete && free}
        hand={handDue(narration.current)}
        onFinish={onFinish}
      />
    </SceneFrame>
  );
}
