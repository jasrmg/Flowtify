"use client";
// shows a corner ribbon with the environment name when the server reports one

import { useEffect, useState } from "react";
import "./EnvironmentRibbon.css";

export default function EnvironmentRibbon() {
  const [label, setLabel] = useState(null);

  useEffect(() => {
    let active = true;
    fetch("/api/environment", { cache: "no-store" })
      .then((res) => (res.ok ? res.json() : { label: null }))
      .then((data) => {
        if (active) setLabel(data.label);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  if (!label) return null;

  const tone = label.startsWith("PR") ? "pr" : label.toLowerCase();

  return (
    <div id="env-ribbon" className="env-ribbon" data-environment={label}>
      <span className={`env-ribbon-label env-ribbon-${tone}`}>
        {label}
      </span>
    </div>
  );
}
