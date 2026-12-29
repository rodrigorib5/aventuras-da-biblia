import { artUrl, type ArtName } from '../art/art';

/** Um desenho enfeite: quem o usa dá o nome acessível. */
export function Art({
  name,
  className,
}: {
  name: ArtName;
  className?: string;
}) {
  return (
    <img
      className={className ? `art ${className}` : 'art'}
      src={artUrl(name)}
      alt=""
      draggable={false}
    />
  );
}
