import { useState } from "react";
import { PointerSensor, useSensor, useSensors } from "@dnd-kit/core";

export default function useDragAndDrop(diagram, bank) {
  // activeDragItem: state to store item currently being dragged
  const [activeDragItem, setActiveDragItem] = useState(null);

  const pointerSensor = useSensor(PointerSensor);
  const sensors = useSensors(pointerSensor);

  const HandleDragStart = (event) => {
    setActiveDragItem(event.active.data.current);
  };

  // HandleDragEnd(event) : function to handle drag end for active drag item
  //  1. uses diagram.moveItem to move the item to the region its currently over
  //  2. if the drag item's source was the bank, uses bank.replenish to render a new item
  //     in the bank
  //  3. resets the current active drag item to null
  const HandleDragEnd = (event) => {
    const { active, over } = event;

    if (!over || !active.data.current) return;

    const item = active.data.current;

    const fromBank = diagram.moveItem(item, over.id);

    if (fromBank) {
      bank.replenish(item);
    }

    setActiveDragItem(null);
  };

  return { sensors, activeDragItem, HandleDragStart, HandleDragEnd };
}
