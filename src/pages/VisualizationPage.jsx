import { DndContext, DragOverlay } from "@dnd-kit/core";
import Header from "../components/Header";
import ButtonBox from "../components/ButtonBox";
import MemoryWindow from "../components/MemoryWindow";
import CodeWindow from "../components/CodeWindow";
import VariablesWindow from "../components/VariablesWindow";
import VariableButton from "../components/VariableButton";
import useKeyboardShortcuts from "../hooks/useKeyboardShortcuts";
import useDragAndDrop from "../hooks/useDragAndDrop";
import useDiagram from "../hooks/useDiagram";
import useBank from "../hooks/useBank";
import { jsPDF } from "jspdf";
import { toJpeg } from "html-to-image";

// Main program tracing interface page
// Contains Header, CodeWindow, MemoryWindow, VariablesWindow components
const VisPage = () => {
  const diagram = useDiagram();
  const bank = useBank();
  const dnd = useDragAndDrop(diagram, bank);

  const {
    globalsItems,
    stackItems,
    heapItems,
    frameItems,
    objectItems,
    currentStep,
    totalSteps,
    lineNumber,
    setLineNumber,
    code,
    setCode,
    diagramTitle,
    setDiagramTitle,
    handleAddButton,
    handlePreviousButton,
    handleNextButton,
    handleDeleteStep,
    handleClearAll,
    onMemoryInputChange,
    onDelete,
    commitAndRewind,
    loadSnapData,
    previousLineNumber,
  } = diagram;
  const { sensors, activeDragItem, HandleDragStart, HandleDragEnd } = dnd;
  const {
    variableItems,
    activeFrames,
    activeReturns,
    activeObjects,
    onBankInputChange,
  } = bank;

  // handlers
  // onInputChange(id, name, value, position, type) :
  //  function to update state variables when the text inputs of drag items are modified
  const onInputChange = (id, name, value, position, type) => {
    if (position === "bank") {
      onBankInputChange(id, name, value, type);
    } else {
      onMemoryInputChange(id, name, value, position);
    }
  };

  // handleSnap() : function to download the diagram as a custom .snap filetype
  const handleSnap = () => {
    const newStepData = commitAndRewind();

    const snapData = {
      metadata: {
        title: diagramTitle,
        snapletVersion: 1,
        totalSteps: totalSteps,
      },
      content: newStepData,
      code: code,
    };

    const stepJSON = JSON.stringify(snapData, null, 2);
    const blob = new Blob([stepJSON], { type: "application/json" });
    const url = window.URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = `${diagramTitle.replace(/\s+/g, "_")}.snap`;

    document.body.appendChild(link);
    link.click();

    document.body.removeChild(link);
    window.URL.revokeObjectURL(url);
  };

  // onSave, onOpen
  useKeyboardShortcuts(handleSnap, () =>
    document.getElementById("file-input")?.click(),
  );

  // handlePDF() : function to create and download snapshots of all steps in PDF format
  //  iterates over all steps, takes an image of the memory window and adds to document
  const handlePDF = async () => {
    const doc = new jsPDF({
      orientation: "portrait",
      unit: "in",
      format: [8.5, 11],
    });

    commitAndRewind();

    const nextButton = document.getElementById("next");
    for (let i = 1; i <= totalSteps; i++) {
      let node = document.getElementById("capture");
      let dataUrl = await toJpeg(node, {
        quality: 0.8,
        filter: (domNode) => {
          if (domNode.classList?.contains("exclude-from-pdf")) {
            return false;
          }
          return true;
        },
      });
      let img = document.createElement("img");

      img.src = dataUrl;

      const imgProps = doc.getImageProperties(dataUrl);
      const pdfWidth = doc.internal.pageSize.getWidth();
      const imgHeight = (imgProps.height * pdfWidth) / imgProps.width;

      doc.addImage(
        dataUrl,
        "JPEG",
        0.5,
        0.5,
        pdfWidth / 1.15,
        imgHeight / 1.15,
      );

      if (i < totalSteps) {
        doc.addPage();
        nextButton.click();
      }
    }

    doc.save(`${diagramTitle.replace(/\s+/g, "_")}.pdf`);
  };

  const exportFormats = [
    {
      id: "snap",
      label: ".snap",
      icon: "fa-file-arrow-down",
      className: "bg-indigo-200 hover:bg-indigo-400 active:bg-indigo-700",
      export: handleSnap,
    },
    {
      id: "pdf",
      label: ".pdf",
      icon: "fa-file-pdf",
      className: "bg-rose-200 hover:bg-rose-400 active:bg-rose-700",
      export: handlePDF,
    },
  ];

  // handleImport(event) : function to handle file upload for import functionality
  const handleImport = (event) => {
    const file = event.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const content = e.target.result;
        const data = JSON.parse(content);
        loadSnapData(data);
      } catch (error) {
        console.error("error parsing file:", error);
      }
    };
    reader.readAsText(file);
  };

  // Visualization page JSX code, also contains dnd-kit context code to enable drag-and-drop
  return (
    <DndContext
      sensors={sensors}
      onDragStart={HandleDragStart}
      onDragEnd={HandleDragEnd}
    >
      <div className="px-8 pb-4 pt-2 h-screen flex flex-col bg-white">
        <Header />
        <div className="flex flex-row w-full flex-1 border-pink-500 rounded-xl bg-white">
          <div
            id="capture"
            className="flex flex-col w-2/3 h-full border-green-600 rounded-xl mr-2 bg-white"
          >
            <ButtonBox
              handleImport={handleImport}
              handlePrev={handlePreviousButton}
              handleNext={handleNextButton}
              handleAdd={handleAddButton}
              handleClearAll={handleClearAll}
              exportFormats={exportFormats}
              currentStep={currentStep}
              totalSteps={totalSteps}
              diagramTitle={diagramTitle}
              setDiagramTitle={setDiagramTitle}
            />
            <MemoryWindow
              globalsItems={globalsItems}
              stackItems={stackItems}
              heapItems={heapItems}
              frameItems={frameItems}
              objectItems={objectItems}
              onInputChange={onInputChange}
              onDelete={onDelete}
              totalSteps={totalSteps}
              lineNumber={lineNumber}
              setLineNumber={setLineNumber}
              currentStep={currentStep}
              onDeleteStep={handleDeleteStep}
            />
          </div>
          <div className="flex flex-col w-1/3 h-full border-purple-600 rounded-xl">
            <CodeWindow
              code={code}
              setCode={setCode}
              lineNumber={lineNumber}
              previousLineNumber={previousLineNumber}
            />
            <VariablesWindow
              variableItems={variableItems}
              activeFrames={activeFrames}
              activeReturns={activeReturns}
              activeObjects={activeObjects}
              onInputChange={onInputChange}
            />
          </div>
        </div>
      </div>
      <DragOverlay
        dropAnimation={{
          duration: 125,
          easing: "linear",
        }}
      >
        {activeDragItem ? (
          <VariableButton
            id={activeDragItem.id}
            name={activeDragItem.name}
            value={activeDragItem.value}
            type={activeDragItem.type}
            position={activeDragItem.position}
            items={activeDragItem.items || []}
            onInputChange={onInputChange}
            onDelete={onDelete}
          />
        ) : null}
      </DragOverlay>
    </DndContext>
  );
};

export default VisPage;
