# Rep & Rest

A phone-friendly workout dashboard with a built-in timer, checklists, a workout calendar, and current and best streaks. Monday is the light session; Tuesday has the full routine. Sunday rest does not break the streak.

## Deploy to GitHub Pages

1. Create a public GitHub repository named `rep-and-rest` and initialize it with a README.
2. In your repository, select **Add file → Upload files**. Upload `index.html`, `style.css`, and `app.js` to the main file list, not the ZIP or a nested folder. Commit to `main`.
3. Go to **Settings → Pages**. Set **Source** to **Deploy from a branch**, pick **main** and **/(root)**, and click **Save**.
4. Once deployment finishes, visit **Settings → Pages** again and open **Visit site**. The project URL is typically `https://YOUR-USERNAME.github.io/rep-and-rest/`.
5. Open that link in Safari or Chrome on your phone. No GitHub or ChatGPT sign-in is needed to use the deployed page.

[Official GitHub Pages instructions](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site)

## Use the dashboard

Tap **Start workout** on a scheduled day to start the warm-up timer. Use the presets or a custom timer as needed. The streaks automatically calculated and marked done. You can just view your streakk and monitor the progress

Your log is stored locally in the browser. Nothing in the log is posted to GitHub. This GitHub Pages URL starts with an empty log because it is separate from the private ChatGPT Site and other browsers. Don’t upload personal workout exports to the public repository.

## Source files

- `index.html`: dashboard layout
- `style.css`: responsive design
- `app.js`: routine, timer, logging, and streak calculations

No dependencies, API keys, server, or build command are required.
