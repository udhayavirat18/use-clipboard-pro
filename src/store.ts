import { createStore } from '@xstate/store';

export type ClipboardStatus = 'idle' | 'copied' | 'error';

// We removed the global "as ClipboardContext" and typed the properties directly
export const clipboardStore = createStore({
  context: {
    status: 'idle' as ClipboardStatus, 
    history: [] as string[],
    error: null as string | null,
  },
  
  on: {
    COPY_SUCCESS: (context, event: { text: string }) => {
      const newHistory = [
        event.text,
        ...context.history.filter((item) => item !== event.text)
      ].slice(0, 5);

      return {
        ...context,
        status: 'copied' as const, // <-- "as const" prevents TS from changing this to a generic string
        history: newHistory,
        error: null,
      };
    },
    
    COPY_ERROR: (context, event: { error: string }) => {
      return {
        ...context,
        status: 'error' as const,
        error: event.error,
      };
    },
    
    RESET: (context) => {
      return {
        ...context,
        status: 'idle' as const,
        error: null,
      };
    },
    
    CLEAR_HISTORY: (context) => {
      return {
        ...context,
        history: [],
      };
    }
  },
});