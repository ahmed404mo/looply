"use client";

import { useCallback, useState } from "react";

/* Island name plate: a standalone swappable asset.
   The wood art lives at /child-islands/name-plate.png - replace that one file
   and every island updates. One live-text line centered across the planks,
   following the app language (Arabic in ar, English in en). */
export default function IslandPlate({
  name,
  arabic,
}: {
  name: string;
  arabic: boolean;
}) {
  // The name stays hidden until the wood plate has loaded, so the text never
  // floats on the bare background for a moment on first paint.
  const [ready, setReady] = useState(false);
  const ref = useCallback((img: HTMLImageElement | null) => {
    if (img?.complete && img.naturalWidth > 0) setReady(true);
  }, []);
  return (
    <span className="ci-plate" aria-hidden="true" data-ready={ready}>
      <img
        ref={ref}
        onLoad={() => setReady(true)}
        className="ci-plate-img"
        src="/child-islands/name-plate.png"
        alt=""
      />
      <span
        className={arabic ? "ci-plate-line ci-plate-ar" : "ci-plate-line"}
        dir={arabic ? "rtl" : "ltr"}
        lang={arabic ? "ar" : "en"}
      >
        {name}
      </span>
    </span>
  );
}
