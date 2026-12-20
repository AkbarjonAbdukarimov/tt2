import { useCallback, useEffect, useState } from 'react';
import { fetchDemoStates, fetchOrder } from './lib/api.js';
import { formatMoney } from './lib/format.js';
import DemoBar from './components/DemoBar.jsx';
import ThemeMenu from './components/ThemeMenu.jsx';
import OrderHero from './components/OrderHero.jsx';
import ItemsList from './components/ItemsList.jsx';
import SummaryCard from './components/SummaryCard.jsx';
import PayerCard from './components/PayerCard.jsx';
import HistoryCard from './components/HistoryCard.jsx';
import InvoiceButton from './components/InvoiceButton.jsx';

const ORDER_NUMBER = '853933';

function readStateFromUrl() {
  return new URLSearchParams(window.location.search).get('state');
}

export default function App() {
  const [states, setStates] = useState([]);
  const [stateId, setStateId] = useState(readStateFromUrl);
  const [order, setOrder] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    const ctrl = new AbortController();
    fetchDemoStates(ctrl.signal)
      .then((list) => {
        setStates(list);
        setStateId((cur) => (list.some((s) => s.id === cur) ? cur : list.find((s) => s.isDefault)?.id));
      })
      .catch((e) => e.name !== 'AbortError' && setError(e.message));
    return () => ctrl.abort();
  }, []);

  useEffect(() => {
    if (!stateId || !states.length) return;
    const ctrl = new AbortController();
    fetchOrder(ORDER_NUMBER, stateId, ctrl.signal)
      .then((o) => {
        setOrder(o);
        setError(null);
        document.title = `Заявка № ${o.number} — ${o.stage.title}`;
      })
      .catch((e) => e.name !== 'AbortError' && setError(e.message));
    return () => ctrl.abort();
  }, [stateId, states.length]);

  // Состояние хранится в URL, чтобы ссылкой можно было поделиться
  const changeState = useCallback((id) => {
    setStateId(id);
    const url = new URL(window.location.href);
    url.searchParams.set('state', id);
    window.history.replaceState(null, '', url);
  }, []);

  return (
    <div className="flex min-h-dvh flex-col">
      <header className="sticky top-0 z-20 border-b border-line bg-surface/85 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-2 sm:px-6">
          <div className="flex items-center gap-2.5">
            <span className="grid size-8 place-items-center rounded-lg bg-accent text-accent-fg">
              <svg viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" aria-hidden>
                <path d="M5 7h14M5 12h14M5 17h9" />
              </svg>
            </span>
            <div className="leading-tight">
              <p className="text-sm font-semibold text-fg">ТД «Учебный»</p>
              <p className="text-xs text-muted">Кабинет покупателя</p>
            </div>
          </div>
          <ThemeMenu />
        </div>
        <DemoBar states={states} current={stateId} onChange={changeState} />
      </header>

      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-4 pb-28 sm:px-6 sm:py-5 lg:pb-8">
        {error && !order && <ErrorState message={error} />}
        {!order && !error && <LoadingState />}
        {order && (
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-[minmax(0,1fr)_300px] lg:gap-5">
            {/* Статус и товары — в основной колонке, чтобы таблица была видна сразу.
                Оплата, реквизиты и история — справа (на телефоне — ниже товаров). */}
            <div className="min-w-0 space-y-4 lg:space-y-5">
              <OrderHero order={order} />
              <ItemsList items={order.items} totals={order.totals} />
            </div>
            <aside className="min-w-0 space-y-4 lg:space-y-5">
              <SummaryCard order={order} />
              <PayerCard payer={order.payer} />
              <HistoryCard history={order.history} />
            </aside>
          </div>
        )}
      </main>

      <footer className="border-t border-line py-6 text-center text-xs text-muted">
        Учебный прототип. Все реквизиты и документы вымышленные, счёт не предназначен для оплаты.
      </footer>

      {order && <MobileBar order={order} />}
    </div>
  );
}

/** Нижняя панель на телефоне: сумма и счёт всегда под рукой. */
function MobileBar({ order }) {
  const { totals, invoice } = order;
  return (
    <div className="no-print fixed inset-x-0 bottom-0 z-20 border-t border-line bg-surface/95 px-4 py-3 backdrop-blur lg:hidden">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-3">
        <div className="min-w-0">
          <p className="text-[11px] text-muted">
            {totals.isFinal ? 'Итого' : `Предварительно · ${totals.pricedCount} из ${totals.totalCount}`}
          </p>
          <p className="text-base font-semibold tabular-nums text-fg">
            {totals.totalKopecks != null ? formatMoney(totals.totalKopecks) : 'Рассчитываем'}
          </p>
        </div>
        <InvoiceButton invoice={invoice} />
      </div>
    </div>
  );
}

function LoadingState() {
  return (
    <div className="space-y-6" aria-busy="true" aria-label="Загрузка заявки">
      {[220, 520].map((h) => (
        <div key={h} className="card animate-pulse" style={{ height: h }} />
      ))}
    </div>
  );
}

function ErrorState({ message }) {
  return (
    <div className="card mx-auto max-w-md p-8 text-center">
      <p className="text-base font-semibold text-fg">Не удалось загрузить заявку</p>
      <p className="mt-1 text-sm text-muted">{message}</p>
      <button
        onClick={() => window.location.reload()}
        className="mt-4 rounded-lg bg-accent px-4 py-2 text-sm font-semibold text-accent-fg"
      >
        Обновить страницу
      </button>
    </div>
  );
}
