/**
 * Модель статусов глазами покупателя.
 *
 * Две независимые оси:
 *  1. Обработка заявки (stage) — линейная цепочка этапов, которые видит покупатель.
 *  2. Оплата (payment) — отдельный статус счёта: обработка и оплата идут параллельно
 *     (счёт на подобранные позиции можно оплатить, пока менеджер ищет оставшиеся).
 *
 * Позиции имеют собственный статус: matched / pending / unavailable.
 */

export const STAGES = [
  {
    id: 'received',
    title: 'Заявка получена',
    short: 'Получена',
    hint: 'Менеджер проверяет список и начинает подбор',
  },
  {
    id: 'matching',
    title: 'Подбираем товары',
    short: 'Подбор',
    hint: 'Ищем у поставщиков товары под каждую позицию и уточняем цены',
  },
  {
    id: 'offer',
    title: 'Предложение готово',
    short: 'Предложение',
    hint: 'Все позиции обработаны, итог окончательный',
  },
  {
    id: 'preparing',
    title: 'Комплектуем заказ',
    short: 'Комплектация',
    hint: 'Резервируем и собираем товар у поставщиков',
  },
  {
    id: 'shipped',
    title: 'Передан в доставку',
    short: 'Отгрузка',
    hint: 'Груз в пути',
  },
  {
    id: 'completed',
    title: 'Заказ выполнен',
    short: 'Выполнен',
    hint: 'Товар получен',
  },
];

export const PAYMENT_STATUSES = {
  not_issued: { label: 'Счёт ещё не выставлен', tone: 'neutral' },
  awaiting: { label: 'Ожидает оплаты', tone: 'warning' },
  checking: { label: 'Проверяем поступление', tone: 'info' },
  paid: { label: 'Оплачено', tone: 'success' },
};

export const ITEM_STATUSES = {
  matched: { label: 'Подобрано', tone: 'success' },
  pending: { label: 'Ожидает подбора', tone: 'warning' },
  queued: { label: 'В очереди на подбор', tone: 'neutral' },
  unavailable: { label: 'Не удалось подобрать', tone: 'danger' },
};

/** Время каждого события в демо-истории (фиксированные учебные даты). */
const EVENT_TIME = {
  received: '2026-12-18T10:42:00+03:00',
  matching: '2026-12-18T11:05:00+03:00',
  invoice: '2026-12-19T15:30:00+03:00',
  offer: '2026-12-20T09:40:00+03:00',
  paymentSent: '2026-12-20T12:15:00+03:00',
  preparing: '2026-12-21T10:00:00+03:00',
  shipped: '2026-12-23T14:20:00+03:00',
  completed: '2026-12-25T11:30:00+03:00',
};

/**
 * Демо-состояния: способ показать, как меняется интерфейс.
 * В реальной системе stage/payment приходили бы из учётной системы,
 * здесь они задаются параметром ?state=.
 */
export const DEMO_STATES = [
  {
    id: 'received',
    label: 'Заявка поступила',
    stage: 'received',
    payment: 'not_issued',
    items: 'queued',
    headline: 'Мы получили вашу заявку',
    description:
      'Менеджер проверяет список из 10 позиций. Скоро начнём подбирать товары у поставщиков — цены появятся по мере подбора.',
    action: null,
    next: 'Подбор товаров и расчёт стоимости — обычно в течение рабочего дня.',
  },
  {
    id: 'matching',
    label: 'Подбор: 9 из 10',
    stage: 'matching',
    payment: 'awaiting',
    items: 'as_is',
    isDefault: true,
    headline: 'Подобрали 9 из 10 позиций',
    description:
      'Для одной позиции ещё ищем подходящий товар. Счёт выставлен на уже подобранные позиции — его можно оплатить сейчас, не дожидаясь окончания подбора.',
    action: {
      required: false,
      title: 'Можно оплатить подобранные позиции',
      text: 'После оплаты зарезервируем товар и начнём комплектацию. Последнюю позицию добавим отдельным счётом, когда подберём её, — вы сможете отказаться, если цена не подойдёт.',
    },
    next: 'Подбор оставшейся позиции и окончательный итог.',
  },
  {
    id: 'offer',
    label: 'Предложение готово',
    stage: 'offer',
    payment: 'awaiting',
    items: 'resolved',
    headline: 'Предложение готово — ждём оплату',
    description:
      'Все позиции обработаны. Одну позицию подобрать не удалось — она исключена из счёта, итог больше не изменится.',
    action: {
      required: true,
      title: 'Требуется оплата счёта',
      text: 'Оплатите счёт по реквизитам из PDF. Комплектация начнётся после поступления оплаты.',
    },
    next: 'Комплектация заказа после поступления оплаты.',
  },
  {
    id: 'payment_check',
    label: 'Платёж проверяется',
    stage: 'offer',
    payment: 'checking',
    items: 'resolved',
    headline: 'Проверяем поступление оплаты',
    description:
      'Вы отметили, что счёт оплачен. Банковский перевод обычно зачисляется в течение 1 рабочего дня — после этого начнём комплектацию.',
    action: null,
    next: 'Комплектация заказа после зачисления оплаты.',
  },
  {
    id: 'preparing',
    label: 'Оплачено, комплектуем',
    stage: 'preparing',
    payment: 'paid',
    items: 'resolved',
    headline: 'Оплата получена, комплектуем заказ',
    description:
      'Резервируем товар у поставщиков. Сроки отгрузки указаны у каждой позиции и отсчитываются от даты оплаты.',
    action: null,
    next: 'Отгрузка — сообщим на buyer@example.com, когда груз передадут в доставку.',
  },
  {
    id: 'shipped',
    label: 'Передан в доставку',
    stage: 'shipped',
    payment: 'paid',
    items: 'resolved',
    headline: 'Заказ передан в доставку',
    description: 'Все подобранные позиции отгружены одной партией.',
    action: {
      required: false,
      title: 'Проверьте товар при получении',
      text: 'Сверьте количество с накладной. О расхождениях сообщите менеджеру в день получения.',
    },
    next: 'Получение заказа.',
  },
  {
    id: 'completed',
    label: 'Заказ выполнен',
    stage: 'completed',
    payment: 'paid',
    items: 'resolved',
    headline: 'Заказ выполнен',
    description: 'Спасибо за заказ! Закрывающие документы отправлены на электронную почту.',
    action: null,
    next: null,
  },
];

