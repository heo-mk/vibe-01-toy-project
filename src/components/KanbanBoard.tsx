import { SortableContext } from "@dnd-kit/sortable";
import { useMemo } from "react";
import type { Card as CardType, Column as ColumnType, Id } from "../types";
import Column from "./Column";

interface Props {
  columns: ColumnType[];
  cards: CardType[];
  addCard: (columnId: Id, title: string, description: string) => void;
  deleteCard: (id: Id) => void;
}

function KanbanBoard({ columns, cards, addCard, deleteCard }: Props) {
  const columnsId = useMemo(() => columns.map((col) => col.id), [columns]);

  return (
    <div className="flex gap-6 items-start h-full">
      <SortableContext items={columnsId}>
        {columns.map((col) => (
          <Column
            key={col.id}
            column={col}
            cards={cards.filter((c) => c.columnId === col.id)}
            addCard={addCard}
            deleteCard={deleteCard}
          />
        ))}
      </SortableContext>
    </div>
  );
}

export default KanbanBoard;
