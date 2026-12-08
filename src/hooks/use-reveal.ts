"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";

/*
 * Hiệu ứng reveal khi cuộn tới: gắn IntersectionObserver để thêm class `is-in`
 * một lần, kèm độ trễ và class ngoài do component truyền vào.
 */
export function useReveal({
  delay,
  className,
}: {
  delay?: string;
  className?: string;
}) {
  const ref = useRef<HTMLElement>(null);
  const [inView, setInView] = useState(false);

  useEffect(() => {
    const node = ref.current;
    if (!node) return;

    if (typeof IntersectionObserver === "undefined") {
      const frame = requestAnimationFrame(() => setInView(true));
      return () => cancelAnimationFrame(frame);
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        setInView(true);
        observer.disconnect();
      },
      { threshold: 0.12, rootMargin: "0px 0px -6% 0px" },
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  const revealClassName = ["reveal", inView ? "is-in" : "", className]
    .filter(Boolean)
    .join(" ");

  const revealStyle = delay
    ? ({ "--reveal-delay": delay } as CSSProperties)
    : undefined;

  return { ref, revealClassName, revealStyle };
}
