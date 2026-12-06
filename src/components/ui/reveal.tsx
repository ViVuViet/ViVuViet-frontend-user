"use client";

import type { ReactNode } from "react";
import { useReveal } from "@/hooks/use-reveal";

type RevealTag = "div" | "article" | "p" | "button";

type RevealProps = {
  as?: RevealTag;
  delay?: string;
  className?: string;
  children?: ReactNode;
  type?: "button";
  onClick?: () => void;
};

export function Reveal({
  as = "div",
  delay,
  className,
  children,
  type,
  onClick,
}: RevealProps) {
  const { ref, revealClassName, revealStyle } = useReveal({
    delay,
    className,
  });

  const common = {
    ref: ref as never,
    className: revealClassName,
    style: revealStyle,
  };

  if (as === "button") {
    return (
      <button {...common} type={type ?? "button"} onClick={onClick}>
        {children}
      </button>
    );
  }

  if (as === "article") {
    return <article {...common}>{children}</article>;
  }

  if (as === "p") {
    return <p {...common}>{children}</p>;
  }

  return <div {...common}>{children}</div>;
}
