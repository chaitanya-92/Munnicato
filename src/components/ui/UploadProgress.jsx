import React from 'react';
import {CloudUpload,CheckCircle2} from 'lucide-react';
import {formatUploadBytes,uploadStatus} from '../../lib/uploadProgress.js';
import '../../styles/upload-progress.css';

export default function UploadProgress({state}){
 if(!state)return null;
 const transferring=state.stage==='uploading';
 const determinate=transferring&&Number.isFinite(state.percent);
 const complete=state.stage==='complete';
 const driveConfirmed=['finalizing','feedback','complete'].includes(state.stage);
 const description=transferring
  ? state.destination==='server'?'Sending the file to the application server. Drive saving follows.':'Transferring the original recording directly to your Google Drive.'
  : state.stage==='confirming'?'File transfer finished. Waiting for Google Drive to confirm receipt.'
  : state.stage==='feedback'?'Drive confirmed the file. Generating the required transcript, saving it to your practice history, then preparing text-based feedback.'
  : state.stage==='finalizing'?'Drive confirmed the file. Completing the recording library entry.'
  : state.stage==='server-processing'?'Browser transfer finished. Waiting for the server to save the recording and finish processing.'
  : complete?'Your recording is saved.':'Keep this page open while the upload is prepared.';
 return <section className="muni-upload-progress" aria-label="Recording upload" aria-busy={!complete}>
  <div className="muni-upload-heading"><span className="muni-upload-icon" key={complete?'complete':'pending'}>{complete?<CheckCircle2 size={19}/>:<CloudUpload size={19}/>}</span><div><strong role="status"><span key={state.stage} className="muni-upload-stage">{uploadStatus(state)}</span></strong><small>{description}</small></div>{determinate&&<strong className="muni-upload-percent" aria-hidden="true">{state.percent}%</strong>}</div>
  <progress className="muni-upload-track" max={100} {...(determinate?{value:state.percent}:complete?{value:100}:{})} aria-label={transferring?'Recording transfer progress':'Recording save progress'}/>
  {transferring&&Number.isFinite(state.total)&&<div className="muni-upload-bytes"><span>{formatUploadBytes(state.loaded)} of {formatUploadBytes(state.total)}</span><span>{state.destination==='drive'?'To Google Drive':'To server'}</span></div>}
  {driveConfirmed&&!complete&&<div className="muni-upload-bytes"><span>File transfer confirmed</span><span>Finalizing…</span></div>}
 </section>;
}
