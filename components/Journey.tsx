import type { JourneyData } from "@/lib/story";

/**
 * "Two cities" animation: a gold wireframe globe, an X marks India (home) and each person's city, a dotted route
 * draws from India to each city and a plane flies each one. Everything is driven by the film's shared timeline (animation-delay = --t0 + --d),
 * so it pauses with the film. Prototype: the cities are placed by latitude / longitude.
 */
const R = 160, CX = 180, CY = 360, L0 = 62, P0 = 24; // globe radius, centre, and the lon/lat it is turned towards
const rad = (d: number) => (d * Math.PI) / 180;
const deg = (r: number) => (r * 180) / Math.PI;

function proj(lat: number, lon: number, r = 1) {
  const p = rad(lat), dl = rad(lon - L0), p0 = rad(P0);
  const cosc = Math.sin(p0) * Math.sin(p) + Math.cos(p0) * Math.cos(p) * Math.cos(dl);
  return {
    x: CX + r * R * Math.cos(p) * Math.sin(dl),
    y: CY - r * R * (Math.cos(p0) * Math.sin(p) - Math.sin(p0) * Math.cos(p) * Math.cos(dl)),
    vis: cosc > 0,
  };
}

function graticule(): string {
  let d = "";
  const seg = (pts: [number, number][]) => {
    let pen = false;
    for (const [lat, lon] of pts) {
      const q = proj(lat, lon);
      if (q.vis) {
        d += `${pen ? "L" : "M"}${q.x.toFixed(1)} ${q.y.toFixed(1)}`;
        pen = true;
      } else pen = false;
    }
  };
  for (let lon = 0; lon < 360; lon += 30) {
    const pts: [number, number][] = [];
    for (let lat = -90; lat <= 90; lat += 4) pts.push([lat, lon]);
    seg(pts);
  }
  for (let lat = -60; lat <= 60; lat += 30) {
    const pts: [number, number][] = [];
    for (let lon = -180; lon <= 180; lon += 4) pts.push([lat, lon]);
    seg(pts);
  }
  return d;
}

function route(a: { lat: number; lon: number }, b: { lat: number; lon: number }) {
  const vec = (lat: number, lon: number) => [Math.cos(rad(lat)) * Math.cos(rad(lon)), Math.cos(rad(lat)) * Math.sin(rad(lon)), Math.sin(rad(lat))];
  const A = vec(a.lat, a.lon), B = vec(b.lat, b.lon);
  const om = Math.acos(Math.max(-1, Math.min(1, A[0] * B[0] + A[1] * B[1] + A[2] * B[2])));
  const N = 48;
  const pts: { x: number; y: number; s: number }[] = [];
  for (let i = 0; i <= N; i++) {
    const s = i / N;
    const k1 = Math.sin((1 - s) * om) / Math.sin(om), k2 = Math.sin(s * om) / Math.sin(om);
    const v = [k1 * A[0] + k2 * B[0], k1 * A[1] + k2 * B[1], k1 * A[2] + k2 * B[2]];
    const q = proj(deg(Math.asin(v[2])), deg(Math.atan2(v[1], v[0])), 1 + 0.16 * Math.sin(Math.PI * s)); // arcs up like a flight
    pts.push({ x: q.x, y: q.y, s });
  }
  const cum = [0];
  for (let i = 1; i <= N; i++) cum.push(cum[i - 1] + Math.hypot(pts[i].x - pts[i - 1].x, pts[i].y - pts[i - 1].y));
  const total = cum[N];
  const d = pts.map((p, i) => `${i ? "L" : "M"}${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join("");
  let kf = "";
  let prev = 0;
  pts.forEach((p, i) => {
    const q = i < N ? pts[i + 1] : p, o = i < N ? p : pts[i - 1];
    let ang = deg(Math.atan2(q.y - o.y, q.x - o.x));
    while (ang - prev > 180) ang -= 360;
    while (ang - prev < -180) ang += 360;
    prev = ang;
    const sc = Math.min(1, 0.4 + total / 180) * (0.9 + 0.6 * Math.sin(Math.PI * p.s));
    kf += `${((cum[i] / total) * 100).toFixed(2)}%{opacity:${i === 0 || i === N ? 0 : 1};transform:translate(${p.x.toFixed(1)}px,${p.y.toFixed(1)}px) rotate(${ang.toFixed(1)}deg) scale(${sc.toFixed(2)})}`;
  });
  return { d, kf };
}

const at = (ms: number) => ({ ["--d" as string]: `${ms}ms` }) as React.CSSProperties;

export default function Journey({ data }: { data: JourneyData }) {
  const { home, a, b, heading } = data;
  const ph = proj(home.lat, home.lon), pa = proj(a.lat, a.lon), pb = proj(b.lat, b.lon);
  const ra = route(home, a), rb = route(home, b);
  const pin = (p: { x: number; y: number }, who: string, place: string, t: number, labelAt: "above" | "below", ping: number) => (
    <g>
      <line className="jr-x" x1={p.x - 7} y1={p.y - 7} x2={p.x + 7} y2={p.y + 7} style={at(t)} />
      <line className="jr-x" x1={p.x + 7} y1={p.y - 7} x2={p.x - 7} y2={p.y + 7} style={at(t + 260)} />
      <circle className="jr-ring" cx={p.x} cy={p.y} r="8" style={at(ping)} />
      <text className="jr-who" x={p.x} y={p.y + (labelAt === "below" ? 36 : -34)} textAnchor="middle" style={at(t + 450)}>{who}</text>
      <text className="jr-place" x={p.x} y={p.y + (labelAt === "below" ? 51 : -19)} textAnchor="middle" style={at(t + 600)}>{place}</text>
    </g>
  );
  const plane = (name: string) => (
    <g className="jr-plane" style={{ ...at(3500), animationName: name }}>
      <g fill="#f6e1ae">
        <path d="M14 0C10-2.2-6-2.2-12-1.6L-12 1.6C-6 2.2 10 2.2 14 0Z" />
        <path d="M3-1L-5-13H-8L-3-1ZM3 1L-5 13H-8L-3 1Z" />
        <path d="M-9-1L-13-6H-14.5L-12-1ZM-9 1L-13 6H-14.5L-12 1Z" />
      </g>
    </g>
  );
  return (
    <svg className="jr-svg" viewBox="0 0 360 640" preserveAspectRatio="xMidYMid meet" aria-hidden="true">
      <style>{`@keyframes jr-fly-a{${ra.kf}}@keyframes jr-fly-b{${rb.kf}}`}</style>
      <circle className="jr-sphere" cx={CX} cy={CY} r={R} />
      <path className="jr-grid" d={graticule()} />
      <text className="jr-head" x="180" y="112" textAnchor="middle">{heading}</text>
      <path className="jr-arc" d={ra.d} style={at(3000)} />
      <path className="jr-arc" d={rb.d} style={at(3000)} />
      <path className="jr-trail" d={ra.d} pathLength={1} style={at(3500)} />
      <path className="jr-trail" d={rb.d} pathLength={1} style={at(3500)} />
      {pin(ph, home.who, home.place, 1000, "below", 3500)}
      {pin(pa, a.who, a.place, 1700, "above", 6300)}
      {pin(pb, b.who, b.place, 2400, "above", 6300)}
      {plane("jr-fly-a")}
      {plane("jr-fly-b")}
    </svg>
  );
}
