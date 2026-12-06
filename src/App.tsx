import { useEffect, useState } from 'react';
import { Background } from './components/Background';
import { Organizer } from './components/Organizer';
import { Reveal } from './components/Reveal';

type Route = { kind: 'home' } | { kind: 'card'; token: string };

function parseRoute(hash: string): Route {
  if (hash.startsWith('#/c/')) return { kind: 'card', token: hash.slice('#/c/'.length) };
  return { kind: 'home' };
}

export function App() {
  const [route, setRoute] = useState<Route>(() => parseRoute(window.location.hash));

  useEffect(() => {
    const onHashChange = () => setRoute(parseRoute(window.location.hash));
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, [route]);

  return (
    <>
      <Background />
      {route.kind === 'card' ? <Reveal key={route.token} token={route.token} /> : <Organizer />}
    </>
  );
}
