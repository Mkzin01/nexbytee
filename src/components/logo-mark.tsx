/**
 * Marca NexByte.
 *
 * Geometria extraída do ficheiro original do logótipo: todos os cortes
 * diagonais partilham a mesma inclinação (116 em x por 66,5 em y) e as duas
 * hastes têm exatamente a mesma largura (116). Em vetor para ficar nítido
 * desde os 16px do separador do browser até ao tamanho que for preciso.
 */

const BRAND = "#0066FF";
const ACCENT = "#A9C8FF";

export function LogoMark({
  className,
  rounded = true,
  title = "NexByte",
}: {
  className?: string;
  /** Cantos arredondados; a false fica o quadrado cheio do ficheiro original. */
  rounded?: boolean;
  title?: string;
}) {
  return (
    <svg
      viewBox="0 0 1080 1080"
      className={className}
      role="img"
      aria-label={title}
      xmlns="http://www.w3.org/2000/svg"
    >
      <rect width="1080" height="1080" rx={rounded ? 240 : 0} fill={BRAND} />
      <path d="M775 270 775 371 658 438 658 337Z" fill={ACCENT} />
      <path
        d="M421 271 658 585 658 507 774 441 774 743 658 808 421 494 421 741 305 808 305 338Z"
        fill="#FFFFFF"
      />
    </svg>
  );
}