export const DEFAULT_STATE = DEMO_STATES.find((s) => s.isDefault);

function projectItems(items, mode, stage) {
  return items.map((it) => {
    if (mode === 'queued') {
      return {
        ...it,
        supplierName: null,
        supplierSku: null,
        unitPriceKopecks: null,
        lineTotalKopecks: null,
        shippingEta: null,
        status: 'queued',
        note: 'Подбор ещё не начат',
      };
    }
    if (mode === 'resolved' && it.status === 'pending') {
      return {
        ...it,
        status: 'unavailable',
        note: 'Поставщики не предложили подходящий товар. Позиция исключена из счёта — менеджер свяжется, чтобы предложить замену.',
      };
    }
    if (it.status === 'pending') {
      return {
        ...it,
        note: 'Ищем подходящий товар у поставщиков. Цена и срок появятся после подбора — сейчас позиция не входит в итог.',
      };
    }
    if (it.status === 'matched' && (stage === 'shipped' || stage === 'completed')) {
      return { ...it, shippingEta: 'Отгружено 23.12.2026' };
    }
    return it;
  });
}

function buildTimeline(state) {
  const stageIndex = STAGES.findIndex((s) => s.id === state.stage);
  return STAGES.map((s, i) => ({
    ...s,
    state: i < stageIndex ? 'done' : i === stageIndex ? (s.id === 'completed' ? 'done' : 'current') : 'upcoming',
    at: i <= stageIndex ? EVENT_TIME[s.id] : null,
  }));
}

function buildHistory(state) {
  const reached = (id) => STAGES.findIndex((s) => s.id === id) <= STAGES.findIndex((s) => s.id === state.stage);
  const events = [{ at: EVENT_TIME.received, text: 'Заявка поступила — 10 позиций' }];
  if (reached('matching')) events.push({ at: EVENT_TIME.matching, text: 'Менеджер начал подбор товаров' });
  if (state.payment !== 'not_issued') events.push({ at: EVENT_TIME.invoice, text: 'Подобрано 9 из 10 позиций, выставлен счёт' });
  if (reached('offer')) events.push({ at: EVENT_TIME.offer, text: 'Позиция «Тройник DN160/110 45°» не подобрана и исключена из счёта' });
  if (state.payment === 'checking' || state.payment === 'paid') events.push({ at: EVENT_TIME.paymentSent, text: 'Получено уведомление об оплате' });
  if (reached('preparing')) events.push({ at: EVENT_TIME.preparing, text: 'Оплата зачислена, начата комплектация' });
  if (reached('shipped')) events.push({ at: EVENT_TIME.shipped, text: 'Заказ передан в доставку' });
  if (reached('completed')) events.push({ at: EVENT_TIME.completed, text: 'Заказ получен' });
  return events.reverse();
}

/** Собирает ответ API: заявка в выбранном состоянии, итоги считаются из позиций. */
export function projectOrder(order, state) {
  const items = projectItems(order.items, state.items, state.stage);
  const priced = items.filter((it) => it.lineTotalKopecks != null);
  const pendingCount = items.filter((it) => it.status === 'pending' || it.status === 'queued').length;
  const unavailableCount = items.filter((it) => it.status === 'unavailable').length;
  const totalKopecks = priced.reduce((sum, it) => sum + it.lineTotalKopecks, 0);

  return {
    number: order.number,
    currency: order.currency,
    payer: order.payer,
    state: {
      id: state.id,
      headline: state.headline,
      description: state.description,
      action: state.action,
      next: state.next,
    },
    stage: STAGES.find((s) => s.id === state.stage),
    payment: { id: state.payment, ...PAYMENT_STATUSES[state.payment] },
    timeline: buildTimeline(state),
    history: buildHistory(state),
    items: items.map((it) => ({ ...it, statusInfo: ITEM_STATUSES[it.status] })),
    totals: {
      totalKopecks: priced.length ? totalKopecks : null,
      pricedCount: priced.length,
      totalCount: items.length,
      pendingCount,
      unavailableCount,
      isFinal: pendingCount === 0,
    },
    invoice:
      state.payment === 'not_issued'
        ? { available: false }
        : {
            available: true,
            number: order.invoice.number,
            note: order.invoice.note,
            issuedAt: EVENT_TIME.invoice,
            url: `/api/orders/${order.number}/invoice`,
          },
  };
}
