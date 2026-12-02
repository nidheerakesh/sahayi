import { useId } from 'react';
import type { ReactNode } from 'react';

type Props = {
  label: string;
  value: string;
  onChange: (v: string) => void;
  testId: string;
  area?: boolean;
  num?: boolean;
  extra?: ReactNode;
};

export default function Field({ label, value, onChange, testId, area, num, extra }: Props) {
  const id = useId();
  const onVal = (e: { target: { value: string } }) => onChange(e.target.value);
  return (
    <div className="author-field">
      <label htmlFor={id}>{label}</label>
      {area ? (
        <textarea id={id} rows={3} value={value} onChange={onVal} data-testid={testId} />
      ) : (
        <input id={id} type={num ? 'number' : 'text'} value={value} onChange={onVal} data-testid={testId} />
      )}
      {extra}
    </div>
  );
}
