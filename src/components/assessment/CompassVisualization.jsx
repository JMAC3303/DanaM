import React from 'react';
import { motion } from 'framer-motion';

const CALLING_LABELS = {
  1: { label: "Restore Right", short: "1" },
  2: { label: "Give Care", short: "2" },
  3: { label: "Multiply Fruit", short: "3" },
  4: { label: "Reveal Meaning", short: "4" },
  5: { label: "Steward Wisdom", short: "5" },
  6: { label: "Guard Trust", short: "6" },
  7: { label: "Bring Hope", short: "7" },
  8: { label: "Protect Truth", short: "8" },
  9: { label: "Weave Peace", short: "9" }
};

export default function CompassVisualization({ results, size = 320 }) {
  const topThree = results?.top_three || [6, 2, 9];
  const primary = topThree[0];
  const secondary = topThree[1];
  const tertiary = topThree[2];
  
  const center = size / 2;
  const outerRadius = size * 0.42;
  const innerRadius = size * 0.28;
  const labelRadius = size * 0.48;
  
  // Calculate positions for 9 points around the compass
  const getPointPosition = (index, radius) => {
    const angle = ((index - 1) * 40 - 90) * (Math.PI / 180);
    return {
      x: center + radius * Math.cos(angle),
      y: center + radius * Math.sin(angle)
    };
  };

  // Get needle angle pointing to primary
  const needleAngle = (primary - 1) * 40;

  return (
    <div className="flex flex-col items-center gap-6">
      <div className="relative" style={{ width: size, height: size }}>
        <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
        {/* Outer glow effect */}
        <defs>
          <filter id="glow" x="-50%" y="-50%" width="200%" height="200%">
            <feGaussianBlur stdDeviation="3" result="coloredBlur"/>
            <feMerge>
              <feMergeNode in="coloredBlur"/>
              <feMergeNode in="SourceGraphic"/>
            </feMerge>
          </filter>
          <linearGradient id="compassGradient" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#F8F9FA" />
            <stop offset="100%" stopColor="#E8ECF0" />
          </linearGradient>
          <linearGradient id="goldGradient" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#F5A623" />
            <stop offset="100%" stopColor="#D4920E" />
          </linearGradient>
          <linearGradient id="needleGradient" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#2A5A8A" />
            <stop offset="100%" stopColor="#1A3A5A" />
          </linearGradient>
        </defs>

        {/* Background circle */}
        <circle 
          cx={center} 
          cy={center} 
          r={outerRadius + 15} 
          fill="url(#compassGradient)"
          stroke="#E0E4E8"
          strokeWidth="2"
        />

        {/* Inner decorative ring */}
        <circle 
          cx={center} 
          cy={center} 
          r={outerRadius} 
          fill="none"
          stroke="#D0D4D8"
          strokeWidth="1"
          strokeDasharray="4 4"
        />

        {/* Connection lines from center to each point */}
        {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((num) => {
          const pos = getPointPosition(num, outerRadius);
          const isTop = topThree.includes(num);
          return (
            <line
              key={`line-${num}`}
              x1={center}
              y1={center}
              x2={pos.x}
              y2={pos.y}
              stroke={isTop ? (num === primary ? "#F5A623" : "#4A90E2") : "#D0D4D8"}
              strokeWidth={isTop ? 2 : 1}
              opacity={isTop ? 0.6 : 0.3}
            />
          );
        })}

        {/* Center cross */}
        <g transform={`translate(${center}, ${center})`}>
          <line x1="-12" y1="0" x2="12" y2="0" stroke="#2A5A8A" strokeWidth="2" opacity="0.3" />
          <line x1="0" y1="-12" x2="0" y2="12" stroke="#2A5A8A" strokeWidth="2" opacity="0.3" />
          <circle r="6" fill="#2A5A8A" opacity="0.2" />
        </g>

        {/* Compass needle */}
        <motion.g
          initial={{ rotate: 0 }}
          animate={{ rotate: needleAngle }}
          transition={{ duration: 2, ease: "easeInOut", delay: 0.3 }}
          style={{ transformOrigin: `${center}px ${center}px` }}
        >
          {/* Blue side (pointing to calling) */}
          <polygon
            points={`${center},${center - innerRadius + 10} ${center - 8},${center} ${center + 8},${center}`}
            fill="url(#needleGradient)"
            filter="url(#glow)"
          />
          {/* White side (opposite direction) */}
          <polygon
            points={`${center},${center + innerRadius - 10} ${center - 8},${center} ${center + 8},${center}`}
            fill="#FFFFFF"
            stroke="#D0D4D8"
            strokeWidth="1"
          />
          <circle cx={center} cy={center} r="8" fill="url(#goldGradient)" />
        </motion.g>

        {/* Number points */}
        {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((num) => {
          const pos = getPointPosition(num, outerRadius);
          const isPrimary = num === primary;
          const isSecondary = num === secondary;
          const isTertiary = num === tertiary;
          const isTop = isPrimary || isSecondary || isTertiary;
          
          let fillColor = "#E0E4E8";
          let strokeColor = "#C0C4C8";
          let textColor = "#666";
          let radius = 16;
          
          if (isPrimary) {
            fillColor = "url(#goldGradient)";
            strokeColor = "#D4920E";
            textColor = "#FFF";
            radius = 22;
          } else if (isSecondary || isTertiary) {
            fillColor = "#4A90E2";
            strokeColor = "#3A80D2";
            textColor = "#FFF";
            radius = 18;
          }
          
          return (
            <motion.g 
              key={num}
              initial={{ scale: 0, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ delay: 0.1 * num, duration: 0.4 }}
            >
              <circle
                cx={pos.x}
                cy={pos.y}
                r={radius}
                fill={fillColor}
                stroke={strokeColor}
                strokeWidth="2"
                filter={isPrimary ? "url(#glow)" : "none"}
              />
              <text
                x={pos.x}
                y={pos.y}
                textAnchor="middle"
                dominantBaseline="central"
                fill={textColor}
                fontSize={isPrimary ? "14" : "12"}
                fontWeight="600"
                fontFamily="system-ui"
              >
                {num}
              </text>
            </motion.g>
          );
        })}
      </svg>

      </div>

      {/* Key/Legend */}
      <div className="grid grid-cols-3 gap-3 max-w-md">
        {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((num) => {
          const isPrimary = num === primary;
          const isSecondary = num === secondary;
          const isTertiary = num === tertiary;
          
          let textColor = 'text-gray-500';
          let numberBgStyle = { backgroundColor: '#E0E4E8' };
          let fontWeight = 'font-normal';
          
          if (isPrimary) {
            textColor = 'text-amber-600';
            numberBgStyle = { backgroundColor: '#F5A623' };
            fontWeight = 'font-bold';
          } else if (isSecondary || isTertiary) {
            textColor = 'text-sky-600';
            numberBgStyle = { backgroundColor: '#4A90E2' };
            fontWeight = 'font-semibold';
          }
          
          return (
            <motion.div
              key={`key-${num}`}
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.8 + 0.05 * num }}
              className="flex items-center gap-2"
            >
              <div className="text-white rounded-full w-6 h-6 flex items-center justify-center text-xs font-semibold flex-shrink-0" style={numberBgStyle}>
                {num}
              </div>
              <span className={`text-sm ${textColor} ${fontWeight}`}>
                {CALLING_LABELS[num].label}
              </span>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}