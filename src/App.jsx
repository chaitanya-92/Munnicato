import useActiveLearning from './hooks/useActiveLearning.js';
import SelectionDictionary from './components/workspace/SelectionDictionary.jsx';
import ProductLoader from './components/ui/ProductLoader.jsx';
import './styles/workspace-route.css';
import './styles/studio-interactions.css';
import {StudioMotionProvider} from './components/motion/StudioMotionPolicy.jsx';
import {studioMotionPolicy} from './components/motion/studioMotionPolicy.js';
import React, { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { workspaceFamily } from './components/workspace/WorkspaceLayout.jsx';
import { WorkspaceEntrance } from './components/motion/PremiumMotion.jsx';
import AppToast from './components/AppToast.jsx';
import PublicLanding from './components/workspace/PublicLanding.jsx';
import WorkspaceRoutes from './components/workspace/WorkspaceRoutes.jsx';
import WorkspaceRouteBoundary from './components/workspace/WorkspaceRouteBoundary.jsx';
import WorkspaceDialogs from './components/workspace/WorkspaceDialogs.jsx';
import useBrowserPreferences from './hooks/useBrowserPreferences.js';
import useLearningPreferences from './hooks/useLearningPreferences.js';
import useRecordingLibrary from './hooks/useRecordingLibrary.js';
import useRecordingCollection from './hooks/useRecordingCollection.js';
import useVideoStudio from './hooks/useVideoStudio.js';
import useToastTimeout from './hooks/useToastTimeout.js';
import { AUTH_ERRORS } from './config/authErrors.js';
import { request } from './lib/api.js';
import Header from './components/Header.jsx';
import { QuickGuideContext } from './components/ui/PageHint.jsx';
import { MobileProductOverview } from './components/MobileProductOverview.jsx';
const WorkspaceSpotlightTour = React.lazy(() => import('./components/WorkspaceSpotlightTour.jsx'));
import Sidebar from './components/Sidebar.jsx';
import PrivateAccessGate from './components/PrivateAccessGate.jsx';
import SessionStartup from './components/workspace/SessionStartup.jsx';
import {sessionView} from './config/sessionView.js';

import LearningNudgeOverlay from './components/LearningNudgeOverlay.jsx';
import TooltipHelpNudge from './components/TooltipHelpNudge.jsx';
import TooltipLayer from './components/TooltipLayer.jsx';
import {parentView} from './config/workspaceSubroutes.js';
import { isView } from './config/navigation.js';
import { WORKSPACE_TOUR } from './config/workspaceTour.js';
import { useUiSelector, useUiSetter } from './store/uiStore.js';

// React Bits visuals are code-split: users do not download them in regular sidebar mode.
// Learning routes are loaded only on first visit; the recording studio remains
// in the startup bundle to keep camera and microphone launch instantaneous.
const AdminView = React.lazy(()=>import('./views/AdminView.jsx'));
const DockNavigation = React.lazy(() => import('./components/reactbits/DockNavigation.jsx'));

export default function App() {
  const view = useUiSelector((state) => state.view);
  const setView = useUiSetter('setView');
  const theme = useUiSelector((state) => state.theme);
  const setTheme = useUiSetter('setTheme');
  const sidebarCollapsed = useUiSelector((state) => state.sidebarCollapsed);
  const setSidebarCollapsed = useUiSetter('setSidebarCollapsed');
  const mobileNavOpen = useUiSelector((state) => state.mobileNavOpen);
  const setMobileNavOpen = useUiSetter('setMobileNavOpen');
  const navigationMode = useUiSelector((state) => state.navigationMode);
  const setNavigationMode = useUiSetter('setNavigationMode');
  const motionIntensity = useUiSelector((state) => state.motionIntensity);
  const setMotionIntensity = useUiSetter('setMotionIntensity');
  const tooltipEnabled = useUiSelector((state) => state.tooltipEnabled);
  const setTooltipEnabled = useUiSetter('setTooltipEnabled');
  const {
    tooltipDraft,
    setTooltipDraft,
    browserPrefsDirty,
    commitBrowserPrefs,
    discardBrowserPrefs,
  } = useBrowserPreferences({
    theme,
    sidebarCollapsed,
    navigationMode,
    motionIntensity,
    tooltipEnabled,
    setTheme,
    setSidebarCollapsed,
    setNavigationMode,
    setMotionIntensity,
  });
  const [quickGuideEnabled,setQuickGuideEnabled]=useState(()=>{try{return localStorage.getItem('munnicato-quick-guide')!=='off'}catch{return true}});
  function updateQuickGuide(enabled){setQuickGuideEnabled(enabled);try{localStorage.setItem('munnicato-quick-guide',enabled?'on':'off')}catch{}}
  const [tourOpen,setTourOpen] = useState(false);
  const [tourStep,setTourStep] = useState(0);
  const [routeRecoveryVersion,setRouteRecoveryVersion]=useState(0);
  const [tourInProgress,setTourInProgress] = useState(false);
  const openTour=()=>{const target=WORKSPACE_TOUR[tourStep]?.route;if(target&&navigate(target)===false)return;setTourInProgress(true);setTourOpen(true);};
  const finishTour=()=>{setTourOpen(false);setTourInProgress(false);setTourStep(0);dismissOverview();};
  const [overviewDismissed,setOverviewDismissed] = useState(()=>{try{return localStorage.getItem('munnicato-overview-v1')==='seen';}catch{return false;}});
  const dismissOverview = () => {setOverviewDismissed(true);try{localStorage.setItem('munnicato-overview-v1','seen');}catch{}};
  const [focusTooltipSettings, setFocusTooltipSettings] = useState(false);
  const [settingsShortcut, setSettingsShortcut] = useState(null);
  const [dailyLibraryEntry,setDailyLibraryEntry]=useState(null);
  const [trainingReturn,setTrainingReturn]=useState(false);
  const [practiceChoice, setPracticeChoice] = useState(null),
    [speakingTopic, setSpeakingTopic] = useState(null),
    [voicePractice, setVoicePractice] = useState(null),
    [voiceBusy, setVoiceBusy] = useState(false),
    [search, setSearch] = useState(''),
    [error, setError] = useState(''),
    [message, setMessage] = useState('');
  const {
    status,
    sessionChecking,
    sessionError,
    setStatus,
    records,
    setRecords,
    upsertRecording,
    loadingRecords,
    libraryError,
    selected,
    setSelected,
    pendingDelete,
    setPendingDelete,
    editingRecord,
    setEditingRecord,
    deleting,
    deleteError,
    setDeleteError,
    load,
    refreshRecords,
    editSavedRecording,
    saveRecordingDetails,
    remove,
    confirmDelete,
    invalidateLibrary,
  } = useRecordingLibrary({ view, setError, setMessage });
  const {
    learningSettings,
    learningDraft,
    setLearningDraft,
    nudgeSuppressed,
    setNudgeSuppressed,
    learningSettingsLoading,
    learningSettingsSaving,
    learningSettingsError,
    setLearningSettingsError,
    previewNudgeVersion,
    setPreviewNudgeVersion,
    learningPreviewSettings,
    setLearningPreviewSettings,
    saveLearningSettings,
  } = useLearningPreferences({
    status,
    tooltipDraft,
    tooltipEnabled,
    setTooltipEnabled,
    browserPrefsDirty,
    commitBrowserPrefs,
    setMessage,
  });
  const {
    aiConsent,
    setAiConsent,
    mode,
    setMode,
    topic,
    setTopic,
    duration,
    phase,
    stream,
    seconds,
    timer,
    videoBlob,
    exportKind,
    editing,
    setEditing,
    saving,
    uploadStatus,
    uploadFailure,
    cameras,
    mics,
    cameraId,
    setCameraId,
    micId,
    setMicId,
    cameraBusy,
    player,
    videoUrl,
    audioUrl,
    chosen,
    release,
    openCamera,
    finish,
    start,
    retake,
    save,
    applyVideoEdit,
  } = useVideoStudio({
    status,
    view,
    speakingTopic,
    setError,
    setMessage,
    onSaved: (saved) => {
      upsertRecording(saved);
      setSelected(saved);
      setSpeakingTopic(null);
    },
    onNavigate: (target) => navigate(target, true),
  });
  const pendingRef = useRef({ phase: 'idle', voiceBusy: false, saving: false, editing: false });
  const unsavedLearningSettings =
    JSON.stringify(learningDraft) !== JSON.stringify(learningSettings) ||
    tooltipDraft !== tooltipEnabled ||
    (view === 'settings' && browserPrefsDirty);
  pendingRef.current = { view, phase, voiceBusy, saving, editing, unsavedLearningSettings: view === 'settings' && unsavedLearningSettings, settingsSaving: learningSettingsSaving };
  const dismissToast = useCallback(() => {
    setError('');
    setMessage('');
  }, []);

  useActiveLearning(status?.connected,status?.user?.id,view,phase==='recording'||voiceBusy);
  useToastTimeout(error, message, setError, setMessage);
  useEffect(()=>{
    if(!status?.connected)return;
    let alive=true,inFlight=false,last=0;
    const heartbeat=async()=>{
      if(!alive||inFlight||document.visibilityState!=='visible'||Date.now()-last<4*60*1000)return;
      last=Date.now();inFlight=true;
      try{await request('/api/activity',{method:'POST'});}catch(cause){if(alive&&(cause.httpStatus===401||cause.httpStatus===403))void load();}finally{inFlight=false;}
    };
    const interval=window.setInterval(heartbeat,5*60*1000);
    document.addEventListener('visibilitychange',heartbeat);
    return()=>{alive=false;window.clearInterval(interval);document.removeEventListener('visibilitychange',heartbeat);};
  },[status?.connected,status?.user?.id]);
  useEffect(() => {
    if (!['recording', 'processing', 'review'].includes(phase) && !voiceBusy && !saving && !editing)
      return;
    const preventAccidentalClose = (event) => {
      event.preventDefault();
      event.returnValue = '';
    };
    window.addEventListener('beforeunload', preventAccidentalClose);
    return () => window.removeEventListener('beforeunload', preventAccidentalClose);
  }, [phase, voiceBusy, saving, editing]);
  // Route changes reset content only, including sibling learning modules.
  // The sidebar retains its own scroll position and existing selection animation.
  useLayoutEffect(()=>{
    const main=document.getElementById('home');
    if(main)main.scrollTop=0;
    window.scrollTo({top:0,left:0,behavior:'instant'});
  },[view]);
  useEffect(()=>{
    const previous=window.history.scrollRestoration;
    window.history.scrollRestoration='manual';
    return()=>{window.history.scrollRestoration=previous;};
  },[]);
  const navigate = (next, force = false) => {
    if(next==='topics')next='studio';
    if (!isView(next)) return false;
    if (next === view) return true;
    if (!force && view === 'settings' && (unsavedLearningSettings || learningSettingsSaving)) {
      setError('Save or discard your settings changes before leaving Settings.');
      return false;
    }
    if (
      !force &&
      ((next !== 'studio' &&
        (phase === 'recording' || phase === 'review' || phase === 'processing')) ||
        (voiceBusy && next !== view) ||
        saving ||
        editing)
    ) {
      setError('Finish, save or discard your recording before navigating.');
      return false;
    }
    if (next !== 'studio') {
      release();
    }
    if(view==='studio'&&next!=='studio'){setMode('free');setTopic('');setSpeakingTopic(null);}
    if(view==='voice'&&next!=='voice')setVoicePractice(null);
    setMobileNavOpen(false);
    if(next==='daily-plan'||next==='journey'||next==='overview'||next==='welcome')setTrainingReturn(false);
    else if(view==='daily-plan')setTrainingReturn(true);
    if(next==='daily-extras')setDailyLibraryEntry(null);
    setView(next);
    window.history.pushState(null, '', '#' + next);
    return true;
  };
  useEffect(() => {
    const change = () => {
      const value = window.location.hash.slice(1);
      const next = value==='topics'?'studio':isView(value) ? value : 'daily-plan';
      const {
        view: currentView,
        settingsSaving,
        phase: currentPhase,
        voiceBusy: currentVoiceBusy,
        saving: currentSaving,
        editing: currentEditing,
        unsavedLearningSettings: currentUnsavedSettings,
      } = pendingRef.current;
      if (next === currentView) {if(value==='topics')window.history.replaceState(null,'','#studio');return;}
      const hasUnsavedVideo =
        next !== 'studio' && ['recording', 'review', 'processing'].includes(currentPhase);
      const hasUnsavedVoice = next !== currentView && currentVoiceBusy;
      if (
        ((currentUnsavedSettings || settingsSaving) && next !== 'settings') ||
        hasUnsavedVideo ||
        hasUnsavedVoice ||
        currentSaving ||
        currentEditing
      ) {
        window.history.replaceState(
          null,
          '',
          '#' + currentView,
        );
        setError(
          currentUnsavedSettings || settingsSaving
            ? 'Save or discard settings changes before navigating.'
            : 'Save or discard your current recording before switching views.',
        );
        return;
      }
      if (next !== 'studio') {
        release();
      }
      if(currentView==='studio'&&next!=='studio'){setMode('free');setTopic('');setSpeakingTopic(null);}
      if(currentView==='voice'&&next!=='voice')setVoicePractice(null);
      setMobileNavOpen(false);
      if(next==='daily-extras')setDailyLibraryEntry(null);
      setView(next);
      if(value==='topics')window.history.replaceState(null,'','#studio');
    };
    window.addEventListener('hashchange', change);
    window.addEventListener('popstate', change);
    return () => {
      window.removeEventListener('hashchange', change);
      window.removeEventListener('popstate', change);
    };
  }, []);
  useEffect(() => {
    const url = new URL(window.location.href);
    if(url.hash==='#topics'){url.hash='studio';window.history.replaceState(null,'',url);}
    const code = url.searchParams.get('auth_error');
    if (code) {
      setError(AUTH_ERRORS[code] || 'Sign-in failed. Please retry.');
      if (!window.location.hash || window.location.hash === '#welcome') {
        url.hash = 'daily-plan';
        setView('daily-plan');
      }
      url.searchParams.delete('auth_error');
      window.history.replaceState({}, '', url.pathname + url.search + url.hash);
    }
    load();
  }, []);
  const logout = async () => {
    if (['recording', 'processing', 'review'].includes(phase) || voiceBusy || saving || editing) {
      setError('Save or discard your recording before signing out.');
      return;
    }
    if (view === 'settings' && (unsavedLearningSettings || learningSettingsSaving)) {
      setError('Save or discard your settings before signing out.');
      return;
    }
    try {
      await request('/api/logout', { method: 'POST' });
      setStatus((current) => ({ ...current, connected: false, user: null }));
      invalidateLibrary();
      release();
      window.location.replace('/#welcome');
      window.location.reload();
    } catch (cause) {
      setError('Sign out failed: ' + cause.message);
    }
  };
  const launchPracticeMedia = (exercise, mediaType) => {
    if (!exercise) return;
    const target = mediaType === 'audio' ? 'voice' : 'studio';
    if (navigate(target) === false) return;
    const selectedTopic = exercise.speakingTopic || null;
    setMode(selectedTopic ? 'free' : exercise.mode || 'free');
    setTopic(selectedTopic ? '' : exercise.prompt || '');
    setSpeakingTopic(selectedTopic);
    setVoicePractice(mediaType === 'audio' ? exercise : null);
    setPracticeChoice(null);
  };
  const choosePracticeMedia = (mediaType) => {
    if (practiceChoice) launchPracticeMedia(practiceChoice, mediaType);
  };
  const { visibleCount, setVisibleCount, pageRecords, filteredRecords, todays, avg } =
    useRecordingCollection(records, view, search);
  // The public landing view is static marketing content, not the private workspace.
  // Anonymous visitors get only a marketing page at the root URL; protected
  // workspace routes still require the existing invite-only access gate.
  const practiceBlocked = view==='admin' || !status?.connected || voiceBusy || saving || cameraBusy || ['recording','processing','review'].includes(phase) || editing || deleting || mobileNavOpen || Boolean(practiceChoice || selected || pendingDelete || editingRecord);
  const accessView=sessionView({view,status,checking:sessionChecking,error:sessionError,production:import.meta.env.PROD,hasHash:Boolean(window.location.hash)});
  if(accessView==='landing')return <PublicLanding status={status} navigate={navigate}/>;
  if(accessView==='checking'||accessView==='unavailable')return <SessionStartup theme={theme} error={accessView==='unavailable'?sessionError:''} retry={load}/>;
  if(accessView==='signin')return <PrivateAccessGate error={error} status={status} destination={view} retry={load}/>;
  if(view==='admin') return <div data-theme={theme}><React.Suspense fallback={<ProductLoader label="Preparing administration"/>}>{status?.admin===true?<><AdminView onExit={()=>navigate('studio')} onLogout={logout}/><AppToast error={error} message={message} onDismiss={dismissToast}/></>:<main className="p-6 max-w-lg mx-auto"><h1 className="text-xl font-semibold">Administrator access required</h1><p className="my-3">This area is available only to authorized administrators.</p><button className="btn btn-primary" onClick={()=>navigate('studio')}>Back to workspace</button><a className="btn btn-ghost" href="/auth/google?next=admin">Sign in with another account</a></main>}</React.Suspense></div>;
  return (
    <StudioMotionProvider intensity={motionIntensity}>
    <div
      data-theme={theme}
      data-studio-motion={motionIntensity===0?'off':'on'}
      style={studioMotionPolicy(motionIntensity).css}
      className={
        'workspace-shell min-h-screen' +
        (navigationMode === 'dock' ? ' shell-dock' : sidebarCollapsed ? ' shell-collapsed' : '')
      }
      data-tooltips={tooltipEnabled ? 'on' : 'off'}
    >
      <Header
        onOpenSettingsCategory={(category) => { if (navigate('settings') !== false) setSettingsShortcut({category}); }}
        status={status}
        onOpenTour={openTour}
        tourDisabled={practiceBlocked || phase==='ready'}
        logout={logout}
        navigate={navigate}
        openSidebar={() => setMobileNavOpen(true)}
        collapsed={sidebarCollapsed}
        toggleCollapsed={() => setSidebarCollapsed((previous) => !previous)}
        navigationMode={navigationMode}
        view={view}
      />
      <Sidebar
        view={view}
        navigate={navigate}
        collapsed={sidebarCollapsed}
        mobileOpen={mobileNavOpen}
        setMobileOpen={setMobileNavOpen}
      />
      {navigationMode === 'dock' && (
        <React.Suspense fallback={null}>
          <DockNavigation
            view={view}
            navigate={navigate}
            intensity={motionIntensity}
            showLabels={tooltipEnabled}
          />
        </React.Suspense>
      )}
      <main id="home" className="min-w-0 flex-1 px-4 pb-6 sm:px-5 lg:px-6 xl:px-8">
        {tourInProgress && !tourOpen && !practiceBlocked && <div className="workspace-tour-resume"><span>Continue exploring Munnicato</span><button type="button" className="btn btn-outline btn-sm" onClick={openTour}>Resume guide</button><button type="button" className="btn btn-ghost btn-sm" onClick={finishTour}>End guide</button></div>}
        {['studio','daily-plan'].includes(view) && !overviewDismissed && !tourInProgress && !practiceBlocked && phase==='idle' && <MobileProductOverview onTour={openTour} onDismiss={dismissOverview}/>}
        {libraryError && ['recordings', 'audio-recordings'].includes(view) && (
          <div className="alert alert-warning library-warning mt-4" role="alert">
            <span>{libraryError}</span>
            <button type="button" className="btn btn-outline btn-sm" onClick={refreshRecords}>
              Retry
            </button>
          </div>
        )}
        <WorkspaceRouteBoundary route={view} recoveryVersion={routeRecoveryVersion} onBack={()=>navigate('daily-plan')}>
        <React.Suspense
          key={parentView(view)}
          fallback={
            <ProductLoader label="Preparing this workspace" />
          }
        >
          <WorkspaceEntrance
            key={parentView(view)}
            className="workspace-page-frame" data-workspace-route={view} data-layout-family={workspaceFamily(parentView(view))}
            intensity={motionIntensity}
            disabled={tourOpen || practiceBlocked || ['studio','voice','pronunciation','recordings','audio-recordings'].includes(parentView(view))}
          >
            <QuickGuideContext.Provider value={{enabled:quickGuideEnabled,onSettings:()=>{if(navigate("settings")!==false)setSettingsShortcut({category:"practice"});}}}>
            {trainingReturn&&!['daily-plan','journey','overview','welcome'].includes(view)&&!practiceBlocked&&<div className="muni-training-return"><button className="btn btn-outline btn-sm" onClick={()=>navigate('daily-plan')}>← Return to today's practice</button></div>}
            <WorkspaceRoutes
              navigation={{ view, navigate, logout, dailyLibraryEntry, openLearningLibrary:kind=>{if(navigate('daily-extras')!==false)setDailyLibraryEntry(kind);} }}
              session={{
                status,
                voicePractice,
                setVoiceBusy,
                setSpeakingTopic,
                setStudioTopic: picked=>{setMode('free');setTopic('');setSpeakingTopic(picked);},
                setVoicePractice,
                setPracticeChoice,
                launchPracticeMedia,
              }}
              studio={{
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
              }}
              preferences={{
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
              }}
              library={{
                records,
                setRecords: upsertRecording,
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
              }}
            />
            </QuickGuideContext.Provider>
          </WorkspaceEntrance>
        </React.Suspense>
        </WorkspaceRouteBoundary>
      </main>
      <React.Suspense fallback={null}>
        {tourOpen && !practiceBlocked && <WorkspaceSpotlightTour view={view} initialStep={tourStep} onStepChange={setTourStep} onClose={finishTour} onFinish={finishTour} onNavigate={target=>navigate(target)} onRetryRoute={()=>setRouteRecoveryVersion(n=>n+1)}/>}
      </React.Suspense>
      <TooltipHelpNudge
        enabled={tooltipEnabled && !tourOpen && !practiceBlocked}
        onOpenSettings={() => {
          const result = navigate('settings');
          if (result !== false) setFocusTooltipSettings(true);
        }}
      />
      <LearningNudgeOverlay
        settings={{ ...learningSettings, enabled: learningSettings.enabled && !nudgeSuppressed }}
        paused={
          !status?.connected ||
          parentView(view) === 'pronunciation' ||
          learningSettingsLoading ||
          Boolean(
            tourOpen || practiceChoice ||
            selected ||
            pendingDelete ||
            editingRecord ||
            editing ||
            mobileNavOpen,
          ) ||
          (learningSettings.pauseDuringRecording &&
            (voiceBusy || saving || ['recording', 'processing', 'review'].includes(phase)))
        }
        previewVersion={previewNudgeVersion}
        previewSettings={learningPreviewSettings}
        onDisable={() => {
          setNudgeSuppressed(true);
          setLearningDraft((current) => ({ ...current, enabled: false }));
          setMessage(
            'Learning pop-ups paused. Save your preference in Settings to turn them off permanently.',
          );
          navigate('settings');
        }}
        onOpenSettings={() => navigate('settings')}
        onOpenLearning={(target) => navigate(target)}
      />
      <AppToast error={error} message={message} onDismiss={dismissToast} />
      {tooltipEnabled && <TooltipLayer />}
      <SelectionDictionary route={view} enabled={Boolean(status?.connected)&&!tourOpen&&!practiceBlocked&&!['growth-journal','settings','feedback','recordings','audio-recordings','admin','insights'].includes(parentView(view))}/>
      <WorkspaceDialogs
        {...{
          practiceChoice,
          setPracticeChoice,
          choosePracticeMedia,
          editing,
          videoBlob,
          seconds,
          setEditing,
          applyVideoEdit,
          selected,
          setSelected,
          upsertRecording,
          confirmDelete,
          editSavedRecording,
          editingRecord,
          setEditingRecord,
          saveRecordingDetails,
          pendingDelete,
          setPendingDelete,
          setDeleteError,
          remove,
          deleting,
          deleteError,
        }}
      />
    </div>
    </StudioMotionProvider>
  );
}
