export const RepeatIcon = ({ fill, className, repeatOne = false }) => (
  <svg
    viewBox="0 0 24 24"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
  >
    <path
      d="M7 7h10v3l4-4-4-4v3H5v6h2V7Zm10 10H7v-3l-4 4 4 4v-3h12v-6h-2v4Z"
      fill={fill ?? "#FFF"}
    />
    {repeatOne ? (
      <path
        d="M12.7 15.4h-1.2V10l-1.2.4V9.3L12.4 8.6h.3v6.8Z"
        fill={fill ?? "#FFF"}
      />
    ) : null}
  </svg>
);
