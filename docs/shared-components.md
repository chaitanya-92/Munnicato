# Shared component contract

Import individual modules to preserve route-level code splitting.

| Need | Source |
| --- | --- |
| Single-select dropdown | components/ui/SelectControl.jsx |
| Contextual actions | components/ui/ActionMenu.jsx |
| Search | components/ui/SearchField.jsx |
| Controlled input or textarea, labels, errors, character limits | components/ui/TextField.jsx |
| Label around custom controls | components/ui/FormField.jsx |
| Checkbox consent or switch | components/ui/ConsentField.jsx, ToggleField.jsx |
| Async action | components/ui/AsyncButton.jsx |
| Error and optional retry | components/ui/InlineError.jsx |
| Loading, empty and pagination | components/ui/ProductLoader.jsx, EmptyState.jsx, LoadMore.jsx |
| Actual progress and confirmed status | components/ui/ProgressIndicator.jsx, StatusMark.jsx |
| Modal and header | components/AppModal.jsx, components/ui/DialogHeader.jsx |
| Active selection animation | components/motion/PremiumMotion.jsx |
| Review media | components/RecordingMedia.jsx |
| Playback arbitration | lib/exclusivePlayback.js |
| Authenticated recording endpoints | lib/recordingEndpoints.js |
| Recording filters/tabs/stats | features/recordings/RecordingLibrary*.jsx |

Features own domain state, validation, requests and data. Shared primitives never invent progress, persist a value on hover or introduce independent media streams. Avoid a universal card abstraction with many flags. Preserve accessibility labels, keyboard behavior, scroll containment and reduced motion.

Run npm test, npm run build and npm run test:e2e. Verify recording/save/Drive flows with an approved test account before release.
