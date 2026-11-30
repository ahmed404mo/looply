# Looply — خريطة الهيكل

المرجع ده بيوصف **الحالة الحالية** بعد اكتمال الهجرة لـ Hybrid Feature-Based Architecture. `app/` مسؤول عن الـ routing فقط، وكل feature لمّ مكوّناته ومنطقه وأنواعه في مكان واحد.

- سجل التطوير القديم (أرشيف، مساراته ممكن تكون قديمة): `DEVELOPMENT-LOG.md`

## الشجرة

```text
D:\CCO
├─ app/                                      ← Routing فقط
│  ├─ [locale]/
│  │  ├─ layout.tsx                         Root layout (html/body, dir ltr|rtl) + metadata + JSON-LD
│  │  ├─ loading.tsx / not-found.tsx / opengraph-image.tsx
│  │  ├─ (site)/
│  │  │  ├─ layout.tsx
│  │  │  ├─ page.tsx                        Home (LANDING_HTML + SiteNav)
│  │  │  ├─ get-started/page.tsx             SiteNav
│  │  │  ├─ login/page.tsx                   LoginForm → AuthShell + SiteNav
│  │  │  └─ register/page.tsx               CreateAccount → AuthShell + SiteNav
│  │  ├─ (parent)/
│  │  │  ├─ layout.tsx                      Gate: PARENT | ADMIN
│  │  │  └─ dashboard/page.tsx              عرض فقط — البيانات من features/children
│  │  ├─ (child)/
│  │  │  ├─ layout.tsx                      بدون navbar، bg #FAF8FF
│  │  │  ├─ child/[childId]/page.tsx
│  │  │  ├─ map/[childId]/page.tsx
│  │  │  └─ play/[childId]/
│  │  │     ├─ page.tsx                     عرض فقط — القرارات من features/explorer
│  │  │     └─ cooldown/page.tsx
│  │  ├─ (admin)/
│  │  │  └─ admin/
│  │  │     ├─ layout.tsx                   Gate: ADMIN فقط (مستقل عن الـ parent)
│  │  │     └─ page.tsx                     عرض فقط — البيانات من features/admin
│  │  ├─ not-found-page/page.tsx            محتوى 404 مُعاد استخدامه من الـ route handler
│  │  └─ [...rest]/route.ts                 404 حقيقي — شوف الملاحظة تحت
│  ├─ api/auth/[...nextauth]/route.ts
│  └─ manifest.ts / robots.ts / sitemap.ts
├─ features/                                 ← لكل feature مكوّناته ومنطقه وأنواعه
│  ├─ admin/server/admin.service.ts          قراءات لوحة الإدارة
│  ├─ auth/
│  │  ├─ components/{AuthShell,CreateAccount,LoginForm,DashboardHeader,GateFallback,SignOutButton}.tsx
│  │  ├─ server/{actions,service}.ts          action رقيق + business logic
│  │  ├─ schemas/register.ts
│  │  ├─ types.ts
│  │  └─ roles.ts                            homeForRole (client-safe)
│  ├─ children/
│  │  ├─ components/{AddChildForm,ChildHeader}.tsx
│  │  ├─ server/{actions,service,dashboard.service}.ts
│  │  ├─ schemas/child.ts
│  │  └─ types.ts
│  ├─ explorer/
│  │  ├─ components/{ChooseIsland,SteppingStonesMap,HubCard,SessionKickout}.tsx
│  │  ├─ server/{actions,service,session.service,play.service}.ts
│  │  ├─ schemas/explorer.ts
│  │  ├─ content.ts                          ISLAND_NAMES / ISLAND_ART / explorerContent
│  │  └─ types.ts
│  ├─ energy/                                ← كان checkout؛ مفيش payment gateway
│  │  ├─ components/ParentEnergyModal.tsx
│  │  ├─ server/{actions,service}.ts
│  │  ├─ schemas/energy.ts
│  │  ├─ constants.ts                        ENERGY_COST / MAX_ENERGY
│  │  └─ types.ts
│  └─ landing/
│     └─ components/{SiteNav,nav-tabs,LandingEnhancements,LandingLanguageSwitcher}.tsx/.ts + landing-html.ts
├─ components/                               ← Shared UI فقط
│  ├─ layout/SiteMenuShell.tsx              ← الناف مش هنا؛ كل صفحة (site) بترندر SiteNav بنفسها
│  ├─ interactions/{FlairHover,DripButton,ScribbleFillButton}.tsx
│  ├─ animation/ScrollReveal.tsx
│  └─ seo/JsonLd.tsx
├─ server/auth/{options,guards,password}.ts  ← Infrastructure
├─ messages/{en,ar,index}.ts                 ← الترجمة العامة (siteCopy / SiteCopy)
├─ lib/{prisma,i18n,seo,gsap,locale-transition}.ts  ← بنية/أدوات فقط
├─ prisma/schema.prisma
├─ tests/                                    ← Vitest (32 اختبار + 4 integration)
│  ├─ energy.service.test.ts                 منع الصرف المزدوج + أخطاء الرصيد
│  ├─ session.service.test.ts                جلسة ذرّية + نافذة 20 دقيقة
│  ├─ explorer.service.test.ts               مكافأة القصة مرة واحدة + استهلاك ذرّي
│  ├─ auth.service.test.ts                   تسجيل ذرّي + دور PARENT
│  ├─ guards.test.ts                         ADMIN/PARENT + تعديل childId
│  ├─ dashboard-services.test.ts             فلتر الملكية + بوابة الإدارة
│  └─ integration/concurrency.test.ts        تزامن على Postgres حقيقي (اختياري)
├─ scripts/verify-http.mjs                   ← regression: 404 + redirects + RTL
├─ vitest.config.ts                           ← alias `@` + alias `server-only`
├─ .github/workflows/ci.yml                   ← lint + tsc + tests + build + HTTP
├─ types/next-auth.d.ts
├─ DEVELOPMENT-LOG.md
├─ public/                                   ← landing/ register/img/ child-islands/ patterns/
├─ styles/{globals,landing,site-nav,register,site-footer,choose-island,parent-dashboard}.css
├─ .env / .env.example / next.config.ts / eslint.config.mjs / tsconfig.json
└─ .gitignore
```

