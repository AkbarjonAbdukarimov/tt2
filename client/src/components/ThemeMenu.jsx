import { useEffect, useRef, useState } from 'react';
import { ACCENTS, MODES, useTheme } from '../theme/ThemeProvider.jsx';
import { CheckIcon, MonitorIcon, MoonIcon, PaletteIcon, SunIcon } from './icons.jsx';

const MODE_ICONS = { light: SunIcon, dark: MoonIcon, system: MonitorIcon };

export default function ThemeMenu() {
  const { mode, accent, setMode, setAccent } = useTheme();
  const [open, setOpen] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    if (!open) return;
    const onDown = (e) => !ref.current?.contains(e.target) && setOpen(false);
    const onKey = (e) => e.key === 'Escape' && setOpen(false);
    document.addEventListener('pointerdown', onDown);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('pointerdown', onDown);
      document.removeEventListener('keydown', onKey);
    };
  }, [open]);

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        aria-haspopup="dialog"
        className="inline-flex items-center gap-2 rounded-lg border border-line bg-surface px-3 py-2 text-sm font-medium text-fg hover:bg-surface-2"
      >
        <PaletteIcon className="size-4 text-accent" />
        <span className="hidden sm:inline">Оформление</span>
      </button>

      {open && (
        <div
          role="dialog"
          aria-label="Настройки оформления"
          className="card absolute right-0 z-30 mt-2 w-72 p-4"
        >
          <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-muted">Тема</p>
          <div className="grid grid-cols-3 gap-1 rounded-lg bg-surface-2 p-1">
            {MODES.map((m) => {
              const Icon = MODE_ICONS[m.id];
              const active = mode === m.id;
              return (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => setMode(m.id)}
                  aria-pressed={active}
                  className={`flex flex-col items-center gap-1 rounded-md px-2 py-2 text-xs font-medium ${
                    active ? 'bg-surface text-fg shadow-card' : 'text-muted hover:text-fg'
                  }`}
                >
                  <Icon className="size-4" />
                  {m.label}
                </button>
              );
            })}
          </div>

          <p className="mb-2 mt-4 text-xs font-semibold uppercase tracking-wide text-muted">Акцентный цвет</p>
          <div className="flex gap-2">
            {ACCENTS.map((a) => (
              <button
                key={a.id}
                type="button"
                onClick={() => setAccent(a.id)}
                aria-pressed={accent === a.id}
                aria-label={a.label}
                title={a.label}
                className="grid size-9 place-items-center rounded-full ring-offset-2 ring-offset-surface transition hover:scale-105 aria-pressed:ring-2 aria-pressed:ring-fg/60"
                style={{ background: a.swatch }}
              >
                {accent === a.id && <CheckIcon className="size-4 text-white" />}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
