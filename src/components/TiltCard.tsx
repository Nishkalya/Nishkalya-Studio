import { useRef, useState, type MouseEvent, type ReactNode } from 'react';
import { computeCardTilt, type CardTilt } from '../utils/studioLogic';

interface TiltCardProps {
  children: ReactNode;
  className?: string;
  maxDeg?: number;
}

const REST_TILT: CardTilt = { rotateX: 0, rotateY: 0, glowX: 50, glowY: 50 };

export function TiltCard({ children, className = '', maxDeg = 9 }: TiltCardProps) {
  const cardRef = useRef<HTMLDivElement | null>(null);
  const [tilt, setTilt] = useState<CardTilt>(REST_TILT);
  const [hovered, setHovered] = useState(false);

  const handleMouseMove = (event: MouseEvent<HTMLDivElement>) => {
    const el = cardRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    setTilt(computeCardTilt(event.clientX, event.clientY, rect, maxDeg));
    setHovered(true);
  };

  const handleMouseLeave = () => {
    setTilt(REST_TILT);
    setHovered(false);
  };

  return (
    <div style={{ perspective: '1000px' }} className="h-full">
      <div
        ref={cardRef}
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
        style={{
          transform: hovered
            ? `rotateX(${tilt.rotateX}deg) rotateY(${tilt.rotateY}deg) translateZ(8px)`
            : 'rotateX(0deg) rotateY(0deg) translateZ(0px)',
          backgroundImage: hovered
            ? `radial-gradient(circle at ${tilt.glowX}% ${tilt.glowY}%, rgba(45, 227, 154, 0.09), rgba(216, 180, 92, 0.06) 35%, transparent 62%)`
            : undefined,
        }}
        className={`h-full transition-[transform,border-color,box-shadow] duration-200 ease-out will-change-transform ${className}`}
      >
        {children}
      </div>
    </div>
  );
}
