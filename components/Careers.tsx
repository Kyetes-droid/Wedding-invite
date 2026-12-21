import type { CareersData } from "@/lib/story";
import CareersMesh from "./CareersMesh";
import CareersPaths from "./CareersPaths";
import { DOTS, FINE_PATHS, MAIN_PATHS, THREAD } from "@/lib/careers-art";

/**
 * "Different careers": two fine gold engravings, a robot's hand (robotics) on the left and an MMA glove on the right,
 * each reaching in. They draw on line by line, then a red thread is spun between the two fingertips and a small heart
 * floats up from its middle. Everything runs on the film's shared timeline (animation-delay = --t0 + --d), so it
 * pauses with the film.
 */
const at = (ms: number) => ({ ["--d" as string]: `${ms}ms` }) as React.CSSProperties;
const OX = 30, OY = 300, SC = 0.47; // the 640x280 art is scaled to the 300-wide slide
const MID_X = 180, MID_Y = 386; // the low point of the thread (where the heart rises)

export default function Careers({ data }: { data: CareersData }) {
  if (data.art === "mesh") return <CareersMesh data={data} />;
  if (data.art === "paths") return <CareersPaths data={data} />;
  const left = MAIN_PATHS.filter((d) => parseFloat(d.slice(1)) < 320);
  const right = MAIN_PATHS.filter((d) => parseFloat(d.slice(1)) >= 320);
  const draw = (d: string, i: number, start: number) => (
    <path key={d} className="cr-d" pathLength={1} d={d} style={at(start + i * 110)} />
  );
  return (
    <svg className="cr-svg" viewBox="30 100 300 533" preserveAspectRatio="xMidYMid meet" aria-hidden="true">
      <text className="cr-h" x="180" y="172" textAnchor="middle" style={at(1800)}>{data.line1}</text>
      <text className="cr-h" x="180" y="216" textAnchor="middle" style={at(2500)}>{data.line2}</text>

      <g transform={`translate(${OX} ${OY}) scale(${SC})`}>
        {/* the two engravings */}
        <g className="cr-l cr-art">
          {left.map((d, i) => draw(d, i, 2300))}
          {right.map((d, i) => draw(d, i, 2500))}
          {DOTS.map(([cx, cy, r], i) => (
            <circle key={i} className="cr-f" cx={cx} cy={cy} r={r} style={at(3600 + i * 100)} />
          ))}
        </g>
        <g className="cr-l cr-art cr-fine">
          {FINE_PATHS.map((d, i) => (
            <path key={i} className="cr-f" d={d} style={at(3700)} />
          ))}
        </g>
        {/* the red thread between the fingertips */}
        <path className="cr-thread" pathLength={1} d={THREAD} />
      </g>

      <text className="cr-who" x="105" y="442" textAnchor="middle" style={at(3500)}>{data.left.who}</text>
      <text className="cr-role" x="105" y="456" textAnchor="middle" style={at(3650)}>{data.left.role}</text>
      <text className="cr-who" x="258" y="442" textAnchor="middle" style={at(3600)}>{data.right.who}</text>
      <text className="cr-role" x="258" y="456" textAnchor="middle" style={at(3750)}>{data.right.role}</text>

      {/* where the thread dips: a ping and a small heart */}
      <circle className="cr-ring" cx={MID_X} cy={MID_Y} r="7" />
      <g transform={`translate(${MID_X} ${MID_Y - 16})`}>
        <path className="cr-heart" d="M0 6C-11-4-6-13 0-6C6-13 11-4 0 6Z" />
      </g>
    </svg>
  );
}
