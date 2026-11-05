import React from "react";
import Icon from "./Icon.jsx";

export default function Logo({ light = false }) {
  return (
    <span className={`logo-lockup ${light ? "light" : ""}`}>
      <span className="logo-mark">
        <Icon name="wallet" size={22} strokeWidth={2.2} />
      </span>
      <span>
        Budget<span className="brand-accent">Buddy</span>
      </span>
    </span>
  );
}
