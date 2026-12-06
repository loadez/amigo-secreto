import { Star } from './Icons';

export function Brand({ asLink = false }: { asLink?: boolean }) {
  const content = (
    <>
      <span className="brand__mark">
        <Star />
      </span>
      <span className="brand__name">Amigo Secreto</span>
    </>
  );

  if (asLink) {
    return (
      <a className="brand" href="#/" aria-label="Voltar ao início">
        {content}
      </a>
    );
  }
  return <div className="brand">{content}</div>;
}
