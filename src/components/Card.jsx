import React from "react";

export default function Card({ title, subtitle, children, right }) {
  return (
    <div className="card">
      {(title || subtitle || right) && (
        <div className="cardHeader">
          <div className="cardHeaderText">
            {title && <div className="cardTitle">{title}</div>}
            {subtitle && <div className="cardSubtitle">{subtitle}</div>}
          </div>
          {right && <div className="cardHeaderRight">{right}</div>}
        </div>
      )}
      <div className="cardBody">{children}</div>
    </div>
  );
}
