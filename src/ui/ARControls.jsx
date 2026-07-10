function ControlButton({ label, onClick, title }) {
  return (
    <button
      type="button"
      onClick={onClick}
      title={title}
      aria-label={title}
      className="flex h-10 min-w-10 items-center justify-center rounded-xl border border-white/15 bg-slate-950/85 px-3 text-sm font-bold text-white shadow-lg backdrop-blur-md transition hover:bg-emerald-500 hover:text-slate-950 active:scale-95 sm:h-11 sm:min-w-11"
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
    <div className="absolute bottom-[max(0.75rem,env(safe-area-inset-bottom))] left-1/2 z-30 w-[calc(100%-1rem)] max-w-2xl -translate-x-1/2 rounded-2xl border border-white/10 bg-black/65 p-2.5 shadow-2xl backdrop-blur-xl sm:bottom-5 sm:w-[calc(100%-2rem)] sm:p-3">
      <p className="mb-2 text-center text-[0.65rem] font-semibold uppercase tracking-[0.18em] text-emerald-300 sm:mb-3 sm:text-xs">
        Controles del modelo
      </p>

      <div className="flex items-center gap-2 overflow-x-auto pb-1 sm:flex-wrap sm:justify-center sm:overflow-visible">
        <ControlButton label="↶" title="Rotar a la izquierda" onClick={onRotateLeft} />
        <ControlButton label="↷" title="Rotar a la derecha" onClick={onRotateRight} />
        <ControlButton label="←" title="Mover a la izquierda" onClick={onMoveLeft} />
        <ControlButton label="→" title="Mover a la derecha" onClick={onMoveRight} />
        <ControlButton label="↑" title="Mover hacia arriba" onClick={onMoveUp} />
        <ControlButton label="↓" title="Mover hacia abajo" onClick={onMoveDown} />
        <ControlButton label="+" title="Acercar" onClick={onZoomIn} />
        <ControlButton label="−" title="Alejar" onClick={onZoomOut} />

        <button
          type="button"
          onClick={onReset}
          className="h-10 shrink-0 rounded-xl bg-emerald-500 px-4 text-sm font-bold text-slate-950 shadow-lg transition hover:bg-emerald-400 active:scale-95 sm:h-11"
        >
          Restablecer
        </button>
      </div>
    </div>
  );
}

export default ARControls;
