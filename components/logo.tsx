export function Logo({ onClick, light = true }: { onClick?: () => void; light?: boolean }) {
  return (
    <button className={`logo ${light ? "logo--light" : "logo--dark"}`} onClick={onClick} aria-label="Olfa Création — retour à l’accueil">
      <span className="logo__monogram" aria-hidden="true">
        <span>O</span><i />
      </span>
      <span className="logo__type">
        <strong>OLFA</strong>
        <small>CRÉATION</small>
      </span>
    </button>
  );
}
