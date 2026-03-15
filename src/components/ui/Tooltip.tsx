import React, { useState, useRef, useEffect } from 'react';
import { Info } from 'lucide-react';
import { createPortal } from 'react-dom';

interface TooltipProps {
  content: string;
}

export const Tooltip = ({ content }: TooltipProps) => {
  const [isVisible, setIsVisible] = useState(false);
  const [coords, setCoords] = useState({ top: 0, left: 0 });
  const triggerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    console.log('Tooltip isVisible changed:', isVisible);
    if (isVisible && triggerRef.current) {
      const rect = triggerRef.current.getBoundingClientRect();
      console.log('Tooltip rect:', rect);
      // Calculate position, ensuring it doesn't go off-screen
      let top = rect.bottom + 5;
      let left = rect.left;
      
      // Basic boundary check
      if (left + 256 > window.innerWidth) {
        left = window.innerWidth - 260;
      }
      if (left < 4) {
        left = 4;
      }
      console.log('Tooltip coords:', { top, left });

      setCoords({ top, left });
    }
  }, [isVisible]);

  return (
    <>
      <div 
        ref={triggerRef}
        className="relative inline-block ml-1 cursor-help z-10" 
        onMouseEnter={() => setIsVisible(true)} 
        onMouseLeave={() => setIsVisible(false)}
      >
        <Info 
          size={12} 
          className="text-muted-foreground" 
        />
      </div>
      {isVisible && createPortal(
        <div 
          className="fixed z-[9999] w-64 p-2 text-xs text-popover-foreground bg-popover border border-border rounded-lg shadow-lg"
          style={{ top: `${coords.top}px`, left: `${coords.left}px` }}
        >
          {content}
        </div>,
        document.body
      )}
    </>
  );
};
