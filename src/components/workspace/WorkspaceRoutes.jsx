import React from 'react';
import StudioView from '../../views/StudioView.jsx';
import InsightsView from '../../views/InsightsView.jsx';
import RecordingsView from '../../views/RecordingsView.jsx';
import VoiceRecorderView from '../../views/VoiceRecorderView.jsx';
import VocabularyView from '../../views/VocabularyView.jsx';
import SettingsView from '../../views/SettingsView.jsx';
const CoachView = React.lazy(() => import('../../views/CoachView.jsx'));
const PronunciationView = React.lazy(() => import('../../views/PronunciationView.jsx'));
const QuestionsView = React.lazy(() => import('../../views/QuestionsView.jsx'));
const SpeakingTopicsView = React.lazy(() => import('../../views/SpeakingTopicsView.jsx'));
export default function WorkspaceRoutes({ navigation, session, studio, preferences, library }) {
  const { view, navigate, logout } = navigation;
  const { status, voicePractice, setVoiceBusy, setSpeakingTopic, setVoicePractice, setPracticeChoice, launchPracticeMedia } = session;
  const { cameraBusy, error, chosen, topic, speakingTopic, phase, videoBlob, videoUrl, audioUrl, exportKind, stream, player, seconds, duration, openCamera, start, release, finish, retake, saving, save, uploadFailure, setEditing, aiConsent, setAiConsent, cameraId, setCameraId, cameras, micId, setMicId, mics } = studio;
  const { learningDraft, learningSettings, learningSettingsLoading, learningSettingsSaving, learningSettingsError, sidebarCollapsed, setSidebarCollapsed, navigationMode, setNavigationMode, motionIntensity, setMotionIntensity, theme, setTheme, tooltipDraft, tooltipEnabled, browserPrefsDirty, setTooltipDraft, focusTooltipSettings, setFocusTooltipSettings, setLearningDraft, saveLearningSettings, discardBrowserPrefs, setLearningSettingsError, setLearningPreviewSettings, setPreviewNudgeVersion } = preferences;
  const { records, setRecords, setMessage, setSelected, selected, todays, avg, pageRecords, filteredRecords, search, setSearch, visibleCount, setVisibleCount, refreshRecords, loadingRecords, editSavedRecording, confirmDelete } = library;
  return <>
              {view === 'studio' && (
                <StudioView
                  status={status}
                  cameraBusy={cameraBusy}
                  cameraError={
                    /camera|microphone|permission|recording failed|unable to start recording|video frames/i.test(
                      error,
                    )
                      ? error
                      : ''
                  }
                  practiceMode={chosen}
                  topic={topic}
                  speakingTopic={speakingTopic}
                  phase={phase}
                  videoBlob={videoBlob}
                  videoUrl={videoUrl}
                  audioUrl={audioUrl}
                  exportKind={exportKind}
                  stream={stream}
                  player={player}
                  seconds={seconds}
                  duration={duration}
                  openCamera={openCamera}
                  start={start}
                  release={release}
                  finish={finish}
                  retake={retake}
                  saving={saving}
                  save={save}
                  uploadFailure={uploadFailure}
                  edit={() => setEditing(true)}
                  aiConsent={aiConsent}
                  setAiConsent={setAiConsent}
                  cameraId={cameraId}
                  setCameraId={setCameraId}
                  cameras={cameras}
                  micId={micId}
                  setMicId={setMicId}
                  mics={mics}
                />
              )}
              {view === 'voice' && (
                <VoiceRecorderView
                  connected={status?.connected}
                  practice={voicePractice}
                  onPendingChange={setVoiceBusy}
                  onSaved={(recording) => {
                    setRecords((old) => [recording, ...old]);
                    setMessage('Voice recording saved to Google Drive.');
                    setSelected(recording);
                    setSpeakingTopic(null);
                    setVoicePractice(null);
                    navigate('audio-recordings', true);
                  }}
                />
              )}
              {view === 'topics' && (
                <SpeakingTopicsView
                  userId={status?.user?.id || 'guest'}
                  onPractice={(picked) =>
                    setPracticeChoice({ mode: 'free', speakingTopic: picked, label: picked.title })
                  }
                />
              )}
              {view === 'settings' && (
                <SettingsView
                  settings={learningDraft}
                  savedSettings={learningSettings}
                  loading={learningSettingsLoading}
                  saving={learningSettingsSaving}
                  error={learningSettingsError}
                  status={status}
                  sidebarCollapsed={sidebarCollapsed}
                  onSidebarCollapsed={setSidebarCollapsed}
                  navigationMode={navigationMode}
                  onNavigationModeChange={setNavigationMode}
                  motionIntensity={motionIntensity}
                  onMotionIntensityChange={setMotionIntensity}
                  theme={theme}
                  onThemeChange={setTheme}
                  tooltipEnabled={tooltipDraft}
                  savedTooltipEnabled={tooltipEnabled}
                  browserPrefsDirty={browserPrefsDirty}
                  onTooltipChange={setTooltipDraft}
                  focusTooltips={focusTooltipSettings}
                  onTooltipSectionFocused={() => setFocusTooltipSettings(false)}
                  onChange={(changes) =>
                    setLearningDraft((current) => ({ ...current, ...changes }))
                  }
                  onSave={() => saveLearningSettings(learningDraft)}
                  onDiscard={() => {
                    setLearningDraft({ ...learningSettings });
                    setTooltipDraft(tooltipEnabled);
                    discardBrowserPrefs();
                    setLearningSettingsError('');
                  }}
                  onPreview={(draft) => {
                    setLearningPreviewSettings({ ...draft });
                    setPreviewNudgeVersion((value) => value + 1);
                  }}
                  onSignOut={logout}
                />
              )}
              {view === 'coach' && (
                <CoachView
                  records={records}
                  connected={status?.connected}
                  onReview={(record) => setSelected(record)}
                  onPractice={setPracticeChoice}
                  onPracticeMedia={launchPracticeMedia}
                />
              )}
              {view === 'pronunciation' && (
                <PronunciationView userId={status?.user?.id || 'guest'} onPracticeMedia={launchPracticeMedia} />
              )}
              {view === 'vocabulary' && (
                <VocabularyView connected={status?.connected} onPractice={setPracticeChoice} />
              )}
              {view === 'questions' && (
                <QuestionsView
                  connected={status?.connected}
                  userId={status?.user?.id || 'guest'}
                  onPractice={setPracticeChoice}
                  onPracticeMedia={launchPracticeMedia}
                />
              )}
              {view === 'insights' && (
                <InsightsView
                  records={records}
                  todays={todays}
                  avg={avg}
                  onPractice={setPracticeChoice}
                />
              )}
              {['recordings', 'audio-recordings'].includes(view) && (
                <RecordingsView
                  mediaType={view === 'audio-recordings' ? 'audio' : 'video'}
                  records={pageRecords}
                  filteredRecords={filteredRecords}
                  search={search}
                  setSearch={setSearch}
                  visibleCount={visibleCount}
                  setVisibleCount={setVisibleCount}
                  status={status}
                  load={refreshRecords}
                  loadingRecords={loadingRecords}
                  setSelected={setSelected}
                  activeReviewId={selected?.id}
                  navigate={navigate}
                  onCreate={() => {
                    if (view === 'audio-recordings') {
                      setVoicePractice(null);
                      setSpeakingTopic(null);
                      navigate('voice');
                    } else {
                      setPracticeChoice({ mode: 'free', prompt: '' });
                    }
                  }}
                  onEdit={editSavedRecording}
                  onDelete={confirmDelete}
                />
              )}
  </>;
}
