export type PracticeLevel='A1'|'A2'|'B1'|'B2'|'C1'|'C2';
export type PracticeTask='vocabulary'|'expressions'|'grammar'|'questions'|'articulation'|'listening'|'guided'|'record'|'review';
export type ReviewStage='listen'|'muted'|'full';
export interface ReviewEntry {at:string;note:string}
export interface RecordingMetadata {id:string;kind:'audio'|'video';title:string;duration:number;createdAt:string;mime:string;size?:number;recovered?:boolean;review?:Partial<Record<ReviewStage,ReviewEntry>>}
export interface Recording extends RecordingMetadata {blob?:Blob}
export interface DailyProfile {level:PracticeLevel;minutes:45|60|90}
export interface PracticeEvidence {submitted?:boolean;ratings?:Record<string,'again'|'remembered'>;examples?:Record<string,string>;answers?:Record<string,number>;reviewed?:Record<string,boolean>|boolean;responses?:Record<string,string>;recordingId?:string;duration?:number;reflection?:string}