> **مهم — catch-all 404:** القاعدة العامة في Next.js بتقول إن الـ catch-all لازم يكون `page.tsx` ينادي `notFound()`. جربنا ده فعلياً على Next.js 16.4.6 مع Cache Components (بـ `connection()` قبل `notFound()`): `/en/nope` و`/ar/nope` رجّعوا **200** مش 404. الـ `route.ts` هو اللي بيرجّع status 404 حقيقي مع نفس محتوى `not-found.tsx`، فاتفضّل على القاعدة هنا عن قصد. أي تغيير لازم يتأكد بـ `curl -w '%{http_code}'` مش بالقراءة بس.

## الأوامر

| الأمر | الاستخدام |
|---|---|
| `npm run dev` | خادم التطوير. |
| `npm run build` | بناء الإنتاج (Cache Components). |
| `npm run start` | تشغيل النسخة المبنية. |
| `npm run lint` | ESLint (فيه تحذيرين قديمين في `exporting/.../script.js` بس). |
| `npm test` | Vitest — كل الاختبارات مرة واحدة. |
| `npm run test:watch` | Vitest في وضع المراقبة أثناء التطوير. |
| `npx tsc --noEmit` | فحص الأنواع (الأنواع بس، مش دليل على الصلاحيات). |
| `npm run verify:http` | regression للـ 404/الـ redirects/RTL ضد سيرفر شغّال (`BASE_URL=...`). |

### اختبارات التزامن على قاعدة بيانات حقيقية

الـ mocks بيثبتوا شكل الاستعلام، بس مش بيثبتوا سلوك Postgres تحت التزامن. عشان كده فيه `tests/integration/concurrency.test.ts`:

