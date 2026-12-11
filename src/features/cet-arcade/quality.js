// Conservative exam-format screen; not an independent difficulty or answer certification.
const lowIds=new Set(['voc-air1-b7-028','gr-air1-b5-011','gr-air1-b3-008','gr-air1-b2-031','gr-air1-b2-006','gr-air1-b4-054','gr-air1-b5-017']);
export function quarantineReason(q){
 if(q.topic==='grammar'&&/clauses and sentence completeness/i.test(q.label))return 'grammar theory rather than application';
 if(q.topic==='sentence-correction'&&/diagnostic review and speed management/i.test(q.label))return 'meta-strategy teaching item';
 if(q.topic==='vocabulary'&&/classical roots|prefixes and directional/i.test(q.label))return 'root/prefix drill pending difficulty review';
 if(lowIds.has(q.id))return 'elementary application or weak distractors';
 return null;
}
export const examEligible=q=>!quarantineReason(q);
