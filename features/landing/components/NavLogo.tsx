import { LOOPLY_LOGO_SVG } from "@/lib/looply-logo-markup";

import "@/styles/nav-logo.css";

let index = 0;
const SVG = (() => {
  index = 0;
  return LOOPLY_LOGO_SVG.replace(
    /class="lg-letter"/g,
    () => `class="lg-letter" style="--i:${index++}"`,
  );
})();

/**
 * The nav logo (wordmark only, no badge). On the first page of a session it
 * draws itself (the infinity-o draws, letters rise, about 1s, CSS only so it starts at
 * first paint). Later pages in the session, and reduced-motion users, get it
 * static. A tiny inline script decides before paint so there is no flash.
 */
export default function NavLogo() {
  return (
    <span className="nl" role="img" aria-label="Looply" suppressHydrationWarning>
      <script
        dangerouslySetInnerHTML={{
          __html:
            "try{var e=document.currentScript.parentNode;if(sessionStorage.getItem('looply-nav-played')){e.classList.add('nl-static')}else{sessionStorage.setItem('looply-nav-played','1')}}catch(_){}",
        }}
      />
      <span aria-hidden dangerouslySetInnerHTML={{ __html: SVG }} />
    </span>
  );
}
