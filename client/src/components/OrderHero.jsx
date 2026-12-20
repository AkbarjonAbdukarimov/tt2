import Badge from './Badge.jsx';
import StatusStepper from './StatusStepper.jsx';
import { AlertIcon, ArrowRightIcon, InfoIcon } from './icons.jsx';

const STAGE_TONE = {
  received: 'neutral',
  matching: 'accent',
  offer: 'accent',
  preparing: 'info',
  shipped: 'info',
  completed: 'success',
};

export default function OrderHero({ order }) {
  const { state, stage, payment, timeline } = order;
  const action = state.action;

  return (
    <section className="card p-4 sm:p-5" aria-labelledby="order-title">
      <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5">
        <h1 id="order-title" className="text-sm font-medium text-muted">
          Заявка <span className="text-fg">№&nbsp;{order.number}</span>
        </h1>
        <Badge tone={STAGE_TONE[stage.id]}>
          <span className="sr-only">Обработка: </span>
          {stage.title}
        </Badge>
        <Badge tone={payment.tone}>
          <span className="sr-only">Оплата: </span>
          {payment.label}
        </Badge>
      </div>

      <p className="mt-2.5 text-xl font-semibold tracking-tight text-fg text-balance sm:text-2xl">
        {state.headline}
      </p>
      <p className="mt-1 text-sm leading-relaxed text-muted text-pretty">{state.description}</p>

      {action && (
        <div
          className={`mt-3 flex gap-2.5 rounded-lg px-3 py-2.5 text-sm leading-snug ring-1 ring-inset ${
            action.required ? 'bg-warning-soft ring-warning/30' : 'bg-accent-soft/60 ring-accent/20'
          }`}
        >
          {action.required ? (
            <AlertIcon className="mt-0.5 size-4 shrink-0 text-warning" />
          ) : (
            <InfoIcon className="mt-0.5 size-4 shrink-0 text-accent" />
          )}
          <p className="text-muted">
            <span className="font-semibold text-fg">
              {action.required && <span className="sr-only">Требуется действие: </span>}
              {action.title}.
            </span>{' '}
            {action.text}
          </p>
        </div>
      )}

      <div className="mt-4 border-t border-line pt-4">
        <StatusStepper timeline={timeline} />
        {state.next && (
          <p className="mt-3 flex items-start gap-1.5 text-xs text-muted">
            <ArrowRightIcon className="mt-px size-3.5 shrink-0 text-accent" />
            <span>
              <span className="font-medium text-fg">Дальше:</span> {state.next}
            </span>
          </p>
        )}
      </div>
    </section>
  );
}
