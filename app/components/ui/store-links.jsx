import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faAndroid, faApple } from '@fortawesome/free-brands-svg-icons';
import { cn } from '../../lib/utils.js';

const ICONS = { ios: faApple, android: faAndroid };

// Download pills for apps: one per store or build, with the platform mark.
export function StoreLinks({ links, name, className = '' }) {
  if (!links?.length) return null;

  return (
    <ul aria-label={`Get ${name}`} className={cn('flex flex-wrap gap-2', className)}>
      {links.map(({ platform, label, href }) => (
        <li key={href}>
          <a
            href={href}
            target="_blank"
            rel="noopener"
            className="inline-flex h-10 items-center gap-2 rounded-full bg-noir px-4 text-sm font-medium text-white transition-colors hover:bg-accent-strong focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
          >
            <FontAwesomeIcon icon={ICONS[platform]} className="h-4 w-4" aria-hidden="true" />
            {label}
            <span className="sr-only">: {name} (opens in a new tab)</span>
          </a>
        </li>
      ))}
    </ul>
  );
}
