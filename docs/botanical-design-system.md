# Botanical design system

The existing DaisyUI theme IDs are unchanged. Light: Botanical Sage & Porcelain. Dark: Midnight Botanical. The shared palette is defined in src/styles.css; semantic surface, typography, media and focus tokens live in src/styles/design-tokens.css.

Use --muni-page, --muni-surface, --muni-surface-secondary, --muni-elevated, --muni-text, --muni-muted, --muni-muted-on-tint, --muni-accent, --muni-on-accent, --muni-selected and --muni-border instead of literal brand colors. Preserve distinct red recording/danger states and fixed dark media canvas tokens when content requires them. Use Manrope for interface text and Geist Mono for timecodes. Both load with font-display swap and system fallbacks. Public theme preference is independently stored; workspace preference uses the original key.

Run npm test, npm run build and npm run test:e2e. Check all pages, portals, focus, reduced motion, long labels and real media capture/review in both themes before release.
