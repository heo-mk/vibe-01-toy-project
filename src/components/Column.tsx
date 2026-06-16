import { SortableContext, useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { Plus } from "lucide-react";
import { useMemo, useState } from "react";
import type { Card as CardType, Column as ColumnType, Id } from "../types";
import Card from "./Card";

interface Props {
  column: ColumnType;
  cards: CardType[];
  addCard: (columnId: Id, title: string, description: string) => void;
  deleteCard: (id: Id) => void;
}

function Column({ column, cards, addCard, deleteCard }: Props) {
  const [isAdding, setIsAdding] = useState(false);
  const [newCardTitle, setNewCardTitle] = useState("");
  const [newCardDesc, setNewCardDesc] = useState("");

  const cardIds = useMemo(() => cards.map((c) => c.id), [cards]);

  const {
    setNodeRef,
    attributes,
    listeners,
    transform,
    transition,
    isDragging,
  } = useSortable({
    id: column.id,
    data: {
      type: "Column",
      column,
    },
  });

  const style = {
    transition,
    transform: CSS.Transform.toString(transform),
  };

  const handleAddCard = () => {
    if (!newCardTitle.trim()) return;
    addCard(column.id, newCardTitle, newCardDesc);
    setIsAdding(false);
    setNewCardTitle("");
    setNewCardDesc("");
  };

  if (isDragging) {
    return (
      <div
        ref={setNodeRef}
        style={style}
        className="
          bg-column-bg/50
          w-[350px]
          h-[600px]
          max-h-[600px]
          rounded-2xl
          border-2 border-rose-500
          opacity-50
          flex flex-col
        "
      />
    );
  }

  return (
    <div
      ref={setNodeRef}
      style={style}
      className="
        bg-column-bg
        w-[350px]
        h-[600px]
        max-h-[600px]
        rounded-2xl
        flex flex-col
        shadow-lg
        border border-slate-700/50
      "
    >
      {/* Column Header */}
      <div
        {...attributes}
        {...listeners}
        className="
          p-4 font-bold text-slate-100 border-b border-slate-700/50
          flex items-center justify-between
          cursor-grab active:cursor-grabbing
          rounded-t-2xl
          hover:bg-slate-800/50 transition-colors
        "
      >
        <div className="flex gap-2 items-center">
          <div className="bg-slate-700 px-3 py-1 text-sm rounded-full shadow-inner">
            {cards.length}
          </div>
          <span className="tracking-wide">{column.title}</span>
        </div>
      </div>

      {/* Column Content */}
      <div className="flex-1 flex flex-col gap-4 p-4 overflow-x-hidden overflow-y-auto column-scroll">
        <SortableContext items={cardIds}>
          {cards.map((card) => (
            <Card key={card.id} card={card} deleteCard={deleteCard} />
          ))}
        </SortableContext>
      </div>

      {/* Column Footer */}
      <div className="p-4 border-t border-slate-700/50">
        {isAdding ? (
          <div className="flex flex-col gap-3">
            <input
              autoFocus
              className="w-full bg-slate-900/50 border border-slate-600 rounded-lg p-2 text-sm text-white placeholder-slate-400 focus:outline-none focus:border-indigo-500 transition-colors"
              placeholder="카드 제목..."
              value={newCardTitle}
              onChange={(e) => setNewCardTitle(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") handleAddCard();
                if (e.key === "Escape") setIsAdding(false);
              }}
            />
            <textarea
              className="w-full bg-slate-900/50 border border-slate-600 rounded-lg p-2 text-sm text-white placeholder-slate-400 focus:outline-none focus:border-indigo-500 transition-colors resize-none h-20"
              placeholder="설명 (선택사항)"
              value={newCardDesc}
              onChange={(e) => setNewCardDesc(e.target.value)}
            />
            <div className="flex justify-end gap-2">
              <button
                onClick={() => setIsAdding(false)}
                className="px-3 py-1.5 text-sm text-slate-400 hover:text-slate-200 transition-colors"
              >
                취소
              </button>
              <button
                onClick={handleAddCard}
                className="px-3 py-1.5 text-sm bg-indigo-500 hover:bg-indigo-600 text-white rounded-lg transition-colors font-medium shadow-sm"
              >
                추가
              </button>
            </div>
          </div>
        ) : (
          <button
            onClick={() => setIsAdding(true)}
            className="
              flex items-center gap-2
              w-full p-3 rounded-xl
              text-slate-400 hover:text-slate-100 hover:bg-slate-700/50
              transition-all duration-200
              group
            "
          >
            <Plus size={18} className="group-hover:scale-110 transition-transform" />
            <span className="font-medium text-sm">카드 추가</span>
          </button>
        )}
      </div>
    </div>
  );
}

export default Column;
