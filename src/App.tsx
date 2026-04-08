import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Terminal, ShieldAlert, Globe, Server, Cpu, Lock, 
  Activity, Database, Crosshair, AlertTriangle, CheckCircle2,
  Wifi, RefreshCw, ChevronRight
} from 'lucide-react';

const TARGETS = [
  "151.0.214.242",
  "420.rh420.xyz",
  "69.rh420.xyz",
  "api.rh420.xyz",
  "cdn.rh420.xyz",
  "thor.rh420.xyz",
  "ws.rh420.xyz",
  "www.rh420.xyz"
];

const BOOT_SEQUENCE = [
  "INITIALIZING SECURE SESSION: A2R2-ADMIN-01...",
  "ESTABLISHING ENCRYPTION: AES-256-GCM... [OK]",
  "LOADING TARGET DATABASE...",
  "COMMENCING DIGITAL FOOTPRINT ANALYSIS...",
  "BYPASSING COUNTERMEASURES... [OK]",
  "INITIALIZING REAL-TIME SCANNER...",
  "ANALYSIS COMPLETE. LAUNCHING DASHBOARD..."
];

interface ScanData {
  target: string;
  openPorts: number[];
  dnsRecords: {
    A?: string[];
    AAAA?: string[];
    MX?: any[];
    TXT?: string[][];
  };
  originDomains: string[];
  vulnerabilityIndex: number;
  timestamp: string;
}

function BootSequence({ onComplete }: { onComplete: () => void }) {
  const [lines, setLines] = useState<string[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);

  useEffect(() => {
    if (currentIndex < BOOT_SEQUENCE.length) {
      const timer = setTimeout(() => {
        setLines(prev => [...prev, BOOT_SEQUENCE[currentIndex]]);
        setCurrentIndex(prev => prev + 1);
      }, Math.random() * 400 + 200);
      return () => clearTimeout(timer);
    } else {
      const timer = setTimeout(onComplete, 1000);
      return () => clearTimeout(timer);
    }
  }, [currentIndex, onComplete]);

  return (
    <div className="min-h-screen bg-[#050505] text-emerald-500 p-8 font-mono flex flex-col justify-end pb-24">
      <div className="max-w-3xl mx-auto w-full space-y-2">
        {lines.map((line, i) => (
          <motion.div 
            key={i}
            initial={{ opacity: 0, x: -10 }}
            animate={{ opacity: 1, x: 0 }}
            className="flex items-start gap-3"
          >
            <span className="text-zinc-600 shrink-0">{`[${new Date().toISOString().split('T')[1].slice(0, -1)}]`}</span>
            <span className={line.includes('[OK]') ? 'text-emerald-400' : 'text-emerald-600'}>
              {line}
            </span>
          </motion.div>
        ))}
        {currentIndex < BOOT_SEQUENCE.length && (
          <motion.div 
            animate={{ opacity: [1, 0] }}
            transition={{ repeat: Infinity, duration: 0.8 }}
            className="w-3 h-5 bg-emerald-500 mt-2"
          />
        )}
      </div>
    </div>
  );
}

