export function copyTextToClipboard(text: string): void {
  if (typeof navigator === "undefined" || !navigator.clipboard) {
    // Fallback for older browsers or Node.js environment
    const textarea = document.createElement("textarea");
    textarea.value = text;
    textarea.style.position = "fixed";
    textarea.style.opacity = "0";
    document.body.appendChild(textarea);
    textarea.select();
    try {
      document.execCommand("copy");
    } catch (err) {
      console.error("Failed to copy text:", err);
    }
    document.body.removeChild(textarea);
  } else {
    navigator.clipboard.writeText(text).catch((err) => {
      console.error("Failed to copy text:", err);
    });
  }
}