import React from "react";
import classNames from "classnames";

export const Skeleton = ({ className }) => (
  <span
    className={classNames("andre-skeleton", className)}
    aria-hidden="true"
  />
);
