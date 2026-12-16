# Git fork and starter branches

## GitHub fork

Created on 16 Dec 2026 under the authenticated account `qawitherev`:

**<https://github.com/qawitherev/jeketi-rhythm-test>**

The fork keeps the upstream repository's original `main` branch untouched at
`7083a2ce51b0fcfa0d1465d741e9a786a0a4cb9c` (the public v1.0 source snapshot).
It is a public fork of
<https://github.com/bayunuratmaja13/jeketi-rhythm-test>.

A separate branch holds the runnable, locally hardened starter:

**<https://github.com/qawitherev/jeketi-rhythm-test/tree/local-starter>**

That branch starts from one standalone baseline commit
`92126be6039e27f73888dcfb61be4bbadaba43d8` (the following commits only add
these setup notes) — it does not share Git ancestry with upstream `main`.
This was deliberate: it versions the complete working snapshot in one
reviewable baseline instead of replaying the original repository's large
history. Use the original `main` branch when you want upstream history; use
`local-starter` when you want this runnable version.

## Local repository

The workspace root is now a Git repository:

- current branch: `local-starter` (tracks `origin/local-starter`);
- `origin` → `https://github.com/qawitherev/jeketi-rhythm-test.git`;
- `upstream` → `https://github.com/bayunuratmaja13/jeketi-rhythm-test.git`;
- initial commit: `92126be6039e27f73888dcfb61be4bbadaba43d8`;
- annotated tag: `v1.0-local`;
- 825 tracked files, about 509 MiB in the working tree.

Tracked: the runnable `app/`, the zero-dependency server, tests, docs, tools,
the original live capture (`research/live/site`), the asset manifests, the
recovered recorder, and the REA evidence.

Ignored: `.npm-cache/`, `artifacts/`, the temporary upstream-history clone
`research/creator-repo-history/`, and REA setup logs. Those stay on disk but are
not committed. The 82 MB `research/rea-analysis.json` is tracked for
reproducibility; GitHub warns that it is above the recommended 50 MB file size
(it is well below the 100 MB hard limit).

## Start your own version

```bash
cd /Users/abdulqawi/Documents/jeketi-rythm-rea
git switch -c my-version
# edit files under app/
npm start
npm run verify
npm run test:e2e
git add -A
git commit -m "Describe your change"
git push -u origin my-version
```

`app/` is the working copy. `research/live/site/` is kept as the untouched
reference capture; rebuild `app/` from it deterministically with
`npm run build:app` after editing the capture or the builder. If you only edit
`app/`, don't run that builder command or it will overwrite your changes.

The original repository has no license file. Public visibility and a GitHub
fork do not grant redistribution rights for its code, music or artwork. This is
a personal fork/starter; check permissions before publishing a derivative
version.
