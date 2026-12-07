import { AUTHOR } from '../content/author.ru';
import styles from './AuthorContacts.module.css';

const contacts = [
  { label: 'Почта', href: `mailto:${AUTHOR.email}` },
  { label: 'Telegram', href: AUTHOR.telegram },
  { label: 'GitHub', href: AUTHOR.github },
] as const;

export function AuthorContacts({
  variant = 'full',
}: {
  variant?: 'compact' | 'full';
}) {
  return (
    <ul
      className={`${styles.contacts} ${styles[variant]}`}
      aria-label="Контакты автора"
    >
      {contacts.map(({ label, href }) => (
        <li key={label}>
          <a className={styles.link} href={href}>
            {label}
          </a>
        </li>
      ))}
    </ul>
  );
}
