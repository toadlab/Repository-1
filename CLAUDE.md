# Notes for Claude

- **Grandma's care list has two live versions, and every change goes to both.** They share one file, `grandma-care/index.html`:
  1. the website, at `/grandma-care/` (GitHub Pages, deploys from `main`; data in Firestore under `careLists/{code}`)
  2. the Claude artifact https://claude.ai/artifact/38VcgkTxxM6jbdV4ckY3KC (data in the artifact's database)

  After changing the file, publish it to the artifact and get it to `main` for the website. Keep saved data loading in both. If the stored fields change, update `grandma-care/firestore.rules` and tell the user to paste the new block into the Firebase console.
