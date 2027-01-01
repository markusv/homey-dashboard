export const getNumericRange = (points = []) => {
  const values = points.filter(
    (value) => typeof value === "number" && !Number.isNaN(value)
  );
  if (!values.length) return null;
  return {
    min: Math.min(...values),
    max: Math.max(...values),
  };
};
