/** As pessoas de cada história: toque em uma para ver e ouvir quem é. */
import { useEffect, useState } from 'react';
import { artUrl, FAMILY, memberArt, svgFile } from '../../art/art';
import type { NarrationLine, StoryId } from '../../content/episode';
import { episodes } from '../../content/episodes';
import { initSound } from '../../stores/soundStore';
import { BackIcon } from '../../ui/icons';
import { IconButton } from '../../ui/TopBar';
import { EpisodeBar, SilentHint } from '../episode/parts';
import { SoundToggle } from '../episode/SoundToggle';
import { StoryPicker } from '../episode/StoryPicker';
import { useNarration } from '../episode/useNarration';

const drawing = (inner: string) =>
  `data:image/svg+xml,${encodeURIComponent(svgFile(inner))}`;

/** As três esposas juntas, menores, em um desenho só. */
const wives = (
  [
    ['esposa-sem', -6, 30],
    ['esposa-cam', 22.5, 12],
    ['esposa-jafe', 51, 30],
  ] satisfies [keyof typeof FAMILY, number, number][]
)
  .map(
    ([name, x, y]) =>
      `<g transform="translate(${x} ${y}) scale(.55)">${memberArt(name)}</g>`,
  )
  .join('');

/** A aparência é ilustrativa, a mesma das fases. */
const PICTURES: Record<StoryId, Record<string, string>> = {
  noe: {
    noe: artUrl('noe'),
    esposa: drawing(memberArt('esposa')),
    sem: drawing(memberArt('sem')),
    cam: drawing(memberArt('cam')),
    jafe: drawing(memberArt('jafe')),
    esposas: drawing(wives),
  },
  moises: {
    moises: artUrl('moises'),
    arao: artUrl('arao'),
    miria: artUrl('miria'),
    joquebede: artUrl('joquebede'),
    'filha-farao': artUrl('filhaFarao'),
    farao: artUrl('farao'),
  },
};

const Picture = ({ src }: { src: string }) => (
  <img className="art" src={src} alt="" draggable={false} />
);

export function CharactersScreen({
  initial,
  onExit,
}: {
  /** A história em que a tela abre. */
  initial: StoryId;
  onExit: () => void;
}) {
  const [story, setStory] = useState(initial);
  const { story: info, peopleLine, characterLine } = episodes[story];
  const [chosen, setChosen] = useState<string>();
  const person =
    info.characters.find((item) => item.id === chosen) ?? info.characters[0];
  const [line, setLine] = useState<NarrationLine>(episodes[initial].peopleLine);
  const narration = useNarration();
  const { play } = narration;

  useEffect(() => {
    let cancelled = false;
    void initSound().then(() => {
      if (!cancelled) play([episodes[initial].peopleLine]);
    });
    return () => {
      cancelled = true;
    };
  }, [initial, play]);

  function say(next: NarrationLine) {
    setLine(next);
    play([next]);
  }

  function choose(id: string) {
    setChosen(id);
    say(characterLine(id));
  }

  function pick(next: StoryId) {
    setStory(next);
    setChosen(undefined);
    say(episodes[next].peopleLine);
  }

  return (
    <main className="noe-screen">
      <EpisodeBar
        story={story}
        title="Pessoas"
        start={
          <IconButton label="Início" onClick={onExit}>
            <BackIcon />
          </IconButton>
        }
        end={<SoundToggle {...narration} onRepeat={() => play([line])} />}
      />
      <div className="library">
        <StoryPicker story={story} onPick={pick} />
        <section className="person-card" aria-live="polite">
          <div className="person-art">
            <Picture src={PICTURES[story][person.id]} />
          </div>
          <div className="person-info">
            <h2>{person.name}</h2>
            <p>{person.say}</p>
            <p className="noe-reference">{person.references.join('; ')}</p>
            <SilentHint show={narration.unavailable} />
          </div>
        </section>
        <p className="people-instruction">{peopleLine.text}</p>
        <div className="people" role="group" aria-label="Pessoas da história">
          {info.characters.map((item) => (
            <button
              key={item.id}
              type="button"
              aria-label={item.name}
              aria-pressed={item.id === person.id}
              onClick={() => choose(item.id)}
            >
              <Picture src={PICTURES[story][item.id]} />
            </button>
          ))}
        </div>
      </div>
    </main>
  );
}
