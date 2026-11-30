# Shared component system

Use the existing components before building new feature-local controls.

| Need | Source |
| --- | --- |
| Controlled searchable text | components/ui/SearchField.jsx |
| Select / dropdown | components/ui/SelectControl.jsx |
| Contextual menu | components/ui/ActionMenu.jsx |
| Form field layout | components/ui/FormField.jsx |
| Toggle and optional consent | components/ui/ToggleField.jsx, ConsentField.jsx |
| Pending action | components/ui/AsyncButton.jsx |
| Loading | components/ui/ProductLoader.jsx, components/RecordingsSkeleton.jsx |
| Empty / error | components/ui/EmptyState.jsx, InlineError.jsx |
| Dialog / header | components/AppModal.jsx, components/ui/DialogHeader.jsx |
| Pagination | components/ui/LoadMore.jsx |
| Sliding selection | components/motion/PremiumMotion.jsx |
| Recording navigation, search, sort, refresh, stats | features/recordings/RecordingLibrary*.jsx |

Keep UI primitives controlled; callers own API operations, error handling, permissions and persistence. Do not put feature-specific upload logic into general buttons or dialogs. Use named imports directly, not a global barrel that eagerly loads unrelated media components. Shared visual tokens live in shared-controls.css and shared-motion.css. Page-specific composition stays within views/features. Compatibility exports can delegate to the canonical component until all legacy imports are removed.

Media capture preserves separate stream owners and format preferences. mediaTracks.js provides only shared operations, not a second recorder or stream. Use RECORDING_PAGE_SIZE for recording library pagination.

Validation: npm test, npm run build, npm run test:e2e. Browser tests should cover keyboard, reduced motion, narrow viewports, recording permission, review/edit/delete, and real persistence where configured.

## Shared panel layout and headings

Use `Panel`, `PanelRow` and `PanelLabel` in components/ui/Panel.jsx for contained surfaces, headers, detail/action rows and footers. They inherit responsive spacing tokens from design-tokens.css. Use `SectionHeading` for heading structure and Heading for workspace titles. Landing SectionIntro delegates to the same primitive. DemoPanelHeader composes the shared row and label to identify illustrative visuals. The speaking workflow, transformation, skills panel, demo headers, recording libraries and dialog chrome consume these components; feature-specific canvas geometry and playback remain local. Use inset={false} only when the parent already supplies padding. Avoid blanket overrides that remove inset or border from all panels.

## Workspace content conventions

Use WorkspaceLayout.jsx for new page compositions and migrate existing feature headers incrementally. The existing workspace-page-frame owns route identity and layout family; do not change sidebar, top bar, dock or shell geometry. Use the semantic typography and radius tokens in design-tokens.css. Keep media capture and playback mounted; do not wrap them in keyed MotionContent or animate their dimensions. WorkspaceEntrance is for parent-route changes only, respects motion intensity and reduced motion, and is disabled on media routes. WORKSPACE_MOTION defines shared content timing; existing navigation springs are unchanged. WorkspaceProgress is an opt-in transform-based progress primitive. PageHint is the contextual bottom-right guide; Video Studio deliberately has no introductory guide. Do not add duplicate guidance.

Validation status: incremental migration, not a completed redesign. Verify all desktop/mobile routes, media states, navigation geometry and screenshots before release. Existing unit failures must be investigated rather than suppressed.
