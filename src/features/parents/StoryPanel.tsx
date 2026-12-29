/** A passagem, o objetivo e o que conversar. Tudo sai de noeStory. */
import { noeStory } from '../../content/noe';
import { isApproved, noeReview } from '../../content/noe-review';

export function StoryPanel() {
  return (
    <section className="story-panel">
      <h2>A história e a conversa</h2>
      {!isApproved(noeReview) && (
        <p className="draft-banner">Rascunho – aguardando revisão bíblica</p>
      )}
      <p>
        <strong>{noeStory.title}</strong> ·{' '}
        {noeStory.biblicalReferences.join(', ')}
      </p>

      <h3>Objetivo</h3>
      <p>{noeStory.learningGoal}</p>
      <h3>Ideia central</h3>
      <p>{noeStory.theologicalTheme}</p>
      <details>
        <summary>Resumo</summary>
        <p>{noeStory.summary}</p>
      </details>

      <h3>Fases e passagens</h3>
      <ol>
        {noeStory.scenes.map((scene) => (
          <li key={scene.id}>
            {scene.title}: {scene.reference}
          </li>
        ))}
      </ol>

      <h3>Orientação</h3>
      {noeStory.parentNotes.map((note) => (
        <p key={note}>{note}</p>
      ))}

      <h3>Para conversar com a criança</h3>
      <ul>
        {noeStory.talk.map(({ question, reference }) => (
          <li key={question}>
            {question} <span className="talk-reference">{reference}</span>
          </li>
        ))}
      </ul>

      <details>
        <summary>Notas de sensibilidade</summary>
        {noeStory.sensitivityNotes.map((note) => (
          <p key={note}>{note}</p>
        ))}
      </details>
      <p>
        As falas marcadas como <strong>Encenação</strong> foram criadas para a
        brincadeira e não são citações da Bíblia.
      </p>
    </section>
  );
}