```bash
# استخدم Neon branch مستقل أو Postgres محلي — بلاش DATABASE_URL بتاع الإنتاج
TEST_DATABASE_URL=postgresql://... npm test
```

السكربت بيستبدل `DATABASE_URL` قبل ما يستورد Prisma، وبيتخطى تلقائياً لو `TEST_DATABASE_URL` مش موجود (عشان `npm test` العادي ما يلمسش قاعدة البيانات). بيختبر: تجديدين متزامنين، استهلاكين متزامنين، مكافأة قصة مرتين، وجلستين متزامنتين.

نقطة القطع: مفيش `src/`، ومفيش Repository طبقة إلا لما يكون فعلاً مطلوب. لو حصل تغيير في الهيكل، الشجرة فوق هي اللي تتحدّث أولاً.

## الصلاحيات — حدود واضحة

| المسار / الطبقة | الحارس |
|---|---|
| `(site)` | عام، مفيش جلسة مطلوبة |
| `(parent)/layout.tsx` | `requireSession(locale, ["PARENT", "ADMIN"])` — لوحة مشتركة |
| `(admin)/layout.tsx` | `requireSession(locale, ["ADMIN"])` — منفصل تماماً عن الـ parent |
| `not-found.tsx` | بره `(site)` عشان مفيش ناف في طريق مسدود |

كل Server Action بيتحقق بنفسه، والـ Layout مش مصدر ثقة:

| Action | الحماية |
|---|---|
| `registerAction` | عام بالتصميم — validation من `schemas/register.ts` |
| `addChildAction` | `requireSession(locale)` ثم `createChild(parentId: session.user.id, …)` |
| `markVideoWatched` / `completeStory` / `consumeEnergy` | `requireOwnedChild(childId, locale)` |
| `refillEnergyAction` | `requireOwnedChild(childId, locale)` |

مفيش منطق عمل جوّه `app/`: الجلسة واختيار الجزيرة اتلمّوا في `features/explorer/server/play.service.ts`، وإحصائيات ولي الأمر في `features/children/server/dashboard.service.ts`، وقراءات الإدارة في `features/admin/server/admin.service.ts`. صفحات `app/` بتعمل عرض و redirect فقط.

## حدود الـ Features

- `children`: إنشاء الأطفال وتعديل بياناتهم والتحقق من ملكيتهم.
- `explorer`: تقدّم الطفل في الجزر، الجلسات، القصص والألعاب.
- `energy`: رصيد الطاقة واستهلاكه وتجديده (حالياً 10 نجوم = طاقة، حد أقصى 3 — **مفيش بوابة دفع**).
- `auth`: التسجيل، الدخول، والصلاحيات.
- `landing`: الـ `LANDING_HTML` والناف المشترك.

القاعدة: مفيش feature يستورد تفاصيل داخلية من feature تانية. مثال مطبّق: `children` كان بيستورد `MAX_ENERGY` من `energy`؛ اتشال، والقيمة بقت `@default(3)` في `prisma/schema.prisma`. لازم تضيف بوابة دفع حقيقية؟ اعمل feature `"billing"`/`"payments"` مستقلة وخلي `energy` زي ما هي.

### قواعد الاستيراد

| من ↓ إلى ↓ | مسموح؟ |
|---|---|
| `features/A` → واجهة عامة في `features/B` (مثل `roles.ts`) | ✅ |
| `features/A` → `features/B/server/*` أو `constants.ts` | ❌ — انقل القيمة لـ Prisma/schema أو واجهة صريحة |
| Component خاص بـ feature → `components/` | ❌ — يفضل جوّه الـ feature حتى لو قابل لإعادة الاستخدام |
| Client Component → `lib/prisma` أو `server/auth/*` أو `features/*/server/*` | ❌ — كلها `import "server-only"` |
| Client Component → Server Action (`"use server"`) | ✅ — ده boundary مقصود |

