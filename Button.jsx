import React from "react";

const baseClasses =
  // layout
  "inline-flex items-center justify-center gap-2" +
  // border & radius: Figma token/8 = 8px, line = Black/Black 30 (#CDCDCD)
  " rounded-[var(--token-8,8px)] border border-[color:var(--primitive/line,#cdcdcd)]" +
  // interaction
  " transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[color:var(--primitive/box/box_focus,#b0d0ff)] disabled:cursor-not-allowed";

// Secondary M 사이즈 기준: px=10, py=8
const sizeClasses = "px-[10px] py-[8px] text-button font-button";

const variantClasses = {
  // 기본 secondary: 회색 테두리, 흰 배경, text-2 컬러
  secondary:
    "bg-white text-[color:var(--primitive/text/text-2,#5c5c5c)]" +
    " hover:border-[color:var(--primitive/icon/icon-_-active,#454545)] hover:text-[color:var(--primitive/icon/icon-_-active,#454545)]" +
    " active:border-[color:var(--primitive/icon/icon-_-active,#454545)] active:text-[color:var(--primitive/icon/icon-_-active,#454545)]" +
    " disabled:border-[#cdcdcd] disabled:text-[#cdcdcd]",
  // primary / ghost 는 나중에 필요해지면 Figma 토큰 기준으로 다시 정의
  primary:
    "bg-blue-blue-50 text-white border-transparent hover:bg-blue-blue-40 disabled:bg-blue-blue-20 disabled:text-blue-blue-80",
  ghost:
    "bg-transparent text-blue-blue-50 border-transparent hover:bg-blue-blue-10 disabled:text-blue-blue-30",
};

export function Button({
  label,
  icon,
  disabled = false,
  variant = "secondary",
  type = "button",
  className = "",
  ...rest
}) {
  const variantClass = variantClasses[variant] ?? variantClasses.primary;

  return (
    <button
      type={type}
      disabled={disabled}
      aria-disabled={disabled}
      className={`${baseClasses} ${sizeClasses} ${variantClass} ${className}`}
      {...rest}
    >
      {icon && <span className="shrink-0">{icon}</span>}
      <span className="whitespace-nowrap">{label}</span>
    </button>
  );
}

