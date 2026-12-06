import { Star } from './Icons';
import { Bow } from './Ornaments';

export function DemoCard() {
  return (
    <div className="demo" aria-hidden="true">
      <div className="demo__glow" />
      <div className="demo__card">
        <div className="demo__inner">
          <div className="demo__face demo__front">
            <span className="demo__brand">Amigo Secreto</span>
            <Bow className="demo__bow" />
            <span className="demo__tag">
              <span className="demo__tag-label">Para você</span>
              <span className="demo__tag-rule" />
            </span>
            <span className="demo__front-hint">toque para abrir</span>
          </div>
          <div className="demo__face demo__back">
            <Star className="demo__star" />
            <span className="demo__eyebrow">A surpresa</span>
            <span className="demo__secret">?</span>
            <span className="demo__back-hint">está no cartão</span>
          </div>
        </div>
      </div>
      <p className="demo__caption">Um cartão. Uma surpresa.</p>
    </div>
  );
}
