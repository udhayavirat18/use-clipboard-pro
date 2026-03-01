// src/fallbacks.ts

export const fallbackCopyTextToClipboard = (text: string): Promise<boolean> => {
  return new Promise((resolve, reject) => {
    // 1. Create an invisible textarea
    const textArea = document.createElement('textarea');
    textArea.value = text;

    // 2. Prevent the page from jumping or scrolling when focused
    textArea.style.top = '0';
    textArea.style.left = '0';
    textArea.style.position = 'fixed';

    // 3. Prevent iOS Safari from zooming in (must be >= 16px)
    textArea.style.fontSize = '16px';

    // 4. Hide it completely from visual layout and screen readers
    textArea.style.width = '1px';
    textArea.style.height = '1px';
    textArea.style.padding = '0';
    textArea.style.border = 'none';
    textArea.style.outline = 'none';
    textArea.style.boxShadow = 'none';
    textArea.style.background = 'transparent';
    textArea.setAttribute('aria-hidden', 'true');

    document.body.appendChild(textArea);

    // 5. Select the text (including the iOS specific method)
    textArea.focus();
    textArea.select();
    textArea.setSelectionRange(0, 999999); // iOS fallback

    try {
      // 6. Execute the legacy copy command
      const successful = document.execCommand('copy');
      
      // 7. Clean up immediately so we don't pollute the DOM
      document.body.removeChild(textArea);
      
      if (successful) {
        resolve(true);
      } else {
        reject(new Error('Fallback copy failed'));
      }
    } catch (err) {
      document.body.removeChild(textArea);
      reject(err);
    }
  });
};