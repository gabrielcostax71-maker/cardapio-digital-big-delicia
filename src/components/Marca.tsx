export function Marca() {
  return <span className="marca">Big <em>Delícia</em></span>;
}

function Talher({ garfo = false }: { garfo?: boolean }) {
  return (
    <svg aria-hidden="true" className="talher" viewBox="0 0 80 112" fill="currentColor">
      <g transform={garfo ? undefined : "translate(80) scale(-1 1)"}>
        <path d="M21 65C14 67 0 67 2 62s16 0 19 3ZM20 54C15 49 3 47 4 42s15 6 16 12ZM26 43C20 38 11 26 16 25s10 14 10 18Z"/>
        <g transform="rotate(-19 50 56)" fillRule="evenodd">
          {garfo ? (
            <path d="M42 5Q45 3 44 7l.2 23q1.8 3 2.8-.3L48 5q1-3 2 0l.5 25q1.5 3 2.8-.5L54 5q1-3 2.3 0l1.3 25q2 3 3-.4L60 6q0-3 2.2-1C65 17 66 28 65 35c-1 6-7.7 8-8 13-.7 13 4.5 44 3 51-1.5 8-15 8-15-1 0-12 4.2-37 3.6-50-.3-6-8-7-8-14C40 24 41 14 42 5ZM48 97q1 7 7 3-4 1-4-6l1-35Zm-4-62c1 5 5 5 7 9q-1-6-7-9Z" />
          ) : (
            <path d="M44 10Q46 1 50 4C62 13 64 36 62 51q-.3 3-7 5c1 14 5 36 4 43-1 8-14 9-15 0l1-39Q43 13 44 10ZM47 9l2 42 9-1C54 48 52 47 51 37L49 9ZM47 95q-.3 9 7 5-4 0-4-7l-1-28Z" />
          )}
        </g>
      </g>
    </svg>
  );
}

export function Titulo() {
  return (
    <div className="introducao">
      <p className="assinatura">Restaurante e Lanchonete</p>
      <h1 id="titulo">
        <Talher garfo />
        <Marca />
        <Talher />
      </h1>
      <p className="slogan">
        Sabor de verdade, <span>todo dia!
          <svg aria-hidden="true" viewBox="0 0 112 10" preserveAspectRatio="none">
            <path fill="#9E382B" d="M1 6C24 0 80-1 109 6Q114 9 108 9C82 5 36 4 3 9Q-1 9 1 6Z"/>
          </svg>
        </span>
      </p>
    </div>
  );
}
