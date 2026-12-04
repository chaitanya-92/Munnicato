import React, {useSyncExternalStore} from 'react';
import {parentView,selectionFor} from '../../../config/workspaceSubroutes.js';
import {StudioView,VoiceRecorderView,RecordingsView,PronunciationView,CommunicationAcademyView} from '../../../config/workspaceRoutes.js';
function LiveStudio({ timer, seconds, phase, ...props }) {
  const elapsed = useSyncExternalStore(timer.subscribe, timer.getSnapshot, timer.getSnapshot);
  return (
    <StudioView {...props} phase={phase} seconds={phase === 'recording' ? elapsed : seconds} />
  );
}
export default function StudioRoutes({navigation,session,studio,preferences,library}){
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
      {view === 'studio' && (
        <LiveStudio
          timer={timer}
          onChooseQuestion={q => setPracticeChoice({ mode: 'impromptu', label: q.title, prompt: q.text })}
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
          onTopicChange={setStudioTopic}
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
          uploadStatus={uploadStatus}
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
          aiConfigured={status?.aiConfigured}
          practice={voicePractice}
          onTopicChange={picked=>setVoicePractice(picked?{mode:'free',speakingTopic:picked,label:picked.title}:null)}
          onPendingChange={setVoiceBusy}
          onSaved={(recording) => {
            setRecords(recording);
            setMessage('Voice recording saved to Google Drive.');
            setSelected(recording);
            setSpeakingTopic(null);
            setVoicePractice(null);
            navigate('audio-recordings', true);
          }}
        />
      )}
      {view === 'pronunciation' && (
        <PronunciationView
          routeSelection={selection} onRouteChange={navigate}
          connected={status?.connected}
          userId={status?.user?.id || 'guest'}
          onPracticeMedia={launchPracticeMedia}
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
      {view==='vocal-delivery'&&<CommunicationAcademyView key={view+':'+(status?.user?.id||'guest')} view={view} connected={status?.connected} onPractice={setPracticeChoice} onVideoPractice={exercise=>launchPracticeMedia(exercise,'video')} navigate={navigate}/>}
  </>;
}
