function ControlButton({ label, onClick, title }) {
  return (
    <button
      type="button"
      onClick={onClick}
      title={title}
      className="flex h-11 min-w-11 items-center justify-center rounded-xl border border-white/15 bg-slate-950/80 px-3 text-sm font-bold text-white shadow-lg backdrop-blur-md transition hover:bg-emerald-500 hover:text-slate-950 active:scale-95"
    >
      {label}
    </button>
  );
}

function ARControls({
  isVisible,
  onRotateLeft,
  onRotateRight,
  onMoveLeft,
  onMoveRight,
  onMoveUp,
  onMoveDown,
  onZoomIn,
  onZoomOut,
  onReset,
}) {
  if (!isVisible) {
    return null;
  }

  return (
    <div className="absolute bottom-20 left-1/2 z-30 w-[calc(100%-2rem)] max-w-xl -translate-x-1/2 rounded-2xl border border-white/10 bg-black/55 p-3 shadow-2xl backdrop-blur-md">
      <p className="mb-3 text-center text-xs font-semibold uppercase tracking-[0.2em] text-emerald-300">
        Controles del modelo
      </p>

      <div className="flex flex-wrap items-center justify-center gap-2">
        <ControlButton
          label="↶"
          title="Rotar a la izquierda"
          onClick={onRotateLeft}
        />

        <ControlButton
          label="↷"
          title="Rotar a la derecha"
          onClick={onRotateRight}
        />

        <ControlButton
          label="←"
          title="Mover a la izquierda"
          onClick={onMoveLeft}
        />

        <ControlButton
          label="→"
          title="Mover a la derecha"
          onClick={onMoveRight}
        />

        <ControlButton
          label="↑"
          title="Mover hacia arriba"
          onClick={onMoveUp}
        />

        <ControlButton
          label="↓"
          title="Mover hacia abajo"
          onClick={onMoveDown}
        />

        <ControlButton
          label="+"
          title="Acercar"
          onClick={onZoomIn}
        />

        <ControlButton
          label="−"
          title="Alejar"
          onClick={onZoomOut}
        />

        <button
          type="button"
          onClick={onReset}
          className="h-11 rounded-xl bg-emerald-500 px-4 text-sm font-bold text-slate-950 shadow-lg transition hover:bg-emerald-400 active:scale-95"
        >
          Restablecer
        </button>
      </div>
    </div>
  );
}

export default ARControls;