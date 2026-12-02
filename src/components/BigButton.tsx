import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import Icon from './Icon';

type Props = {
  children: ReactNode;
  icon?: string;
  variant?: 'primary' | 'secondary' | 'danger';
  to?: string;
  onClick?: () => void;
  disabled?: boolean;
  label?: string;
};

export default function BigButton({ children, icon, variant = 'secondary', to, onClick, disabled, label }: Props) {
  const cls = `big ${variant}`;
  const inner = (
    <>
      {icon ? <Icon name={icon} /> : null}
      <span className="big-t">{children}</span>
    </>
  );
  if (to && !disabled) {
    return (
      <Link to={to} className={cls} aria-label={label}>
        {inner}
      </Link>
    );
  }
  return (
    <button type="button" className={cls} onClick={onClick} disabled={disabled} aria-label={label}>
      {inner}
    </button>
  );
}
