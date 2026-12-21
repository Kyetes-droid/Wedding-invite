import type { CareersData } from "@/lib/story";
import { FOOT_CONSTRUCT, FOOT_STEPS, FOOT_TRACE, GAIT_CONSTRUCT, GAIT_STEPS, GAIT_TRACE, RING_ART } from "@/lib/paths-art";

/**
 * "Different careers", version 2 ("two paths"): Krithi's robot leaves a humanoid gait trail from the top left, Ganesh's
 * footwork crosses the mat from the top right; each step prints in turn, the two trails reach the same spot and a pair
 * of wedding rings appears there, with a ping and a small heart. Art from two-paths-gold-overlays.zip (640x410 box).
 * On the film's shared timeline (animation-delay = --t0 + --d), so it pauses with the film.
 */
const at = (ms: number) => ({ ["--d" as string]: `${ms}ms` }) as React.CSSProperties;
const SC = 0.54, TX = 13, TY = 245; // 640x410 art -> the 300-wide slide
const RX = TX + 320 * SC, RY = TY + 318 * SC; // where the rings sit
const T0 = 2600, STEP = 400; // trails start drawing, ms between footprints

export default function CareersPaths({ data }: { data: CareersData }) {
  const html = (s: string) => ({ __html: s });
  return (
    <svg className="cr-svg cr-paths" viewBox="30 100 300 533" preserveAspectRatio="xMidYMid meet" aria-hidden="true">
      <text className="cr-h" x="180" y="172" textAnchor="middle" style={at(1800)}>{data.line1}</text>
      <text className="cr-h" x="180" y="216" textAnchor="middle" style={at(2500)}>{data.line2}</text>

      <g transform={`translate(${TX} ${TY}) scale(${SC})`} fill="none" stroke="#e7c888" strokeLinecap="round" strokeLinejoin="round">
        {/* the arcs and the mat corner fade in first */}
        <g className="cr-f" style={at(2300)} dangerouslySetInnerHTML={html(GAIT_CONSTRUCT)} />
        <g className="cr-f" style={at(2300)} dangerouslySetInnerHTML={html(FOOT_CONSTRUCT)} />
        {/* each trail draws itself and its footprints print along it */}
        <path className="cr-trace" pathLength={1} d={GAIT_TRACE} strokeWidth="1.7" style={at(T0)} />
        <path className="cr-trace" pathLength={1} d={FOOT_TRACE} strokeWidth="1.7" style={at(T0)} />
        {GAIT_STEPS.map((s, k) => (
          <g key={`a${k}`} className="cr-f" style={at(T0 + 150 + k * STEP)} dangerouslySetInnerHTML={html(s)} />
        ))}
        {FOOT_STEPS.map((s, k) => (
          <g key={`b${k}`} className="cr-f" style={at(T0 + 150 + k * STEP)} dangerouslySetInnerHTML={html(s)} />
        ))}
        {/* they meet at the rings */}
        <g className="cr-f cr-rings" style={at(T0 + 6 * STEP + 200)} dangerouslySetInnerHTML={html(RING_ART)} />
      </g>

      <text className="cr-who" x="105" y="462" textAnchor="middle" style={at(3500)}>{data.left.who}</text>
      <text className="cr-role" x="105" y="476" textAnchor="middle" style={at(3650)}>{data.left.role}</text>
      <text className="cr-who" x="258" y="462" textAnchor="middle" style={at(3600)}>{data.right.who}</text>
      <text className="cr-role" x="258" y="476" textAnchor="middle" style={at(3750)}>{data.right.role}</text>

      <circle className="cr-ring cr-ring-paths" cx={RX} cy={RY} r="9" />
      <g transform={`translate(${RX} ${RY - 26})`}>
        <path className="cr-heart" d="M0 6C-11-4-6-13 0-6C6-13 11-4 0 6Z" />
      </g>
    </svg>
  );
}
