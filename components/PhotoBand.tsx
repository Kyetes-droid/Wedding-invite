type Props = { src: string; alt: string; pos?: string; speed?: number; w: number; h: number };

/** Full-width photo that drifts slower than the page (parallax) and opens like a curtain as it scrolls in. */
export default function PhotoBand({ src, alt, pos = "50% 50%", speed = 0.1, w, h }: Props) {
  return (
    <div className="band" data-fx="band">
      <div className="band-frame">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img data-parallax={speed} src={src} alt={alt} width={w} height={h} loading="lazy" decoding="async" style={{ objectPosition: pos }} />
      </div>
    </div>
  );
}
