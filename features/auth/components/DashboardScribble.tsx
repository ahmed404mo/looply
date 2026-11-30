/**
 * The dashboard's version of the site's original marker-scribble hover (the
 * one used by ScribbleFillButton on the landing and in the shared nav). The
 * path draws itself in on hover/focus and rubs out faster on leave; the exact
 * timing lives in dashboards.css so it matches the landing byte for byte.
 */
const SCRIBBLE =
  "M0 22C0 22 7 3.5 15.8 5 26 6.8 6.4 21 13 29 23.4 40.6 29.8-7.4 42.8 1.6 53.6 9 27.8 26.4 38.2 34.4 51.2 44 58.4-7.4 67.4 6 72.4 13.6 58.4 30 67.4 30 71 30 75 20 75 20";

export default function DashboardScribble({ color = "#FFFFFF" }: { color?: string }) {
  return (
    <svg
      aria-hidden
      viewBox="0 0 75 36"
      preserveAspectRatio="xMidYMid slice"
      fill="none"
      className="dash-scribble"
    >
      <path
        d={SCRIBBLE}
        pathLength={1}
        stroke={color}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
