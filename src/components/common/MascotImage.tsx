import { useEffect, useState } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { Sparkles } from 'lucide-react';
import { getTransparentMascotUrl } from '../../utils/removeMascotBackground';

interface MascotImageProps {
  src: string;
  alt: string;
  className?: string;
  fallbackLabel?: string;
  animated?: boolean;
  variant?: 'hero' | 'avatar';
  focusFace?: boolean;
  transparentBg?: boolean;
}

export function MascotImage({
  src,
  alt,
  className = 'w-full h-full object-contain',
  fallbackLabel = 'AIYARINTHON',
  animated = false,
  variant = 'avatar',
  focusFace = false,
  transparentBg = true,
}: MascotImageProps) {
  const [hasError, setHasError] = useState(false);
  const [cutoutSrc, setCutoutSrc] = useState<string | null>(null);
  const [tapCount, setTapCount] = useState(0);
  const prefersReducedMotion = useReducedMotion();

  useEffect(() => {
    if (!transparentBg || !src) {
      setCutoutSrc(null);
      return;
    }
    let active = true;
    getTransparentMascotUrl(src).then((res) => {
      if (active) setCutoutSrc(res);
    });
    return () => {
      active = false;
    };
  }, [src, transparentBg]);

  if (hasError || !src) {
    return (
      <div
        role="img"
        aria-label={alt}
        className="w-full h-full flex flex-col items-center justify-center gap-2 pastel-accent-gradient text-[#45465C] p-4 text-center rounded-full"
      >
        <Sparkles className="w-7 h-7 text-[#5B5091]" aria-hidden="true" />
        <span className="font-heading text-xs font-bold tracking-tight">{fallbackLabel}</span>
      </div>
    );
  }

  const displaySrc = transparentBg && cutoutSrc ? cutoutSrc : src;
  const shouldAnimate = animated && !prefersReducedMotion;
  const framingClass = focusFace
    ? 'w-full h-full object-cover object-[50%_12%] scale-[1.45] origin-[50%_18%]'
    : className;

  if (!shouldAnimate) {
    return (
      <img
        src={displaySrc}
        alt={alt}
        referrerPolicy="no-referrer"
        onError={() => setHasError(true)}
        className={framingClass}
      />
    );
  }

  if (variant === 'hero') {
    return (
      <motion.div
        className="w-full h-full cursor-pointer select-none flex items-center justify-center"
        onClick={() => setTapCount((c) => c + 1)}
        animate={{
          y: [0, -7, 0],
          rotate: tapCount > 0 ? [0, -4, 4, -2, 0] : [0, -1.4, 0, 1.4, 0],
          scale: tapCount > 0 ? [1, 1.04, 1] : 1,
        }}
        transition={
          tapCount > 0
            ? {
                y: { duration: 3.6, repeat: Infinity, ease: 'easeInOut' },
                rotate: { duration: 0.6, ease: 'easeInOut' },
                scale: { duration: 0.45, ease: 'easeOut' },
              }
            : {
                y: { duration: 3.6, repeat: Infinity, ease: 'easeInOut' },
                rotate: { duration: 4.8, repeat: Infinity, ease: 'easeInOut' },
              }
        }
        whileHover={{ scale: 1.03, y: -4 }}
        whileTap={{ scale: 0.96 }}
        title="แตะเพื่อให้กำลังใจตังเม"
      >
        <img
          src={displaySrc}
          alt={alt}
          referrerPolicy="no-referrer"
          onError={() => setHasError(true)}
          className={framingClass}
        />
      </motion.div>
    );
  }

  return (
    <motion.div
      className="w-full h-full flex items-center justify-center"
      animate={{
        y: [0, -2, 0],
        rotate: [0, -3, 0, 3, 0],
      }}
      transition={{
        y: { duration: 3.2, repeat: Infinity, ease: 'easeInOut' },
        rotate: { duration: 4.2, repeat: Infinity, ease: 'easeInOut' },
      }}
      whileHover={{ scale: 1.1 }}
    >
      <img
        src={displaySrc}
        alt={alt}
        referrerPolicy="no-referrer"
        onError={() => setHasError(true)}
        className={framingClass}
      />
    </motion.div>
  );
}
