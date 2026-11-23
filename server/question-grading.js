/** Only explicitly sourced, user-imported verified grammar answers can be checked.
 * Text-only communication exercises never imply voice, pronunciation, or
 * confidence assessment. All other content returns an ungraded attempt. */
export function gradeVerifiedQuestion(question, response) {
  const hasReference = Boolean(
    question?.keyVerified &&
    question?.verificationSource &&
    typeof question?.answerKey === 'string' &&
    question.answerKey.trim(),
  );
  if (!hasReference || !['fill-blank', 'multiple-choice'].includes(question?.type)) {
    return { correctness: null, referenceAnswer: null, explanation: null };
  }
  const normalize = (value) =>
    String(value ?? '')
      .normalize('NFKC')
      .trim()
      .replace(/\s+/g, ' ')
      .toLocaleLowerCase();
  return {
    correctness: normalize(response) === normalize(question.answerKey),
    referenceAnswer: question.answerKey,
    explanation: typeof question.explanation === 'string' ? question.explanation : null,
    verificationSource: question.verificationSource,
  };
}
