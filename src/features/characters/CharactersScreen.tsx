/** As pessoas da história: toque em uma para ver e ouvir quem é. */
import { useEffect, useState } from 'react';
import { artUrl, FAMILY, memberArt, svgFile } from '../../art/art';
import {
  characterLine,
  noeStory,
  peopleLine,
  type NarrationLine,
  type NoeCharacter,
} from '../../content/noe';
import { initSound } from '../../stores/soundStore';
import { BackIcon } from '../../ui/icons';
import { IconButton } from '../../ui/TopBar';
import { EpisodeBar, SilentHint } from '../episode/parts';
import { SoundToggle } from '../episode/SoundToggle';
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
const PICTURES: Record<NoeCharacter['id'], string> = {
  noe: artUrl('noe'),
  esposa: drawing(memberArt('esposa')),
  sem: drawing(memberArt('sem')),
  cam: drawing(memberArt('cam')),
  jafe: drawing(memberArt('jafe')),
  esposas: drawing(wives),
};

const Picture = ({ id }: { id: NoeCharacter['id'] }) => (
  <img className="art" src={PICTURES[id]} alt="" draggable={false} />
);

export function CharactersScreen({ onExit }: { onExit: () => void }) {
  const [person, setPerson] = useState(noeStory.characters[0]);
  const [line, setLine] = useState<NarrationLine>(peopleLine);
  const narration = useNarration();
  const { play } = narration;

  useEffect(() => {
    let cancelled = false;
    void initSound().then(() => {
      if (!cancelled) play([peopleLine]);
    });
    return () => {
      cancelled = true;
    };
  }, [play]);

  function choose(next: NoeCharacter) {
    const said = characterLine(next.id);
    setPerson(next);
    setLine(said);
    play([said]);
  }

  return (
    <main className="noe-screen">
      <EpisodeBar
        story="noe"
        title="Pessoas"
        start={
          <IconButton label="Início" onClick={onExit}>
            <BackIcon />
          </IconButton>
        }
        end={<SoundToggle {...narration} onRepeat={() => play([line])} />}
      />
      <div className="library">
        <section className="person-card" aria-live="polite">
          <div className="person-art">
            <Picture id={person.id} />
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
          {noeStory.characters.map((item) => (
            <button
              key={item.id}
              type="button"
              aria-label={item.name}
              aria-pressed={item.id === person.id}
              onClick={() => choose(item)}
            >
              <Picture id={item.id} />
            </button>
          ))}
        </div>
      </div>
    </main>
  );
}
