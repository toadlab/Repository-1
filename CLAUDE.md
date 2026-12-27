# Notes for Claude

- **Grandma's care list** runs only as a Claude artifact: https://claude.ai/artifact/38VcgkTxxM6jbdV4ckY3KC, published from `grandma-care/index.html`. After changing that file, publish it to the artifact. Keep saved data loading.
- **Care Plan iPhone widget** is a separate artifact: https://claude.ai/artifact/R8hLMRjArxkbgGtXa2pQQX, source in `grandma-care-widget/` (change it with the iphone-widget-builder skill). It shows only what is planned and must never say something was done or missed. The scheduled task "Widget: Care Plan" copies the list into its `data.json` each night, so a change to the care list's `sections` or `items` fields must be made in that task too. Never commit `data.json`: it holds private care items.
