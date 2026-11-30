/**
 * HTTP regression checks for the intentional 404 catch-all and the auth
 * redirects. Run against a built app:
 *
 *   npm run build && npm run start -- -p 3103
 *   BASE_URL=http://127.0.0.1:3103 npm run verify:http
 */
const base = process.env.BASE_URL ?? "http://127.0.0.1:3000";
let failures = 0;

function check(label, condition, detail = "") {
  if (condition) {
    console.log(`  ✓ ${label}`);
  } else {
    failures += 1;
    console.error(`  ✗ ${label}${detail ? ` — ${detail}` : ""}`);
  }
}

async function get(path) {
  const response = await fetch(`${base}${path}`, { redirect: "manual" });
  return { status: response.status, body: await response.text() };
}

console.log(`\nHTTP regression against ${base}\n`);

console.log("Public routes → 200");
for (const path of [
  "/en",
  "/ar",
  "/en/login",
  "/ar/login",
  "/en/register",
  "/ar/register",
  "/en/get-started",
  "/ar/get-started",
]) {
  const { status } = await get(path);
  check(path, status === 200, `got ${status}`);
}

console.log("\nPlan choice → registration gate");
for (const [path, locale, kick] of [
  ["/en", "en", "REGISTRATION REQUIRED"],
  ["/ar", "ar", "التسجيل مطلوب"],
]) {
  const { body } = await get(path);
  check(`${path} plan buttons open the gate`, body.includes('href="#register-required"'));
  check(`${path} gate links to /${locale}/register`, body.includes(`href="/${locale}/register"`));
  check(`${path} gate is localized`, body.includes(kick));
}

console.log("\nCatch-all → real 404 (not the 200 from page.tsx + notFound())");
for (const path of ["/en/nope", "/ar/nope", "/en/nope/deep"]) {
  const { status } = await get(path);
  check(path, status === 404, `got ${status}`);
}

console.log("\nUnauthenticated gates → streaming redirect to login, no data leak");
for (const [path, login] of [
  ["/en/admin", "/en/login"],
  ["/ar/admin", "/ar/login"],
  ["/en/dashboard", "/en/login"],
]) {
  const { status, body } = await get(path);
  check(`${path} keeps a 200 shell`, status === 200, `got ${status}`);
  check(`${path} redirects to ${login}`, body.includes(`NEXT_REDIRECT`) && body.includes(login));
  if (path.includes("admin")) {
    check(
      `${path} leaks no admin copy`,
      !/New sign-ups|Avg session|Learning preferences|تسجيلات جديدة|متوسط الجلسة|تفضيلات التعلّم/i.test(
        body,
      ),
    );
  }
}

console.log("\nLocale shell + RTL");
for (const [path, lang, dir] of [
  ["/en", "en", "ltr"],
  ["/ar", "ar", "rtl"],
  ["/en/nope", "en", "ltr"],
  ["/ar/nope", "ar", "rtl"],
]) {
  const { body } = await get(path);
  check(`${path} lang=${lang} dir=${dir}`,
    body.includes(`lang="${lang}"`) && body.includes(`dir="${dir}"`));
}

console.log("\nLogin uses the same Figma shell as registration");
for (const path of ["/en/login", "/ar/login"]) {
  const { body } = await get(path);
  check(`${path} renders .lobly-register`, body.includes('class="lobly-register"'));
  check(`${path} renders the shared SiteNav`, body.includes("site-nav"));
  
  check(`${path} has no legacy pill navbar`, !body.includes("rounded-[34px]"));
}
check("/ar/login is localized", (await get("/ar/login")).body.includes("أهلًا بعودتك"));

const arRegister = (await get("/ar/register")).body;
check("/ar/register has both learner states",
  arRegister.includes("طفلك عادي ولا غير عادي؟") &&
    arRegister.includes("عادي") && arRegister.includes("غير عادي"));

console.log("\nShared footer + Looply branding");
for (const path of ["/en", "/en/login", "/en/get-started", "/en/nope"]) {
  const { body } = await get(path);
  check(`${path} renders the shared footer`, body.includes('class="lr-footer"'));
  check(`${path} uses Looply`, body.includes("Looply") && !body.includes(">Lobly<"));
}
const pattern = await fetch(`${base}/patterns/loobly-pattern.svg`);
check("local Patternico-style tile is served", pattern.status === 200);

console.log(
  failures === 0
    ? "\nAll HTTP regression checks passed.\n"
    : `\n${failures} HTTP regression check(s) FAILED.\n`,
);
process.exit(failures === 0 ? 0 : 1);
