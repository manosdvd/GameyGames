import { Lightbulb, CheckCircle, Info, Eraser } from 'lucide-react';

export default function GameControls({ onHint, onCheck, onClear, checkMode, selectedEncryptedChar, hintedChars }) {
    return (
        <div className="max-w-2xl mx-auto px-2 py-2.5">
            <div className="flex justify-between gap-2 mb-2 px-1">
                <button
                    type="button"
                    onClick={onHint}
                    className="flex-1 flex items-center justify-center gap-1.5 px-3 py-2 bg-cyber-yellow/10 text-cyber-yellow rounded-full hover:bg-cyber-yellow/20 transition-colors font-semibold text-xs sm:text-sm border border-cyber-yellow/60 active:scale-95"
                >
                    <Lightbulb size={15} /> <span>Hint</span>
                </button>

                <button
                    type="button"
                    onClick={onCheck}
                    aria-pressed={checkMode}
                    className={`flex-1 flex items-center justify-center gap-1.5 px-3 py-2 rounded-full transition-colors font-semibold text-xs sm:text-sm border active:scale-95
                        ${checkMode
                            ? 'bg-cyber-cyan/20 text-cyber-cyan border-cyber-cyan'
                            : 'bg-cyber-surface text-cyber-text border-cyber-cyan/35 hover:bg-cyber-cyan/10'
                        }`}
                >
                    {checkMode ? <CheckCircle size={15} /> : <Info size={15} />}
                    <span>{checkMode ? 'Checking' : 'Check'}</span>
                </button>

                <button
                    type="button"
                    onClick={onClear}
                    className="flex-1 flex items-center justify-center gap-1.5 px-3 py-2 bg-cyber-surface text-cyber-text rounded-full hover:bg-red-500/20 hover:text-red-300 hover:border-red-400 transition-colors font-semibold text-xs sm:text-sm border border-cyber-cyan/35 active:scale-95"
                >
                    <Eraser size={15} /> <span>Clear Wrong</span>
                </button>
            </div>

            <div className="text-center text-xs text-cyber-text/60 h-4 overflow-hidden">
                {selectedEncryptedChar && hintedChars.has(selectedEncryptedChar) ? (
                    <span className="text-cyber-green font-bold">Hint locked</span>
                ) : selectedEncryptedChar ? (
                    <span>Editing cipher <span className="font-bold text-cyber-cyan">{selectedEncryptedChar}</span></span>
                ) : (
                    <span>Tap a letter cell to start</span>
                )}
            </div>
        </div>
    );
}
