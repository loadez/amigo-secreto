import { useEffect, useRef, useState } from 'react';
import type { CardPayload } from '../lib/types';
import { decodeToken } from '../lib/token';
import { Brand } from './Brand';
import { Confetti, type ConfettiHandle } from './Confetti';
import { FlipCard } from './FlipCard';
import { Gift, Lock, Refresh, Star } from './Icons';

type Status = 'loading' | 'error' | 'ready';

export function Reveal({ token }: { token: string }) {
  const [status, setStatus] = useState<Status>('loading');
  const [payload, setPayload] = useState<CardPayload | null>(null);
  const [revealed, setRevealed] = useState<boolean[]>([]);
  const confettiRef = useRef<ConfettiHandle>(null);
  const celebrationTimer = useRef<number | null>(null);

  useEffect(() => {
    const previousTitle = document.title;
    document.title = 'Seu cartão · Amigo Secreto';
    return () => {
      document.title = previousTitle;
    };
  }, []);

  useEffect(() => {
    let alive = true;
    decodeToken(token).then((decoded) => {
      if (!alive) return;
      if (!decoded) {
        setStatus('error');
        return;
      }
      setPayload(decoded);
      setRevealed(decoded.n.map(() => false));
      setStatus('ready');
    });
    return () => {
      alive = false;
      if (celebrationTimer.current) window.clearTimeout(celebrationTimer.current);
    };
  }, [token]);

  const toggleCard = (index: number, element: HTMLButtonElement) => {
    if (!payload) return;
    const next = [...revealed];
    const opening = !next[index];
    next[index] = opening;
    setRevealed(next);

    if (!opening) return;

    const rect = element.getBoundingClientRect();
    confettiRef.current?.fire(rect.left + rect.width / 2, rect.top + rect.height * 0.42, 88);
    navigator.vibrate?.(12);

    if (next.length > 1 && next.every(Boolean)) {
      celebrationTimer.current = window.setTimeout(() => {
        confettiRef.current?.fire(window.innerWidth / 2, window.innerHeight * 0.24, 120);
      }, 420);
    }
  };

  const toggleAll = () => {
    if (!payload) return;
    const allOpen = revealed.every(Boolean);
    const next = payload.n.map(() => !allOpen);
    setRevealed(next);
    if (!allOpen) {
      confettiRef.current?.fire(window.innerWidth / 2, window.innerHeight * 0.34, 120);
      navigator.vibrate?.([10, 60, 18]);
    }
  };

  const heading = payload ? payload.n.join(' & ') : '';
  const allRevealed = revealed.length > 0 && revealed.every(Boolean);

  return (
    <div className="page page--reveal">
      <header className="site-header site-header--simple container">
        <Brand />
        <span className="header-note">Um presente para você</span>
      </header>

      <main className="container reveal">
        {status === 'loading' && (
          <div className="reveal__loading" role="status">
            <span className="reveal__loading-star">
              <Star />
            </span>
            <p>Abrindo o seu cartão…</p>
          </div>
        )}

        {status === 'error' && (
          <section className="error-card">
            <span className="error-card__seal">
              <Gift />
            </span>
            <p className="eyebrow">O link chegou incompleto</p>
            <h1>Esse cartão não abriu.</h1>
            <p className="error-card__text">
              Às vezes o WhatsApp corta um link comprido. Peça para quem organizou o sorteio enviar novamente — ou tente
              abrir o link inteiro.
            </p>
            <button type="button" className="btn btn-primary" onClick={() => window.location.reload()}>
              <Refresh />
              Tentar de novo
            </button>
          </section>
        )}

        {status === 'ready' && payload && (
          <>
            <section className="reveal__intro">
              <p className="eyebrow">O sorteio está feito</p>
              <h1 className="reveal__title">
                Oi, <em>{heading}</em>.
              </h1>
              <p className="reveal__lead">
                {payload.n.length > 1
                  ? 'Cada um tem o seu cartão. Toquem para revelar — e guardem o segredo um do outro.'
                  : 'Seu cartão está aqui. Toque para revelar.'}
              </p>
            </section>

            <div className={`cards${payload.n.length > 1 ? ' cards--duo' : ''}`}>
              {payload.n.map((recipient, index) => (
                <FlipCard
                  key={`${recipient}-${index}`}
                  recipient={recipient}
                  drawn={payload.d[index]}
                  index={index}
                  revealed={revealed[index] ?? false}
                  onToggle={(element) => toggleCard(index, element)}
                />
              ))}
            </div>

            <div className="reveal__actions">
              {payload.n.length > 1 ? (
                <button type="button" className="btn btn-ghost" onClick={toggleAll}>
                  <Refresh />
                  {allRevealed ? 'Virar os dois de novo' : 'Revelar os dois'}
                </button>
              ) : (
                allRevealed && (
                  <button type="button" className="btn btn-ghost" onClick={toggleAll}>
                    <Refresh />
                    Virar de novo
                  </button>
                )
              )}
            </div>

            <p className="reveal__privacy">
              <Lock />
              <span>
                Este link é pessoal. Só ele mostra o{payload.n.length > 1 ? 's' : ''} cartõe
                {payload.n.length > 1 ? 's' : ''} de {payload.n.join(' e ')}.
              </span>
            </p>

            <p className="sr-only" aria-live="polite">
              {revealed.map((isRevealed, index) => (isRevealed ? `${payload.n[index]} tirou ${payload.d[index]}.` : '')).join(' ')}
            </p>
          </>
        )}
      </main>

      <Confetti ref={confettiRef} />

      <footer className="site-footer container">
        <span>Feliz Natal · Feito com carinho para o amigo secreto da família.</span>
        <span className="site-footer__mark">
          <Star />
        </span>
      </footer>
    </div>
  );
}
