# Contributing to NILING (逆龄)

Thank you for helping expand the open-source Daily Exposome & Biological Clock Atlas!

## Adding a New Exposome Factor or Offset Remedy

All 42+ environmental exposures and targeted remedies live in [`src/data/exposomeCatalog.ts`](./src/data/exposomeCatalog.ts):

1. Choose one of the three categories: `'diet'`, `'place'`, or `'interaction'`.
2. Provide bilingual labels (`label` / `labelEn`), mechanism explanations (`mechanismNote` / `mechanismNoteEn`), a peer-reviewed pathway reference (`scientificRef`), 5-axis biomarker weights (`impacts`), and bilingual NLP keywords (`keywords`).
3. Run the unit test suite and production build before opening a Pull Request:

```bash
npm test
npm run build
```
