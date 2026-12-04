import React from 'react';
import {parentView,selectionFor} from '../../../config/workspaceSubroutes.js';
import {EnglishAcademyView,ReferencesView,TelephoneConversationsView,SpeakingInspirationsView,CommunicationAcademyView,VocabularyView,GrammarView} from '../../../config/workspaceRoutes.js';
export default function LearningRoutes({navigation,session,studio,preferences,library}){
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
      {['reading-academy','grammar-lessons'].includes(view)&&<EnglishAcademyView key={view} view={view} navigate={navigate}/>}
      {view==='references'&&<ReferencesView/>}
      {view==='telephonic-conversations'&&<TelephoneConversationsView key={status?.user?.id||'guest'} connected={status?.connected} navigate={navigate} onPracticeMedia={launchPracticeMedia}/>}
      {view==='inspirations'&&<SpeakingInspirationsView key={status?.user?.id||'guest'} userId={status?.user?.id||'guest'} connected={status?.connected} onPracticeMedia={launchPracticeMedia} navigate={navigate}/>}
      {['body-language','presentations','listening','conversation-practice'].includes(view)&&<CommunicationAcademyView key={view+':'+(status?.user?.id||'guest')} view={view} connected={status?.connected} onPractice={setPracticeChoice} onVideoPractice={exercise=>launchPracticeMedia(exercise,'video')} navigate={navigate}/>}
      {view === 'vocabulary' && (
        <VocabularyView routeSelection={selection} onRouteChange={navigate} key={status?.user?.id || 'guest'} connected={status?.connected} onPractice={setPracticeChoice} onOpenPlan={()=>navigate('daily-extras')} />
      )}
      {view === 'grammar' && <GrammarView routeSelection={selection} onRouteChange={navigate} key={status?.user?.id || 'guest'} connected={status?.connected} onPractice={setPracticeChoice} onOpenPlan={()=>navigate('daily-extras')}/>}
  </>;
}
