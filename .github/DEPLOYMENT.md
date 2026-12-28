# Deployment Guide — GitHub Pages (VitePress + pnpm)

This document describes how to verify builds locally and deploy the bilingual **Operating Systems Documentation** site to **GitHub Pages** automatically via GitHub Actions.

---

## 1. Prerequisites

- **Node.js:** `>= 20.0.0` (recommended: Node 22 LTS or Node 24)
- **Package Manager:** **`pnpm`** only (`pnpm@12.31.0`, managed via Corepack or standalone install)
- **Repository:** `https://github.com/fkhrl-docs/docs-sistem-operasi-its`

---

## 2. VitePress `base` URL Configuration

In `docs/.vitepress/config.mts`, the `base` path is configured for a **GitHub Pages Project Site**:

```ts
base: '/docs-sistem-operasi-its/'
```

- **Live Project Site URL:** `https://fkhrl-docs.github.io/docs-sistem-operasi-its/`
- **Bahasa Indonesia (default locale):** `https://fkhrl-docs.github.io/docs-sistem-operasi-its/`
- **English locale:** `https://fkhrl-docs.github.io/docs-sistem-operasi-its/en/`

> **Using a Custom Domain?**
> If you later attach a custom domain (e.g., `os.example.com`) via a `docs/public/CNAME` file, update `base` in `docs/.vitepress/config.mts` to `'/'`.

---

## 3. Enabling GitHub Pages (One-Time Setup)

1. Open the repository on GitHub: `fkhrl-docs/docs-sistem-operasi-its`.
2. Navigate to **Settings → Pages**.
3. Under **Build and deployment → Source**, select **GitHub Actions** (do **not** select "Deploy from a branch").
4. Save if prompted.

---

## 4. Automated CI/CD Pipeline (`.github/workflows/deploy.yml`)

Every push to the `main` branch (or manual trigger via **Actions → Deploy VitePress Site to GitHub Pages → Run workflow**) runs:

1. `actions/checkout@v4` with `fetch-depth: 0` (required for VitePress `lastUpdated` timestamps).
2. `pnpm/action-setup@v4` (reads `packageManager` from `package.json`).
3. `actions/setup-node@v4` with Node 22 and `cache: pnpm`.
4. `pnpm install --frozen-lockfile`.
5. `pnpm docs:build` → outputs static bundle into `docs/.vitepress/dist`.
6. `actions/upload-pages-artifact@v3` & `actions/deploy-pages@v4`.

---

## 5. Local Verification Before Deploying

Run all checks locally using `pnpm`:

```bash
# Install exact locked dependencies
pnpm install --frozen-lockfile

# Start interactive local dev server
pnpm docs:dev

# Run production static build (verifies dead links & assets)
pnpm docs:build

# Preview the production dist bundle locally
pnpm docs:preview
```

---

## 6. Merging Chained Feature Branches (`01` → `28`)

Because the documentation is organized into 28 atomic stacked branches (`feat/01-init-pnpm` through `chore/28-build-audit`):

- **Option A — Sequential PRs into `main`:** Open and merge PRs in numerical order (`01` → `main`, `02` → `main`, ..., `28` → `main`). Because each branch builds cleanly on top of the previous one, every merge is conflict-free.
- **Option B — Chained PRs (`02` → `01`, etc.):** Set each PR's base branch to the preceding branch to inspect strictly atomic per-branch diffs before merging the chain into `main`.

---

## 7. Troubleshooting

| Issue | Root Cause | Resolution |
| :--- | :--- | :--- |
| **404 on CSS/JS or images after deploy** | Mismatched `base` path or raw HTML `<img>` without base prefix | Ensure `base: '/docs-sistem-operasi-its/'` matches the repo name and use Markdown image syntax `![alt](/images/...)` |
| **Pages workflow fails with permission error** | Repository Pages not configured for GitHub Actions | Go to **Settings → Pages** and switch Source to **GitHub Actions** |
| **`ERR_PNPM_IGNORED_BUILDS` on `esbuild`** | pnpm v10+/v12 build-script policy | Ensure `pnpm-workspace.yaml` with `allowBuilds: { esbuild: true }` is committed |
| **Dead link build failure** | Broken internal relative/absolute link in Markdown | Check the failing file and path printed by `pnpm docs:build` |

---

## Ringkasan Panduan Deployment (Bahasa Indonesia)

1. Buka **Settings → Pages** di repositori GitHub, lalu pilih **Source: GitHub Actions**.
2. Merge rangkaian branch `01`–`28` ke branch `main`.
3. Workflow `.github/workflows/deploy.yml` akan otomatis menjalankan `pnpm install --frozen-lockfile` dan `pnpm docs:build`, lalu memublikasikan `docs/.vitepress/dist` ke `https://fkhrl-docs.github.io/docs-sistem-operasi-its/`.
