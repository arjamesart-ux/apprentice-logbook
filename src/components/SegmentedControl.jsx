import React from "react";

const OPTIONS = ["Office", "Site", "Design"];

export default function SegmentedControl({ value, onChange }) {
  return (
    <div className="segmented" role="tablist" aria-label="Category">
      {OPTIONS.map((opt) => {
        const active = opt === value;
        return (
          <button
            key={opt}
            type="button"
            className={"segItem" + (active ? " segActive" : "")}
            onClick={() => onChange(opt)}
            role="tab"
            aria-selected={active ? "true" : "false"}
          >
            {opt}
          </button>
        );
      })}
    </div>
  );
}
