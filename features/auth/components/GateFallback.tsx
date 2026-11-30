/* eslint-disable @next/next/no-img-element -- static SVG logo */
/** Static shell shown while a role/ownership gate checks the session. */
export default function GateFallback() {
  return (
    <div className="grid min-h-svh place-items-center bg-[#FFFDF7]">
      <div className="text-center">
        <img src="/brand/looply-logo.svg" alt="Looply" style={{ height: 64, width: "auto" }} />
        <p className="mt-2 text-[13px] text-[#B45309]">…</p>
      </div>
    </div>
  );
}
