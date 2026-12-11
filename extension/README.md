# Rec'd Club Companion — Chrome Extension

> **Complete Documentation**: Please read [EXTENSION_TECH_AND_DESIGN.md](../EXTENSION_TECH_AND_DESIGN.md) for full Product specifications, Design tokens, UX rules, and Chrome MV3 architectural constraints.

## Quick Reference & MV3 Rule

> [!CAUTION]
> **NO IMPORTS IN CONTENT SCRIPT**:
> Files in `src/content/` must remain **100% self-contained**. Never import anything from `src/lib/` or `src/popup/`. Chrome MV3 content scripts run as classic scripts — any code-split `import` statements will crash the script instantly on all websites.

## Useful Commands

```bash
# Build for production
npm run build

# Verify content.js has zero imports
node -e "const fs = require('fs'); const ok = !/import\s+[\s\S]*?from/.test(fs.readFileSync('dist/content.js', 'utf8')); console.log('Zero imports check:', ok ? 'PASSED ✅' : 'FAILED ❌'); if(!ok) process.exit(1);"

# Package extension zip for Chrome Web Store
npm run package
```
