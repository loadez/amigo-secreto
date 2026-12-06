import { useEffect, useRef, useState, type FormEvent, type MouseEvent } from 'react';
import type { Couple, Draw, LinkEntry, Person, SavedState } from '../lib/types';
import { makeDraw } from '../lib/draw';
import { buildGroups, groupLabel, initials } from '../lib/groups';
import { allLinksText, buildLinks, copyText, whatsappUrl } from '../lib/links';
import { loadState, saveState } from '../lib/storage';
import { Brand } from './Brand';
import { Confetti, type ConfettiHandle } from './Confetti';
import { DemoCard } from './DemoCard';
import {
  ArrowUpRight,
  Check,
  Copy,
  Heart,
  Link as LinkIcon,
  Lock,
  Plus,
  Refresh,
  Sparkles,
  Star,
  WhatsApp,
  X,
} from './Icons';

const MAX_PEOPLE = 40;

const newId = () => (crypto.randomUUID ? crypto.randomUUID() : `p-${Date.now()}-${Math.random().toString(36).slice(2)}`);

function emptyState(): SavedState {
  return { version: 1, people: [], couples: [], draw: null, updatedAt: Date.now() };
}

function personName(people: Person[], id: string): string {
  return people.find((person) => person.id === id)?.name ?? '';
}

