import { BuildingIcon } from './icons.jsx';

export default function PayerCard({ payer }) {
  const rows = [
    ['ИНН', payer.inn],
    ['КПП', payer.kpp],
    ['Адрес', payer.address],
    ['Эл. почта', payer.email],
  ].filter(([, v]) => v);

  return (
    <section className="card p-4" aria-labelledby="payer-title">
      <h2 id="payer-title" className="text-sm font-semibold text-fg">
        Покупатель и плательщик
      </h2>
      <div className="mt-3 flex items-start gap-3">
        <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-accent-soft text-accent-soft-fg">
          <BuildingIcon className="size-4" />
        </span>
        <p className="pt-1 text-sm font-medium leading-snug text-fg">{payer.name}</p>
      </div>
      <dl className="mt-3 grid grid-cols-[auto_1fr] gap-x-3 gap-y-1 text-xs">
        {rows.map(([k, v]) => (
          <div key={k} className="contents">
            <dt className="text-muted">{k}</dt>
            <dd className="min-w-0 break-words tabular-nums text-fg">{v}</dd>
          </div>
        ))}
      </dl>
      {payer.note && <p className="mt-3 text-xs text-muted">{payer.note}</p>}
    </section>
  );
}
