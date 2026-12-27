import {
  StateField,
  StateEffect,
  Decoration,
  EditorView,
} from "@uiw/react-codemirror";

export const setLineHighlights = StateEffect.define();

const lineHighlightMarkCurrent = Decoration.line({
  attributes: { style: "background-color: #fcddddff" },
});

const lineHighlightMarkPrevious = Decoration.line({
  attributes: { style: "background-color: #d3f1dfff" },
});

export const lineHighlightField = StateField.define({
  create() {
    return Decoration.none;
  },
  update(lines, tr) {
    lines = lines.map(tr.changes);

    if (lines.size > 0) {
      const currentRange = lines.iter().value;
      if (currentRange && currentRange.to > tr.state.doc.length) {
        return Decoration.none;
      }
    }
    for (const e of tr.effects) {
      if (e.is(setLineHighlights)) {
        const { current, previous } = e.value;
        const totalLines = tr.state.doc.lines;
        const decorations = [];

        const prevNum = parseInt(previous, 10);
        const currNum = parseInt(current, 10);

        const hasPrev =
          !isNaN(prevNum) && prevNum >= 1 && prevNum <= totalLines;
        const hasCurr =
          !isNaN(currNum) && currNum >= 1 && currNum <= totalLines;

        if (hasPrev && hasCurr && prevNum === currNum) {
          const pos = tr.state.doc.line(currNum).from;
          decorations.push(lineHighlightMarkCurrent.range(pos));
        } else {
          if (hasPrev) {
            const pos = tr.state.doc.line(prevNum).from;
            decorations.push(lineHighlightMarkPrevious.range(pos));
          }
          if (hasCurr) {
            const pos = tr.state.doc.line(currNum).from;
            decorations.push(lineHighlightMarkCurrent.range(pos));
          }
        }

        decorations.sort((a, b) => a.from - b.from);

        return Decoration.set(decorations);
      }
    }
    return lines;
  },
  provide: (f) => EditorView.decorations.from(f),
});
