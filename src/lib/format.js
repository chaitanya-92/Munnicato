export const clock = (n) =>
  String(Math.floor(n / 60)).padStart(2, '0') + ':' + String(n % 60).padStart(2, '0');
export const totalScore = (a) => {
  const values = Object.values(a?.scores || {}).filter((v) => typeof v === 'number');
  return values.length ? Math.round(values.reduce((x, y) => x + y, 0) / values.length) : null;
};
