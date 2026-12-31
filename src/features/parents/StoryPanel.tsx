/** A passagem, o objetivo e o que conversar, de cada história. Abre em Noé. */
import { useState } from 'react';
import type { StoryId } from '../../content/episode';
import { episodes } from '../../content/episodes';
import { isApproved } from '../../content/noe-review';
import { STORIES, STORY_IDS } from '../../content/storyIndex';

export function StoryPanel() {
  const [chosen, setChosen] = useState<StoryId>('noe');
  const { story, adultNotes = [] } = episodes[chosen];

  return (
    <section className="story-panel">
      <h2>A história e a conversa</h2>
      <div
        className="story-choice"
        role="group"
        aria-label="Escolher a história"
      >
        {STORY_IDS.map((id) => (
          <button
            key={id}
            type="button"
            aria-pressed={id === chosen}
            onClick={() => setChosen(id)}
          >
            {STORIES[id].name}
          </button>
        ))}
      </div>
      {/* A key fecha o que estava aberto ao trocar de história. */}
      <div key={chosen}>
        {!isApproved(STORIES[chosen].review) && (
          <p className="draft-banner">Rascunho – aguardando revisão bíblica</p>
        )}
        <p>
          <strong>{story.title}</strong> · {story.biblicalReferences.join(', ')}
        </p>

        <h3>Objetivo</h3>
        <p>{story.learningGoal}</p>
        <h3>Ideia central</h3>
        <p>{story.theologicalTheme}</p>
        <details>
          <summary>Resumo</summary>
          <p>{story.summary}</p>
        </details>

        <h3>Fases e passagens</h3>
        <ol>
          {story.scenes.map((scene) => (
            <li key={scene.id}>
              {scene.title}: {scene.reference}
            </li>
          ))}
        </ol>

        <h3>Orientação</h3>
        {[...adultNotes, ...story.parentNotes].map((note) => (
          <p key={note}>{note}</p>
        ))}

        <h3>Para conversar com a criança</h3>
        <ul>
          {story.talk.map(({ question, reference }) => (
            <li key={question}>
              {question} <span className="talk-reference">{reference}</span>
            </li>
          ))}
        </ul>

        <details>
          <summary>Notas de sensibilidade</summary>
          {story.sensitivityNotes
            .filter((note) => !adultNotes.includes(note))
            .map((note) => (
              <p key={note}>{note}</p>
            ))}
        </details>
        <p>
          As falas marcadas como <strong>Encenação</strong> foram criadas para a
          brincadeira e não são citações da Bíblia.
        </p>
      </div>
    </section>
  );
}