export function Organizer() {
  const [initial] = useState<SavedState>(() => loadState() ?? emptyState());
  const [people, setPeople] = useState<Person[]>(initial.people);
  const [couples, setCouples] = useState<Couple[]>(initial.couples);
  const [draw, setDraw] = useState<Draw | null>(initial.draw);

  const [name, setName] = useState('');
  const [formError, setFormError] = useState('');
  const [pairA, setPairA] = useState('');
  const [pairB, setPairB] = useState('');
  const [pairError, setPairError] = useState('');

  const [links, setLinks] = useState<LinkEntry[] | null>(null);
  const [linkError, setLinkError] = useState('');
  const [retryTick, setRetryTick] = useState(0);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  const confettiRef = useRef<ConfettiHandle>(null);
  const panelRef = useRef<HTMLElement>(null);
  const toastTimer = useRef<number | null>(null);
  const copyTimer = useRef<number | null>(null);
  const resultsHeading = useRef<HTMLHeadingElement>(null);

  const showingResults = draw !== null;
  const unpaired = people.filter(
    (person) => !couples.some((couple) => couple.a === person.id || couple.b === person.id),
  );
  const canDraw = people.length >= 3;

  useEffect(() => {
    saveState({ people, couples, draw });
  }, [people, couples, draw]);

  useEffect(() => {
    if (!draw) {
      setLinks(null);
      setLinkError('');
      return;
    }
    let alive = true;
    setLinks(null);
    setLinkError('');
    buildLinks(buildGroups(people, couples), draw, people)
      .then((entries) => {
        if (alive) setLinks(entries);
      })
      .catch(() => {
        if (alive) setLinkError('Não foi possível gerar os links neste navegador. Recarregue a página e tente de novo.');
      });
    return () => {
      alive = false;
    };
  }, [draw, people, couples, retryTick]);

  useEffect(() => {
    if (draw) resultsHeading.current?.focus({ preventScroll: true });
  }, [draw]);

  useEffect(
    () => () => {
      if (toastTimer.current) window.clearTimeout(toastTimer.current);
      if (copyTimer.current) window.clearTimeout(copyTimer.current);
    },
    [],
  );

  const showToast = (message: string) => {
    setToast(message);
    if (toastTimer.current) window.clearTimeout(toastTimer.current);
    toastTimer.current = window.setTimeout(() => setToast(null), 2800);
  };

  const resetDraw = () => {
    setDraw(null);
    setLinks(null);
    setLinkError('');
  };

  const addPerson = (event: FormEvent) => {
    event.preventDefault();
    const clean = name.replace(/\s+/g, ' ').trim();
    if (clean.length < 2) {
      setFormError('Digite pelo menos duas letras.');
      return;
    }
    if (clean.length > 40) {
      setFormError('Use um nome mais curto, com até 40 letras.');
      return;
    }
    if (people.length >= MAX_PEOPLE) {
      setFormError(`O limite é de ${MAX_PEOPLE} pessoas por sorteio.`);
      return;
    }
    if (people.some((person) => person.name.localeCompare(clean, 'pt-BR', { sensitivity: 'base' }) === 0)) {
      setFormError('Já tem alguém com esse nome na lista.');
      return;
    }
    setPeople([...people, { id: newId(), name: clean }]);
    setName('');
    setFormError('');
  };

  const removePerson = (id: string) => {
    setPeople(people.filter((person) => person.id !== id));
    setCouples(couples.filter((couple) => couple.a !== id && couple.b !== id));
    if (pairA === id) setPairA('');
    if (pairB === id) setPairB('');
    setFormError('');
  };

  const addCouple = (event: FormEvent) => {
    event.preventDefault();
    if (!pairA || !pairB || pairA === pairB) {
      setPairError('Escolha duas pessoas diferentes.');
      return;
    }
    if (couples.some((couple) => [couple.a, couple.b].includes(pairA) || [couple.a, couple.b].includes(pairB))) {
      setPairError('Uma dessas pessoas já está em um casal.');
      return;
    }
    setCouples([...couples, { id: newId(), a: pairA, b: pairB }]);
    setPairA('');
    setPairB('');
    setPairError('');
  };

  const removeCouple = (id: string) => {
    setCouples(couples.filter((couple) => couple.id !== id));
    setPairError('');
  };

  const clearEverything = () => {
    if (!window.confirm('Apagar todos os nomes e o sorteio deste navegador?')) return;
    setPeople([]);
    setCouples([]);
    setPairA('');
    setPairB('');
    setFormError('');
    setPairError('');
    resetDraw();
  };

  const generate = (event: MouseEvent<HTMLButtonElement>) => {
    if (!canDraw) return;
    try {
      const nextDraw = makeDraw(people);
      setDraw(nextDraw);
      setLinks(null);
      setLinkError('');
      const rect = event.currentTarget.getBoundingClientRect();
      confettiRef.current?.fire(rect.left + rect.width / 2, rect.top + rect.height / 2, 72);
      navigator.vibrate?.(12);
      window.requestAnimationFrame(() => {
        panelRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      });
    } catch {
      setFormError('Não foi possível sortear. Confira os nomes e tente de novo.');
    }
  };

  const editList = () => {
    if (
      !window.confirm(
        'Editar a lista vai apagar este sorteio. Os links já enviados continuam abrindo o sorteio anterior. Continuar?',
      )
    ) {
      return;
    }
    resetDraw();
  };

  const redraw = () => {
    if (
      !window.confirm(
        'Fazer um novo sorteio? Os links que você já enviou continuam abrindo o sorteio anterior — envie o novo conjunto depois.',
      )
    ) {
      return;
    }
    try {
      setDraw(makeDraw(people));
    } catch {
      setLinkError('Não foi possível sortear de novo.');
    }
  };

  const handleCopy = async (entry: LinkEntry) => {
    const copied = await copyText(entry.url);
    if (!copied) {
      showToast('Não deu para copiar. Abra o cartão e copie a barra de endereço.');
      return;
    }
    setCopiedKey(entry.key);
    showToast('Link copiado.');
    if (copyTimer.current) window.clearTimeout(copyTimer.current);
    copyTimer.current = window.setTimeout(() => setCopiedKey(null), 2200);
  };

  const handleCopyAll = async () => {
    if (!links) return;
    const copied = await copyText(allLinksText(links));
    showToast(copied ? `${links.length} links copiados.` : 'Não deu para copiar os links.');
  };

  return (
    <div className="page">
      <header className="site-header container">
        <Brand asLink />
        <span className="header-note">Natal em família</span>
      </header>

      <main className="container">
        <section className="hero">
          <div className="hero__copy">
            <p className="eyebrow">Amigo secreto de Natal</p>
            <h1>
              Quem tira
              <br />
              <em>quem</em>?
            </h1>
            <p className="hero__lead">
              O sorteio da família, sem planilha e sem print. Monte a lista, faça o sorteio e mande um cartão surpresa pelo
              WhatsApp.
            </p>
            <ul className="hero__facts" aria-label="Como funciona">
              <li>
                <Star /> Sem cadastro
              </li>
              <li>
                <Lock /> Sem servidor
              </li>
              <li>
                <Heart /> Cada link é pessoal
              </li>
            </ul>
          </div>
          <div className="hero__art">
            <DemoCard />
          </div>
        </section>

        <section
          ref={panelRef}
          className={`panel${showingResults ? ' panel--result' : ''}`}
          aria-labelledby="panel-title"
        >
          {!showingResults && (
            <>
              <div className="panel__head">
                <div>
                  <p className="panel__kicker">Passo 1 de 2 · Participantes</p>
                  <h2 id="panel-title">Quem entra no sorteio?</h2>
                  <p className="panel__sub">
                    Digite um nome por vez. A lista começa vazia e fica só neste navegador — se quiser, junte um casal para
                    dividir o mesmo link.
                  </p>
                </div>
                <span className="count-badge">
                  {people.length} {people.length === 1 ? 'pessoa' : 'pessoas'}
                </span>
              </div>

              <div className="panel__grid">
                <div className="panel__col">
                  <form className="add-form" onSubmit={addPerson} noValidate>
                    <label className="sr-only" htmlFor="person-name">
                      Nome de quem vai participar
                    </label>
                    <input
                      id="person-name"
                      className="input"
                      value={name}
                      onChange={(event) => {
                        setName(event.target.value);
                        if (formError) setFormError('');
                      }}
                      placeholder="Nome de quem vai participar"
                      autoComplete="off"
                      maxLength={40}
                    />
                    <button className="btn btn-dark" type="submit">
                      <Plus />
                      Adicionar
                    </button>
                  </form>
                  {formError && (
                    <p className="form-message form-message--error" role="alert">
                      {formError}
                    </p>
                  )}

                  {people.length === 0 ? (
                    <div className="empty-people">
                      <span className="empty-people__mark">
                        <Sparkles />
                      </span>
                      <p>Sua lista está vazia.</p>
                      <span className="empty-people__hint">Adicione pelo menos 3 nomes para fazer o sorteio.</span>
                    </div>
                  ) : (
                    <ul className="people" aria-label="Participantes">
                      {people.map((person) => {
                        const inCouple = couples.some(
                          (couple) => couple.a === person.id || couple.b === person.id,
                        );
                        return (
                          <li className={`person${inCouple ? ' person--couple' : ''}`} key={person.id}>
                            <span className="person__avatar">{initials(person.name)}</span>
                            <span className="person__name">{person.name}</span>
                            {inCouple && (
                              <span className="person__badge" title="Divide o link com o par">
                                <Heart />
                              </span>
                            )}
                            <button
                              type="button"
                              className="person__remove"
                              aria-label={`Remover ${person.name}`}
                              onClick={() => removePerson(person.id)}
                            >
                              <X />
                            </button>
                          </li>
                        );
                      })}
                    </ul>
                  )}
                  {people.length > 0 && (
                    <button className="text-btn text-btn--quiet" type="button" onClick={clearEverything}>
                      Limpar lista
                    </button>
                  )}
                </div>

                <div className="panel__col panel__col--couples">
                  <div className="mini-head">
                    <Heart />
                    Casais que dividem o link
                  </div>
                  <p className="mini-sub">
                    Junte dois nomes para receberem um único link, com um cartão para cada um. Para casais com links
                    separados, é só deixar cada um como pessoa.
                  </p>

                  <form className="pair-form" onSubmit={addCouple}>
                    <label className="sr-only" htmlFor="pair-a">
                      Primeira pessoa do casal
                    </label>
                    <select
                      id="pair-a"
                      className="select"
                      value={pairA}
                      onChange={(event) => {
                        setPairA(event.target.value);
                        setPairError('');
                      }}
                    >
                      <option value="">Pessoa 1</option>
                      {unpaired.map((person) => (
                        <option key={person.id} value={person.id}>
                          {person.name}
                        </option>
                      ))}
                    </select>
                    <span className="pair-form__amp" aria-hidden="true">
                      &
                    </span>
                    <label className="sr-only" htmlFor="pair-b">
                      Segunda pessoa do casal
                    </label>
                    <select
                      id="pair-b"
                      className="select"
                      value={pairB}
                      onChange={(event) => {
                        setPairB(event.target.value);
                        setPairError('');
                      }}
                    >
                      <option value="">Pessoa 2</option>
                      {unpaired
                        .filter((person) => person.id !== pairA)
                        .map((person) => (
                          <option key={person.id} value={person.id}>
                            {person.name}
                          </option>
                        ))}
                    </select>
                    <button
                      className="btn btn-small btn-outline"
                      type="submit"
                      disabled={!pairA || !pairB || pairA === pairB}
                    >
                      Unir
                    </button>
                  </form>
                  {pairError && (
                    <p className="form-message form-message--error" role="alert">
                      {pairError}
                    </p>
                  )}

                  {couples.length > 0 ? (
                    <ul className="couples" aria-label="Casais com link compartilhado">
                      {couples.map((couple) => {
                        const a = personName(people, couple.a);
                        const b = personName(people, couple.b);
                        return (
                          <li className="couple-chip" key={couple.id}>
                            <LinkIcon />
                            <span>
                              {a} &amp; {b}
                            </span>
                            <button
                              type="button"
                              aria-label={`Desfazer o casal ${a} e ${b}`}
                              onClick={() => removeCouple(couple.id)}
                            >
                              <X />
                            </button>
                          </li>
                        );
                      })}
                    </ul>
                  ) : (
                    <p className="couples-empty">Nenhum link compartilhado por enquanto.</p>
                  )}

                  <p className="note note--tiny">
                    Só o que estiver unido aqui divide o link. Os outros casais continuam com cartões separados.
                  </p>
                </div>
              </div>

              <div className="panel__foot">
                <p className="secure">
                  <Lock />
                  <span>
                    O sorteio acontece no seu navegador. Nada é enviado para servidor — os nomes viajam criptografados dentro
                    do link.
                  </span>
                </p>
                <div className="cta">
                  <button type="button" className="btn btn-primary btn-large" onClick={generate} disabled={!canDraw}>
                    <Sparkles />
                    Fazer o sorteio
                  </button>
                  <span className="cta__hint">
                    {canDraw ? 'Cada pessoa recebe um link secreto.' : 'Adicione pelo menos 3 pessoas para sortear.'}
                  </span>
                </div>
              </div>
            </>
          )}

          {showingResults && (
            <>
              <div className="panel__head panel__head--result">
                <span className="result-seal" aria-hidden="true">
                  <Check />
                </span>
                <div>
                  <p className="panel__kicker">Passo 2 de 2 · Tudo pronto</p>
                  <h2 id="panel-title" ref={resultsHeading} tabIndex={-1}>
                    Sorteio pronto.
                  </h2>
                  <p className="panel__sub">
                    Envie cada link no privado. Ele abre só o cartão de quem recebe — e ninguém vê o dos outros.
                  </p>
                </div>
                <span className="count-badge">{links ? `${links.length} links` : '…'}</span>
              </div>

              <div className="send-tip">
                <WhatsApp />
                <span>
                  Dica: mande um por um, no WhatsApp de cada pessoa ou casal. O botão já abre a conversa com a mensagem
                  pronta.
                </span>
              </div>

              {linkError ? (
                <div className="link-error" role="alert">
                  <p>{linkError}</p>
                  <button className="btn btn-small btn-outline" type="button" onClick={() => setRetryTick((tick) => tick + 1)}>
                    <Refresh />
                    Tentar de novo
                  </button>
                </div>
              ) : (
                <ul className="share-list" aria-busy={!links}>
                  {!links &&
                    Array.from({ length: Math.min(4, Math.max(2, people.length)) }).map((_, index) => (
                      <li className="share-row share-row--skeleton" key={`skeleton-${index}`} aria-hidden="true">
                        <span className="skeleton skeleton--avatar" />
                        <span className="skeleton skeleton--line" />
                        <span className="skeleton skeleton--button" />
                      </li>
                    ))}

                  {links?.map((entry, index) => (
                    <li
                      className="share-row"
                      key={entry.key}
                      style={{ animationDelay: `${index * 55}ms` }}
                    >
                      <div className="share-row__people">
                        <div className="avatar-stack" aria-hidden="true">
                          {entry.people.map((person) => (
                            <span className="avatar" key={person.id}>
                              {initials(person.name)}
                            </span>
                          ))}
                        </div>
                        <div className="share-row__text">
                          <p className="share-row__name">{groupLabel(entry.people)}</p>
                          <p className="share-row__meta">
                            {entry.people.length > 1 ? '2 cartões · um link só para vocês' : '1 cartão secreto'}
                          </p>
                        </div>
                      </div>
                      <div className="share-row__actions">
                        <a
                          className="btn btn-whatsapp"
                          href={whatsappUrl(entry.people, entry.url)}
                          target="_blank"
                          rel="noreferrer"
                        >
                          <WhatsApp />
                          WhatsApp
                        </a>
                        <button
                          type="button"
                          className="btn btn-outline btn-copy"
                          onClick={() => handleCopy(entry)}
                        >
                          {copiedKey === entry.key ? <Check /> : <Copy />}
                          <span className="btn-copy__label">
                            {copiedKey === entry.key ? 'Copiado' : 'Copiar'}
                          </span>
                        </button>
                        <a
                          className="icon-btn"
                          href={entry.url}
                          target="_blank"
                          rel="noreferrer"
                          aria-label={`Abrir o cartão de ${groupLabel(entry.people)}`}
                          title="Abrir cartão"
                        >
                          <ArrowUpRight />
                        </a>
                      </div>
                    </li>
                  ))}
                </ul>
              )}

              <div className="panel__foot panel__foot--result">
                <div className="result-actions">
                  <button
                    type="button"
                    className="btn btn-dark"
                    onClick={handleCopyAll}
                    disabled={!links}
                  >
                    <Copy />
                    Copiar todos os links
                  </button>
                  <button type="button" className="text-btn" onClick={editList}>
                    Editar lista
                  </button>
                  <button type="button" className="text-btn" onClick={redraw}>
                    <Refresh />
                    Sortear de novo
                  </button>
                </div>
                <p className="note note--tiny">
                  Guarde este navegador para reencontrar os links. Se sortear de novo, os links antigos continuam abrindo o
                  sorteio anterior.
                </p>
              </div>
            </>
          )}
        </section>
      </main>

      <Confetti ref={confettiRef} />

      <footer className="site-footer container">
        <span>Feliz Natal · Sem cadastro, sem servidor. Só um cartão para cada pessoa.</span>
        <span className="site-footer__mark">
          <Star />
        </span>
      </footer>

      {toast && (
        <div className="toast" role="status" aria-live="polite">
          <Check />
          {toast}
        </div>
      )}
    </div>
  );
}
