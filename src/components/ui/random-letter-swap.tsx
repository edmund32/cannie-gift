"use client";

import React, { useState, useMemo, useRef } from "react";
import { type AnimationOptions, motion, useAnimate } from "motion/react";

export interface RandomLetterSwapProps {
  label: string;
  reverse?: boolean;
  transition?: AnimationOptions;
  staggerDuration?: number;
  className?: string;
  onClick?: () => void;
  isHovered?: boolean;
}

export function RandomLetterSwap({
  label,
  reverse = true,
  transition = {
    type: "spring",
    duration: 0.8,
  },
  staggerDuration = 0.025,
  className,
  onClick,
  isHovered,
  ...props
}: RandomLetterSwapProps) {
  const [scope, animate] = useAnimate();
  const [blocked, setBlocked] = useState(false);
  const isFirstRender = useRef(true);

  const mergeTransition = (trans: AnimationOptions, i: number) => ({
    ...trans,
    delay: i * staggerDuration,
  });

  const shuffledIndices = useMemo(
    () =>
      Array.from({ length: label.length }, (_, i) => i).sort(
        () => Math.random() - 0.5
      ),
    [label]
  );

  const handleHoverStart = () => {
    if (blocked) return;
    setBlocked(true);

    for (let i = 0; i < label.length; i++) {
      const randomIndex = shuffledIndices[i];
      animate(
        ".letter-" + randomIndex,
        {
          y: reverse ? "100%" : "-100%",
        },
        mergeTransition(transition, i)
      );

      animate(
        ".letter-secondary-" + randomIndex,
        {
          top: "0%",
        },
        mergeTransition(transition, i)
      );
    }
  };

  const handleHoverEnd = () => {
    setBlocked(false);

    for (let i = 0; i < label.length; i++) {
      const randomIndex = shuffledIndices[i];
      animate(
        ".letter-" + randomIndex,
        {
          y: 0,
        },
        mergeTransition(transition, i)
      );

      animate(
        ".letter-secondary-" + randomIndex,
        {
          top: reverse ? "-100%" : "100%",
        },
        mergeTransition(transition, i)
      );
    }
  };

  React.useEffect(() => {
    if (isHovered === undefined) return;
    if (isFirstRender.current) {
      isFirstRender.current = false;
      if (!isHovered) return;
    }
    if (isHovered) {
      handleHoverStart();
    } else {
      handleHoverEnd();
    }
  }, [isHovered]);

  return (
    <motion.span
      className={`inline-flex justify-center items-center relative overflow-hidden select-none ${className || ""}`}
      onHoverStart={isHovered === undefined ? handleHoverStart : undefined}
      onHoverEnd={isHovered === undefined ? handleHoverEnd : undefined}
      onClick={onClick}
      ref={scope}
      {...props}
    >
      <span className="sr-only">{label}</span>

      {label.split("").map((letter: string, i: number) => {
        return (
          <span
            className="whitespace-pre relative inline-flex"
            key={i}
            aria-hidden={true}
          >
            <motion.span
              className={`relative letter-${i}`}
              style={{ top: 0 }}
            >
              {letter === " " ? "\u00A0" : letter}
            </motion.span>
            <motion.span
              className={`absolute letter-secondary-${i}`}
              style={{ top: reverse ? "-100%" : "100%" }}
            >
              {letter === " " ? "\u00A0" : letter}
            </motion.span>
          </span>
        );
      })}
    </motion.span>
  );
}

export default RandomLetterSwap;

