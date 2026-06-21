# Question Bank Management

Small static app to manage a question bank (HTML/CSS/JS).

Quick test

1. Open `index.html` in a browser.
2. Add questions and verify dashboard counts update.
3. Use the search box (debounced) and Export CSV.

Deployment (GitHub Pages)

- Create a GitHub repo and push this folder.
- In the repo settings -> Pages, select `main` (or `master`) branch and `/` root as source.
- Save — the site will be available at `https://<your-username>.github.io/<repo>` shortly.

Notes

- Data is stored in `localStorage` under the key `questions`.
- The app uses client-side rendering and is safe to host on static hosts (GitHub Pages, Netlify, Vercel).
 - The app supports importing questions from a CSV file. CSV headers should include columns like `Subject`, `Difficulty`, `Question`, `OptionA`, `OptionB`, `OptionC`, `OptionD`, `Answer` (headers are case-insensitive).
