import React from "react";

interface SPPGLogoProps {
  size?: number;
  className?: string;
}

export function SPPGLogo({ size = 48, className = "" }: SPPGLogoProps) {
  const logoPath = `/images/sppg-logo.png?t=${Date.now()}`;

  return (
    <img
      src={logoPath}
      width={size}
      height={size}
      alt="SPPG Logo"
      className={className}
      draggable={false}
      style={{
        display: "block",
        objectFit: "contain",
        background: "transparent",
        borderRadius: 0,
        padding: 0,
        maxWidth: "100%",
      }}
    />
  );
}
