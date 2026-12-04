import React from 'react';
import {parentView,selectionFor} from '../../../config/workspaceSubroutes.js';
import {DailyPracticeView,LearningJourneyView,CoachView,QuestionsView} from '../../../config/workspaceRoutes.js';
export default function AssessmentsRoutes({navigation,session,studio,preferences,library}){
  const {view:route,navigate,logout,dailyLibraryEntry,openLearningLibrary}=navigation;
  const view=parentView(route),selection=selectionFor(route);
  const {
    status,
    voicePractice,
    setVoiceBusy,
    setSpeakingTopic,
    setStudioTopic,
    setVoicePractice,
    setPracticeChoice,
    launchPracticeMedia,
  } = session;
  const {
    cameraBusy,
    error,
    chosen,
    topic,
    speakingTopic,
    phase,
    videoBlob,
    videoUrl,
    audioUrl,
    exportKind,
    stream,
    player,
    seconds,
    timer,
    duration,
    openCamera,
    start,
    release,
    finish,
    retake,
    saving,
    uploadStatus,
    save,
    uploadFailure,
    setEditing,
    aiConsent,
    setAiConsent,
    cameraId,
    setCameraId,
    cameras,
    micId,
    setMicId,
    mics,
  } = studio;
  const {
    learningDraft,
    learningSettings,
    learningSettingsLoading,
    learningSettingsSaving,
    learningSettingsError,
    sidebarCollapsed,
    setSidebarCollapsed,
    navigationMode,
    setNavigationMode,
    motionIntensity,
    setMotionIntensity,
    theme,
    setTheme,
    tooltipDraft,
    tooltipEnabled,
    browserPrefsDirty,
    setTooltipDraft,
    quickGuideEnabled,
    updateQuickGuide,
    settingsShortcut,
    setSettingsShortcut,
    focusTooltipSettings,
    setFocusTooltipSettings,
    setLearningDraft,
    saveLearningSettings,
    discardBrowserPrefs,
    setLearningSettingsError,
    setLearningPreviewSettings,
    setPreviewNudgeVersion,
  } = preferences;
  const {
    records,
    setRecords,
    setMessage,
    setSelected,
    selected,
    todays,
    avg,
    pageRecords,
    filteredRecords,
    search,
    setSearch,
    visibleCount,
    setVisibleCount,
    refreshRecords,
    loadingRecords,
    libraryError,
    editSavedRecording,
    confirmDelete,
  } = library;
  return <>
      {['journey','daily-plan'].includes(view)&&<LearningJourneyView mode={view==='journey'?'plan':'daily'} key={status?.user?.id||'guest'} connected={status?.connected} records={records} recordsLoading={loadingRecords} refreshRecords={refreshRecords} onPendingChange={setVoiceBusy} onReview={setSelected} onPractice={(exercise,media='video')=>launchPracticeMedia(exercise,media)} navigate={navigate}/>}
      {view === 'daily-extras' && <DailyPracticeView key={status?.user?.id || 'guest'} connected={status?.connected} records={records} loadingRecords={loadingRecords} libraryError={libraryError} refreshRecords={refreshRecords} initialKind={dailyLibraryEntry} navigate={navigate} onPractice={setPracticeChoice}/>}
      {view === 'coach' && (
        <CoachView
          records={records}
          connected={status?.connected}
          onReview={(record) => setSelected(record)}
          onPractice={setPracticeChoice}
          onPracticeMedia={launchPracticeMedia}
        />
      )}
      {view === 'questions' && (
        <QuestionsView
          onOpenLibrary={()=>openLearningLibrary('questions')}
          connected={status?.connected}
          userId={status?.user?.id || 'guest'}
          onPractice={setPracticeChoice}
          onPracticeMedia={launchPracticeMedia}
        />
      )}
  </>;
}
