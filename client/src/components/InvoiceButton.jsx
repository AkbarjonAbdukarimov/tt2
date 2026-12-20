import { DownloadIcon, FileIcon } from './icons.jsx';

const SIZES = {
  md: 'px-4 py-2.5 text-sm',
  lg: 'px-5 py-3 text-[15px]',
};

export default function InvoiceButton({ invoice, size = 'md', full = false }) {
  const cls = `inline-flex items-center justify-center gap-2 rounded-xl font-semibold transition ${SIZES[size]} ${
    full ? 'w-full' : ''
  }`;

  if (!invoice.available) {
    return (
      <button
        type="button"
        disabled
        className={`${cls} cursor-not-allowed bg-surface-2 text-muted ring-1 ring-inset ring-line`}
        title="Счёт появится после подбора товаров"
      >
        <FileIcon className="size-4" />
        Счёт ещё готовится
      </button>
    );
  }

  return (
    <a
      href={invoice.url}
      download
      className={`${cls} bg-accent text-accent-fg shadow-card hover:bg-accent-strong active:scale-[0.98]`}
    >
      <DownloadIcon className="size-4" />
      Скачать счёт PDF
    </a>
  );
}
