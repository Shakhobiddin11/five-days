import styles from './Provenance.module.css';

const labels = {
  real: 'РЕАЛЬНО',
  model: 'МОДЕЛЬ',
  measured: 'ИЗМЕРЕНО В DOM',
} as const;

export function Provenance({
  kind,
  className,
  label = labels[kind],
}: {
  kind: keyof typeof labels;
  className?: string;
  label?: string;
}) {
  const classes = [styles.badge, styles[kind], className]
    .filter(Boolean)
    .join(' ');
  return (
    <span className={classes} data-provenance={kind}>
      {label}
    </span>
  );
}
