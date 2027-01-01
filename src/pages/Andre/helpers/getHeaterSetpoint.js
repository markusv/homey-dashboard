export const getHeaterSetpoint = (target, indoor) => {
  if (typeof target === "number") return target;
  if (typeof indoor === "number") return Math.round(indoor * 2) / 2;
  return 20;
};
