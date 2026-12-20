import { formatDate } from '../lib/format.js';

/**
 * Компактная полоса этапов обработки: сегмент на этап.
 * Подписи видны на sm+, на телефоне — «Этап N из M» и название текущего.
 */
export default function StatusStepper({ timeline }) {
  const currentIndex = timeline.findIndex((s) => s.state === 'current');
  const current = timeline[currentIndex];
  const position = currentIndex === -1 ? timeline.length : currentIndex + 1;

  return (
    <div aria-label="Ход обработки заявки">
      <p className="mb-2 text-xs text-muted sm:hidden">
        Этап {position} из {timeline.length}
        {current && <span className="font-medium text-fg"> · {current.title}</span>}
      </p>
      <ol className="grid grid-cols-6 gap-1.5">
        {timeline.map((step) => {
          const done = step.state === 'done';
          const isCurrent = step.state === 'current';
          return (
            <li key={step.id} aria-current={isCurrent ? 'step' : undefined} className="min-w-0">
              <span
                aria-hidden
                className={`block h-1.5 rounded-full ${
                  done ? 'bg-accent' : isCurrent ? 'bg-accent/30 ring-1 ring-inset ring-accent/60' : 'bg-line'
                }`}
              />
              <p
                className={`mt-1.5 hidden truncate text-xs sm:block ${
                  isCurrent ? 'font-semibold text-fg' : done ? 'text-fg' : 'text-muted'
                }`}
                title={step.title}
              >
                {step.short}
                <span className="sr-only">
                  {done ? ' — пройден' : isCurrent ? ' — текущий этап' : ' — предстоит'}
                </span>
              </p>
              {step.at && (
                <p className="hidden text-[11px] tabular-nums text-muted sm:block">{formatDate(step.at)}</p>
              )}
            </li>
          );
        })}
      </ol>
    </div>
  );
}
