# Phase 07.6 — Initial Audit Report & Reproducible Baseline

> **Scope**: `D:\PORTFOLIO\portfolio` (audited against running Phase 07.5 production server at `http://localhost:3000`).  
> **Standalone exclusions verified untouched**: `D:\PORTFOLIO\neural-engine`, `D:\PORTFOLIO\references\stitch\code.html`.

---

## 1. Reproducible Phase 07.5 Performance Baseline (`next start`)

### Hardware Renderer (`ANGLE D3D11` — `1440×900`, 3 reproducible iterations)
- **Representative FPS**: `60` FPS (`16.67 ms` avg frame, `16.7 ms` p95 frame)
- **Max Long Task**: `485 ms` median (`489 ms` peak during run, `592 ms` prior cold init) · **Long Tasks**: `2`
- **TBT (lab interaction/blocking sum)**: `457 ms`
- **LCP (lab)**: `744 ms` · **CLS (lab)**: `0.0015`
- **DOM Node Count**: `2,649` · **WebGL Context Count**: `2` *(duplicate context probe + R3F `<Canvas>`)*
- **Network Requests**: `29` · **Initial JS Transferred**: `452.5 KB` (`Next build First Load JS: 204 kB` for `/`, `184 kB` for `/projects/[slug]`, `139 kB` for `/admin`, shared `87.7 kB`)

### Software Renderer (`SwiftShader` — `1440×900`, 2 iterations)
- **Representative FPS**: `26.4` FPS (`38.89 ms` avg frame, `66.6 ms` p95 frame)
- **Max Long Task**: `223 ms` · **Long Tasks**: `3`

### Baseline Lighthouse Scores (Chrome Headless + Hardware D3D11)
- **Homepage (`/`, Desktop)**: Performance `96` (`TBT 140 ms`, `LCP 807 ms`, `CLS 0.0017`), Accessibility `97` (`color-contrast`), Best Practices `96` (`404 /favicon.ico` console error), SEO `100`.
- **Homepage (`/`, Mobile)**: Performance `79` (`TBT 853 ms`, `LCP 1616 ms`, `CLS 0.002`), Accessibility `97`, Best Practices `96`, SEO `100`.
- **Case Study (`/projects/neural-engine`, Desktop)**: Performance `98`, Accessibility `100`, Best Practices `96` (`404 /favicon.ico`), SEO `100`.

### Chrome CDP Trace Root Cause (`baseline-trace-summary.json`)
1. **`485.8 ms` long task**: Synchronous WebGL command-buffer initialization (`GpuChannelHost::CreateViewCommandBuffer` `60.7 ms`, `GLES2::GetString` `355.4 ms`, `CommandBufferHelper::Finish` `417.9 ms`, `CheckFramebufferStatus` `34.9 ms`) triggered twice at hydration because `NeuralHero.tsx` called `canvas.getContext('webgl2')` as a probe immediately before `<Canvas>` initialized a second WebGL context (`webglContextCount: 2`).
2. **`72.8 ms` `FireAnimationFrame` task**: First-frame shader program compilation (`GLES2Implementation::GetProgramiv` `57.1 ms`).
3. **`120.8 ms` Layout task**: Initial hydration/style recalculation (`UpdateLayoutTree` `28.8 ms`, `Layout` `86.7 ms`).
4. **Initial JS payload**: `motion/react` (`43.9 KB` transferred / `134.8 KB` decoded) bundled eagerly on `/` and `/projects/[slug]` solely for simple reduced-motion queries and scroll reveals.

---

## 2. Identified Visual, Accessibility, Security & SEO Defects

1. **Sticky Header Bleed**: `SiteHeader.tsx` used `bg-bg/92 backdrop-blur-[4px]`, causing blurred shapes of underlying blue buttons/hero text to bleed through while scrolled (`baseline-sticky-header-bug.png`). Anchor targets `#skills` and `#contact` lacked `scroll-mt-20` spacing.
2. **Neural Engine Preview Coordinate Bug**: `deepLearningAdapter.ts` stores **global** neuron indices (`0..57`) on `NeuralConnection`, but `NeuralEnginePreview.tsx` divided `edge.sourceIndex`/`edge.targetIndex` directly by per-layer neuron counts AND sliced `.slice(0, 72)` unstratified — drawing only Layer 0→1 lines pointing downwards off the bottom of the SVG viewBox.
3. **Architecture Explorer Readability & Redundancy**: Desktop SVG nodes truncated titles with `…` (`FastAPI Request Ga…`), Docker container node looked visually subtle rather than a distinct host envelope, and `<640px` mobile rendered redundant button rows beneath the `role="tablist"` selector.
4. **Accessibility (`axe-core` WCAG 2.2 AA & Lighthouse)**:
   - Dark theme filled buttons (`#ffffff` text on `#3b82f6` `--color-accent`) failed `4.5:1` contrast (`3.67:1`).
   - Light theme signal cyan labels (`#0891b2` on `#faf8ff` / `#f1f3ff`) failed `4.5:1` contrast (`3.49:1` / `3.33:1`).
   - `nested-interactive` & `label-content-name-mismatch` on `TechnologyGraph.tsx`, `ArchitectureExplorer.tsx`, and `ProjectGallery.tsx` (`"Enlarge ..."` vs visible `"Inspect"`).
   - Missing `Skip to main content` link in `layout.tsx`.
5. **Security, SEO & Hygiene**:
   - Missing `/favicon.ico` / `icon.svg` causing console 404 (`Best Practices: 96`).
   - Missing `src/app/robots.ts`, `src/app/sitemap.ts`, and `noindex` on `/design-system`.
   - `layout.tsx` defaulted `metadataBase` to `'http://localhost:3000'` when `NEXT_PUBLIC_SITE_URL` was unset.
   - No HTTP security headers configured in `next.config.mjs` (`CSP`, `X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy`, `Permissions-Policy`).
   - `/api/contact` lacked explicit `Content-Type: application/json` and payload byte limit checks; `/api/admin/media` buffered `file.arrayBuffer()` before pre-checking size and lacked prefix/traversal guard on `signedPath`.
   - `ResumeManager.tsx` unpublish action cleared website links without clearly disclosing or offering one-click storage object deletion for public-bucket objects.
   - Leftover browser `debug.log` files (`D:\PORTFOLIO\debug.log`, `D:\PORTFOLIO\portfolio\debug.log`); repository is not initialized as `.git`.