كل ملفات `lib/prisma.ts`, `server/auth/*`, و`features/*/server/*` عندها `import "server-only";` عشان أي استيراد غلط من Client يفشل وقت البناء بدل ما يسرب كود السيرفر في الـ bundle. `vitest.config.ts` بيعمل alias للـ `server-only` بموديول فاضي في الاختبارات.

مفيش Repository Pattern — Prisma مباشر في الـ services.

## التوقيعات

### `lib/` — بنية فقط
| الملف | المطلوب |
|---|---|
| `prisma.ts` | يصدّر `prisma` كـ singleton من `PrismaClient`. |
| `i18n.ts` | `type Locale = "en" \| "ar"` و `isLocale(value: string): value is Locale`. |
| `seo.ts` | `buildMetadata({ locale, path, index })`. |
| `gsap.ts` | إعداد GSAP + `useGSAP` + `prefersReducedMotion`. |
| `locale-transition.ts` | `coverScreen` / `revealScreen` لانتقال اللغة. |

### `messages/` — الترجمة العامة
- `en.ts` / `ar.ts` → كائنات `en` و`ar` فيها `nav` و`home` و`getStarted` و`login` و`signup` و`create`.
- `index.ts` → يصدّر `siteCopy` و`SiteCopy`.

### `server/auth/`
- `options.ts` → `authOptions` (Credentials + JWT؛ `session.user.id` و `role` في الـ token).
- `password.ts` → `hashPassword` / `verifyPassword` بصيغة `salt:key` باستخدام `scrypt`.
- `guards.ts` → `requireSession(locale, roles?)` / `requireOwnedChild(childId, locale)`؛ بيستخدم `connection()` قبل قراءة الجلسة عشان Cache Components.

### `features/`
- `auth/server/actions.ts` → `registerAction` (boundary)؛ المنطق في `service.ts` والتحقق في `schemas/register.ts`.
- `children/server/{actions,service,dashboard.service}.ts` → `addChildAction` + `createChild` + `getDashboardData`.
- `explorer/content.ts` → `ISLAND_NAMES` / `ISLAND_ART` / `explorerContent`.
- `explorer/server/session.service.ts` → `DAILY_PLAY_LIMIT_MS` = 20 دقيقة، `COOLDOWN_MS` = 24 ساعة، `checkChildSession` و`startChildSession`.
- `explorer/server/play.service.ts` → `getPlayView`: ملكية + أهلية الجلسة + آخر تقدّم + اختيار الجزيرة.
- `explorer/server/service.ts` → `markVideoWatched` / `completeStory` / `consumeEnergy`.
- `energy/constants.ts` → `ENERGY_COST` = 10 و`MAX_ENERGY` = 3.
- `energy/server/service.ts` → `refillEnergy` بشرط تحديث نفس النص (منع الصرف المزدوج).
- `admin/server/admin.service.ts` → `getAdminOverview` (قراءات فقط).
- `landing/components/` → `SiteNav` هو الناف الوحيد في كل صفحات `(site)`؛ `LandingEnhancements` بيسبب سكرابل أزرار `.btn` بس. الناف في `styles/site-nav.css` والهوفر متطابق مع الأصلي.
- `auth/components/AuthShell.tsx` → شاشة Figma المشتركة (SiteNav + الخلفية الرملية + لوحة الجزر + الفوتر). `CreateAccount` و`LoginForm` بيرندروا الكارت بتاعهم جوّه نفس الـ shell، فاللوجن شكله زي الريجيستر بالظبط.

### Prisma
Enums: `Role` (ADMIN, PARENT)، `ChildPath` (NORMAL, SPECIAL_NEEDS). Models: `User`، `Child` (parentId, name, path, tokens، energy بـ `@default(3)`)، `IslandProgress` (unique `[childId, islandName]`)، `PlaySession` (index `[childId, startTime]`).

## القرارات المعمارية

الاختيار Hybrid Feature-Based Architecture اتقيّم 9/10 وهو المناسب للمشروع (واجهات مختلفة لولي الأمر والطفل والإدارة). القرارات اللي اتخذت:

