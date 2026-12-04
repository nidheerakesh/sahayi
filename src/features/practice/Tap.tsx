import type { ReactNode } from 'react';
import { useSim } from './sim';

type Props = {
  id: string;
  className?: string;
  label?: string;
  onClick?: () => void;
  disabled?: boolean;
  children: ReactNode;
};

export default function Tap({ id, className, label, onClick, disabled, children }: Props) {
  const { hl } = useSim();
  const cls = [className, hl === id ? 'sim-hl' : ''].filter(Boolean).join(' ');
  return (
    <button type="button" className={cls} data-sim={id} aria-label={label} onClick={onClick} disabled={disabled}>
      {children}
    </button>
  );
}
