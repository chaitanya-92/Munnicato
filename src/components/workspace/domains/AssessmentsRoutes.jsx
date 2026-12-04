import React from 'react';
import {parentView,selectionFor} from '../../../config/workspaceSubroutes.js';
import {DailyPracticeView,LearningJourneyView,CoachView,QuestionsView} from '../../../config/domain-loaders/assessments.js';
export default function AssessmentsRoutes({navigation,session,studio,preferences,library}){
  const {view:route,navigate,dailyLibraryEntry,openLearningLibrary}=navigation;
  const view=parentView(route),selection=selectionFor(route);
  const {status, setVoiceBusy, setPracticeChoice, launchPracticeMedia} = session;

  const {records, setSelected, refreshRecords, loadingRecords, libraryError} = library;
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
