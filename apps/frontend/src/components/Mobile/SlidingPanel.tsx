import React, { useRef, useEffect, useState } from 'react';
import { Box, IconButton } from '@mui/material';
import { DragHandle as DragIcon } from '@mui/icons-material';

/**
 * Panel Deslizante Mobile com Touch Gestures
 */

interface SlidingPanelProps {
  children: React.ReactNode;
  state: 'collapsed' | 'half' | 'expanded';
  onStateChange: (state: 'collapsed' | 'half' | 'expanded') => void;
  onSwipe: (direction: 'up' | 'down') => void;
}

export const SlidingPanel: React.FC<SlidingPanelProps> = ({
  children,
  state,
  onStateChange,
  onSwipe
}) => {
  const panelRef = useRef<HTMLDivElement>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [startY, setStartY] = useState(0);
  const [currentY, setCurrentY] = useState(0);
  const [initialPanelY, setInitialPanelY] = useState(0);

  // Configurações de altura para cada estado
  const heights = {
    collapsed: '20vh',
    half: '50vh',
    expanded: '80vh'
  };

  // Configurações de backdrop
  const backdropOpacity = {
    collapsed: 0,
    half: 0.3,
    expanded: 0.5
  };

  // Handle touch start
  const handleTouchStart = (e: React.TouchEvent) => {
    const touch = e.touches[0];
    setStartY(touch.clientY);
    setCurrentY(touch.clientY);
    setInitialPanelY(panelRef.current?.getBoundingClientRect().top || 0);
    setIsDragging(true);
  };

  // Handle touch move
  const handleTouchMove = (e: React.TouchEvent) => {
    if (!isDragging) return;
    
    const touch = e.touches[0];
    setCurrentY(touch.clientY);
    
    // Prevenir scroll da página
    e.preventDefault();
  };

  // Handle touch end
  const handleTouchEnd = () => {
    if (!isDragging) return;
    
    const deltaY = currentY - startY;
    const threshold = 50; // Threshold em pixels
    
    if (Math.abs(deltaY) > threshold) {
      if (deltaY > 0) {
        // Swipe down
        onSwipe('down');
      } else {
        // Swipe up
        onSwipe('up');
      }
    }
    
    setIsDragging(false);
  };

  // Handle backdrop click
  const handleBackdropClick = () => {
    if (state === 'expanded') {
      onStateChange('half');
    } else if (state === 'half') {
      onStateChange('collapsed');
    }
  };

  // Handle drag button click
  const handleDragClick = () => {
    if (state === 'collapsed') {
      onStateChange('half');
    } else if (state === 'half') {
      onStateChange('expanded');
    } else {
      onStateChange('collapsed');
    }
  };

  return (
    <>
      {/* Backdrop */}
      <Box
        sx={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          backgroundColor: 'rgba(0, 0, 0, 0.5)',
          opacity: backdropOpacity[state],
          visibility: state === 'collapsed' ? 'hidden' : 'visible',
          transition: 'opacity 0.3s ease, visibility 0.3s ease',
          zIndex: 999,
          pointerEvents: state === 'collapsed' ? 'none' : 'auto'
        }}
        onClick={handleBackdropClick}
      />

      {/* Panel */}
      <Box
        ref={panelRef}
        sx={{
          position: 'fixed',
          bottom: 0,
          left: 0,
          right: 0,
          height: heights[state],
          backgroundColor: 'white',
          borderTopLeftRadius: 16,
          borderTopRightRadius: 16,
          boxShadow: '0 -4px 20px rgba(0, 0, 0, 0.15)',
          transition: isDragging ? 'none' : 'height 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
          transform: isDragging ? `translateY(${Math.max(0, currentY - startY)}px)` : 'none',
          zIndex: 1000,
          display: 'flex',
          flexDirection: 'column',
          overflow: 'hidden'
        }}
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleTouchEnd}
      >
        {/* Drag Handle */}
        <Box
          sx={{
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
            height: '48px',
            cursor: 'pointer',
            borderBottom: '1px solid #e0e0e0'
          }}
          onClick={handleDragClick}
        >
          {/* Visual drag indicator */}
          <Box
            sx={{
              width: 40,
              height: 4,
              backgroundColor: '#ccc',
              borderRadius: 2,
              mb: 1
            }}
          />
        </Box>

        {/* Panel Content */}
        <Box
          sx={{
            flex: 1,
            overflow: 'auto',
            WebkitOverflowScrolling: 'touch'
          }}
        >
          {children}
        </Box>
      </Box>
    </>
  );
};