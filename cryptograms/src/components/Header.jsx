import { RefreshCw, Volume2, VolumeX, Lock } from 'lucide-react';
import Timer from './Timer';

export default function Header({ loading, onNewGame, solved, time, onTimeUpdate, soundEnabled, onToggleSound }) {
    return (
        <header className="flex-none flex justify-between items-center px-2 sm:px-5 py-2 border-b border-cyber-cyan/30 bg-cyber-surface/90 backdrop-blur-md z-10 shadow-sm gap-1.5 sm:gap-2">
            <div className="flex items-center gap-1.5 sm:gap-2.5 min-w-0">
                <a href="../index.html" className="back-btn whitespace-nowrap !px-2.5 !py-1.5 !text-[11px] sm:!text-xs shrink-0">&larr; HUB</a>
                <div className="hidden sm:flex p-1.5 bg-cyber-magenta/20 border border-cyber-magenta/50 rounded-lg text-cyber-magenta shrink-0">
                    <Lock size={18} />
                </div>
                <div className="min-w-0">
                    <h1 className="text-xs sm:text-xl font-bold text-cyber-cyan leading-none tracking-wider truncate">Cryptograms</h1>
                    <p className="hidden sm:block text-cyber-text/60 text-xs mt-0.5">Decipher the quote</p>
                </div>
            </div>

            <div className="shrink-0">
                <Timer
                    solved={solved}
                    loading={loading}
                    initialSeconds={time}
                    onTimeUpdate={onTimeUpdate}
                />
            </div>

            <div className="flex items-center gap-1 sm:gap-1.5 shrink-0">
                <button
                    type="button"
                    onClick={(e) => { e.stopPropagation(); onToggleSound(); }}
                    className="icon-btn !w-8 !h-8 sm:!w-9 sm:!h-9"
                    aria-label={soundEnabled ? "Mute sound" : "Enable sound"}
                    aria-pressed={soundEnabled}
                    title={soundEnabled ? "Mute sound" : "Enable sound"}
                >
                    {soundEnabled ? <Volume2 size={16} /> : <VolumeX size={16} />}
                </button>

                <button
                    type="button"
                    onClick={(e) => { e.stopPropagation(); onNewGame(); }}
                    className="icon-btn !w-8 !h-8 sm:!w-9 sm:!h-9"
                    aria-label="New puzzle"
                    title="New puzzle"
                >
                    <RefreshCw size={16} className={loading ? "animate-spin" : ""} />
                </button>
            </div>
        </header>
    );
}
