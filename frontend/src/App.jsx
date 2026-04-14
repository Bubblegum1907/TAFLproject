import React, { useState, useEffect } from 'react';
import MultiTapeVisualizer from './MultiTapeVisualizer';

function App() {
  const [machineData, setMachineData] = useState({
    state: "START",
    tapes: ["", "", ""],
    heads: [0, 0, 0],
    stepCount: 0,
    active: true
  });
  
  const [inputValue, setInputValue] = useState("110+11");

  const handleReset = async () => {
    try {
      const response = await fetch(`http://localhost:8000/reset?input_str=${encodeURIComponent(inputValue)}`);
      const data = await response.json();
      setMachineData({ ...data, stepCount: data.steps || 0, active: true });
    } catch (e) { console.error("Backend offline"); }
  };

  const handleStep = async () => {
    if (!machineData.active) return;
    try {
      const response = await fetch('http://localhost:8000/step');
      const data = await response.json();
      setMachineData({
        state: data.state, tapes: data.tapes, heads: data.heads,
        stepCount: data.steps, active: data.active
      });
    } catch (e) { console.error("Error fetching step:", e); }
  };

  useEffect(() => { handleReset(); }, []);

  return (
    <div className="min-h-screen bg-[#F9F7FF] text-[#5A5A5A]" style={{ fontFamily: "'Noto Sans', sans-serif" }}>
      
      <div className="relative max-w-[1000px] mx-auto py-12 px-6 flex flex-col gap-8">
        
        <header className="flex flex-col sm:flex-row justify-between items-center border-b-2 border-dashed border-[#E0D7FF] pb-8 gap-4">
          <div className="flex flex-col items-center sm:items-start">
            <h1 className="text-4xl font-extrabold text-[#7B61FF] drop-shadow-sm" style={{ fontFamily: "'EB Garamond', serif" }}>
              Multi-head Turing Machine Visualizer
            </h1>
            <p className="text-[#A5A5A5] font-bold text-[10px] tracking-[0.2em] uppercase mt-1">
              Binary Addition
            </p>
          </div>
          
          <div className="w-full max-w-sm">
            <div className="bg-white p-2 rounded-2xl border-2 border-[#F0EFFF] flex gap-2 shadow-sm">
              <input 
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                className="bg-transparent px-4 py-2 flex-1 outline-none font-mono text-[#7B61FF]"
                placeholder="Type here..."
              />
              <button 
                onClick={handleReset}
                className="bg-[#B2F2BB] text-[#2B5A30] px-6 py-2 rounded-xl font-bold text-xs uppercase tracking-widest hover:bg-[#96E0A2] transition-all shadow-[0_4px_0_#8BC397] active:translate-y-1 active:shadow-none"
              >
                Sync
              </button>
            </div>
          </div>
        </header>

        <main>
          <MultiTapeVisualizer {...machineData} />
        </main>

        <div className="flex flex-col items-center gap-6">
          <button 
            onClick={handleStep}
            disabled={!machineData.active}
            className={`
              relative px-14 py-4 rounded-2xl font-black text-xs tracking-[0.2em] transition-all duration-300 uppercase
              ${machineData.active 
                ? 'bg-[#FFD1DA] text-[#A64452] shadow-[0_6px_0_#F4B0BE] hover:-translate-y-1 active:translate-y-1 active:shadow-none' 
                : 'bg-[#EEE] text-[#AAA] cursor-not-allowed'}
            `}
          >
            {machineData.active ? "Compute →" : "Halted"}
          </button>
        </div>
      </div>
    </div>
  );
}

export default App;