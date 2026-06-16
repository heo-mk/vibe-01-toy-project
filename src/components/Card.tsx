import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { Trash2 } from "lucide-react";
import type { Card as CardType, Id } from "../types";

interface Props {
  card: CardType;
  deleteCard: (id: Id) => void;
}

function Card({ card, deleteCard }: Props) {
  const {
    setNodeRef,
    attributes,
    listeners,
    transform,
    transition,
    isDragging,
  } = useSortable({
    id: card.id,
    data: {
      type: "Card",
      card,
    },
  });

  const style = {
    transition,
    transform: CSS.Transform.toString(transform),
  };

  if (isDragging) {
    return (
      <div
        ref={setNodeRef}
        style={style}
        className="
          bg-card-bg/50
          border-2 border-rose-500
          p-4 rounded-xl
          min-h-[100px]
          opacity-50
          cursor-grabbing
        "
      />
    );
  }

  return (
    <div
      ref={setNodeRef}
      style={style}
      {...attributes}
      {...listeners}
      className="
        bg-card-bg
        hover:bg-card-hover
        p-4 rounded-xl shadow-sm hover:shadow-md
        cursor-grab
        group relative
        min-h-[100px] flex flex-col justify-between
        transition-colors duration-200
        border border-slate-600/50 hover:border-slate-500
      "
    >
      <div>
        <h3 className="font-medium text-slate-100 mb-2">{card.title}</h3>
        {card.description && (
          <p className="text-sm text-slate-400 whitespace-pre-wrap">{card.description}</p>
        )}
      </div>

      <button
        onClick={(e) => {
          e.stopPropagation(); // 드래그 이벤트 전파 방지
          deleteCard(card.id);
        }}
        className="
          absolute top-3 right-3
          opacity-0 group-hover:opacity-100
          text-slate-400 hover:text-rose-400
          hover:bg-slate-700/50
          p-2 rounded-lg
          transition-all duration-200
        "
      >
        <Trash2 size={16} />
      </button>
    </div>
  );
}

export default Card;