- **`app/` للـ routing بس:** الصفحات والـ layouts معزولة عن منطق التطبيق.
- **Actions رقيقة / Services:** الـ Server Action بيستقبل الطلب ويتحقق منه، والـ service ينفّذ منطق العمل.
- **`server/auth/` مشتركة:** `guards.ts` بيجمع get-session وrequire-role مؤقتاً؛ قابل للفصل لو طُلب.
- **Zod مش مضاف:** الـ schemas دلوقتي دوال خفيفة وقابلة للاستبدال.
- **404 عن قصد:** شوف الملاحظة فوق — `route.ts` مش `page.tsx + notFound()` بسبب سلوك Cache Components.
- **مكوّنات الهبوط القديمة اتحذفت** (`IslandShowcase` / `HowItWorks` / `HelpSection` / `FaqList` / `StepsTimeline` / `HeroIslandScene` / `HeroMascot` / `HomeHero`) لأن الصفحة دلوقتي بتستخدم `LANDING_HTML` من Figma.
- **ناف واحد بس:** `SiteNav` هو الناف المرئي في الهوم والريجيستر واللوجن و`get-started`. `SiteMenuShell` ماعادش بيرندر `Navbar` القديم (اتحذف) ولا بيحجز `pt-28`؛ كل صفحة بترندر نافها بنفسها. `LandingTabs` اتحذف، `LandingEnhancements` مسؤول بس عن سكرابل أزرار `.btn`. سلوك الهوفر (سكرابل + قلب لون النص لأوركيد) متطابق مع الأصلي — مفيش تغيير في التوقيت.
- **شاشة auth واحدة:** `AuthShell` بيوحّد الـ nav/الخلفية/لوحة الجزر/الفوتر بين التسجيل والدخول؛ زر الإرسال في الاتنين هو `ScribbleFillButton` بنفس الألوان والـ `duration={0.5}`. منطق الدخول (`signIn` → `getSession` → `homeForRole`) اتخلى زي ما هو.
- **ريسبونسف الناف:** `site-nav.css` بنفس نقاط القطع بتاعة الهبوط (144px / 768–1100 / <768 / <480) مع شريط تبويبات قابل للتمرير على الموبايل، وترتيب RTL محفوظ (لوجو يمين / أكشنز شمال / تبويبات في النص).
- **Admin منفصل:** `(admin)/layout.tsx` بحارس `ADMIN` فقط، مستقل عن `(parent)/layout.tsx`.
- **Energy مش checkout:** مفيش payment gateway؛ بوابة الدفع المستقبلية تبقى feature `"billing"`/`"payments"` منفصلة.
- **مفيش استيراد عشوائي بين features:** مثال مطبّق — `children` كان بيستورد `MAX_ENERGY` من `energy`، اتشال والقيمة بقت `@default(3)` في Prisma.
- **العمليات الذرّية:** `consumeEnergy` و`refillEnergy` بالشرط جوّه `UPDATE`؛ `completeStory` بيطالب المكافأة بـ `updateMany` شرطي (مفيش reward مزدوج)؛ `startChildSession` بيقفل صف الطفل جوّه `$transaction`؛ و`registerParent` بينشئ المستخدم والطفل في transaction واحدة.

## مراحل الهجرة

- [x] **1. Auth** — `features/auth` + `server/auth`، action رقيق + service + schema + types.
- [x] **2. Children** — `features/children` (components + actions + service + schema + types).
- [x] **3. Explorer** — `features/explorer` (components + play actions/service + session.service + schema + types).
- [x] **4. Energy** — كان `checkout`، اترجّم لمفيش payment gateway.
- [x] **5. Landing + Messages** — `features/landing/components` + `messages/` + `features/explorer/content.ts`، وحذف مكوّنات الهبوط الميتة.
- [x] **6. Shared cleanup + Docs + Final verify** — حذف المجلدات الفاضية، تحديث README، فحص نهائي (tsc/lint/build + HTTP + EN/AR shell).
- [x] **7. مراجعة معمارية** — فصل Admin، ترجمة checkout، سحب المنطق من `app/`، تدقيق الـ Actions، فصل السجل التاريخي، واختبارات Vitest.
- [x] **8. تدقيق التنفيذ** — إصلاح ذرّية `completeStory`/`startChildSession`/`registerParent`، `server-only`، integration tests للتزامن، HTTP regression، وCI.

