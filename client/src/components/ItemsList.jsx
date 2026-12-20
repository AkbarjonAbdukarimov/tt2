import Badge from './Badge.jsx';
import { formatMoney, formatQty, plural } from '../lib/format.js';
import { ClockIcon, CornerIcon, SearchIcon, TruckIcon, XCircleIcon } from './icons.jsx';

const COLS = 'md:grid md:grid-cols-[1.25rem_minmax(0,1fr)_4rem_5.5rem_6.5rem] md:gap-x-3';

export default function ItemsList({ items, totals }) {
  const count = (status) => items.filter((i) => i.status === status).length;
  const matched = count('matched');
  const pending = count('pending');
  const queued = count('queued');
  const unavailable = count('unavailable');

  return (
    <section className="card overflow-hidden" aria-labelledby="items-title">
      <header className="flex flex-wrap items-center justify-between gap-2 border-b border-line px-4 py-3 sm:px-5">
        <h2 id="items-title" className="text-sm font-semibold text-fg">
          Товары по заявке <span className="font-normal text-muted">· {items.length}</span>
        </h2>
        <div className="flex flex-wrap gap-1.5">
          {matched > 0 && <Badge tone="success">{matched} подобрано</Badge>}
          {pending > 0 && <Badge tone="warning">{pending} ожидает подбора</Badge>}
          {queued > 0 && <Badge tone="neutral">{queued} в очереди</Badge>}
          {unavailable > 0 && <Badge tone="danger">{unavailable} не подобрано</Badge>}
        </div>
      </header>

      <div
        className={`hidden border-b border-line bg-surface-2/60 px-5 py-2 text-[11px] font-medium uppercase tracking-wide text-muted ${COLS}`}
        aria-hidden
      >
        <span>№</span>
        <span>Ваша позиция → наше предложение</span>
        <span className="text-right">Кол-во</span>
        <span className="text-right">Цена</span>
        <span className="text-right">Сумма</span>
      </div>

      <ul className="divide-y divide-line">
        {items.map((item) => (
          <ItemRow key={item.id} item={item} />
        ))}
      </ul>

      <footer className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 border-t border-line bg-surface-2/60 px-4 py-3 sm:px-5">
        <p className="text-sm text-muted">
          Итого по {totals.pricedCount}{' '}
          {plural(totals.pricedCount, ['оценённой позиции', 'оценённым позициям', 'оценённым позициям'])}
          {totals.pendingCount > 0 && (
            <span>
              {' '}· ещё {totals.pendingCount} {plural(totals.pendingCount, ['не оценена', 'не оценены', 'не оценены'])}
            </span>
          )}
        </p>
        <p className="text-lg font-semibold tabular-nums text-fg">
          {totals.totalKopecks != null ? formatMoney(totals.totalKopecks) : '—'}
          {!totals.isFinal && totals.totalKopecks != null && (
            <span className="ml-2 align-middle text-xs font-medium text-warning">предварительно</span>
          )}
        </p>
      </footer>
    </section>
  );
}

const NO_OFFER = {
  pending: { Icon: SearchIcon, cls: 'text-warning', title: 'Подбираем товар' },
  queued: { Icon: ClockIcon, cls: 'text-muted', title: 'В очереди на подбор' },
  unavailable: { Icon: XCircleIcon, cls: 'text-danger', title: 'Не удалось подобрать' },
};

function ItemRow({ item }) {
  const hasOffer = item.status === 'matched';
  const noOffer = NO_OFFER[item.status];

  return (
    <li
      className={`px-4 py-2.5 sm:px-5 ${COLS} ${
        item.status === 'pending' ? 'bg-warning-soft/40' : ''
      }`}
    >
      <span className="hidden text-xs leading-5 tabular-nums text-muted md:block">{item.id}</span>

      <div className="min-w-0">
        {/* Строка 1 — как в заявке клиента */}
        <p className="text-xs leading-5 text-muted break-words">
          <span className="tabular-nums md:hidden">{item.id}. </span>
          {item.clientName}
        </p>

        {/* Строка 2 — что предлагаем (или почему пока нет предложения) */}
        {hasOffer ? (
          <p className="flex gap-1 text-sm font-medium leading-snug text-fg">
            <CornerIcon className="mt-0.5 size-3.5 shrink-0 text-accent" />
            <span className="min-w-0 break-words">{item.supplierName}</span>
          </p>
        ) : (
          <p className={`flex gap-1 text-sm font-medium leading-snug ${noOffer.cls}`}>
            <noOffer.Icon className="mt-0.5 size-3.5 shrink-0" />
            <span>{noOffer.title}</span>
          </p>
        )}

        {/* Строка 3 — артикул и срок, либо пояснение */}
        {hasOffer ? (
          <p className="mt-0.5 flex flex-wrap gap-x-3 pl-[18px] text-[11px] leading-4 text-muted">
            {item.supplierSku && <span className="font-mono">{item.supplierSku}</span>}
            {item.shippingEta && (
              <span className="inline-flex items-center gap-1">
                <TruckIcon className="size-3" />
                {item.shippingEta}
              </span>
            )}
          </p>
        ) : (
          item.note && <p className="mt-0.5 pl-[18px] text-[11px] leading-4 text-muted">{item.note}</p>
        )}
      </div>

      {/* Цифры: на телефоне — одной строкой, на десктопе — колонками */}
      <div className="mt-1.5 flex items-baseline justify-between gap-3 text-sm md:contents">
        <span className="tabular-nums text-muted md:text-right md:leading-5 md:text-fg">
          {formatQty(item.quantity)} {item.unit}
          {hasOffer && <span className="md:hidden"> × {formatMoney(item.unitPriceKopecks)}</span>}
        </span>
        <span className="hidden tabular-nums text-fg md:block md:text-right md:leading-5">
          {hasOffer ? formatMoney(item.unitPriceKopecks) : <span className="text-muted">—</span>}
        </span>
        {hasOffer ? (
          <span className="font-semibold tabular-nums text-fg md:text-right md:leading-5">
            {formatMoney(item.lineTotalKopecks)}
          </span>
        ) : (
          <span className="text-right text-xs font-medium text-muted md:leading-5">
            {item.status === 'unavailable' ? 'Исключена из счёта' : 'Не входит в итог'}
          </span>
        )}
      </div>
    </li>
  );
}
