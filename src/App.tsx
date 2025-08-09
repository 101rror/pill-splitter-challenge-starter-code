import React, { useState, useCallback, useRef, useEffect } from 'react';

interface Pill {
  id: string;
  x: number;
  y: number;
  width: number;
  height: number;
  color: string;
  topLeftRadius: boolean;
  topRightRadius: boolean;
  bottomLeftRadius: boolean;
  bottomRightRadius: boolean;
}

interface MousePosition {
  x: number;
  y: number;
}

function App() {
  const [mousePos, setMousePos] = useState<MousePosition>({ x: 0, y: 0 });
  const [pills, setPills] = useState<Pill[]>([]);
  const [isDrawing, setIsDrawing] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [draggedPill, setDraggedPill] = useState<string | null>(null);
  const [drawStart, setDrawStart] = useState<MousePosition | null>(null);
  const [dragOffset, setDragOffset] = useState<MousePosition>({ x: 0, y: 0 });
  const containerRef = useRef<HTMLDivElement>(null);

  const colors = [
    '#FF6B6B', '#4ECDC4', '#45B7D1', '#96CEB4', '#FFEAA7',
    '#DDA0DD', '#98D8C8', '#F7DC6F', '#BB8FCE', '#85C1E9',
    '#F8C471', '#82E0AA', '#F1948A', '#85C1E9', '#D7BDE2'
  ];

  const getRandomColor = useCallback(() => {
    return colors[Math.floor(Math.random() * colors.length)];
  }, [colors]);

  const generateId = useCallback(() => {
    return Math.random().toString(36).substr(2, 9);
  }, []);

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      if (containerRef.current) {
        const rect = containerRef.current.getBoundingClientRect();
        setMousePos({
          x: e.clientX - rect.left,
          y: e.clientY - rect.top
        });
      }
    };

    const container = containerRef.current;
    if (container) {
      container.addEventListener('mousemove', handleMouseMove);
      return () => container.removeEventListener('mousemove', handleMouseMove);
    }
  }, []);

  const handleMouseDown = useCallback((e: React.MouseEvent) => {
    if (e.button !== 0) return;

    const rect = containerRef.current?.getBoundingClientRect();
    if (!rect) return;

    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    const clickedPill = pills.find(pill =>
      x >= pill.x && x <= pill.x + pill.width &&
      y >= pill.y && y <= pill.y + pill.height
    );

    if (clickedPill) {
      setIsDragging(true);
      setDraggedPill(clickedPill.id);
      setDragOffset({
        x: x - clickedPill.x,
        y: y - clickedPill.y
      });
    } else {
      setIsDrawing(true);
      setDrawStart({ x, y });
    }
  }, [pills]);

  const handleMouseMove = useCallback((e: React.MouseEvent) => {
    const rect = containerRef.current?.getBoundingClientRect();
    if (!rect) return;

    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    if (isDragging && draggedPill) {
      setPills(prevPills =>
        prevPills.map(pill =>
          pill.id === draggedPill
            ? { ...pill, x: x - dragOffset.x, y: y - dragOffset.y }
            : pill
        )
      );
    }
  }, [isDragging, draggedPill, dragOffset]);

  const handleMouseUp = useCallback((e: React.MouseEvent) => {
    if (isDrawing && drawStart) {
      const rect = containerRef.current?.getBoundingClientRect();
      if (!rect) return;

      const endX = e.clientX - rect.left;
      const endY = e.clientY - rect.top;

      const width = Math.abs(endX - drawStart.x);
      const height = Math.abs(endY - drawStart.y);

      if (width >= 40 && height >= 40) {
        const newPill: Pill = {
          id: generateId(),
          x: Math.min(drawStart.x, endX),
          y: Math.min(drawStart.y, endY),
          width,
          height,
          color: getRandomColor(),
          topLeftRadius: true,
          topRightRadius: true,
          bottomLeftRadius: true,
          bottomRightRadius: true,
        };

        setPills(prevPills => [...prevPills, newPill]);
      }
    }

    setIsDrawing(false);
    setIsDragging(false);
    setDraggedPill(null);
    setDrawStart(null);
  }, [isDrawing, drawStart, generateId, getRandomColor]);

  const splitPills = useCallback((clickX: number, clickY: number) => {
    const newPills: Pill[] = [];

    pills.forEach(pill => {
      const intersectsVertical = clickX >= pill.x && clickX <= pill.x + pill.width;
      const intersectsHorizontal = clickY >= pill.y && clickY <= pill.y + pill.height;

      if (!intersectsVertical && !intersectsHorizontal) {
        newPills.push(pill);
        return;
      }

      if (intersectsVertical && intersectsHorizontal) {
        const leftWidth = clickX - pill.x;
        const rightWidth = pill.width - leftWidth;
        const topHeight = clickY - pill.y;
        const bottomHeight = pill.height - topHeight;

        if (leftWidth >= 20 && topHeight >= 20) {
          newPills.push({
            ...pill,
            id: generateId(),
            width: leftWidth,
            height: topHeight,
            topRightRadius: false,
            bottomLeftRadius: false,
            bottomRightRadius: false,
          });
        }

        if (rightWidth >= 20 && topHeight >= 20) {
          newPills.push({
            ...pill,
            id: generateId(),
            x: clickX,
            y: pill.y,
            width: rightWidth,
            height: topHeight,
            topLeftRadius: false,
            bottomLeftRadius: false,
            bottomRightRadius: false,
          });
        }

        if (leftWidth >= 20 && bottomHeight >= 20) {
          newPills.push({
            ...pill,
            id: generateId(),
            x: pill.x,
            y: clickY,
            width: leftWidth,
            height: bottomHeight,
            topLeftRadius: false,
            topRightRadius: false,
            bottomRightRadius: false,
          });
        }

        if (rightWidth >= 20 && bottomHeight >= 20) {
          newPills.push({
            ...pill,
            id: generateId(),
            x: clickX,
            y: clickY,
            width: rightWidth,
            height: bottomHeight,
            topLeftRadius: false,
            topRightRadius: false,
            bottomLeftRadius: false,
          });
        }

        if (leftWidth < 20 && topHeight >= 20) {
          newPills.push({
            ...pill,
            id: generateId(),
            x: clickX,
            y: pill.y,
            width: 20,
            height: topHeight,
            topLeftRadius: false,
            bottomLeftRadius: false,
            bottomRightRadius: false,
          });
        }
        if (rightWidth < 20 && topHeight >= 20) {
          newPills.push({
            ...pill,
            id: generateId(),
            x: clickX - 20,
            y: pill.y,
            width: 20,
            height: topHeight,
            topRightRadius: false,
            bottomLeftRadius: false,
            bottomRightRadius: false,
          });
        }
        if (leftWidth >= 20 && topHeight < 20) {
          newPills.push({
            ...pill,
            id: generateId(),
            x: pill.x,
            y: clickY,
            width: leftWidth,
            height: 20,
            topLeftRadius: false,
            topRightRadius: false,
            bottomRightRadius: false,
          });
        }
        if (rightWidth >= 20 && topHeight < 20) {
          newPills.push({
            ...pill,
            id: generateId(),
            x: clickX,
            y: clickY,
            width: rightWidth,
            height: 20,
            topLeftRadius: false,
            topRightRadius: false,
            bottomLeftRadius: false,
          });
        }
        if (leftWidth < 20 && bottomHeight >= 20) {
          newPills.push({
            ...pill,
            id: generateId(),
            x: clickX,
            y: clickY,
            width: 20,
            height: bottomHeight,
            topLeftRadius: false,
            topRightRadius: false,
            bottomLeftRadius: false,
          });
        }
        if (rightWidth < 20 && bottomHeight >= 20) {
          newPills.push({
            ...pill,
            id: generateId(),
            x: clickX - 20,
            y: clickY,
            width: 20,
            height: bottomHeight,
            topLeftRadius: false,
            topRightRadius: false,
            bottomRightRadius: false,
          });
        }
        if (leftWidth >= 20 && bottomHeight < 20) {
          newPills.push({
            ...pill,
            id: generateId(),
            x: pill.x,
            y: clickY - 20,
            width: leftWidth,
            height: 20,
            topRightRadius: false,
            bottomLeftRadius: false,
            bottomRightRadius: false,
          });
        }
        if (rightWidth >= 20 && bottomHeight < 20) {
          newPills.push({
            ...pill,
            id: generateId(),
            x: clickX,
            y: clickY - 20,
            width: rightWidth,
            height: 20,
            topLeftRadius: false,
            bottomLeftRadius: false,
            bottomRightRadius: false,
          });
        }

        if (leftWidth < 20 && topHeight < 20) {
          newPills.push({
            ...pill,
            id: generateId(),
            x: clickX,
            y: clickY,
            width: 20,
            height: 20,
            topLeftRadius: false,
            topRightRadius: false,
            bottomLeftRadius: false,
          });
        }
        if (rightWidth < 20 && topHeight < 20) {
          newPills.push({
            ...pill,
            id: generateId(),
            x: clickX - 20,
            y: clickY,
            width: 20,
            height: 20,
            topLeftRadius: false,
            topRightRadius: false,
            bottomRightRadius: false,
          });
        }
        if (leftWidth < 20 && bottomHeight < 20) {
          newPills.push({
            ...pill,
            id: generateId(),
            x: clickX,
            y: clickY - 20,
            width: 20,
            height: 20,
            topLeftRadius: false,
            bottomLeftRadius: false,
            bottomRightRadius: false,
          });
        }
        if (rightWidth < 20 && bottomHeight < 20) {
          newPills.push({
            ...pill,
            id: generateId(),
            x: clickX - 20,
            y: clickY - 20,
            width: 20,
            height: 20,
            topRightRadius: false,
            bottomLeftRadius: false,
            bottomRightRadius: false,
          });
        }
      } else if (intersectsVertical) {
        const leftWidth = clickX - pill.x;
        const rightWidth = pill.width - leftWidth;

        if (leftWidth >= 20) {
          newPills.push({
            ...pill,
            id: generateId(),
            width: leftWidth,
            topRightRadius: false,
            bottomRightRadius: false,
          });
        } else {
          newPills.push({
            ...pill,
            id: generateId(),
            x: clickX,
            width: 20,
            topLeftRadius: false,
            bottomLeftRadius: false,
          });
        }

        if (rightWidth >= 20) {
          newPills.push({
            ...pill,
            id: generateId(),
            x: clickX,
            width: rightWidth,
            topLeftRadius: false,
            bottomLeftRadius: false,
          });
        } else {
          newPills.push({
            ...pill,
            id: generateId(),
            x: clickX - 20,
            width: 20,
            topRightRadius: false,
            bottomRightRadius: false,
          });
        }
      } else if (intersectsHorizontal) {
        const topHeight = clickY - pill.y;
        const bottomHeight = pill.height - topHeight;

        if (topHeight >= 20) {
          newPills.push({
            ...pill,
            id: generateId(),
            height: topHeight,
            bottomLeftRadius: false,
            bottomRightRadius: false,
          });
        } else {
          newPills.push({
            ...pill,
            id: generateId(),
            y: clickY,
            height: 20,
            topLeftRadius: false,
            topRightRadius: false,
          });
        }

        if (bottomHeight >= 20) {
          newPills.push({
            ...pill,
            id: generateId(),
            y: clickY,
            height: bottomHeight,
            topLeftRadius: false,
            topRightRadius: false,
          });
        } else {
          newPills.push({
            ...pill,
            id: generateId(),
            y: clickY - 20,
            height: 20,
            bottomLeftRadius: false,
            bottomRightRadius: false,
          });
        }
      }
    });

    setPills(newPills);
  }, [pills, generateId]);

  const handleClick = useCallback((e: React.MouseEvent) => {
    if (isDrawing || isDragging) return;
    
    setTimeout(() => {
      if (isDrawing || isDragging) return;
    if (isDrawing || isDragging) return;

      const rect = containerRef.current?.getBoundingClientRect();
      if (!rect) return;

      const clickX = e.clientX - rect.left;
      const clickY = e.clientY - rect.top;

      splitPills(clickX, clickY);
    }, 10);
  }, [splitPills, isDrawing, isDragging]);

  const getBorderRadius = (pill: Pill) => {
    const radius = '20px';
    const topLeft = pill.topLeftRadius ? radius : '0';
    const topRight = pill.topRightRadius ? radius : '0';
    const bottomRight = pill.bottomRightRadius ? radius : '0';
    const bottomLeft = pill.bottomLeftRadius ? radius : '0';
    
    return `${topLeft} ${topRight} ${bottomRight} ${bottomLeft}`;
  };

  const getCurrentDrawingPill = () => {
    if (!isDrawing || !drawStart) return null;

    const width = Math.abs(mousePos.x - drawStart.x);
    const height = Math.abs(mousePos.y - drawStart.y);

    return {
      x: Math.min(drawStart.x, mousePos.x),
      y: Math.min(drawStart.y, mousePos.y),
      width,
      height,
    };
  };

  const currentPill = getCurrentDrawingPill();

  return (
  <div className="w-full h-screen bg-blue-200 overflow-hidden relative select-none">
    <div
      ref={containerRef}
      className="w-full h-full cursor-crosshair"
      onMouseDown={handleMouseDown}
      onMouseMove={handleMouseMove}
      onMouseUp={handleMouseUp}
      onClick={handleClick}
    >
      <div
        className="absolute pointer-events-none z-30"
        style={{
          left: `${mousePos.x}px`,
          top: 0,
          width: '1px',
          height: '100%',
          background: 'linear-gradient(to bottom, rgba(99, 102, 241, 0.6), rgba(99, 102, 241, 0.3))',
          boxShadow: '0 0 4px rgba(99, 102, 241, 0.4)',
        }}
      />
      <div
        className="absolute pointer-events-none z-30"
        style={{
          left: 0,
          top: `${mousePos.y}px`,
          width: '100%',
          height: '1px',
          background: 'linear-gradient(to right, rgba(99, 102, 241, 0.6), rgba(99, 102, 241, 0.3))',
          boxShadow: '0 0 4px rgba(99, 102, 241, 0.4)',
        }}
      />

      {pills.map((pill) => (
        <div
          key={pill.id}
          className="absolute border-2 border-gray-800/20 cursor-grab active:cursor-grabbing transition-all duration-150 ease-out hover:shadow-lg"
          style={{
            left: `${pill.x}px`,
            top: `${pill.y}px`,
            width: `${pill.width}px`,
            height: `${pill.height}px`,
            backgroundColor: pill.color,
            borderRadius: getBorderRadius(pill),
            zIndex: draggedPill === pill.id ? 40 : 20,
            transform: draggedPill === pill.id ? 'scale(1.02)' : 'scale(1)',
            boxShadow:
              draggedPill === pill.id
                ? '0 10px 25px rgba(0, 0, 0, 0.15)'
                : '0 2px 8px rgba(0, 0, 0, 0.1)',
          }}
        />
      ))}

      {currentPill && currentPill.width >= 40 && currentPill.height >= 40 && (
        <div
          className="absolute border-2 border-dashed border-gray-400 bg-gray-200/50 pointer-events-none z-10"
          style={{
            left: `${currentPill.x}px`,
            top: `${currentPill.y}px`,
            width: `${currentPill.width}px`,
            height: `${currentPill.height}px`,
            borderRadius: '20px',
          }}
        />
      )}
    </div>
  </div>
);
}

export default App;