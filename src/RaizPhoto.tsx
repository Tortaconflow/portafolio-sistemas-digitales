import { content as c } from "./content.ts";

export function RaizPhoto({
  name,
  sizes,
  eager = false,
}: {
  name: "sierra" | "montealban" | "llanura";
  sizes: string;
  eager?: boolean;
}) {
  const photo = c.raiz.photos[name];
  const source = `/brand/raiz/${photo.file}`;

  return (
    <img
      src={`${source}.webp`}
      srcSet={`${source}-480.webp 480w, ${source}.webp ${photo.width}w`}
      sizes={sizes}
      width={photo.width}
      height={photo.height}
      alt={photo.alt}
      loading={eager ? "eager" : "lazy"}
      fetchPriority={eager ? "high" : undefined}
      decoding="async"
    />
  );
}
