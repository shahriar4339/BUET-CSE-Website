import React from 'react';

const Logo: React.FC<{ className?: string }> = ({ className = "w-12 h-12" }) => {
  return (
    <div className={`relative ${className} group`}>
      <svg 
        viewBox="0 0 100 100" 
        className="w-full h-full drop-shadow-[0_0_15px_rgba(0,210,255,0.4)]"
        fill="none" 
        xmlns="http://www.w3.org/2000/svg"
      >
        {/* Gear Teeth */}
        <g className="animate-[spin_20s_linear_infinite] origin-center">
          {[...Array(12)].map((_, i) => (
            <rect
              key={i}
              x="45"
              y="2"
              width="10"
              height="10"
              fill="#1e3a8a"
              transform={`rotate(${i * 30} 50 50)`}
              rx="1"
            />
          ))}
          <circle cx="50" cy="50" r="42" fill="#1e3a8a" />
        </g>

        {/* Inner Circle */}
        <circle cx="50" cy="50" r="38" fill="#111827" />
        
        {/* Background Patterns (Top - Circuits) */}
        <mask id="topMask">
          <rect x="0" y="0" width="100" height="50" fill="white" />
        </mask>
        <g mask="url(#topMask)" opacity="0.3">
          <path d="M20 30 H40 V15 H60 V40" stroke="#00d2ff" strokeWidth="0.5" />
          <path d="M70 20 V45 H50 V30" stroke="#00d2ff" strokeWidth="0.5" />
          <circle cx="40" cy="15" r="1.5" fill="#00d2ff" />
          <circle cx="60" cy="40" r="1.5" fill="#00d2ff" />
        </g>

        {/* Background Patterns (Bottom - Network) */}
        <mask id="bottomMask">
          <rect x="0" y="50" width="100" height="50" fill="white" />
        </mask>
        <g mask="url(#bottomMask)" opacity="0.3">
          <circle cx="30" cy="70" r="1" fill="#00d2ff" />
          <circle cx="70" cy="70" r="1" fill="#00d2ff" />
          <circle cx="50" cy="85" r="1" fill="#00d2ff" />
          <line x1="30" y1="70" x2="70" y2="70" stroke="#00d2ff" strokeWidth="0.2" />
          <line x1="30" y1="70" x2="50" y2="85" stroke="#00d2ff" strokeWidth="0.2" />
          <line x1="70" y1="70" x2="50" y2="85" stroke="#00d2ff" strokeWidth="0.2" />
        </g>

        {/* Center Band */}
        <rect x="12" y="42" width="76" height="16" fill="#00d2ff" rx="2" />
        <text 
          x="50" 
          y="54" 
          textAnchor="middle" 
          fill="#111827" 
          fontSize="10" 
          fontWeight="900" 
          fontFamily="sans-serif"
          letterSpacing="1"
        >
          CSE
        </text>

        {/* BUET Text */}
        <text 
          x="50" 
          y="78" 
          textAnchor="middle" 
          fill="white" 
          fontSize="8" 
          fontWeight="bold" 
          fontFamily="sans-serif"
        >
          BUET
        </text>
        <text 
          x="50" 
          y="88" 
          textAnchor="middle" 
          fill="white" 
          fillOpacity="0.5" 
          fontSize="3" 
          fontFamily="sans-serif"
        >
          COMPUTER SCIENCE AND ENGINEERING
        </text>

        {/* Gloss Overlay */}
        <path 
          d="M20 20 Q50 5 80 20" 
          stroke="white" 
          strokeWidth="2" 
          strokeLinecap="round" 
          strokeOpacity="0.1" 
        />
      </svg>
    </div>
  );
};

export default Logo;