معايير الإنجاز لكل مرحلة: مفيش imports قديمة · `tsc`/`lint` نضيفين · `build` ناجح · فحص HTTP للمسارات المتأثرة · تحديث README وتبعيات الملفات.

## الاختبار

`tsc` و ESLint بيأكدوا الأنواع والشكل بس — **مش** دليل على صحة الصلاحيات أو منطق الجلسات/الطاقة. عشان كده فيه `npm test` (Vitest) بيغطي سلوكيات الأمن/المنطق بـ mocks لـ Prisma وNextAuth:

- `tests/energy.service.test.ts` — شرط الرصيد والطاقة جوّه `UPDATE` (منع الصرف المزدوج) + أخطاء النجوم/الطاقة.
- `tests/session.service.test.ts` — قفل صف الطفل + ذرّية فتح الجلسة، نافذة الـ 20 دقيقة والراحة.
- `tests/explorer.service.test.ts` — مكافأة القصة **مرة واحدة** (الاستعلام الشرطي هو الحارس)، واستهلاك الطاقة الذرّي.
- `tests/auth.service.test.ts` — المستخدم والطفل في transaction واحدة، دور `PARENT` ثابت، و`EmailTakenError`.
- `tests/guards.test.ts` — PARENT ممنوع من `/admin`، منع تعديل `childId` والوصول لطفل الغير.
- `tests/dashboard-services.test.ts` — فلتر الملكية وإجماليات ولي الأمر، وقفل قراءات الإدارة بـ `ADMIN`.
- `tests/integration/concurrency.test.ts` — 4 اختبارات على Postgres حقيقي (تتخطى لو مفيش `TEST_DATABASE_URL`).

الاختبارات دي بتكمل `npm run verify:http` (404 + redirects + RTL) والـ CI في `.github/workflows/ci.yml`؛ دول مع بعض هم الدليل، مش `tsc`/`lint` لوحدهم.

## سجل التحقق النهائي

- `npx tsc --noEmit` ✅ · `npm run lint` ✅ (تحذيرين قديمين في `exporting/`) · `npm run build` ✅ (38 صفحة، Cache Components شغال) · `npm test` ✅ (32 نجحوا / 4 integration متخطية لغياب `TEST_DATABASE_URL`) · `npm run verify:http` ✅ (كل الفحوص).
- **HTTP:** `/en`, `/ar`, `/en/login`, `/ar/login`, `/en/register`, `/ar/register`, `/en/get-started`, `/ar/get-started` → `200`؛ `/en/nope`, `/ar/nope`, `/en/nope/deep` → `404`.
- **الصلاحيات (غير مسجّل دخول):** `/en/admin`, `/ar/admin`, `/en/dashboard` → shell `200` + `NEXT_REDIRECT` إلى `/{locale}/login` (streaming redirect جوّه Suspense مع Partial Prerender)، ومفيش تسريب لبيانات الإدارة في HTML.
- **Shell:** `/en` → `lang="en" dir="ltr"`، `/ar` → `lang="ar" dir="rtl"`؛ `/ar/register` فيه الحالتين (`عادي` / `غير عادي`)؛ صفحة 404 فيها `lang`/`dir` الصح ومحتوى مُعلَّم.
- **ريسبونسف الناف** (قياس DOM عبر CDP على 320/390/768/1100/1440 لـ `/en`, `/ar`, `/en/register`, `/ar/register`): صفر overflow أفقي، صفر تداخل بين لوجو/تبويبات/أكشنز، شريط التبويبات بيتحرك على 320/390 فقط، 4 تبويبات، ترتيب RTL معكوس صح.

> كل التغييرات لسه **uncommitted** — مفيش commit ولا staging.
