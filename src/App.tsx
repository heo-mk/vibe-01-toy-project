import {
  closestCorners,
  DndContext,
  PointerSensor,
  DragOverlay,
  useSensor,
  useSensors,
} from "@dnd-kit/core";
import type {
  DragEndEvent,
  DragOverEvent,
  DragStartEvent,
} from "@dnd-kit/core";
import { arrayMove } from "@dnd-kit/sortable";
import { useState } from "react";
import { v4 as uuidv4 } from "uuid";
import CardComponent from "./components/Card";
import ColumnComponent from "./components/Column";
import KanbanBoard from "./components/KanbanBoard";
import type { Card, Column, Id } from "./types";

const defaultCols: Column[] = [
  { id: "todo", title: "할 일" },
  { id: "in-progress", title: "진행 중" },
  { id: "done", title: "완료" },
];

const defaultCards: Card[] = [
  { id: uuidv4(), columnId: "todo", title: "Vite 프로젝트 설정", description: "React, TS, Tailwind CSS 초기화" },
  { id: uuidv4(), columnId: "todo", title: "인증 구현", description: "로그인 및 회원가입 페이지" },
  { id: uuidv4(), columnId: "in-progress", title: "칸반 보드 생성", description: "dnd-kit을 이용한 드래그 앤 드롭 기능" },
  { id: uuidv4(), columnId: "done", title: "디자인 시스템", description: "색상, 타이포그래피, 간격 정의" },
];

function App() {
  const [columns] = useState<Column[]>(defaultCols);
  const [cards, setCards] = useState<Card[]>(defaultCards);

  const [activeColumn, setActiveColumn] = useState<Column | null>(null);
  const [activeCard, setActiveCard] = useState<Card | null>(null);

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 3, // 3px 움직여야 드래그 시작 (클릭과 구분)
      },
    })
  );

  const addCard = (columnId: Id, title: string, description: string) => {
    const newCard: Card = {
      id: uuidv4(),
      columnId,
      title,
      description,
    };
    setCards([...cards, newCard]);
  };

  const deleteCard = (id: Id) => {
    setCards(cards.filter((card) => card.id !== id));
  };

  const onDragStart = (event: DragStartEvent) => {
    if (event.active.data.current?.type === "Column") {
      setActiveColumn(event.active.data.current.column);
      return;
    }

    if (event.active.data.current?.type === "Card") {
      setActiveCard(event.active.data.current.card);
      return;
    }
  };

  const onDragOver = (event: DragOverEvent) => {
    const { active, over } = event;
    if (!over) return;

    const activeId = active.id;
    const overId = over.id;

    if (activeId === overId) return;

    const isActiveCard = active.data.current?.type === "Card";
    const isOverCard = over.data.current?.type === "Card";
    const isOverColumn = over.data.current?.type === "Column";

    if (!isActiveCard) return;

    // 시나리오 1: 카드를 다른 카드 위로 드래그 (같은 컬럼이든 다른 컬럼이든)
    if (isOverCard) {
      setCards((cards) => {
        const activeIndex = cards.findIndex((t) => t.id === activeId);
        const overIndex = cards.findIndex((t) => t.id === overId);

        if (cards[activeIndex].columnId !== cards[overIndex].columnId) {
          // 다른 컬럼으로 이동
          const updatedCards = [...cards];
          updatedCards[activeIndex].columnId = cards[overIndex].columnId;
          return arrayMove(updatedCards, activeIndex, overIndex);
        }

        // 같은 컬럼에서 순서 변경
        return arrayMove(cards, activeIndex, overIndex);
      });
    }

    // 시나리오 2: 카드를 빈 컬럼(또는 컬럼 빈 영역)으로 드래그
    if (isOverColumn) {
      setCards((cards) => {
        const activeIndex = cards.findIndex((t) => t.id === activeId);
        
        if (cards[activeIndex].columnId === overId) return cards;

        const updatedCards = [...cards];
        updatedCards[activeIndex].columnId = overId;
        // 컬럼의 맨 마지막에 카드를 추가
        return arrayMove(updatedCards, activeIndex, updatedCards.length - 1);
      });
    }
  };

  const onDragEnd = (event: DragEndEvent) => {
    setActiveColumn(null);
    setActiveCard(null);

    const { over } = event;
    if (!over) return;

    // 만약 컬럼 순서를 변경하는 로직이 있다면 여기서 처리 (현재는 컬럼 순서 고정)
  };

  return (
    <div className="flex flex-col h-screen">
      <header className="p-6 border-b border-slate-700/50 bg-slate-900/50 backdrop-blur-sm z-10 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-indigo-500 flex items-center justify-center text-white font-bold shadow-lg shadow-indigo-500/30">
            K
          </div>
          <h1 className="text-2xl font-bold bg-gradient-to-r from-indigo-400 to-cyan-400 bg-clip-text text-transparent">
            칸반 보드
          </h1>
        </div>
        <div className="text-slate-400 text-sm">
          카드를 드래그하여 워크플로우를 정리하세요
        </div>
      </header>

      <main className="flex-1 overflow-x-auto overflow-y-hidden p-8">
        <DndContext
          sensors={sensors}
          collisionDetection={closestCorners}
          onDragStart={onDragStart}
          onDragOver={onDragOver}
          onDragEnd={onDragEnd}
        >
          <div className="mx-auto h-full w-max flex items-start">
            <KanbanBoard
              columns={columns}
              cards={cards}
              addCard={addCard}
              deleteCard={deleteCard}
            />
          </div>

          <DragOverlay>
            {activeColumn && (
              <ColumnComponent
                column={activeColumn}
                cards={cards.filter((c) => c.columnId === activeColumn.id)}
                addCard={addCard}
                deleteCard={deleteCard}
              />
            )}
            {activeCard && (
              <CardComponent card={activeCard} deleteCard={deleteCard} />
            )}
          </DragOverlay>
        </DndContext>
      </main>
    </div>
  );
}

export default App;
