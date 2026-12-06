# JEE Desk — Main 2027

A small, dependency-free study dashboard built from the chapter and planning trackers in the `JEE Main 2027` Obsidian vault.

## Open it

Open `index.html` in a browser, or from this folder run:

```sh
python -m http.server 8000
```

Then visit `http://localhost:8000`.

## Deploy to GitHub Pages

The included GitHub Actions workflow publishes the site from the repository root whenever a commit is pushed to `main`. Create a GitHub repository, push these files to its `main` branch, then in the repository go to **Settings → Pages** and select **GitHub Actions** as the build and deployment source. The Actions run will provide the public site URL.

## What it includes

- Chapter status tracking for all 93 chapters listed in the subject trackers
- Daily task planning, PYQ session logging, and mock test results
- JEE Main and board exam countdowns using dates recorded in the vault dashboard
- Local browser storage and a JSON export of personal progress
- Chapter note links that try to open the corresponding note in Obsidian

Personal progress is stored in the browser on this device. The chapter names, historical question counts, and priority labels were copied from the vault's Physics, Chemistry, and Mathematics trackers; historical counts are shown as reference data, not predictions.
