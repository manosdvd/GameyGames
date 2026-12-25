import { Lightbulb, CheckCircle, Info, Eraser, Zap } from 'lucide-react';

export default function GameControls({
    onHint,
    onCheck,
    onClear,
    checkMode,
    selectedEncryptedChar,
    selectedCipherFreq = 0,
    hintedChars,
    freeScans = 0,
    scanCharge = 0,
    scanChargeTarget = 3,
    pulseMode = true
}) {
    const hasFreeScan = pulseMode && freeScans > 0;

    return (
        <div className="max-w-2xl mx-auto px-2 py-2">
            <div className="flex justify-between gap-2 mb-1.5 px-1">
                <button
                    type="button"
                    onClick={onHint}
                    className={`flex-1 flex items-center justify-center gap-1.5 px-3 py-2 rounded-full transition-all font-semibold text-xs sm:text-sm border active:scale-95 ${
                        hasFreeScan
                            ? 'bg-cyber-cyan/20 text-cyber-cyan border-cyber-cyan crypto-freescan-ready'
                            : 'bg-cyber-yellow/10 text-cyber-yellow hover:bg-cyber-yellow/20 border-cyber-yellow/60'
                    }`}
                >
                    {hasFreeScan ? <Zap size={15} className="fill-cyber-cyan/40" /> : <Lightbulb size={15} />}
                    <span>{hasFreeScan ? `Free Scan${freeScans > 1 ? ` ×${freeScans}` : ''}` : 'Hint'}</span>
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

            <div className="flex items-center justify-between gap-2 px-2 text-[11px] sm:text-xs text-cyber-text/65 min-h-[18px]">
                <div className="truncate">
                    {selectedEncryptedChar && hintedChars.has(selectedEncryptedChar) ? (
                        <span className="text-cyber-green font-bold">Locked &bull; {selectedEncryptedChar} ({selectedCipherFreq}×)</span>
                    ) : selectedEncryptedChar ? (
                        <span>
                            Cipher <strong className="text-cyber-cyan">{selectedEncryptedChar}</strong>
                            <span className="text-cyber-text/45"> &bull; </span>
                            <span className="text-cyber-yellow/90 font-semibold">{selectedCipherFreq}× in quote</span>
                        </span>
                    ) : (
                        <span>Tap any letter cell to decode</span>
                    )}
                </div>

                {pulseMode && (
                    <div
                        className="flex items-center gap-1 shrink-0"
                        title="Crack 3 words to earn a zero-penalty Free Scan"
                        aria-label={`Free scan charge ${scanCharge} of ${scanChargeTarget}`}
                    >
                        <Zap size={11} className={hasFreeScan ? 'text-cyber-cyan' : 'text-cyber-text/45'} />
                        {Array.from({ length: scanChargeTarget }, (_, idx) => {
                            const lit = hasFreeScan || idx < scanCharge;
                            return (
                                <span
                                    key={idx}
                                    className={`w-2 h-2 rounded-full transition-all duration-200 ${
                                        hasFreeScan
                                            ? 'bg-cyber-cyan shadow-[0_0_6px_#00f3ff] scale-110'
                                            : lit
                                                ? 'bg-cyber-green shadow-[0_0_5px_#00ff9d]'
                                                : 'bg-cyber-text/20'
                                    }`}
                                />
                            );
                        })}
                    </div>
                )}
            </div>
        </div>
    );
}
