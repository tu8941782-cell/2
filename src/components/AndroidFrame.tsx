import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { 
  Wifi, 
  Battery, 
  Smartphone, 
  ChevronLeft, 
  Circle, 
  Square, 
  Clock, 
  Home as HomeIcon,
  Flame,
  User,
  Settings,
  Grid,
  ShieldCheck
} from "lucide-react";

interface AndroidFrameProps {
  children: React.ReactNode;
  activeAppTitle: string;
  onBackClick?: () => void;
  onHomeClick?: () => void;
  currentScreen: "home" | "desktop" | "recents";
  setCurrentScreen: (screen: "home" | "desktop" | "recents") => void;
}

export default function AndroidFrame({
  children,
  activeAppTitle,
  onBackClick,
  onHomeClick,
  currentScreen,
  setCurrentScreen
}: AndroidFrameProps) {
  const [timeStr, setTimeStr] = useState<string>("18:09");

  // Keep time updated to real UTC time or smooth flow
  useEffect(() => {
    const updateTime = () => {
      const d = new Date();
      const h = String(d.getHours()).padStart(2, "0");
      const m = String(d.getMinutes()).padStart(2, "0");
      setTimeStr(`${h}:${m}`);
    };
    updateTime();
    const interval = setInterval(updateTime, 30000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="relative mx-auto w-full max-w-[390px] h-[780px] bg-neutral-900 rounded-[48px] p-3 shadow-2xl border-4 border-neutral-800 ring-12 ring-neutral-950 flex flex-col justify-between overflow-hidden">
      {/* Notch & Camera Dot / Speaker */}
      <div className="absolute top-0 left-1/2 transform -translate-x-1/2 w-40 h-6 bg-neutral-950 rounded-b-2xl z-50 flex items-center justify-center gap-4">
        <div className="w-12 h-1 bg-neutral-800 rounded-full" />
        <div className="w-2 h-2 bg-blue-900 rounded-full border border-neutral-800" />
      </div>

      {/* Internal Screen Area */}
      <div className="relative w-full h-full bg-slate-950 rounded-[40px] overflow-hidden flex flex-col justify-between select-none">
        
        {/* Android 8.1 Oreo Top Bar / Status Bar */}
        <div className="w-full h-7 bg-slate-950/80 backdrop-blur-md px-5 flex items-center justify-between z-40 text-[11px] font-sans text-neutral-300 font-medium">
          <div className="flex items-center gap-1">
            <Clock size={10} className="inline" />
            <span>{timeStr}</span>
          </div>
          
          <div className="flex items-center gap-2">
            <span className="text-[9px] bg-emerald-600/30 text-emerald-400 px-1 rounded font-mono border border-emerald-500/30">
              Offline CoP
            </span>
            <Wifi size={12} className="text-neutral-300" />
            <div className="flex items-center gap-0.5">
              <span>81%</span>
              <Battery size={13} className="text-emerald-500 fill-emerald-500" />
            </div>
          </div>
        </div>

        {/* Dynamic Display content */}
        <div className="relative flex-1 w-full bg-slate-900 overflow-hidden flex flex-col">
          <AnimatePresence mode="wait">
            {currentScreen === "desktop" ? (
              <motion.div
                key="desktop"
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 1.05 }}
                transition={{ duration: 0.25 }}
                className="absolute inset-0 w-full h-full p-5 flex flex-col bg-gradient-to-b from-blue-950 via-slate-900 to-indigo-950 text-white"
              >
                {/* Simulated Android 8.1 Desktop Widget */}
                <div className="mt-8 text-center">
                  <h1 className="text-4xl font-light tracking-wide text-white/90 font-sans">{timeStr}</h1>
                  <p className="text-xs text-neutral-400 mt-1">2026年5月26日 星期二</p>
                </div>

                <div className="mt-8 bg-neutral-900/40 backdrop-blur-md p-3 rounded-2xl border border-white/5 text-center text-[11px] text-neutral-300 flex items-center gap-2">
                  <ShieldCheck size={16} className="text-emerald-400 shrink-0" />
                  <span className="text-left line-clamp-2">
                    双模闭环安全核心：本地文档库离线全文检索已就绪
                  </span>
                </div>

                {/* Grid of Launcher Apps */}
                <div className="mt-auto mb-10 grid grid-cols-4 gap-y-6 text-center">
                  <div 
                    onClick={() => setCurrentScreen("home")}
                    className="flex flex-col items-center gap-1.5 cursor-pointer group"
                    id="launcher-studyscanner-app"
                  >
                    <div className="w-12 h-12 bg-linear-to-tr from-indigo-500 via-blue-600 to-emerald-400 rounded-xl flex items-center justify-center shadow-lg border border-indigo-400/30 group-active:scale-95 transition-transform">
                      <Flame size={24} className="text-white fill-white/10" />
                    </div>
                    <span className="text-[10px] text-neutral-200 truncate font-medium drop-shadow-sm">智能拍照搜题</span>
                  </div>

                  <div className="flex flex-col items-center gap-1.5 opacity-60">
                    <div className="w-12 h-12 bg-neutral-800 rounded-xl flex items-center justify-center shadow-md">
                      <Grid size={22} className="text-neutral-400" />
                    </div>
                    <span className="text-[10px] text-neutral-400">系统相册</span>
                  </div>

                  <div className="flex flex-col items-center gap-1.5 opacity-60">
                    <div className="w-12 h-12 bg-neutral-800 rounded-xl flex items-center justify-center shadow-md">
                      <Settings size={22} className="text-neutral-400" />
                    </div>
                    <span className="text-[10px] text-neutral-400">系统设置</span>
                  </div>

                  <div className="flex flex-col items-center gap-1.5 opacity-60">
                    <div className="w-12 h-12 bg-neutral-800 rounded-xl flex items-center justify-center shadow-md">
                      <User size={22} className="text-neutral-400" />
                    </div>
                    <span className="text-[10px] text-neutral-400">AI 学伴</span>
                  </div>
                </div>

                {/* Dock apps */}
                <div className="bg-white/10 backdrop-blur-md p-3 rounded-2xl flex justify-around items-center gap-2 border border-white/10">
                  <div 
                    onClick={() => setCurrentScreen("home")} 
                    className="w-10 h-10 bg-linear-to-tr from-indigo-500 to-blue-600 rounded-lg flex items-center justify-center shadow"
                  >
                    <Flame size={20} className="text-white" />
                  </div>
                  <div className="w-10 h-10 bg-neutral-800/80 rounded-lg flex items-center justify-center" />
                  <div className="w-10 h-10 bg-neutral-800/80 rounded-lg flex items-center justify-center" />
                  <div className="w-10 h-10 bg-neutral-800/80 rounded-lg flex items-center justify-center" />
                </div>
              </motion.div>
            ) : currentScreen === "recents" ? (
              <motion.div
                key="recents"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="absolute inset-0 bg-neutral-950/90 backdrop-blur-lg flex flex-col justify-center items-center p-6 text-white"
              >
                <p className="text-xs text-neutral-400 mb-6 font-mono">ANDROID 8.1 RECENTS WINDOW</p>
                <div className="w-[200px] h-[360px] bg-slate-900 border border-neutral-700/60 rounded-xl shadow-2xl flex flex-col overflow-hidden relative cursor-pointer"
                  onClick={() => setCurrentScreen("home")}
                >
                  <div className="h-9 bg-neutral-950 px-3 flex items-center gap-2 border-b border-neutral-800">
                    <div className="w-3 h-3 bg-linear-to-tr from-indigo-500 to-blue-600 rounded-full" />
                    <span className="text-[11px] text-neutral-300 font-medium">智能搜题学案 App</span>
                  </div>
                  <div className="flex-1 p-3 bg-slate-900 flex flex-col justify-center items-center gap-2">
                    <Smartphone size={32} className="text-indigo-400 animate-pulse" />
                    <span className="text-[10px] text-neutral-400">点击卡片快速返回运行</span>
                  </div>
                </div>
                <button 
                  onClick={() => setCurrentScreen("desktop")}
                  className="mt-8 text-xs text-neutral-400 underline"
                >
                  清除所有应用后台
                </button>
              </motion.div>
            ) : (
              <motion.div
                key="app"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="flex-1 flex flex-col h-full overflow-hidden"
              >
                {/* App Active Header Wrapper */}
                <div className="h-11 bg-slate-950 border-b border-slate-800 flex items-center justify-between px-3 shrink-0">
                  <div className="flex items-center gap-1.5">
                    <Flame size={16} className="text-indigo-500 fill-indigo-500 animate-pulse" />
                    <span className="text-[12px] font-semibold text-neutral-100 tracking-wide font-sans truncate max-w-[150px]">
                      {activeAppTitle}
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-emerald-500 animate-ping" />
                    <span className="text-[10px] text-neutral-400 font-mono">
                      v1.0.4-L
                    </span>
                  </div>
                </div>

                {/* App Core Contents */}
                <div className="flex-1 overflow-hidden relative flex flex-col bg-slate-900">
                  {children}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Android Virtual Softkeys Bar (三角 Back, 圆圈 Home, 方块 Recents) */}
        <div className="w-full h-11 bg-black flex items-center justify-around shrink-0 border-t border-neutral-900 z-50">
          <button 
            onClick={() => {
              if (onBackClick) onBackClick();
              else setCurrentScreen("desktop");
            }}
            className="w-11 h-11 flex items-center justify-center text-neutral-400 hover:text-white transition-colors active:scale-75"
            id="android-back-button"
            title="返回"
          >
            <ChevronLeft size={20} className="stroke-[2.5]" />
          </button>
          
          <button 
            onClick={() => {
              if (onHomeClick) onHomeClick();
              setCurrentScreen("desktop");
            }}
            className="w-11 h-11 flex items-center justify-center text-neutral-400 hover:text-white transition-colors active:scale-75"
            id="android-home-button"
            title="主页"
          >
            <Circle size={15} className="stroke-[3]" />
          </button>
          
          <button 
            onClick={() => {
              setCurrentScreen("recents");
            }}
            className="w-11 h-11 flex items-center justify-center text-neutral-400 hover:text-white transition-colors active:scale-75"
            id="android-recents-button"
            title="多任务后台"
          >
            <Square size={13} className="stroke-[3] rounded-sm" />
          </button>
        </div>

      </div>
    </div>
  );
}
