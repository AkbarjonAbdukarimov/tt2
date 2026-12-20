import { formatDateTime } from '../lib/format.js';

export default function HistoryCard({ history }) {
  return (
    <section className="card p-4" aria-labelledby="history-title">
      <h2 id="history-title" className="text-sm font-semibold text-fg">
        История заявки
      </h2>
      <ol className="mt-3 space-y-2.5">
        {history.map((e, i) => (
          <li key={e.at + e.text} className="relative flex gap-2.5 text-xs">
            <span
              className={`mt-1 size-2 shrink-0 rounded-full ${i === 0 ? 'bg-accent' : 'bg-line'}`}
              aria-hidden
            />
            <div>
              <p className={i === 0 ? 'text-fg' : 'text-muted'}>{e.text}</p>
              <time dateTime={e.at} className="text-[11px] text-muted tabular-nums">
                {formatDateTime(e.at)}
              </time>
            </div>
          </li>
        ))}
      </ol>
    </section>
  );
}
