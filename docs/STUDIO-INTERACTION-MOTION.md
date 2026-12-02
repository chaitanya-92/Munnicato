# Studio interaction motion system
## Intent
A consistent light, compact, responsive training experience. Motion conveys state changes, not decoration. Use existing Motion and CSS; no new packages or animation engine.

## Component contract
| Surface | Interaction | Implementation |
|---|---|---|
| Shared navigation tabs and list rows | Moving hover and selected surfaces; keyboard focus | Existing SlidingIndicator / MovingHoverSurface, shared policy |
| Dropdowns, multi-select, menus | Fade open, moving option hover, selected state | SelectControl, ActionMenu, portal policy |
| Buttons, fields, toggles, form inputs | Brief color/border response, subtle button press | Scoped studio-interactions.css |
| Vocabulary, Word Combinations, Expression Library, Phrase Alternatives, Grammar | Selected lesson fade, recall reveal, visible corrected answer | LessonBrowser, VocabularyView, GrammarView |
| Daily Practice, Learning Journey, Extra Practice | Task transitions, lesson-page fade, compact counters | DailyLessonCards, existing keyed task panels, WorkspaceCount |
| Listening, Body Language, Presentation, Conversation Practice, Vocal Delivery | Selected lesson reveal, feedback, intentional motion examples | CommunicationAcademyView, MovementGuide |
| Sound Academy, Mouth Gym, Speech Training Lab | Sound-title change, mouth-shape morph, stage and passage transitions | MouthGuide, PracticeSession, SoundLesson, SpeechTraining |
| Questions and Coach | Shared-card focus and stage transitions, feedback | QuestionFocusWorkspace, QuestionsView, CoachView |
| Video and Voice Recorder | Topic change; immediate capture controls; actual upload stage/progress | StudioPracticeControls, UploadProgress |
| Video and Audio Recordings | Existing library transitions, immediate player controls | RecordingsView, shared controls |
| Overview and Insights | Real count changes, chart selection and metric fade | WorkspaceCount, OverviewView, PerformanceChart |
| Settings and Feedback | Category reveal, switch response, actual save acknowledgement | SettingsView, FeedbackView, AsyncButton |
| References and Inspirations | Stable selection rails, selected content reveal | ReferencesView, existing keyed inspiration detail |
| Dialogs, guides, notices, errors | Brief entrance, no animated height, no lingering menu hitboxes | AppModal, PageHint, TemporaryNotice, IntroStepper, shared CSS |

## Timing
90ms press, 140ms hover, 150ms popup fade, 180ms content/feedback, 200ms dialog, 220ms progress. Shared selection uses the existing low-bounce spring. Existing motion intensity controls duration and can disable the newly covered effects. OS reduced motion is respected. Educational body-motion illustrations start on explicit Play; no simulated recording or progress.
No motion on live previews, waveform, timer digits, seek or recording controls. Do not animate entire long lists or mount multiple copies of the same media. CSS is scoped to workspace content and portalled controls, not landing or sidebar geometry.

## Evidence
- https://web.dev/articles/animations-guide
- https://motion.dev/docs/react-motion-config
- https://www.w3.org/WAI/WCAG22/Understanding/animation-from-interactions

## Verification
Run unit tests, production build, targeted studio-interactions and workspace-moving-tabs Playwright specs, then full suite. Check desktop/mobile geometry, keyboard focus, reduced motion, playback and recording. Previous main unit and build checks passed, but the browser suite failed; do not infer browser verification from compilation.
