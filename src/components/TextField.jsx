import React from "react";

export default function TextField({
  label,
  hint,
  error,
  textarea,
  className = "",
  ...props
}) {
  return (
    <div className={"field " + className}>
      {label && <label className="label">{label}</label>}
      {textarea ? (
        <textarea className={"input textarea" + (error ? " inputError" : "")} {...props} />
      ) : (
        <input className={"input" + (error ? " inputError" : "")} {...props} />
      )}
      <div className="fieldMeta">
        {error ? <div className="error">{error}</div> : hint ? <div className="hint">{hint}</div> : <div />}
      </div>
    </div>
  );
}
