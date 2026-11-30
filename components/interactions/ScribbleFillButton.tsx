// Scribble Fill Button by Made for Award: https://www.madeforaward.com/ui/interactions/scribble-fill-button
// Free and open source (MIT). If it helped, a star means a lot: https://github.com/shivc868/madeforaward-ui
import type {
  AnchorHTMLAttributes,
  ButtonHTMLAttributes,
  CSSProperties,
  MouseEvent,
  MouseEventHandler,
  ReactNode,
  Ref,
} from "react";

export type ScribbleFillButtonProps = {
  children?: ReactNode;
  href?: string;
  onClick?: (event: MouseEvent<HTMLAnchorElement>) => void;
  /** marker colour that scribbles in on hover */
  color?: string;
  /** resting pill colour */
  plate?: string;
  /** text colour — stays the same before and after hover */
  ink?: string;
  /** seconds to scribble in; it rubs out 1.4× faster */
  duration?: number;
  className?: string;
  type?: "button" | "submit" | "reset";
  /** Forward a ref to the underlying element (the fullscreen menu needs this). */
  elementRef?: Ref<HTMLElement>;
} & Omit<
  AnchorHTMLAttributes<HTMLAnchorElement> &
    ButtonHTMLAttributes<HTMLButtonElement>,
  | "children"
  | "className"
  | "style"
  | "color"
  | "onClick"
  | "href"
  | "type"
  | "ref"
>;

// One zig-zag marker stroke across a 75×36 box. At stroke-width 24 with round
// caps its loops overlap into a solid fill; `slice` scales it up to cover
// pills wider than the box.
const SCRIBBLE =
  "M0 22C0 22 7 3.5 15.8 5 26 6.8 6.4 21 13 29 23.4 40.6 29.8-7.4 42.8 1.6 53.6 9 27.8 26.4 38.2 34.4 51.2 44 58.4-7.4 67.4 6 72.4 13.6 58.4 30 67.4 30 71 30 75 20 75 20";

const ease = "cubic-bezier(.45,0,.55,1)"; // GSAP power1.inOut

/**
 * A pill button that fills with a hand-drawn marker scribble on hover: the
 * stroke draws itself along its path while its width swells from 0, so the
 * loops merge into a solid fill; on leave the same move plays backwards,
 * 1.4× faster. Pure CSS transitions on stroke-dashoffset and stroke-width
 * (no JS); keyboard focus plays it too.
 *
 * Sizing is left to `className` here so the same component can be a tiny
 * language pill or a full-width call to action.
 */
export default function ScribbleFillButton({
  children = "Work",
  href,
  onClick,
  color = "#ff5400",
  plate = "#fdf8f5",
  ink = "#000",
  duration = 0.5,
  className = "",
  type = "button",
  elementRef,
  ...rest
}: ScribbleFillButtonProps) {
  const style = {
    "--in": `${duration}s`,
    "--out": `${duration / 1.4}s`,
    "--ease": ease,
    background: plate,
    color: ink,
  } as CSSProperties;

  const body = (
    <>
      <svg
        aria-hidden
        viewBox="0 0 75 36"
        preserveAspectRatio="xMidYMid slice"
        fill="none"
        className="pointer-events-none absolute inset-0 size-full overflow-visible"
      >
        <path
          d={SCRIBBLE}
          pathLength={1}
          stroke={color}
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeDasharray="1 2"
          className="stroke-0 [stroke-dashoffset:1] [transition:stroke-dashoffset_var(--out)_var(--ease),stroke-width_var(--out)_var(--ease)] group-hover:stroke-24 group-hover:[stroke-dashoffset:0] group-hover:duration-(--in) group-focus-visible:stroke-24 group-focus-visible:[stroke-dashoffset:0] group-focus-visible:duration-(--in) motion-reduce:[transition:none]"
        />
      </svg>
      <span className="relative">{children}</span>
    </>
  );

  const cls = `group relative inline-flex items-center justify-center overflow-hidden rounded-full no-underline outline-none select-none [-webkit-tap-highlight-color:transparent] focus-visible:ring-2 focus-visible:ring-current focus-visible:ring-offset-2 ${className}`;

  return href ? (
    <a href={href} className={cls} style={style} onClick={onClick} {...rest}>
      {body}
    </a>
  ) : (
    <button
      ref={elementRef as Ref<HTMLButtonElement>}
      type={type}
      className={cls}
      style={style}
      onClick={onClick as unknown as MouseEventHandler<HTMLButtonElement>}
      {...rest}
    >
      {body}
    </button>
  );
}
