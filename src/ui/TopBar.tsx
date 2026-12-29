import type { ButtonHTMLAttributes, ReactNode } from 'react';

/** Botão redondo só com ícone; o nome vai em aria-label. */
export function IconButton({
  label,
  children,
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & { label: string }) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      {...props}
      className={`icon-button ${props.className ?? ''}`}
    >
      {children}
    </button>
  );
}

/** A barra de todas as telas: voltar, título no meio e ações à direita. */
export function TopBar({
  title,
  start,
  end,
  note,
  inert,
}: {
  title: string;
  start: ReactNode;
  end?: ReactNode;
  /** Aviso curto, sempre visível (o de rascunho). */
  note?: string;
  inert?: boolean;
}) {
  return (
    <header className="topbar" inert={inert}>
      <div className="topbar-start">{start}</div>
      <h1>{title}</h1>
      <div className="topbar-end">{end}</div>
      {note && <p className="draft-banner">{note}</p>}
    </header>
  );
}
