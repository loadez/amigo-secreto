import { useRef, type CSSProperties } from 'react';
import { Sparkles, Star } from './Icons';
import { Bow, StarDivider } from './Ornaments';

type Props = {
  recipient: string;
  drawn: string;
  revealed: boolean;
  onToggle: (element: HTMLButtonElement) => void;
  index: number;
};

export function FlipCard({ recipient, drawn, revealed, onToggle, index }: Props) {
  const buttonRef = useRef<HTMLButtonElement>(null);

  return (
    <button
      ref={buttonRef}
      type="button"
      className={`flip-card${revealed ? ' is-revealed' : ''}`}
      style={{ '--card-index': index } as CSSProperties}
      aria-pressed={revealed}
      aria-label={revealed ? `Esconder o cartão de ${recipient}` : `Abrir o cartão de ${recipient}`}
      onClick={() => onToggle(buttonRef.current!)}
    >
      <span className="flip-card__inner">
        <span className="flip-card__face flip-card__front" aria-hidden={revealed}>
          <span className="flip-card__pattern" />
          <span className="flip-card__brand">Amigo Secreto</span>
          <Bow className="flip-card__bow" />
          <span className="flip-card__tag">
            <span className="flip-card__tag-label">Para</span>
            <span className="flip-card__tag-name">{recipient}</span>
          </span>
          <span className="flip-card__hint">
            <Sparkles />
            toque para abrir
          </span>
        </span>

        <span className="flip-card__face flip-card__back" aria-hidden={!revealed}>
          <span className="flip-card__frame" aria-hidden="true" />
          <Star className="flip-card__back-star" />
          <span className="flip-card__eyebrow">Você tirou</span>
          <span className={`flip-card__drawn${drawn.length > 9 ? ' flip-card__drawn--long' : ''}`}>{drawn}</span>
          <StarDivider className="flip-card__divider" />
          <span className="flip-card__message">é o seu amigo secreto</span>
          <span className="flip-card__footer">Guarde segredo</span>
        </span>
      </span>
    </button>
  );
}
