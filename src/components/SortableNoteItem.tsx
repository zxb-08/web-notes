import React from 'react';
import { Reorder, useDragControls } from 'motion/react';
import { GripVertical, ChevronUp, ChevronDown } from 'lucide-react';

export interface SortableNote {
  id: string;
  title: string;
  content: string;
  updatedAt: number;
}

interface SortableNoteItemProps {
  note: SortableNote;
  index: number;
  totalCount: number;
  isActive: boolean;
  themeModeSettings: {
    activeNoteBg: string;
    activeNoteText: string;
    cardBg: string;
    cardText: string;
    sidebarBg: string;
  };
  funkyTransition: string;
  funkyShadow: string;
  getNotePreviewText: (html: string) => string;
  onMoveUp: () => void;
  onMoveDown: () => void;
}

export const SortableNoteItem: React.FC<SortableNoteItemProps> = ({
  note,
  index,
  totalCount,
  isActive,
  themeModeSettings,
  funkyTransition,
  funkyShadow,
  getNotePreviewText,
  onMoveUp,
  onMoveDown,
}) => {
  const dragControls = useDragControls();
  const noteCardStyle = isActive
    ? { backgroundColor: themeModeSettings.activeNoteBg, color: themeModeSettings.activeNoteText }
    : { backgroundColor: themeModeSettings.cardBg, color: themeModeSettings.cardText };

  return (
    <Reorder.Item
      value={note}
      dragListener={false}
      dragControls={dragControls}
      style={noteCardStyle}
      whileDrag={{ scale: 1.02, zIndex: 50 }}
      className={`text-left px-3 py-3 sm:px-4 sm:py-3.5 flex flex-row items-center justify-between gap-2.5 ${funkyTransition} ${funkyShadow} border-[3px] border-black select-none`}
    >
      <div
        onPointerDown={(e) => {
          e.stopPropagation();
          dragControls.start(e);
        }}
        className="flex-shrink-0 p-1.5 -ml-1 cursor-grab active:cursor-grabbing touch-none opacity-75 hover:opacity-100 flex items-center justify-center"
        title="Drag to reorder"
        aria-label="Drag to reorder"
      >
        <GripVertical size={18} />
      </div>

      <div className="flex flex-col gap-0.5 flex-1 min-w-0">
        <span className="font-black truncate text-base sm:text-lg uppercase leading-tight">
          {note.title || 'UNTITLED'}
        </span>
        <span className="text-[11px] sm:text-xs opacity-75 truncate font-mono">
          {getNotePreviewText(note.content)}
        </span>
      </div>

      <div className="flex flex-row items-center gap-1 flex-shrink-0">
        <button
          type="button"
          disabled={index === 0}
          onClick={(e) => {
            e.stopPropagation();
            onMoveUp();
          }}
          className="p-1.5 border-[2px] border-black cursor-pointer hover:opacity-80 active:translate-y-[1px] disabled:opacity-25 disabled:cursor-not-allowed transition-all"
          title="Move up"
          aria-label="Move note up"
        >
          <ChevronUp size={15} />
        </button>
        <button
          type="button"
          disabled={index === totalCount - 1}
          onClick={(e) => {
            e.stopPropagation();
            onMoveDown();
          }}
          className="p-1.5 border-[2px] border-black cursor-pointer hover:opacity-80 active:translate-y-[1px] disabled:opacity-25 disabled:cursor-not-allowed transition-all"
          title="Move down"
          aria-label="Move note down"
        >
          <ChevronDown size={15} />
        </button>
      </div>
    </Reorder.Item>
  );
};
