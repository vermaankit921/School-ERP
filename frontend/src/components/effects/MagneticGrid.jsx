import { useRef, useState, useEffect } from 'react';

const MagneticGrid = ({ 
  className = '', 
  gridColor = 'rgba(255, 255, 255, 0.08)',
  glowColor = 'rgba(139, 92, 246, 0.6)',
  cellSize = 25,
  magneticRadius = 150,
  magneticStrength = 15
}) => {
  const containerRef = useRef(null);
  const [mousePos, setMousePos] = useState({ x: -1000, y: -1000 });
  const [dots, setDots] = useState([]);
  const [dimensions, setDimensions] = useState({ width: 0, height: 0 });

  // Calculate grid dots on mount and resize
  useEffect(() => {
    const updateDimensions = () => {
      if (containerRef.current) {
        const rect = containerRef.current.getBoundingClientRect();
        setDimensions({ width: rect.width, height: rect.height });
        
        // Generate grid dots
        const newDots = [];
        const cols = Math.ceil(rect.width / cellSize);
        const rows = Math.ceil(rect.height / cellSize);
        
        for (let i = 0; i <= rows; i++) {
          for (let j = 0; j <= cols; j++) {
            newDots.push({
              id: `${i}-${j}`,
              x: j * cellSize,
              y: i * cellSize,
              originalX: j * cellSize,
              originalY: i * cellSize,
            });
          }
        }
        setDots(newDots);
      }
    };

    updateDimensions();
    window.addEventListener('resize', updateDimensions);
    return () => window.removeEventListener('resize', updateDimensions);
  }, [cellSize]);

  const handleMouseMove = (e) => {
    if (!containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    setMousePos({
      x: e.clientX - rect.left,
      y: e.clientY - rect.top,
    });
  };

  const handleMouseLeave = () => {
    setMousePos({ x: -1000, y: -1000 });
  };

  return (
    <div
      ref={containerRef}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      className={`absolute inset-0 overflow-hidden pointer-events-auto ${className}`}
    >
      {/* Static Grid Lines (background) */}
      <div 
        className="absolute inset-0"
        style={{
          backgroundImage: `
            linear-gradient(${gridColor} 1px, transparent 1px),
            linear-gradient(90deg, ${gridColor} 1px, transparent 1px)
          `,
          backgroundSize: `${cellSize}px ${cellSize}px`,
        }}
      />

      {/* Animated Dots with Magnetic Effect */}
      <svg 
        className="absolute inset-0 w-full h-full pointer-events-none"
        style={{ overflow: 'visible' }}
      >
        {dots.map((dot) => {
          // Calculate distance from mouse
          const dx = mousePos.x - dot.originalX;
          const dy = mousePos.y - dot.originalY;
          const distance = Math.sqrt(dx * dx + dy * dy);
          
          // Magnetic effect
          let offsetX = 0;
          let offsetY = 0;
          let opacity = 0.3;
          let size = 1;
          
          if (distance < magneticRadius) {
            const force = (magneticRadius - distance) / magneticRadius;
            offsetX = (dx / distance) * force * magneticStrength;
            offsetY = (dy / distance) * force * magneticStrength;
            opacity = 0.3 + force * 0.7;
            size = 1 + force * 3;
          }
          
          return (
            <circle
              key={dot.id}
              cx={dot.originalX + offsetX}
              cy={dot.originalY + offsetY}
              r={size}
              fill={distance < magneticRadius ? glowColor : gridColor}
              style={{
                opacity: opacity,
                transition: 'r 0.2s ease-out, fill 0.3s ease-out',
                filter: distance < magneticRadius / 2 ? `drop-shadow(0 0 ${size * 2}px ${glowColor})` : 'none',
              }}
            />
          );
        })}
      </svg>

      {/* Cursor Aurora Glow */}
      <div
        className="absolute pointer-events-none transition-opacity duration-300"
        style={{
          width: '300px',
          height: '300px',
          left: `${mousePos.x - 150}px`,
          top: `${mousePos.y - 150}px`,
          background: `radial-gradient(circle, ${glowColor} 0%, transparent 60%)`,
          filter: 'blur(30px)',
          opacity: mousePos.x < 0 ? 0 : 0.4,
        }}
      />
    </div>
  );
};

export default MagneticGrid;