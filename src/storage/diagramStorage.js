export function loadDiagram() {
  return JSON.parse(localStorage.getItem("stepData"));
}

export function saveDiagram(snapData) {
  localStorage.setItem("stepData", JSON.stringify(snapData));
}

export function clearDiagram() {
  localStorage.clear();
}
