import React from 'react';
import {RefreshCw,WifiOff} from 'lucide-react';
import ProductLoader from '../ui/ProductLoader.jsx';
import {Panel} from '../ui/Panel.jsx';
import AsyncButton from '../ui/AsyncButton.jsx';
import SectionHeading from '../ui/SectionHeading.jsx';
import '../../styles/session-startup.css';

export default function SessionStartup({theme,error,retry}){
 return <div data-theme={theme} className="session-startup">
  {error?<main className="session-recovery"><Panel className="session-recovery-panel">
   <span className="session-recovery-icon"><WifiOff size={24}/></span>
   <SectionHeading level="h1" title="Unable to connect" description="Your session could not be verified. Retry the connection to continue securely."/>
   <p role="alert" className="text-xs text-base-content/70">{error}</p>
   <AsyncButton className="btn btn-primary w-full" icon={RefreshCw} onClick={retry}>Retry connection</AsyncButton>
   <a className="btn btn-outline w-full" href="/speak">Practise speaking without signing in</a>
   <a className="link text-xs" href="/#welcome">Back to home</a>
  </Panel></main>:<ProductLoader variant="screen" label="Preparing your workspace"/>}
 </div>;
}
