import 'material-symbols/outlined.css';

type Props = {
  name: string;
  size?: number;
  label?: string;
  className?: string;
};

export default function Icon({ name, size = 28, label, className }: Props) {
  return (
    <span
      className={`material-symbols-outlined ${className ?? ''}`.trim()}
      style={{ fontSize: size }}
      role={label ? 'img' : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
    >
      {name}
    </span>
  );
}
