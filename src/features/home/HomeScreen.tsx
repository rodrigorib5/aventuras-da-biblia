export function HomeScreen({ onPlay }: { onPlay: () => void }) {
  return (
    <main className="home-screen">
      <h1>Aventuras da Bíblia</h1>
      <button type="button" className="play-button" onClick={onPlay}>
        Jogar
      </button>
    </main>
  );
}
