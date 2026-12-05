import useActiveLearning from './hooks/useActiveLearning.js';
import useAccountHeartbeat from './hooks/useAccountHeartbeat.js';
import SelectionDictionary from './components/workspace/SelectionDictionary.jsx';
import ProductLoader from './components/ui/ProductLoader.jsx';
import './styles/workspace-route.css';
import './styles/studio-interactions.css';
import React, { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { workspaceFamily } from './components/workspace/WorkspaceLayout.jsx';
import { WorkspaceEntrance } from './components/motion/PremiumMotion.jsx';
import AppToast from './components/AppToast.jsx';
import WorkspaceShell from './components/workspace/WorkspaceShell.jsx';
import WorkspaceRouteBoundary from './components/workspace/WorkspaceRouteBoundary.jsx';
import WorkspaceDialogs from './components/workspace/WorkspaceDialogs.jsx';
import useBrowserPreferences from './hooks/useBrowserPreferences.js';
import useLearningPreferences from './hooks/useLearningPreferences.js';
import useRecordingLibrary from './hooks/useRecordingLibrary.js';
import useRecordingCollection from './hooks/useRecordingCollection.js';
import useToastTimeout from './hooks/useToastTimeout.js';
import { AUTH_ERRORS } from './config/authErrors.js';
import { request } from './lib/api.js';
import { QuickGuideContext } from './components/ui/PageHint.jsx';
import { MobileProductOverview } from './components/MobileProductOverview.jsx';
const WorkspaceSpotlightTour = React.lazy(() => import('./components/WorkspaceSpotlightTour.jsx'));
import PrivateAccessGate from './components/PrivateAccessGate.jsx';
import SessionStartup from './components/workspace/SessionStartup.jsx';
import {sessionView} from './config/sessionView.js';

import LearningNudgeOverlay from './components/LearningNudgeOverlay.jsx';
import TooltipHelpNudge from './components/TooltipHelpNudge.jsx';
import TooltipLayer from './components/TooltipLayer.jsx';
import {parentView} from './config/workspaceSubroutes.js';
import { isView } from './config/navigation.js';
import {readTourStep,tourPath,readSettingsCategory,clearPilotHandoff} from './config/pilotHandoff.js';
import { WORKSPACE_TOUR } from './config/workspaceTour.js';
import { useUiSelector, useUiSetter } from './store/uiStore.js';

// React Bits visuals are code-split: users do not download them in regular sidebar mode.
// Learning routes are loaded only on first visit; the recording studio remains
// in the startup bundle to keep camera and microphone launch instantaneous.


import {writePracticeHandoff,consumePracticeHandoff,clearPracticeHandoff} from '../packages/contracts/src/practiceHandoff.ts';
import {useNoCapture} from './hooks/useNoCapture.js';

const noExternal=()=>null;
const hashRoute=()=>window.location.hash.slice(1);
const hashPath=route=>'#'+route;

// Inject the owned renderer and capture port instead of importing other apps.
export default function WorkspaceRuntime({
 Routes,loadRoute,prefetchRoute,PublicLanding,AdministrationRoute,
 useCapture=useNoCapture,standalone=false,pilotEnabled=false,
 externalPath=noExternal,readRoute=hashRoute,localPath=hashPath,transferPractice=false
}) {
 const initialTour=()=>pilotEnabled?readTourStep(window.location.search,readRoute()):null;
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
  const [tourOpen,setTourOpen] = useState(()=>initialTour()!==null);
  const [tourStep,setTourStep] = useState(()=>initialTour()??0);
  const [routeRecoveryVersion,setRouteRecoveryVersion]=useState(0);
  const [tourInProgress,setTourInProgress] = useState(()=>initialTour()!==null);
  const openTour=()=>{const target=WORKSPACE_TOUR[tourStep]?.route;if(target&&navigate(target,false,tourStep)===false)return;setTourInProgress(true);setTourOpen(true);};
  const finishTour=()=>{setTourOpen(false);setTourInProgress(false);setTourStep(0);dismissOverview();};
  const [overviewDismissed,setOverviewDismissed] = useState(()=>{try{return localStorage.getItem('munnicato-overview-v1')==='seen';}catch{return false;}});
  const dismissOverview = () => {setOverviewDismissed(true);try{localStorage.setItem('munnicato-overview-v1','seen');}catch{}};
  const [focusTooltipSettings, setFocusTooltipSettings] = useState(false);
  const [settingsShortcut, setSettingsShortcut] = useState(()=>{const category=pilotEnabled?readSettingsCategory(window.location.search,window.location.hash.slice(1)):null;return category?{category}:null;});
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
  } = useRecordingLibrary({ view, setError, setMessage, requireIdentity:standalone });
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
  } = useCapture({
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
  pendingRef.current = { view, phase, voiceBusy, saving, editing, cameraBusy, deleting, unsavedLearningSettings: view === 'settings' && unsavedLearningSettings, settingsSaving: learningSettingsSaving };
  const dismissToast = useCallback(() => {
    setError('');
    setMessage('');
  }, []);

  useActiveLearning(status?.connected,status?.user?.id,view,phase==='recording'||voiceBusy);
  useToastTimeout(error, message, setError, setMessage);
  const [recheckPending,setRecheckPending]=useState(false);
  const localWork=voiceBusy||saving||editing||cameraBusy||deleting||['recording','processing','review'].includes(phase);
  useAccountHeartbeat(status?.connected,status?.user?.id,()=>{
    if(standalone&&localWork){setRecheckPending(true);setError('Account access changed. Finish or discard your local work before reconnecting.');}
    else void load();
  });
  useEffect(()=>{if(recheckPending&&!localWork){setRecheckPending(false);void load();}},[recheckPending,localWork]);
  useEffect(() => {
    if (!['recording', 'processing', 'review'].includes(phase) && !voiceBusy && !saving && !editing && !(standalone&&(cameraBusy||deleting)) && !(view==='settings'&&(unsavedLearningSettings||learningSettingsSaving)))
      return;
    const preventAccidentalClose = (event) => {
      event.preventDefault();
      event.returnValue = '';
    };
    window.addEventListener('beforeunload', preventAccidentalClose);
    return () => window.removeEventListener('beforeunload', preventAccidentalClose);
  }, [phase, voiceBusy, saving, editing,view,unsavedLearningSettings,learningSettingsSaving,standalone,cameraBusy,deleting]);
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
  const navigate = (next, force = false, handoffStep = null) => {
    if(next==='topics')next='studio';
    if (!isView(next)) return false;
    if (next === view) return true;
    if(standalone&&!force&&(cameraBusy||deleting)){setError('Wait for the current operation to finish before leaving.');return false;}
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
    const domainPath=externalPath(next);
    if(domainPath){window.location.assign(tourPath(domainPath,handoffStep));return true;}
    if(view==='studio'&&next!=='studio'){setMode('free');setTopic('');setSpeakingTopic(null);}
    if(view==='voice'&&next!=='voice')setVoicePractice(null);
    setMobileNavOpen(false);
    if(next==='daily-plan'||next==='journey'||next==='overview'||next==='welcome')setTrainingReturn(false);
    else if(view==='daily-plan')setTrainingReturn(true);
    if(next==='daily-extras')setDailyLibraryEntry(null);
    setView(next);
    window.history.pushState(null, '', localPath(next));
    return true;
  };
  useEffect(() => {
    const change = () => {
      const value = readRoute();
      const next = value==='topics'?'studio':isView(value) ? value : standalone?pendingRef.current.view:'daily-plan';
      const {
        view: currentView,
        settingsSaving,
        phase: currentPhase,
        voiceBusy: currentVoiceBusy,
        saving: currentSaving,
        editing: currentEditing,
        cameraBusy: currentCameraBusy,
        deleting: currentDeleting,
        unsavedLearningSettings: currentUnsavedSettings,
      } = pendingRef.current;
      if (next === currentView) {if(value==='topics')window.history.replaceState(null,'',localPath('studio'));return;}
      const hasUnsavedVideo =
        next !== 'studio' && ['recording', 'review', 'processing'].includes(currentPhase);
      const hasUnsavedVoice = next !== currentView && currentVoiceBusy;
      if (
        ((currentUnsavedSettings || settingsSaving) && next !== 'settings') ||
        hasUnsavedVideo ||
        hasUnsavedVoice ||
        (standalone&&(currentCameraBusy||currentDeleting)) ||
        currentSaving ||
        currentEditing
      ) {
        window.history.replaceState(
          null,
          '',
          localPath(currentView),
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
      const destination=externalPath(next);if(destination){window.location.replace(destination);return;}
      if(currentView==='studio'&&next!=='studio'){setMode('free');setTopic('');setSpeakingTopic(null);}
      if(currentView==='voice'&&next!=='voice')setVoicePractice(null);
      setMobileNavOpen(false);
      if(next==='daily-extras')setDailyLibraryEntry(null);
      setView(next);
      if(value==='topics')window.history.replaceState(null,'',localPath('studio'));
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
      if (!standalone&&(!window.location.hash || window.location.hash === '#welcome')) {
        url.hash = 'daily-plan';
        setView('daily-plan');
      }
      url.searchParams.delete('auth_error');
      window.history.replaceState({}, '', url.pathname + url.search + url.hash);
    }
    if(pilotEnabled)clearPilotHandoff();
    load();
  }, []);
  const logout = async () => {
    if (['recording', 'processing', 'review'].includes(phase) || voiceBusy || saving || editing || (standalone&&(cameraBusy||deleting))) {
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
      if(transferPractice){try{clearPracticeHandoff(window.sessionStorage);}catch{}}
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
    if(transferPractice&&externalPath(target)){
      let stored=null;
      try{stored=writePracticeHandoff(window.sessionStorage,status?.user?.id,mediaType,{...exercise,mode:exercise.mode||'free'});}catch{}
      if(stored!==target){setError('Could not transfer this exercise. Keep this page open and retry.');return;}
      if(navigate(target)===false){try{clearPracticeHandoff(window.sessionStorage);}catch{}}
      return;
    }
    if (navigate(target) === false) return;
    const selectedTopic = exercise.speakingTopic || null;
    setMode(selectedTopic ? 'free' : exercise.mode || 'free');
    setTopic(selectedTopic ? '' : exercise.prompt || '');
    setSpeakingTopic(selectedTopic);
    setVoicePractice(mediaType === 'audio' ? exercise : null);
    setPracticeChoice(null);
  };
  useEffect(()=>{
    if(!transferPractice||!status?.connected||!status.user?.id||!['voice','studio'].includes(view)||externalPath(view))return;
    let exercise=null;
    try{exercise=consumePracticeHandoff(window.sessionStorage,status.user.id,view);}catch{}
    if(!exercise)return;
    const selectedTopic=exercise.speakingTopic||null;
    setMode(selectedTopic?'free':exercise.mode||'free');
    setTopic(selectedTopic?'':exercise.prompt||'');
    setSpeakingTopic(selectedTopic);
    setVoicePractice(view==='voice'?exercise:null);
  },[status?.connected,status?.user?.id,view]);
  const choosePracticeMedia = (mediaType) => {
    if (practiceChoice) launchPracticeMedia(practiceChoice, mediaType);
  };
  const { visibleCount, setVisibleCount, pageRecords, filteredRecords, todays, avg } =
    useRecordingCollection(records, view, search);
  // The public landing view is static marketing content, not the private workspace.
  // Anonymous visitors get only a marketing page at the root URL; protected
  // workspace routes still require the existing invite-only access gate.
  const practiceBlocked = view==='admin' || !status?.connected || voiceBusy || saving || cameraBusy || ['recording','processing','review'].includes(phase) || editing || deleting || mobileNavOpen || Boolean(practiceChoice || selected || pendingDelete || editingRecord);
  const accessView=sessionView({view,status,checking:sessionChecking,error:sessionError,production:import.meta.env.PROD,hasHash:standalone||Boolean(window.location.hash)});
  if(accessView==='landing')return PublicLanding?<PublicLanding status={status} navigate={navigate}/>:<PrivateAccessGate error={error} status={status} destination={view} retry={load}/>;
  if(accessView==='checking'||accessView==='unavailable')return <SessionStartup theme={theme} error={accessView==='unavailable'?sessionError:''} retry={load}/>;
  if(accessView==='signin')return <PrivateAccessGate error={error} status={status} destination={view} retry={load}/>;
  if(view==='admin'&&AdministrationRoute)return <AdministrationRoute {...{status,theme,navigate,logout,error,message,dismissToast}}/>;
  return (
    <WorkspaceShell {...{theme,motionIntensity,navigationMode,sidebarCollapsed,tooltipEnabled,view,navigate,status,logout,mobileNavOpen,setMobileNavOpen,setSidebarCollapsed}}
      onOpenSettingsCategory={category=>{if(navigate('settings')!==false)setSettingsShortcut({category});}}
      onOpenTour={openTour}
      tourDisabled={practiceBlocked||phase==='ready'}
      prefetchRoute={prefetchRoute}
      overlays={<>
      <React.Suspense fallback={null}>
        {tourOpen && !practiceBlocked && <WorkspaceSpotlightTour view={view} initialStep={tourStep} onStepChange={setTourStep} onClose={finishTour} onFinish={finishTour} loadRoute={loadRoute} onNavigate={(target,step)=>navigate(target,false,step)} onRetryRoute={()=>setRouteRecoveryVersion(n=>n+1)}/>}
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
      </>}
    >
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
            <Routes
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

    </WorkspaceShell>
  );
}
