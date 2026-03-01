import { useCallback, useEffect, useRef, useSyncExternalStore } from 'react';
import { clipboardStore } from './store';
import { fallbackCopyTextToClipboard } from './fallbacks';

export interface UseClipboardOptions {
  /** How long to wait before resetting the 'copied' state back to 'idle' (ms) */
  clearAfter?: number;
  /** Whether to announce the copy event to screen readers via aria-live */
  announce?: boolean;
}

export function useClipboardPro(options: UseClipboardOptions = {}) {
  const { clearAfter = 2000, announce = true } = options;

  // 1. React 18 Global State Binding (Zero double-renders)
  const state = useSyncExternalStore(
    (callback) => {
      const { unsubscribe } = clipboardStore.subscribe(callback);
      return unsubscribe;
    },
    () => clipboardStore.getSnapshot()
  );

  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // 2. The Core Copy Function
  const copy = useCallback(async (text: string) => {
    if (!text) return false;

    try {
      // Try modern async API first
      if (navigator?.clipboard?.writeText) {
        await navigator.clipboard.writeText(text);
      } else {
        // Fallback for older iOS Safari & HTTP local environments
        await fallbackCopyTextToClipboard(text);
      }

      // Update global State Machine
      clipboardStore.send({ type: 'COPY_SUCCESS', text });

      // Accessibility Announcement
      if (announce) {
        announceToScreenReader(`Copied to clipboard: ${text}`);
      }

      // Auto-clear the "copied" status back to "idle"
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
      timeoutRef.current = setTimeout(() => {
        clipboardStore.send({ type: 'RESET' });
      }, clearAfter);

      return true;
    } catch (error) {
      clipboardStore.send({ type: 'COPY_ERROR', error: String(error) });
      return false;
    }
  }, [clearAfter, announce]);

  const clearHistory = useCallback(() => {
    clipboardStore.send({ type: 'CLEAR_HISTORY' });
  }, []);

  // 3. Cleanup to prevent memory leaks if the component unmounts
  useEffect(() => {
    return () => {
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
    };
  }, []);

  return {
    copy,
    copied: state.context.status === 'copied',
    status: state.context.status,
    history: state.context.history,
    error: state.context.error,
    clearHistory,
  };
}

// --- ARIA Live Region Helper ---
// This creates an invisible div that screen readers actively listen to.
function announceToScreenReader(message: string) {
  let announcer = document.getElementById('clipboard-pro-announcer');
  
  if (!announcer) {
    announcer = document.createElement('div');
    announcer.id = 'clipboard-pro-announcer';
    announcer.setAttribute('aria-live', 'polite');
    announcer.setAttribute('aria-atomic', 'true');
    // Visually hidden CSS
    announcer.style.position = 'absolute';
    announcer.style.width = '1px';
    announcer.style.height = '1px';
    announcer.style.margin = '-1px';
    announcer.style.padding = '0';
    announcer.style.overflow = 'hidden';
    announcer.style.clip = 'rect(0, 0, 0, 0)';
    announcer.style.whiteSpace = 'nowrap';
    announcer.style.border = '0';
    document.body.appendChild(announcer);
  }
  
  // Clear the text first so the screen reader registers repeated identical copies
  announcer.textContent = ''; 
  setTimeout(() => {
    if (announcer) announcer.textContent = message;
  }, 50);
}