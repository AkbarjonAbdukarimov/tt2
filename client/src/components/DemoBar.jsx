/**
 * Переключатель демо-состояний. В реальном кабинете его нет —
 * статус приходит из учётной системы. Здесь он позволяет увидеть,
 * как меняется интерфейс на разных этапах.
 */
export default function DemoBar({ states, current, onChange }) {
  if (!states.length) return null;
  return (
    <div className="no-print border-b border-dashed border-line bg-surface-2/60">
      <div className="mx-auto flex max-w-6xl items-center gap-3 px-4 py-2 sm:px-6">
        <span className="shrink-0 rounded bg-accent-soft px-1.5 py-0.5 text-[11px] font-semibold uppercase tracking-wide text-accent-soft-fg">
          Демо
        </span>
        <div
          role="tablist"
          aria-label="Состояние заявки для демонстрации"
          className="-mx-1 flex min-w-0 gap-1 overflow-x-auto px-1 py-0.5 [scrollbar-width:none]"
        >
          {states.map((s, i) => {
            const active = s.id === current;
            return (
              <button
                key={s.id}
                role="tab"
                aria-selected={active}
                onClick={() => onChange(s.id)}
                className={`shrink-0 whitespace-nowrap rounded-md px-2.5 py-1 text-xs font-medium transition ${
                  active
                    ? 'bg-surface text-fg shadow-card ring-1 ring-line'
                    : 'text-muted hover:bg-surface hover:text-fg'
                }`}
              >
                <span className="mr-1 tabular-nums opacity-60">{i + 1}.</span>
                {s.label}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
