import { useT } from '../lib/i18n';

type Props = { n: number; i: number };

export default function Dots({ n, i }: Props) {
  const t = useT();
  const label = `${i + 1} / ${n}`;
  return (
    <div className="dots" role="img" aria-label={`${t('dots.step')} ${label}`}>
      {Array.from({ length: n }, (_, j) => (
        <span key={j} className={j < i ? 'dot done' : j === i ? 'dot now' : 'dot'} />
      ))}
      <span className="dots-n">{label}</span>
    </div>
  );
}
