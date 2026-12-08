'use client';

import React, { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { motion } from 'framer-motion';
import { motionVariants } from '@rental-peshawar/ui';

const EXIT_DURATION = 240;
const FOCUSABLE =
  'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

export function useMotionPresence(open: boolean, duration = EXIT_DURATION) {
  const [mounted, setMounted] = useState(open);
  const [active, setActive] = useState(open);

  useEffect(() => {
    let timeout = 0;

    if (open) {
      setMounted(true);
      setActive(true);
    } else {
      setActive(false);
      const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      if (reducedMotion) {
        setMounted(false);
      } else {
        timeout = window.setTimeout(() => setMounted(false), duration);
      }
    }

    return () => {
      if (timeout) window.clearTimeout(timeout);
    };
  }, [open, duration]);

  return { mounted, active };
}

interface MotionDialogProps {
  open: boolean;
  onClose: () => void;
  label: string;
  children: React.ReactNode;
  panelClassName?: string;
  backdropClassName?: string;
}

export default function MotionDialog({
  open,
  onClose,
  label,
  children,
  panelClassName = '',
  backdropClassName = '',
}: MotionDialogProps) {
  const { mounted, active } = useMotionPresence(open);
  const [portalReady, setPortalReady] = useState(false);
  const panelRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef(onClose);

  useEffect(() => {
    setPortalReady(true);
  }, []);

  useEffect(() => {
    closeRef.current = onClose;
  }, [onClose]);

  useEffect(() => {
    if (!portalReady || !open || !active) return;

    const previousFocus =
      document.activeElement instanceof HTMLElement ? document.activeElement : null;
    const panel = panelRef.current;
    const body = document.body;
    const previousOverflow = body.style.overflow;
    const previousPaddingRight = body.style.paddingRight;
    const scrollbarWidth = window.innerWidth - document.documentElement.clientWidth;

    if (scrollbarWidth > 0) {
      const currentPadding = Number.parseFloat(window.getComputedStyle(body).paddingRight) || 0;
      body.style.paddingRight = `${currentPadding + scrollbarWidth}px`;
    }
    body.style.overflow = 'hidden';

    const focusableElements = () =>
      Array.from(panel?.querySelectorAll<HTMLElement>(FOCUSABLE) || []).filter(
        (element) => element.getClientRects().length > 0,
      );

    (focusableElements()[0] || panel)?.focus({ preventScroll: true });

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        closeRef.current();
        return;
      }
      if (event.key !== 'Tab') return;

      const elements = focusableElements();
      if (elements.length === 0) {
        event.preventDefault();
        panel?.focus();
        return;
      }

      const first = elements[0]!;
      const last = elements[elements.length - 1]!;
      const focusOutside = !panel?.contains(document.activeElement);
      if (event.shiftKey && (document.activeElement === first || focusOutside)) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && (document.activeElement === last || focusOutside)) {
        event.preventDefault();
        first.focus();
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      body.style.overflow = previousOverflow;
      body.style.paddingRight = previousPaddingRight;
      if (previousFocus?.isConnected) previousFocus.focus({ preventScroll: true });
    };
  }, [open, active, portalReady]);

  if (!mounted || !portalReady) return null;

  return createPortal(
    <motion.div
      variants={motionVariants.backdrop}
      initial="initial"
      animate={active ? 'enter' : 'exit'}
      className={`motion-dialog-backdrop fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm ${backdropClassName}`}
      data-open={active}
      aria-hidden={!active}
      inert={!active}
      style={{ pointerEvents: active ? 'auto' : 'none' }}
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) closeRef.current();
      }}
    >
      <motion.div
        ref={panelRef}
        variants={motionVariants.dialog}
        initial="initial"
        animate={active ? 'enter' : 'exit'}
        role="dialog"
        aria-modal="true"
        aria-label={label}
        aria-hidden={!active}
        inert={!active}
        tabIndex={-1}
        className={`motion-dialog-panel max-h-[calc(100dvh-2rem)] w-full overflow-y-auto ${panelClassName}`}
        data-open={active}
      >
        {children}
      </motion.div>
    </motion.div>,
    document.body,
  );
}
