import { useState, useEffect } from "react";
import {
  clearDiagram,
  loadDiagram,
  saveDiagram,
} from "../storage/diagramStorage";
import { DEFAULT_CODE } from "../constants";

export default function useDiagram() {
  // diagramTitle (string): diagram title
  const [diagramTitle, setDiagramTitle] = useState("untitled-diagram");

  //  currentStep (int): current step of the diagram
  const [currentStep, setCurrentStep] = useState(1);

  //  totalSteps (int): total steps in the diagram so far
  const [totalSteps, setTotalSteps] = useState(1);

  //  lineNumber (string): line number that corresponds to the current step
  const [lineNumber, setLineNumber] = useState("");

  //  globalsItems (array): array containing the variable/return/stack/heap objects in the globals
  //  section for the current step
  const [globalsItems, setGlobalsItems] = useState([]);

  //  stackItems (array): array containing the variable/return/stack/heap objects in the stack section
  //  for the current step
  const [stackItems, setStackItems] = useState([]);

  //  heapItems (array): array containing the variable/return/stack/heap objects in the heap section
  //  for the current step
  const [heapItems, setHeapItems] = useState([]);

  //  frameItems(array): array of objects where keys are frameIDs and values are all variable/return/
  //  stack/heap objects in all stack frames for the current step
  const [frameItems, setFrameItems] = useState([]);

  //  objectItems(array): array of objects where keys are objectIDs and values are all variable/return/
  //  stack/heap objects in all heapObjects for the current step
  const [objectItems, setObjectItems] = useState([]);

  //  stepData (object): object where keys are step numbers and values are
  const [stepData, setStepData] = useState(() => {
    try {
      const parsedData = loadDiagram();
      if (parsedData) {
        setDiagramTitle(parsedData.metadata.title);
        setTotalSteps(parsedData.metadata.totalSteps);
        setGlobalsItems(parsedData.content[1].globals);
        setStackItems(parsedData.content[1].stack);
        setHeapItems(parsedData.content[1].heap);
        setFrameItems(parsedData.content[1].frames);
        setObjectItems(parsedData.content[1].objects);
        setLineNumber(parsedData.content[1].line);
        setCurrentStep(1);
        return parsedData.content;
      } else {
        return {};
      }
    } catch (error) {
      console.error("error parsing saved data from local storage:", error);
    }
  });

  // code that lives in the codeWindow component, initializing with a default example code snippet
  const [code, setCode] = useState(() => {
    const savedCode = loadDiagram()?.code;
    if (savedCode) {
      return savedCode;
    }
    return DEFAULT_CODE;
  });

  //  previousLineNumber (string): line number that corresponds to the previous step
  const previousLineNumber =
    currentStep > 1 ? (stepData?.[currentStep - 1]?.line ?? "") : "";

  // handleDeleteStep():
  //  function to delete the current step, resets view to (current step - 1)
  const handleDeleteStep = () => {
    if (totalSteps === 1) {
      setLineNumber("");
      setTotalSteps(1);
      setCurrentStep(1);
      setGlobalsItems([]);
      setStackItems([]);
      setHeapItems([]);
      setFrameItems([]);
      setObjectItems([]);
      setStepData({});
    } else {
      const oldCurrentStep = currentStep;
      // if deleting step 1, show what was step 2; otherwise show the previous step
      const viewStep = currentStep === 1 ? 2 : currentStep - 1;
      const newCurrentStep = currentStep === 1 ? 1 : currentStep - 1;

      setTotalSteps(totalSteps - 1);
      setCurrentStep(newCurrentStep);
      setGlobalsItems(stepData[viewStep].globals);
      setStackItems(stepData[viewStep].stack);
      setHeapItems(stepData[viewStep].heap);
      setFrameItems(stepData[viewStep].frames);
      setObjectItems(stepData[viewStep].objects);
      setLineNumber(stepData[viewStep].line);

      const newStepData = {};
      for (let i = 1; i < oldCurrentStep; i++) {
        newStepData[i] = stepData[i];
      }
      for (let i = oldCurrentStep + 1; i <= totalSteps; i++) {
        newStepData[i - 1] = stepData[i];
      }
      setStepData(newStepData);
    }
  };

  // handlePreviousButton() :
  //  function to handle previous button click
  //  1. sets currentStep to currentStep - 1
  //  2. sets globalsItems, stackItems, heapItems, frameItems, objectItems, lineNumber to
  //     saved values from previous step's stepData
  const handlePreviousButton = () => {
    if (currentStep > 1) {
      const newStepCount = currentStep - 1;
      setCurrentStep((prev) => prev - 1);

      setStepData((prev) => {
        const updatedStepData = {
          ...prev,
          [currentStep]: {
            globals: globalsItems,
            stack: stackItems,
            heap: heapItems,
            frames: frameItems,
            objects: objectItems,
            line: lineNumber,
          },
        };

        const previousStepData = updatedStepData[newStepCount];
        if (previousStepData) {
          setGlobalsItems(previousStepData.globals);
          setStackItems(previousStepData.stack);
          setHeapItems(previousStepData.heap);
          setFrameItems(previousStepData.frames);
          setObjectItems(previousStepData.objects);
          setLineNumber(previousStepData.line);
          setCurrentStep(newStepCount);
        }
        return updatedStepData;
      });
    }
  };

  // handleNextButton() :
  //  function to handle next button click
  //  1. sets currentStep to currentStep + 1
  //  2. sets globalsItems, stackItems, heapItems, frameItems, objectItems, lineNumber to
  //     saved values from next step's stepData
  const handleNextButton = () => {
    if (currentStep < totalSteps) {
      const newStepCount = currentStep + 1;
      setCurrentStep((prev) => prev + 1);

      setStepData((prev) => {
        const updatedStepData = {
          ...prev,
          [currentStep]: {
            globals: globalsItems,
            stack: stackItems,
            heap: heapItems,
            frames: frameItems,
            objects: objectItems,
            line: lineNumber,
          },
        };

        const nextStepData = updatedStepData[newStepCount];
        if (nextStepData) {
          setGlobalsItems(nextStepData.globals);
          setStackItems(nextStepData.stack);
          setHeapItems(nextStepData.heap);
          setFrameItems(nextStepData.frames);
          setObjectItems(nextStepData.objects);
          setLineNumber(nextStepData.line);
          setCurrentStep(newStepCount);
        }
        return updatedStepData;
      });
    }
  };

  // handleAddButton() :
  //  function to add a new step
  //  1. sets currentStep to currentStep + 1
  //  2. increments totalSteps
  //  3. sets globalsItems, stackItems, heapItems, frameItems, objectItems, lineNumber to
  //     saved values from previous step's stepData
  const handleAddButton = () => {
    const newStepCount = currentStep + 1;
    setCurrentStep((prev) => prev + 1);
    if (newStepCount > Object.keys(stepData).length) {
      setTotalSteps((prev) => prev + 1);
      setLineNumber("");
    }

    setStepData((prev) => {
      const updatedStepData = {
        ...prev,
        [currentStep]: {
          globals: globalsItems,
          stack: stackItems,
          heap: heapItems,
          frames: frameItems,
          objects: objectItems,
          line: lineNumber,
        },
      };

      const newStepData = updatedStepData[newStepCount];
      if (newStepData) {
        setGlobalsItems(newStepData.globals);
        setStackItems(newStepData.stack);
        setHeapItems(newStepData.heap);
        setFrameItems(newStepData.frames);
        setObjectItems(newStepData.objects);
        setLineNumber(newStepData.line);
        setCurrentStep(newStepCount);
      }
      return updatedStepData;
    });
  };

  // handleClearAll() : function to clear all data and reset diagram
  const handleClearAll = () => {
    setDiagramTitle("untitled diagram");
    setLineNumber("");
    setTotalSteps(1);
    setCurrentStep(1);
    setGlobalsItems([]);
    setStackItems([]);
    setHeapItems([]);
    setFrameItems([]);
    setObjectItems([]);
    setStepData({});
    setCode(DEFAULT_CODE);

    clearDiagram();
  };

  // useEffect to save changes to local storage on every change to memory state variables, diagram title, line number, codeWindow, or total steps
  useEffect(() => {
    const newStepData = {
      ...stepData,
      [currentStep]: {
        globals: globalsItems,
        stack: stackItems,
        heap: heapItems,
        frames: frameItems,
        objects: objectItems,
        line: lineNumber,
      },
    };

    const snapData = {
      metadata: {
        title: diagramTitle,
        snapletVersion: 1,
        totalSteps: totalSteps,
      },
      content: newStepData,
      code: code,
    };

    saveDiagram(snapData);
  }, [
    globalsItems,
    stackItems,
    heapItems,
    frameItems,
    objectItems,
    diagramTitle,
    totalSteps,
    lineNumber,
    code,
  ]);

  // onMemoryInputChange(id, name, value, position) :
  //  updates memory state (globals/stack/heap/frames/objects) when a block's text inputs change
  const onMemoryInputChange = (id, name, value, position) => {
    if (position === "globals") {
      setGlobalsItems((prev) =>
        prev.map((item) =>
          item.id === id ? { ...item, name: name, value: value } : item,
        ),
      );
    } else if (position === "stack") {
      setStackItems((prev) =>
        prev.map((item) =>
          item.id === id ? { ...item, name: name, value: value } : item,
        ),
      );
    } else if (position === "heap") {
      setHeapItems((prev) =>
        prev.map((item) =>
          item.id === id ? { ...item, name: name, value: value } : item,
        ),
      );
    } else if (position.startsWith("stack-frame-")) {
      const frameID = position.replace("stack-frame-", "");
      setFrameItems((prev) => ({
        ...prev,
        [frameID]: prev[frameID].map((item) =>
          item.id === id ? { ...item, name: name, value: value } : item,
        ),
      }));
    } else if (position.startsWith("heap-object-")) {
      const objectID = position.replace("heap-object-", "");
      setObjectItems((prev) => ({
        ...prev,
        [objectID]: prev[objectID].map((item) =>
          item.id === id ? { ...item, name: name, value: value } : item,
        ),
      }));
    }
  };

  // onDelete(id, type, position) :
  //  function to remove object from corresponding state variable when it is deleted from UI
  const onDelete = (id, type, position) => {
    if (type === "frame") {
      setFrameItems((prev) => {
        const { [id]: removed, ...rest } = prev;
        return rest;
      });
    }
    if (type === "object") {
      setObjectItems((prev) => {
        const { [id]: removed, ...rest } = prev;
        return rest;
      });
    }
    if (position === "globals") {
      setGlobalsItems(globalsItems.filter((item) => item.id !== id));
    } else if (position === "stack") {
      setStackItems(stackItems.filter((item) => item.id !== id));
    } else if (position === "heap") {
      setHeapItems(heapItems.filter((item) => item.id !== id));
    } else if (position.startsWith("stack-frame-")) {
      const frameID = position.replace("stack-frame-", "");
      setFrameItems((prev) => ({
        ...prev,
        [frameID]: prev[frameID].filter((item) => item.id !== id),
      }));
    } else if (position.startsWith("heap-object-")) {
      const objectID = position.replace("heap-object-", "");
      setObjectItems((prev) => ({
        ...prev,
        [objectID]: prev[objectID].filter((item) => item.id !== id),
      }));
    }
  };

  // moveItem(item, overId) : moves a dragged item into the memory region / container it was dropped on
  //  1. checks drag item's source (bank || globals || stack || heap || frame || object)
  //  2. adds the drag item to the state variable corresponding to its destination
  //  3. removes the drag item from the state variable corresponding to its source
  //  returns draggedFromBank so the caller can replenish the bank
  const moveItem = (item, overId) => {
    const draggedFromGlobals = globalsItems.some(
      (globalsItem) => globalsItem.id === item.id,
    );
    const draggedFromStack = stackItems.some(
      (stackItem) => stackItem.id === item.id,
    );
    const draggedFromHeap = heapItems.some(
      (heapItem) => heapItem.id === item.id,
    );
    const draggedFromFrame = item.position.startsWith("stack-frame-");
    const draggedFromObject = item.position.startsWith("heap-object-");
    const draggedFromBank =
      !draggedFromGlobals &&
      !draggedFromStack &&
      !draggedFromHeap &&
      !draggedFromFrame &&
      !draggedFromObject;

    if (overId === "globals-area") {
      if (!draggedFromGlobals) {
        setGlobalsItems((prev) => [...prev, { ...item, position: "globals" }]);
      }
      if (draggedFromHeap) {
        setHeapItems(heapItems.filter((heapItem) => heapItem.id !== item.id));
      }
      if (draggedFromStack) {
        setStackItems(
          stackItems.filter((stackItem) => stackItem.id !== item.id),
        );
      }
      if (draggedFromFrame) {
        const oldFrameID = item.position.replace("stack-frame-", "");
        setFrameItems((prev) => ({
          ...prev,
          [oldFrameID]: prev[oldFrameID].filter(
            (frameItem) => frameItem.id !== item.id,
          ),
        }));
      }
      if (draggedFromObject) {
        const oldObjectID = item.position.replace("heap-object-", "");
        setObjectItems((prev) => ({
          ...prev,
          [oldObjectID]: prev[oldObjectID].filter(
            (objectItem) => objectItem.id !== item.id,
          ),
        }));
      }
    } else if (overId === "stack-area") {
      if (!draggedFromStack) {
        setStackItems((prev) => [...prev, { ...item, position: "stack" }]);
      }
      if (draggedFromGlobals) {
        setGlobalsItems(
          globalsItems.filter((globalsItem) => globalsItem.id !== item.id),
        );
      }
      if (draggedFromHeap) {
        setHeapItems(heapItems.filter((heapItem) => heapItem.id !== item.id));
      }
      if (draggedFromFrame) {
        const oldFrameID = item.position.replace("stack-frame-", "");
        setFrameItems((prev) => ({
          ...prev,
          [oldFrameID]: prev[oldFrameID].filter(
            (frameItem) => frameItem.id !== item.id,
          ),
        }));
      }
      if (draggedFromObject) {
        const oldObjectID = item.position.replace("heap-object-", "");
        setObjectItems((prev) => ({
          ...prev,
          [oldObjectID]: prev[oldObjectID].filter(
            (objectItem) => objectItem.id !== item.id,
          ),
        }));
      }
    } else if (overId === "heap-area") {
      if (!draggedFromHeap) {
        setHeapItems((prev) => [...prev, { ...item, position: "heap" }]);
      }
      if (draggedFromGlobals) {
        setGlobalsItems(
          globalsItems.filter((globalsItem) => globalsItem.id !== item.id),
        );
      }
      if (draggedFromStack) {
        setStackItems(
          stackItems.filter((stackItem) => stackItem.id !== item.id),
        );
      }
      if (draggedFromFrame) {
        const oldFrameID = item.position.replace("stack-frame-", "");
        setFrameItems((prev) => ({
          ...prev,
          [oldFrameID]: prev[oldFrameID].filter(
            (frameItem) => frameItem.id !== item.id,
          ),
        }));
      }
      if (draggedFromObject) {
        const oldObjectID = item.position.replace("heap-object-", "");
        setObjectItems((prev) => ({
          ...prev,
          [oldObjectID]: prev[oldObjectID].filter(
            (objectItem) => objectItem.id !== item.id,
          ),
        }));
      }
    } else if (overId.startsWith("frame-droppable-")) {
      const frameID = overId.replace("frame-droppable-", "");
      const oldFrameID = item.position.replace("stack-frame-", "");
      const oldObjectID = item.position.replace("heap-object-", "");
      if (item.id !== frameID) {
        // to prevent self-drops

        // if the item started out in a section, remove it from that section
        if (draggedFromGlobals) {
          setGlobalsItems(
            globalsItems.filter((globalsItem) => globalsItem.id !== item.id),
          );
        }
        if (draggedFromStack) {
          setStackItems(
            stackItems.filter((stackItem) => stackItem.id !== item.id),
          );
        }
        if (draggedFromHeap) {
          setHeapItems(heapItems.filter((heapItem) => heapItem.id !== item.id));
        }
        if (draggedFromObject) {
          setObjectItems((prev) => ({
            ...prev,
            [oldObjectID]: prev[oldObjectID].filter(
              (objectItem) => objectItem.id !== item.id,
            ),
          }));
        }
        // if the item didn't start out in a stack frame, add it to the destination stack frame's items
        if (!draggedFromFrame) {
          setFrameItems((prev) => ({
            ...prev,
            [frameID]: [
              ...(prev[frameID] || []),
              { ...item, position: `stack-frame-${frameID}` },
            ],
          }));

          // if the item did start out in a stack frame (checking if the drag origin and destination frames
          // are the same, if they are then don't do anything to prevent duplicates)
          // remove the item from the origin's items and add it to the destination's items
        } else if (oldFrameID !== frameID) {
          setFrameItems((prev) => ({
            ...prev,
            [frameID]: [
              ...(prev[frameID] || []),
              { ...item, position: `stack-frame-${frameID}` },
            ],
            [oldFrameID]: prev[oldFrameID].filter(
              (frameItem) => frameItem.id !== item.id,
            ),
          }));
        }
      }
    } else if (overId.startsWith("object-droppable-")) {
      const objectID = overId.replace("object-droppable-", "");
      const oldFrameID = item.position.replace("stack-frame-", "");
      const oldObjectID = item.position.replace("heap-object-", "");
      if (item.id !== objectID) {
        if (draggedFromGlobals) {
          setGlobalsItems(
            globalsItems.filter((globalsItem) => globalsItem.id !== item.id),
          );
        }
        if (draggedFromStack) {
          setStackItems(
            stackItems.filter((stackItem) => stackItem.id !== item.id),
          );
        }
        if (draggedFromHeap) {
          setHeapItems(heapItems.filter((heapItem) => heapItem.id !== item.id));
        }
        if (draggedFromFrame) {
          setFrameItems((prev) => ({
            ...prev,
            [oldFrameID]: prev[oldFrameID].filter(
              (objectItem) => objectItem.id !== item.id,
            ),
          }));
        }
        if (!draggedFromObject) {
          setObjectItems((prev) => ({
            ...prev,
            [objectID]: [
              ...(prev[objectID] || []),
              { ...item, position: `heap-object-${objectID}` },
            ],
          }));
        } else if (oldObjectID !== objectID) {
          // FLAG pre-existing: filters oldFrameID, probably meant oldObjectID (left as-is, logic unchanged)
          setObjectItems((prev) => ({
            ...prev,
            [objectID]: [
              ...(prev[objectID] || []),
              { ...item, position: `heap-object-${objectID}` },
            ],
            [oldFrameID]: prev[oldFrameID].filter(
              (objectItem) => objectItem.id !== item.id,
            ),
          }));
        }
      }
    }
    return draggedFromBank;
  };

  // commitAndRewind() : saves the current step into stepData, resets the view to step 1,
  //  and returns the updated stepData (used before exporting)
  const commitAndRewind = () => {
    const newStepData = {
      ...stepData,
      [currentStep]: {
        globals: globalsItems,
        stack: stackItems,
        heap: heapItems,
        frames: frameItems,
        objects: objectItems,
        line: lineNumber,
      },
    };

    setStepData(newStepData);

    setGlobalsItems(newStepData[1].globals);
    setStackItems(newStepData[1].stack);
    setHeapItems(newStepData[1].heap);
    setFrameItems(newStepData[1].frames);
    setObjectItems(newStepData[1].objects);
    setLineNumber(newStepData[1].line);
    setCurrentStep(1);

    return newStepData;
  };

  // loadSnapData(data) : replaces the whole diagram with parsed .snap data and shows step 1
  const loadSnapData = (data) => {
    setStepData(data.content);
    setDiagramTitle(data.metadata.title);
    setTotalSteps(data.metadata.totalSteps);
    setGlobalsItems(data.content[1].globals);
    setStackItems(data.content[1].stack);
    setHeapItems(data.content[1].heap);
    setFrameItems(data.content[1].frames);
    setObjectItems(data.content[1].objects);
    setLineNumber(data.content[1].line);
    setCurrentStep(1);
    setCode(data.code);
  };

  return {
    // state
    diagramTitle,
    currentStep,
    totalSteps,
    lineNumber,
    globalsItems,
    stackItems,
    heapItems,
    frameItems,
    objectItems,
    code,
    previousLineNumber,
    // setters
    setDiagramTitle,
    setLineNumber,
    setCode,
    // step handlers
    handleAddButton,
    handlePreviousButton,
    handleNextButton,
    handleDeleteStep,
    handleClearAll,
    // memory handlers
    onMemoryInputChange,
    onDelete,
    moveItem,
    // import / export support
    commitAndRewind,
    loadSnapData,
  };
}
