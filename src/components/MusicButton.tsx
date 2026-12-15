export function MusicButton({ playing, onToggle }: { playing: boolean; onToggle: () => void }) {
  return (
    <button
      onClick={onToggle}
      aria-label={playing ? "Tắt nhạc nền" : "Bật nhạc nền"}
      aria-pressed={playing}
      className="fixed right-4 bottom-4 z-40 grid size-12 place-items-center rounded-full bg-primary text-paper shadow-lg shadow-primary/30 active:scale-95"
      style={{ marginBottom: "env(safe-area-inset-bottom)" }}
    >
      <svg viewBox="0 0 24 24" className={`size-6 ${playing ? "animate-spin [animation-duration:6s]" : ""}`} fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true">
        <path d="M9 18V6l10-2v12" /><circle cx="6.5" cy="18" r="2.5" /><circle cx="16.5" cy="16" r="2.5" />
        {!playing && <path d="M3 3l18 18" />}
      </svg>
    </button>
  );
}
