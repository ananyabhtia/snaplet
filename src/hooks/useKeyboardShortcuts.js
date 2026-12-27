import { useEffect } from "react";

export default function useKeyboardShortcuts(onSave, onOpen) {
  // useEffect to remap CTRL+S and CTRL+O to my export and import .snap functions
  useEffect(() => {
    const handleKeyDown = (event) => {
      if (
        event.target.tagName === "INPUT" ||
        event.target.tagName === "TEXTAREA"
      )
        return;

      const isMod = event.ctrlKey || event.metaKey;

      switch (true) {
        case isMod && event.key === "s":
          event.preventDefault();
          onSave();
          break;
        case isMod && event.key === "o":
          event.preventDefault();
          onOpen();
          break;
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [onSave, onOpen]);
}
