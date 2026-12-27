import { useState } from "react";
import { v4 as uuidv4 } from "uuid";

export default function useBank() {
  //  variableItems (array): to render new variable objects inside the variable window
  const [variableItems, setVariableItems] = useState([
    { id: uuidv4(), name: "", value: "", type: "variable" },
  ]);

  //  activeFrames (array): to render new frame objects inside the variable window
  const [activeFrames, setActiveFrames] = useState([
    { id: uuidv4(), name: "", value: "", type: "frame" },
  ]);

  //  activeReturns (array): to render new return objects inside the variable window
  const [activeReturns, setActiveReturns] = useState([
    { id: uuidv4(), name: "", value: "", type: "ret" },
  ]);

  //  activeObjects (array): to render new heap objects inside the variable window
  const [activeObjects, setActiveObjects] = useState([
    { id: uuidv4(), name: "", value: "", type: "object" },
  ]);

  // onBankInputChange(id, name, value, type) :
  //  updates bank state when a bank block's text inputs change
  const onBankInputChange = (id, name, value, type) => {
    if (type === "variable") {
      setVariableItems((prev) =>
        prev.map((item) =>
          item.id === id ? { ...item, name: name, value: value } : item,
        ),
      );
    } else if (type === "frame") {
      setActiveFrames((prev) =>
        prev.map((item) =>
          item.id === id ? { ...item, name: name, value: value } : item,
        ),
      );
    } else if (type == "ret") {
      setActiveReturns((prev) =>
        prev.map((item) =>
          item.id === id ? { ...item, name: name, value: value } : item,
        ),
      );
    } else if (type == "object") {
      setActiveObjects((prev) =>
        prev.map((item) =>
          item.id === id ? { ...item, name: name, value: value } : item,
        ),
      );
    }
  };

  const replenish = (item) => {
    if (item.type === "variable") {
      setVariableItems((prev) => [
        ...prev.filter((v) => v.id !== item.id),
        { id: uuidv4(), name: "", value: "", type: "variable" },
      ]);
    }

    if (item.type === "frame") {
      setActiveFrames((prev) => [
        ...prev.filter((v) => v.id !== item.id),
        { id: uuidv4(), name: "", value: "", type: "frame" },
      ]);
    }

    if (item.type === "ret") {
      setActiveReturns((prev) => [
        ...prev.filter((v) => v.id !== item.id),
        { id: uuidv4(), name: "", value: "", type: "ret" },
      ]);
    }

    if (item.type === "object") {
      setActiveObjects((prev) => [
        ...prev.filter((v) => v.id !== item.id),
        { id: uuidv4(), name: "", value: "", type: "object" },
      ]);
    }
  };

  return {
    variableItems,
    activeFrames,
    activeReturns,
    activeObjects,
    onBankInputChange,
    replenish,
  };
}