function Dashboard() {
  const [activeTarget, setActiveTarget] = useState(TARGETS[0]);
  const [scanData, setScanData] = useState<ScanData | null>(null);
  const [isScanning, setIsScanning] = useState(false);
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null);

  const fetchScanData = async (target: string) => {
    setIsScanning(true);
    try {
      const res = await fetch(`/api/scan?target=${target}`);
      const data = await res.json();
      setScanData(data);
      setLastUpdated(new Date());
    } catch (error) {
      console.error("Scan failed:", error);
    } finally {
      setIsScanning(false);
    }
  };

  // Initial fetch and polling
  useEffect(() => {
    fetchScanData(activeTarget);
    const interval = setInterval(() => {
      fetchScanData(activeTarget);
    }, 15000); // Poll every 15 seconds for real-time updates
    return () => clearInterval(interval);
  }, [activeTarget]);

  return (
    <div className="min-h-screen bg-[#050505] text-zinc-300 font-mono p-4 md:p-8 relative flex flex-col md:flex-row gap-6">
      <div className="scanline" />
      
      {/* Target Selector Sidebar */}
      <div className="w-full md:w-64 shrink-0 relative z-10 space-y-4">
        <div className="border border-emerald-500/30 bg-emerald-950/10 p-4">
          <div className="flex items-center gap-2 text-emerald-500 mb-4 border-b border-emerald-500/30 pb-2">
            <Crosshair className="w-4 h-4" />
            <h2 className="font-bold tracking-wider">TARGETS</h2>
          </div>
          <div className="space-y-1">
            {TARGETS.map(target => (
              <button
                key={target}
                onClick={() => setActiveTarget(target)}
                className={`w-full text-left px-3 py-2 flex items-center justify-between text-sm transition-colors ${
                  activeTarget === target 
                    ? 'bg-emerald-500/20 text-emerald-400 border-l-2 border-emerald-500' 
                    : 'text-zinc-500 hover:bg-zinc-800/50 hover:text-zinc-300 border-l-2 border-transparent'
                }`}
              >
                {target}
                {activeTarget === target && <ChevronRight className="w-4 h-4" />}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 space-y-6 relative z-10">
        {/* Header */}
        <motion.header 
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="border border-emerald-500/30 bg-emerald-950/10 p-4 flex flex-col md:flex-row items-start md:items-center justify-between gap-4"
        >
          <div>
            <div className="flex items-center gap-3 text-emerald-500 mb-1">
              <ShieldAlert className="w-5 h-5" />
              <h1 className="text-xl font-bold tracking-widest">SECURE SESSION: A2R2-ADMIN-01</h1>
            </div>
            <div className="flex items-center gap-4 text-xs text-zinc-500">
              <span className="flex items-center gap-1"><Lock className="w-3 h-3" /> AES-256-GCM</span>
              <span className="flex items-center gap-1">
                <Activity className="w-3 h-3" /> 
                {isScanning ? <span className="text-emerald-400 animate-pulse">SCANNING...</span> : 'LIVE TARGET'}
              </span>
            </div>
          </div>
          
          <div className="text-right">
            <div className="text-xs text-zinc-500 mb-1">ACTIVE TARGET</div>
            <div className="text-2xl font-bold text-emerald-400 flex items-center gap-2 justify-end">
              {activeTarget}
            </div>
            {lastUpdated && (
              <div className="text-[10px] text-zinc-500 mt-1 flex items-center gap-1 justify-end">
                <RefreshCw className={`w-3 h-3 ${isScanning ? 'animate-spin text-emerald-500' : ''}`} />
                UPDATED: {lastUpdated.toLocaleTimeString()}
              </div>
            )}
          </div>
        </motion.header>

        {/* Main Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          
          {/* Left Column */}
          <div className="space-y-6">
            {/* Security Posture */}
            <motion.div 
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              className="border border-zinc-800 bg-zinc-900/50 p-5"
            >
              <div className="flex items-center gap-2 text-emerald-500 mb-4 border-b border-zinc-800 pb-2">
                <AlertTriangle className="w-4 h-4" />
                <h2 className="font-bold tracking-wider">SECURITY POSTURE</h2>
              </div>
              
              <div className="mb-6">
                <div className="flex justify-between items-end mb-2">
                  <div className="text-zinc-500 text-xs">VULNERABILITY INDEX</div>
                  <div className={`text-3xl font-bold ${
                    (scanData?.vulnerabilityIndex ?? 0) > 50 ? 'text-red-500' : 
                    (scanData?.vulnerabilityIndex ?? 0) > 20 ? 'text-amber-500' : 'text-emerald-500'
                  }`}>
                    {scanData ? `${scanData.vulnerabilityIndex}%` : '--'}
                  </div>
                </div>
                <div className="h-2 w-full bg-zinc-800 rounded-full overflow-hidden">
                  <motion.div 
                    initial={{ width: 0 }}
                    animate={{ width: `${scanData?.vulnerabilityIndex ?? 0}%` }}
                    transition={{ duration: 1.5, ease: "easeOut" }}
                    className={`h-full ${
                      (scanData?.vulnerabilityIndex ?? 0) > 50 ? 'bg-red-500' : 
                      (scanData?.vulnerabilityIndex ?? 0) > 20 ? 'bg-amber-500' : 'bg-emerald-500'
                    }`}
                  />
                </div>
              </div>

              <div>
                <div className="text-zinc-500 text-xs mb-3">SYSTEM STATUS</div>
                <div className="flex flex-col gap-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-zinc-400">Scan Engine</span>
                    <span className="text-emerald-400">ONLINE</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-zinc-400">Threat Intel</span>
                    <span className="text-emerald-400">SYNCED</span>
                  </div>
                </div>
              </div>
            </motion.div>

            {/* DNS Records */}
            <motion.div 
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              className="border border-zinc-800 bg-zinc-900/50 p-5"
            >
              <div className="flex items-center gap-2 text-emerald-500 mb-4 border-b border-zinc-800 pb-2">
                <Database className="w-4 h-4" />
                <h2 className="font-bold tracking-wider">DNS RESOLUTION</h2>
              </div>
              <div className="space-y-4 text-sm">
                {!scanData ? (
                  <div className="text-zinc-500 animate-pulse">Resolving records...</div>
                ) : (
                  <>
                    {scanData.originDomains && scanData.originDomains.length > 0 && (
                      <div className="pb-4 border-b border-zinc-800 mb-4">
                        <div className="text-zinc-500 text-xs mb-2">ORIGIN DOMAIN (PTR RECORD)</div>
                        {scanData.originDomains.map((domain, i) => (
                          <div key={i} className="text-emerald-400 font-bold flex items-center gap-2">
                            <CheckCircle2 className="w-4 h-4" />
                            {domain}
                          </div>
                        ))}
                      </div>
                    )}
                    {scanData.originDomains && scanData.originDomains.length === 0 && (
                      <div className="pb-4 border-b border-zinc-800 mb-4">
                        <div className="text-zinc-500 text-xs mb-2">ORIGIN DOMAIN (PTR RECORD)</div>
                        <div className="text-amber-500/80 text-sm flex items-center gap-2">
                          <AlertTriangle className="w-4 h-4" />
                          UNVERIFIED / NO PTR RECORD
                        </div>
                      </div>
                    )}

                    {scanData.dnsRecords.A && (
                      <div>
                        <div className="text-zinc-500 text-xs mb-1">A RECORDS</div>
                        {scanData.dnsRecords.A.map((ip, i) => (
                          <div key={i} className="text-zinc-200">{ip}</div>
                        ))}
                      </div>
                    )}
                    {scanData.dnsRecords.AAAA && (
                      <div>
                        <div className="text-zinc-500 text-xs mb-1">AAAA RECORDS</div>
                        {scanData.dnsRecords.AAAA.map((ip, i) => (
                          <div key={i} className="text-zinc-200">{ip}</div>
                        ))}
                      </div>
                    )}
                    {scanData.dnsRecords.MX && scanData.dnsRecords.MX.length > 0 && (
                      <div>
                        <div className="text-zinc-500 text-xs mb-1">MX RECORDS</div>
                        {scanData.dnsRecords.MX.map((mx, i) => (
                          <div key={i} className="text-zinc-200">{mx.exchange} (Pri: {mx.priority})</div>
                        ))}
                      </div>
                    )}
                    {(!scanData.dnsRecords.A && !scanData.dnsRecords.AAAA && (!scanData.dnsRecords.MX || scanData.dnsRecords.MX.length === 0)) && (
                      <div className="text-zinc-500">No standard records found.</div>
                    )}
                  </>
                )}
              </div>
            </motion.div>
          </div>

          {/* Middle/Right Column - Network Infrastructure */}
          <div className="lg:col-span-2 space-y-6">
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="border border-zinc-800 bg-zinc-900/50 p-5 h-full"
            >
              <div className="flex items-center justify-between mb-4 border-b border-zinc-800 pb-2">
                <div className="flex items-center gap-2 text-emerald-500">
                  <Server className="w-4 h-4" />
                  <h2 className="font-bold tracking-wider">NETWORK INFRASTRUCTURE</h2>
                </div>
                {isScanning && <RefreshCw className="w-4 h-4 text-emerald-500 animate-spin" />}
              </div>
              
              <div className="space-y-6 text-sm">
                <div>
                  <div className="text-zinc-500 text-xs mb-3">REAL-TIME PORT SCAN (COMMON PORTS)</div>
                  {!scanData ? (
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                      {[...Array(8)].map((_, i) => (
                        <div key={i} className="border border-zinc-800 bg-zinc-800/20 py-3 animate-pulse rounded" />
                      ))}
                    </div>
                  ) : scanData.openPorts.length > 0 ? (
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                      {scanData.openPorts.map((port, i) => (
                        <motion.div 
                          initial={{ scale: 0.9, opacity: 0 }}
                          animate={{ scale: 1, opacity: 1 }}
                          transition={{ delay: i * 0.1 }}
                          key={port} 
                          className="border border-emerald-500/30 bg-emerald-500/10 text-emerald-400 py-3 text-center flex flex-col items-center justify-center rounded relative overflow-hidden group"
                        >
                          <div className="absolute inset-0 bg-emerald-500/10 translate-y-full group-hover:translate-y-0 transition-transform" />
                          <Wifi className="w-5 h-5 mb-1 opacity-70" />
                          <span className="font-bold text-lg">{port}</span>
                          <span className="text-[10px] text-emerald-600 tracking-widest mt-1">OPEN</span>
                        </motion.div>
                      ))}
                    </div>
                  ) : (
                    <div className="text-center py-8 border border-zinc-800 bg-zinc-900/30 text-zinc-500 rounded">
                      <ShieldAlert className="w-8 h-8 mx-auto mb-2 opacity-50" />
                      NO COMMON PORTS OPEN
                    </div>
                  )}
                </div>

                {scanData?.dnsRecords.TXT && scanData.dnsRecords.TXT.length > 0 && (
                  <div className="pt-4 border-t border-zinc-800">
                    <div className="text-zinc-500 text-xs mb-2">TXT RECORDS (SECURITY/VERIFICATION)</div>
                    <div className="space-y-2 max-h-40 overflow-y-auto pr-2 custom-scrollbar">
                      {scanData.dnsRecords.TXT.map((txtArr, i) => (
                        <div key={i} className="text-xs text-zinc-400 bg-zinc-950 p-2 border border-zinc-800 rounded break-all">
                          {txtArr.join('')}
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </motion.div>
          </div>
        </div>

        {/* Footer */}
        <motion.footer 
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="text-center text-[10px] text-zinc-600 pt-8 pb-4 tracking-widest"
        >
          ALPHA ASSET RECOVERY & RETENTION © 2026 | AUTHORIZED PERSONNEL ONLY
        </motion.footer>
      </div>
    </div>
  );
}

export default function App() {
  const [booting, setBooting] = useState(true);

  return (
    <AnimatePresence mode="wait">
      {booting ? (
        <motion.div key="boot" exit={{ opacity: 0, scale: 0.95 }} transition={{ duration: 0.5 }}>
          <BootSequence onComplete={() => setBooting(false)} />
        </motion.div>
      ) : (
        <motion.div key="dashboard" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.5 }}>
          <Dashboard />
        </motion.div>
      )}
    </AnimatePresence>
  );
}
