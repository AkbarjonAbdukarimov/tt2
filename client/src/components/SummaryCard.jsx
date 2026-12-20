import Badge from './Badge.jsx';
import InvoiceButton from './InvoiceButton.jsx';
import { formatDateTime, formatMoney, plural } from '../lib/format.js';
import { CheckIcon, InfoIcon } from './icons.jsx';

export default function SummaryCard({ order }) {
  const { totals, payment, invoice } = order;

  return (
    <section className="card p-4" aria-labelledby="summary-title">
      <div className="flex items-center justify-between gap-2">
        <h2 id="summary-title" className="text-sm font-semibold text-fg">
          Оплата
        </h2>
        <Badge tone={payment.tone}>{payment.label}</Badge>
      </div>

      <div className="mt-3">
        <p className="text-xs text-muted">
          {totals.totalKopecks == null
            ? 'Стоимость'
            : `За ${totals.pricedCount} из ${totals.totalCount} ${plural(totals.totalCount, ['позиции', 'позиций', 'позиций'])}`}
        </p>
        <p className="mt-0.5 text-2xl font-semibold tracking-tight tabular-nums text-fg">
          {totals.totalKopecks != null ? formatMoney(totals.totalKopecks) : 'Рассчитываем'}
        </p>
      </div>

      <TotalNote totals={totals} />

      <div className="mt-4 border-t border-line pt-4">
        <InvoiceButton invoice={invoice} full />
        {invoice.available ? (
          <p className="mt-2 text-center text-xs text-muted">
            Счёт № {invoice.number} от {formatDateTime(invoice.issuedAt)}
            <br />
            <span className="text-warning">{invoice.note}</span>
          </p>
        ) : (
          <p className="mt-2 text-center text-xs text-muted">Счёт появится, когда подберём товары и рассчитаем цены</p>
        )}
      </div>
    </section>
  );
}

function TotalNote({ totals }) {
  if (totals.totalKopecks == null) {
    return (
      <p className="mt-2 text-xs leading-relaxed text-muted">
        Цены появятся по мере подбора товаров у поставщиков.
      </p>
    );
  }

  if (!totals.isFinal) {
    return (
      <div className="mt-3 flex gap-2 rounded-lg bg-warning-soft p-2.5 text-xs leading-relaxed ring-1 ring-inset ring-warning/25">
        <InfoIcon className="mt-0.5 size-4 shrink-0 text-warning" />
        <p className="text-fg">
          <span className="font-semibold">Итог предварительный.</span>{' '}
          <span className="text-muted">
            Ещё {totals.pendingCount} {plural(totals.pendingCount, ['позиция ожидает', 'позиции ожидают', 'позиций ожидают'])} подбора — {totals.pendingCount === 1 ? 'её' : 'их'} стоимость
            добавится после подбора. Сумма текущего счёта не изменится.
          </span>
        </p>
      </div>
    );
  }

  return (
    <div className="mt-3 flex gap-2 rounded-lg bg-success-soft p-2.5 text-xs leading-relaxed ring-1 ring-inset ring-success/25">
      <CheckIcon className="mt-0.5 size-4 shrink-0 text-success" />
      <p className="text-fg">
        <span className="font-semibold">Итог окончательный.</span>
        {totals.unavailableCount > 0 && (
          <span className="text-muted">
            {' '}
            {totals.unavailableCount} {plural(totals.unavailableCount, ['позиция исключена', 'позиции исключены', 'позиций исключены'])} — в сумму не входит.
          </span>
        )}
      </p>
    </div>
  );
}
