"use client";

import React, { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { motion, useReducedMotion } from "motion/react";
import { Pause, Play } from "lucide-react";
import { cn } from "@/lib/utils";

export type MarqueeImageInput =
  | string
  | {
      src: string;
      alt: string;
      objectPosition?: string;
    };

export interface AnimatedMarqueeHeroProps {
  tagline?: string;
  title: React.ReactNode;
  description: string;
  ctaText: string;
  ctaHref?: string;
  onCtaClick?: () => void;
  images: MarqueeImageInput[];
  className?: string;
}

const ActionButton = ({
  children,
  href,
  onClick,
}: {
  children: React.ReactNode;
  href?: string;
  onClick?: () => void;
}) => {
  const buttonClasses =
    "mt-7 sm:mt-8 inline-flex min-h-12 items-center justify-center rounded-xl bg-[#003f52] px-7 py-3.5 text-sm font-bold text-white shadow-md shadow-[#003f52]/20 transition duration-200 hover:bg-[#00526b] active:scale-95 touch-manipulation";

  if (href) {
    return (
      <Link href={href} className={buttonClasses}>
        {children}
      </Link>
    );
  }

  return (
    <button type="button" onClick={onClick} className={buttonClasses}>
      {children}
    </button>
  );
};

export const AnimatedMarqueeHero: React.FC<AnimatedMarqueeHeroProps> = ({
  tagline,
  title,
  description,
  ctaText,
  ctaHref,
  onCtaClick,
  images,
  className,
}) => {
  const prefersReducedMotion = useReducedMotion();
  const [isPaused, setIsPaused] = useState(false);

  const fadeInVariants = {
    hidden: {
      opacity: prefersReducedMotion ? 1 : 0,
      y: prefersReducedMotion ? 0 : 10,
    },
    show: {
      opacity: 1,
      y: 0,
      transition: prefersReducedMotion
        ? { duration: 0 }
        : { type: "spring" as const, stiffness: 100, damping: 20 },
    },
  };

  const normalizedImages = images.map((item, idx) =>
    typeof item === "string"
      ? {
          src: item,
          alt: `Dokumentasi momen Cannie Gift ${idx + 1}`,
          objectPosition: "50% 50%",
        }
      : {
          src: item.src,
          alt: item.alt,
          objectPosition: item.objectPosition ?? "50% 50%",
        }
  );

  const duplicatedImages = [...normalizedImages, ...normalizedImages];

  return (
    <section
      aria-label="Perkenalan dan Momen Cannie Gift"
      className={cn(
        "relative isolate w-full overflow-hidden bg-gradient-to-b from-[#fffaf0] via-white to-[#fffaf0] pt-10 pb-8 text-center sm:pt-16 sm:pb-12",
        className
      )}
    >
      <div className="relative z-10 mx-auto flex max-w-4xl flex-col items-center px-4 sm:px-6 lg:px-8">
        {tagline && (
          <p className="mb-3 text-xs font-bold uppercase tracking-[0.16em] text-[#7a5f0b] sm:text-sm">
            {tagline}
          </p>
        )}

        <motion.h1
          initial="hidden"
          animate="show"
          variants={{
            hidden: {},
            show: {
              transition: {
                staggerChildren: prefersReducedMotion ? 0 : 0.08,
              },
            },
          }}
          className="text-3xl font-extrabold leading-[1.15] tracking-tight text-[#003f52] sm:text-5xl lg:text-6xl"
        >
          {typeof title === "string"
            ? title.split(" ").map((word, i) => (
                <motion.span
                  key={i}
                  variants={fadeInVariants}
                  className="inline-block"
                >
                  {word}&nbsp;
                </motion.span>
              ))
            : title}
        </motion.h1>

        <motion.p
          initial="hidden"
          animate="show"
          variants={fadeInVariants}
          transition={{ delay: prefersReducedMotion ? 0 : 0.2 }}
          className="mt-4 max-w-2xl text-sm leading-relaxed text-gray-700 sm:mt-5 sm:text-base lg:text-lg"
        >
          {description}
        </motion.p>

        <motion.div
          initial="hidden"
          animate="show"
          variants={fadeInVariants}
          transition={{ delay: prefersReducedMotion ? 0 : 0.3 }}
        >
          <ActionButton href={ctaHref} onClick={onCtaClick}>
            {ctaText}
          </ActionButton>
        </motion.div>
      </div>

      {/* Marquee Dokumentasi Asli Momen Cannie Gift (Semua Portrait 3:4 Tajam) */}
      <div className="relative mt-10 w-full overflow-hidden py-4 [mask-image:linear-gradient(to_right,transparent,black_6%,black_94%,transparent)] sm:mt-12 sm:py-6">
        <div
          data-paused={isPaused || Boolean(prefersReducedMotion)}
          className="cannie-marquee-track flex w-max items-center gap-4 px-2 sm:gap-5"
        >
          {duplicatedImages.map((photo, index) => {
            const isDuplicate = index >= normalizedImages.length;

            return (
              <div
                key={`${photo.src}-${index}`}
                aria-hidden={isDuplicate || undefined}
                className="relative aspect-[3/4] h-48 shrink-0 sm:h-56 md:h-64"
                style={{
                  rotate: `${index % 2 === 0 ? -2 : 3}deg`,
                }}
              >
                <Image
                  src={photo.src}
                  alt={isDuplicate ? "" : photo.alt}
                  width={900}
                  height={1200}
                  quality={90}
                  sizes="(max-width: 640px) 520px, 800px"
                  preload={index === 0}
                  loading={index < 4 ? "eager" : "lazy"}
                  style={{ objectPosition: photo.objectPosition }}
                  className="h-full w-full rounded-2xl border-2 border-white bg-[#fffaf0] object-cover shadow-md shadow-[#003f52]/10 ring-1 ring-[#003f52]/10 [backface-visibility:hidden]"
                />
              </div>
            );
          })}
        </div>
      </div>

      {/* Kontrol aksesibilitas Jeda/Putar Galeri */}
      {!prefersReducedMotion && (
        <div className="mx-auto mt-2 flex max-w-7xl justify-center px-4 sm:justify-end sm:px-6 lg:px-8">
          <button
            type="button"
            onClick={() => setIsPaused((prev) => !prev)}
            aria-pressed={isPaused}
            className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-[#003f52]/20 bg-white px-4 py-2 text-xs font-semibold text-[#003f52] transition hover:border-[#003f52]/40 hover:bg-[#fffaf0] active:scale-95 touch-manipulation"
          >
            {isPaused ? (
              <>
                <Play className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Putar Galeri</span>
              </>
            ) : (
              <>
                <Pause className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Jeda Galeri</span>
              </>
            )}
          </button>
        </div>
      )}
    </section>
  );
};

export default AnimatedMarqueeHero;
