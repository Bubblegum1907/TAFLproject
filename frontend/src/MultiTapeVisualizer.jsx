import React, { useEffect, useRef } from 'react';

const injectPastelCSS = () => {
  const styleId = 'pastel-visualizer-css';
  if (document.getElementById(styleId)) return;
  const style = document.createElement('style');
  style.id = styleId;
  style.innerHTML = `
    .no-scrollbar::-webkit-scrollbar { display: none; }
    .no-scrollbar { -ms-overflow-style: none; scrollbar-width: none; }

    @keyframes sakuraPulse {
      0% { transform: scale(1); opacity: 0.8; }
      50% { transform: scale(1.1); opacity: 0.4; }
      100% { transform: scale(1); opacity: 0.8; }
    }
    .sakura-head {
      animation: sakuraPulse 2s infinite ease-in-out;
    }
  `;
  document.head.appendChild(style);
};

const MultiTapeVisualizer = ({ tapes, heads, state, stepCount }) => {
  const tapeRefs = [useRef(null), useRef(null), useRef(null)];

  useEffect(() => { injectPastelCSS(); }, []);

  useEffect(() => {
    heads.forEach((headPos, index) => {
      const container = tapeRefs[index].current;
      if (container) {
        const activeCell = container.children[headPos];
        if (activeCell) {
          activeCell.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'center' });
        }
      }
    });
  }, [heads, tapes]);

  return (
    <div className="w-full bg-white/60 rounded-[40px] p-10 border-4 border-white shadow-xl backdrop-blur-sm">
      
      <div className="flex justify-between items-center mb-10">
        <div className="flex gap-4">
          <div className="bg-[#FEF9C3] border-2 border-[#FDE68A] p-4 rounded-2xl text-center min-w-[100px]">
            <span className="block text-[10px] text-[#A18111] uppercase font-black mb-1">State</span>
            <span className="text-xl font-mono font-bold text-[#856404]">{state || '---'}</span>
          </div>
          <div className="bg-[#E0E7FF] border-2 border-[#C7D2FE] p-4 rounded-2xl text-center min-w-[100px]">
            <span className="block text-[10px] text-[#4338CA] uppercase font-black mb-1">Steps</span>
            <span className="text-xl font-mono font-bold text-[#3730A3]">{stepCount ?? 0}</span>
          </div>
        </div>
      </div>

      <div className="flex flex-col gap-10">
        {tapes.map((tapeString, tapeIndex) => {
          const tapeArray = tapeString.split('');
          const headPos = heads[tapeIndex];

          return (
            <div key={tapeIndex} className="relative">
              <span className="text-[11px] font-black text-[#888] uppercase tracking-[0.3em] mb-2 block ml-4">
                Memory Ribbon 0{tapeIndex + 1}
              </span>
              
              <div 
                ref={tapeRefs[tapeIndex]}
                className="flex flex-row gap-2 overflow-x-auto p-6 no-scrollbar scroll-smooth bg-[#FFF] rounded-3xl border-2 border-[#F3F0FF] shadow-inner relative"
              >
                {tapeArray.map((symbol, charIndex) => {
                  const isHead = charIndex === headPos;
                  return (
                    <div
                      key={charIndex}
                      className="flex-shrink-0 w-12 h-12 flex items-center justify-center relative"
                    >
                      {isHead && (
                        <div className="absolute inset-0 bg-[#FFD1DA] rounded-full sakura-head border-2 border-[#FFB3C1]"></div>
                      )}
                      
                      <span className={`text-xl font-mono relative z-10 transition-colors duration-300
                        ${isHead 
                          ? 'text-[#A64452] font-black' 
                          : 'text-[#888] font-bold' 
                        }`}>
                        {symbol === 'B' ? '♡' : symbol}
                      </span>
                    </div>
                  );
                })}
                <div className="flex-shrink-0 w-24"></div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default MultiTapeVisualizer;