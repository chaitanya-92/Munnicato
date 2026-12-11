import grammar from '../../data/cet-arcade/grammar.json';
import correction from '../../data/cet-arcade/sentence-correction.json';
import vocabulary from '../../data/cet-arcade/vocabulary.json';
import jumbles from '../../data/cet-arcade/para-jumbles.json';
import blanks from '../../data/cet-arcade/fill-in-the-blanks.json';
import {validQuestion} from './model.js';
import {examEligible} from './quality.js';
export const rawBank=[...grammar,...correction,...vocabulary,...jumbles,...blanks].filter(validQuestion);

export const bank=rawBank.filter(examEligible);
export const quarantined=rawBank.filter(q=>!examEligible(q));
