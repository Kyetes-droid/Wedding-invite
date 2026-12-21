import type { CareersData } from "@/lib/story";

/**
 * "Different careers", version 3 ("mesh & belt"): on the left a humanoid bust drawn as a gold wireframe mesh (robotics),
 * on the right a championship belt (MMA). They draw on line by line, glide together until the head rests against the belt,
 * and meet in a spark and a small heart. On the film's shared timeline (animation-delay = --t0 + --d), so it pauses with it.
 */
const at = (ms: number) => ({ ["--d" as string]: `${ms}ms` }) as React.CSSProperties;
const CY = 335; // vertical centre
const LX = 85, RX = 275; // start centres; the head glides +45, the belt -61 and they touch at x = 163
const MEET_X = 163;

const OCT = Array.from({ length: 8 }, (_, k) => {
  const a = (k * Math.PI) / 4 + Math.PI / 8;
  return `${k ? "L" : "M"}${(14 * Math.cos(a)).toFixed(1)} ${(14 * Math.sin(a)).toFixed(1)}`;
}).join("") + "Z";
const GEMS = Array.from({ length: 12 }, (_, k) => {
  const a = (k * Math.PI) / 6;
  return [Math.cos(a) * 28, Math.sin(a) * 24];
});

export default function CareersMesh({ data }: { data: CareersData }) {
  const sparks = Array.from({ length: 8 }, (_, k) => {
    const a = (k * Math.PI) / 4 + 0.2;
    return `M${(MEET_X + Math.cos(a) * 9).toFixed(1)} ${(CY + Math.sin(a) * 9).toFixed(1)}L${(MEET_X + Math.cos(a) * 21).toFixed(1)} ${(CY + Math.sin(a) * 21).toFixed(1)}`;
  });
  return (
    <svg className="cr-svg cr-mesh" viewBox="30 100 300 533" preserveAspectRatio="xMidYMid meet" aria-hidden="true">
      <text className="cr-h" x="180" y="172" textAnchor="middle" style={at(1800)}>{data.line1}</text>
      <text className="cr-h" x="180" y="216" textAnchor="middle" style={at(2500)}>{data.line2}</text>

      {/* ---------- left: a friendly robot ---------- */}
      <g className="cr-m cr-m-l">
        <g className="cr-l" transform={`translate(${LX} ${CY})`}>
          {/* head, ear pods, antenna with a little heart */}
          <rect className="cr-d" pathLength={1} x="-32" y="-30" width="64" height="54" rx="22" style={at(2300)} />
          <rect className="cr-f" x="-39" y="-8" width="7" height="16" rx="3.5" style={at(2800)} />
          <rect className="cr-f" x="32" y="-8" width="7" height="16" rx="3.5" style={at(2850)} />
          <path className="cr-d" pathLength={1} d="M0 -30V-41" style={at(2900)} />
          <path className="cr-f cr-fill" d="M0 -41C-9 -49 -5 -57 0 -52C5 -57 9 -49 0 -41Z" style={at(3100)} />
          {/* happy eyes, smile, rosy cheeks */}
          <path className="cr-d" pathLength={1} d="M-18 -4Q-12 -14 -6 -4M6 -4Q12 -14 18 -4" style={at(3200)} />
          <path className="cr-d" pathLength={1} d="M-12 7Q0 19 12 7" style={at(3400)} />
          <circle className="cr-blush" cx="-22" cy="5" r="5" />
          <circle className="cr-blush" cx="22" cy="5" r="5" />
          {/* upper body: neck, chest block with a heart core, studs like a toy brick */}
          <path className="cr-d" pathLength={1} d="M-8 24V32M8 24V32" style={at(3300)} />
          <rect className="cr-d" pathLength={1} x="-27" y="32" width="54" height="46" rx="7" style={at(3350)} />
          <rect className="cr-f" x="-21" y="28" width="9" height="4" rx="1" style={at(3500)} />
          <rect className="cr-f" x="12" y="28" width="9" height="4" rx="1" style={at(3500)} />
          <rect className="cr-f" x="-14" y="44" width="28" height="18" rx="3" style={at(3550)} />
          <path className="cr-f cr-fill" d="M0 58C-6 53 -4 47 0 51C4 47 6 53 0 58Z" style={at(3650)} />
          <path className="cr-d" pathLength={1} d="M-27 70H27" style={at(3600)} />
          {/* blocky robot arms: shoulder joint, upper arm, elbow, forearm, claw hand */}
          {[1, -1].map((side) => (
            <g key={side} transform={`scale(${side} 1)`}>
              <circle className="cr-f" cx="35" cy="42" r="6" style={at(3700)} />
              <rect className="cr-f" x="29" y="48" width="12" height="22" rx="3" style={at(3750)} />
              <rect className="cr-f" x="31" y="45" width="8" height="3" rx="1" style={at(3750)} />
              <circle className="cr-f" cx="35" cy="73" r="5" style={at(3800)} />
              <rect className="cr-f" x="30" y="77" width="10" height="18" rx="2.5" style={at(3850)} />
              <path className="cr-d" pathLength={1} d="M27 95H43V103H27ZM35 95V103" style={at(3900)} />
            </g>
          ))}
          <text className="cr-who" x="0" y="128" textAnchor="middle" style={at(3500)}>{data.left.who}</text>
          <text className="cr-role" x="0" y="142" textAnchor="middle" style={at(3650)}>{data.left.role}</text>
        </g>
      </g>

      {/* ---------- right: the championship belt ---------- */}
      <g className="cr-m cr-m-r2">
        <g className="cr-l" transform={`translate(${RX} ${CY})`}>
          {/* strap, with angled ends and stitching */}
          <path className="cr-d" pathLength={1} d="M-52 -13H52L56 0L52 13H-52L-56 0Z" style={at(2400)} />
          <path className="cr-d cr-stitch" pathLength={1} d="M-50 -9H-34M34 -9H50M-50 9H-34M34 9H50" style={at(3000)} />
          {/* side plates */}
          <rect className="cr-f" x="-46" y="-11" width="14" height="22" rx="3" style={at(2800)} />
          <rect className="cr-f" x="32" y="-11" width="14" height="22" rx="3" style={at(2900)} />
          {/* centre plate */}
          <ellipse className="cr-d" pathLength={1} cx="0" cy="0" rx="32" ry="27" style={at(2600)} />
          <ellipse className="cr-d" pathLength={1} cx="0" cy="0" rx="25" ry="21" style={at(2900)} />
          <path className="cr-d" pathLength={1} d={OCT} style={at(3200)} />
          <text className="cr-f cr-ufc" x="0" y="3.6" textAnchor="middle" style={at(3400)}>UFC</text>
          {GEMS.map(([x, y], i) => (
            <circle key={i} className="cr-dot cr-node" cx={x} cy={y} r="1.5" style={at(3300 + i * 40)} />
          ))}
          <text className="cr-who" x="0" y="128" textAnchor="middle" style={at(3600)}>{data.right.who}</text>
          <text className="cr-role" x="0" y="142" textAnchor="middle" style={at(3750)}>{data.right.role}</text>
        </g>
      </g>

      {/* ---------- where they meet ---------- */}
      <circle className="cr-ring" cx={MEET_X} cy={CY} r="8" />
      <path className="cr-spark" pathLength={1} d={sparks.join("")} />
      <g transform={`translate(${MEET_X} ${CY - 70})`}>
        <path className="cr-heart" d="M0 6C-11-4-6-13 0-6C6-13 11-4 0 6Z" />
      </g>
    </svg>
  );
}
