import {parentView,selectionFor} from '../../config/workspaceSubroutes.js';
import {learningWorkspaceFor} from '../../config/navigation.js';
import {AnimatedTabs} from '../motion/PremiumMotion.jsx';
import React, { useSyncExternalStore } from 'react';
import {
  EnglishAcademyView,
  PlaygroundView,
  PlaygroundActivityView,
  OverviewView,
  ReferencesView,
  GrowthJournalView,
  TelephoneConversationsView,
  SpeakingInspirationsView,
  StudioView,
  DailyPracticeView,
  LearningJourneyView,
  CommunicationAcademyView,
  VoiceRecorderView,
  InsightsView,
  RecordingsView,
  VocabularyView,
  GrammarView,
  FeedbackView,
  SettingsView,
  CoachView,
  PronunciationView,
  QuestionsView,
} from '../../config/workspaceRoutes.js';

function LiveStudio({ timer, seconds, phase, ...props }) {
  const elapsed = useSyncExternalStore(timer.subscribe, timer.getSnapshot, timer.getSnapshot);
  return (
    <StudioView {...props} phase={phase} seconds={phase === 'recording' ? elapsed : seconds} />
  );
}
export default function WorkspaceRoutes({ navigation, session, studio, preferences, library }) {
  const { view:route, navigate, logout, dailyLibraryEntry, openLearningLibrary } = navigation;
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
  const family=learningWorkspaceFor(route);
  const selectedTab=family?.tabs.find(([id])=>id===route)?.[0] || (route.startsWith('speech-')?'speech-training':view);
  return (
    <>
      {family&&<nav aria-label={family.label} className="muni-learning-workspace-tabs" style={{marginBottom:16,minWidth:0}}><AnimatedTabs namespace={'learning-'+family.id} className="recording-library-tabbar" itemClassName="recording-library-tab" ariaLabel={family.label+' sections'} items={family.tabs.map(([value,label])=>({value,label}))} value={selectedTab} onChange={navigate} rounded={false}/></nav>}
      {view==='playground'&&<PlaygroundView key={status?.user?.id||'guest'} view={route} category={selection.category||'all'} navigate={navigate} connected={status?.connected} onPendingChange={setVoiceBusy}/>}
      {['leaderboards','activity-insights'].includes(view)&&<PlaygroundActivityView key={view+':'+(status?.user?.id||'guest')} leaderboard={view==='leaderboards'} navigate={navigate} connected={status?.connected}/>}
      {['reading-academy','grammar-lessons'].includes(view)&&<EnglishAcademyView key={view} view={view} navigate={navigate}/>}
      {view==='references'&&<ReferencesView/>}
      {view==='growth-journal'&&<GrowthJournalView key={status?.user?.id||'guest'} connected={status?.connected} navigate={navigate}/>}
      {view==='telephonic-conversations'&&<TelephoneConversationsView key={status?.user?.id||'guest'} connected={status?.connected} navigate={navigate} onPracticeMedia={launchPracticeMedia}/>}
      {view==='overview'&&<OverviewView key={status?.user?.id||'guest'} userId={status?.user?.id||'guest'} connected={status?.connected} records={records} loadingRecords={loadingRecords} libraryError={libraryError} refreshRecords={refreshRecords} navigate={navigate}/>}
      {view==='inspirations'&&<SpeakingInspirationsView key={status?.user?.id||'guest'} userId={status?.user?.id||'guest'} connected={status?.connected} onPracticeMedia={launchPracticeMedia} navigate={navigate}/>}
      {['journey','daily-plan'].includes(view)&&<LearningJourneyView mode={view==='journey'?'plan':'daily'} key={status?.user?.id||'guest'} connected={status?.connected} records={records} recordsLoading={loadingRecords} refreshRecords={refreshRecords} onPendingChange={setVoiceBusy} onReview={setSelected} onPractice={(exercise,media='video')=>launchPracticeMedia(exercise,media)} navigate={navigate}/>}
      {['body-language','presentations','listening','conversation-practice','vocal-delivery'].includes(view)&&<CommunicationAcademyView key={view+':'+(status?.user?.id||'guest')} view={view} connected={status?.connected} onPractice={setPracticeChoice} onVideoPractice={exercise=>launchPracticeMedia(exercise,'video')} navigate={navigate}/>}
      {view === 'daily-extras' && <DailyPracticeView key={status?.user?.id || 'guest'} connected={status?.connected} records={records} loadingRecords={loadingRecords} libraryError={libraryError} refreshRecords={refreshRecords} initialKind={dailyLibraryEntry} navigate={navigate} onPractice={setPracticeChoice}/>}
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
        <PronunciationView
          routeSelection={selection} onRouteChange={navigate}
          connected={status?.connected}
          userId={status?.user?.id || 'guest'}
          onPracticeMedia={launchPracticeMedia}
        />
      )}
      {view === 'vocabulary' && (
        <VocabularyView routeSelection={selection} onRouteChange={navigate} key={status?.user?.id || 'guest'} connected={status?.connected} onPractice={setPracticeChoice} onOpenPlan={()=>navigate('daily-extras')} />
      )}
      {view === 'feedback' && <FeedbackView key={status?.user?.id || 'guest'} connected={status?.connected}/>}
      {view === 'grammar' && <GrammarView routeSelection={selection} onRouteChange={navigate} key={status?.user?.id || 'guest'} connected={status?.connected} onPractice={setPracticeChoice} onOpenPlan={()=>navigate('daily-extras')}/>}
      {view === 'questions' && (
        <QuestionsView
          onOpenLibrary={()=>openLearningLibrary('questions')}
          connected={status?.connected}
          userId={status?.user?.id || 'guest'}
          onPractice={setPracticeChoice}
          onPracticeMedia={launchPracticeMedia}
        />
      )}
      {view === 'insights' && (
        <InsightsView records={records} todays={todays} avg={avg} loading={loadingRecords} onPractice={setPracticeChoice} />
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
    </>
  );
}
