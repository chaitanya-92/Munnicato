import React from 'react';
import {parentView,selectionFor} from '../../../config/workspaceSubroutes.js';
import {OverviewView,GrowthJournalView,InsightsView,FeedbackView,SettingsView} from '../../../config/workspaceRoutes.js';
export default function CoreRoutes({navigation,session,studio,preferences,library}){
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
      {view==='growth-journal'&&<GrowthJournalView key={status?.user?.id||'guest'} connected={status?.connected} navigate={navigate}/>}
      {view==='overview'&&<OverviewView key={status?.user?.id||'guest'} userId={status?.user?.id||'guest'} connected={status?.connected} records={records} loadingRecords={loadingRecords} libraryError={libraryError} refreshRecords={refreshRecords} navigate={navigate}/>}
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
          quickGuideEnabled={quickGuideEnabled}
          onQuickGuideChange={updateQuickGuide}
          settingsShortcut={settingsShortcut}
          onSettingsShortcutHandled={()=>setSettingsShortcut(null)}
          focusTooltips={focusTooltipSettings}
          onTooltipSectionFocused={() => setFocusTooltipSettings(false)}
          onChange={(changes) => setLearningDraft((current) => ({ ...current, ...changes }))}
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
          onSignOut={logout} onOpenGrowth={()=>navigate('growth-journal')}
        />
      )}
      {view === 'feedback' && <FeedbackView key={status?.user?.id || 'guest'} connected={status?.connected}/>}
      {view === 'insights' && (
        <InsightsView records={records} todays={todays} avg={avg} loading={loadingRecords} onPractice={setPracticeChoice} />
      )}
  </>;
}
