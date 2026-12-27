import CodeMirror from "@uiw/react-codemirror";
import { python } from "@codemirror/lang-python";
import { noctisLilac } from "@uiw/codemirror-theme-noctis-lilac";
import { useRef, useEffect } from "react";
import "../styles/CodeWindow.css";
import { lineHighlightField, setLineHighlights } from "./editor/lineHighlight";

// CodeWindow : component styled to look like a code editor with Python syntax highlighting and line numbers
//              for users to paste their code into and refer to while diagramming, uses CodeMirror package
const CodeWindow = ({ code, setCode, lineNumber, previousLineNumber }) => {
  const editorRef = useRef(null);

  useEffect(() => {
    if (editorRef.current?.view) {
      editorRef.current.view.dispatch({
        effects: setLineHighlights.of({
          current: lineNumber || null,
          previous: previousLineNumber || null,
        }),
      });
    }
  }, [lineNumber, previousLineNumber]);

  const handleCreateEditor = (view) => {
    if (lineNumber || previousLineNumber) {
      view.dispatch({
        effects: setLineHighlights.of({
          current: lineNumber || null,
          previous: previousLineNumber || null,
        }),
      });
    }
  };

  return (
    <div
      className="w-full border-2 rounded-xl bg-white overflow-hidden flex flex-col mb-2"
      style={{ height: "48vh" }}
    >
      <CodeMirror
        ref={editorRef}
        value={code}
        onCreateEditor={handleCreateEditor}
        onChange={(code) => setCode(code)}
        extensions={[python(), lineHighlightField]}
        className="w-full h-full"
        style={{
          fontSize: "1em",
          lineHeight: "1.5",
          height: "100%",
          overflow: "auto",
          maxHeight: "100%",
        }}
        theme={noctisLilac}
        basic={{
          lineNumbers: true,
          foldGutter: true,
          highlightActiveLine: true,
        }}
      />
    </div>
  );
};

export default CodeWindow;
