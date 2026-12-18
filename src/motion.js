export const clamp = (value, min = 0, max = 1) => Math.min(max, Math.max(min, value));

export const smooth = (value) => {
  const t = clamp(value);
  return t * t * t * (t * (t * 6 - 15) + 10);
};
