'use client';

import React, { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { motion } from 'framer-motion';
import { motionVariants } from '@rental-peshawar/ui';

const FOCUSABLE =
  'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

interface AdminModalPresenceProps {
  open: boolean;
  children: React.ReactNode;
}

export default function AdminModalPresence({ open, children }: AdminModalPresenceProps) {
  const [mounted, setMounted] = useState(open);
  const [active, setActive] = useState(open);
  const displayChildren = useRef(children);
  if (open) displayChildren.current = children;

  const rootRef = useRef<HTMLDivElement>(null);
  const modalRoot = React.isValidElement<React.HTMLAttributes<HTMLDivElement>>(
    displayChildren.current,
  )
    ? displayChildren.current
    : null;
  const [portalReady, setPortalReady] = useState(false);

  useEffect(() => {
    setPortalReady(true);
  }, []);

  useEffect(() => {
    let timeout = 0;

    if (open) {
      setMounted(true);
      setActive(true);
    } else {
      setActive(false);
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        setMounted(false);
      } else {
        timeout = window.setTimeout(() => setMounted(false), 260);
      }
    }

    return () => {
      if (timeout) window.clearTimeout(timeout);
    };
  }, [open]);

  useEffect(() => {
    if (!portalReady || !open || !active) return;

    const previousFocus =
      document.activeElement instanceof HTMLElement ? document.activeElement : null;
    const root = rootRef.current;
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
      Array.from(root?.querySelectorAll<HTMLElement>(FOCUSABLE) || []).filter(
        (element) => element.getClientRects().length > 0,
      );

    (focusableElements()[0] || root)?.focus({ preventScroll: true });

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key !== 'Tab') return;
      const elements = focusableElements();
      if (elements.length === 0) {
        event.preventDefault();
        root?.focus();
        return;
      }

      const first = elements[0]!;
      const last = elements[elements.length - 1]!;
      const focusOutside = !root?.contains(document.activeElement);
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
  }, [active, open, portalReady]);

  if (!mounted || !portalReady || !modalRoot) return null;

  return createPortal(
    <motion.div
      ref={rootRef}
      className={typeof modalRoot.props.className === 'string' ? modalRoot.props.className : ''}
      variants={motionVariants.backdrop}
      initial="initial"
      animate={active ? 'enter' : 'exit'}
      role="dialog"
      aria-modal="true"
      aria-label="Administrative dialog"
      aria-hidden={!active}
      inert={!active}
      tabIndex={-1}
      style={{ ...modalRoot.props.style, pointerEvents: active ? 'auto' : 'none' }}
    >
      {modalRoot.props.children}
    </motion.div>,
    document.body,
  );
}
