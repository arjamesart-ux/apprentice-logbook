import React from "react";
import LoadingDots from "./LoadingDots.jsx";

export default function Button({
  variant = "primary",
  type = "button",
  disabled,
  loading,
  children,
  ...props
}) {
  const className = variant === "primary" ? "btn btnPrimary" : "btn btnSecondary";
  return (
    <button
      type={type}
      className={className}
      disabled={disabled || loading}
      aria-busy={loading ? "true" : "false"}
      {...props}
    >
      <span className="btnInner">
        {loading ? (
          <>
            <span style={{ opacity: 0.85 }}>{children}</span>
            <LoadingDots />
          </>
        ) : (
          children
        )}
      </span>
    </button>
  );
}
