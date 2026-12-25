export default function Keyboard({ onGuess, onDelete, selectedEncryptedChar, solved, hintedChars, usedLetters, duplicateLetters }) {
    const rows = [
        "QWERTYUIOP",
        "ASDFGHJKL",
        "ZXCVBNM"
    ];

    return (
        <div className="select-none touch-manipulation max-w-2xl mx-auto px-2 pb-3 bg-cyber-surface">
            {rows.map((row, i) => (
                <div key={i} className="flex justify-center gap-1 mb-1.5 sm:mb-2">
                    {row.split('').map(key => {
                        const isDuplicate = duplicateLetters?.has(key);
                        const isUsed = usedLetters?.has(key);

                        let btnClass = 'bg-cyber-surface text-cyber-text border border-cyber-cyan/35 shadow-[0_2px_0_0_rgba(0,243,255,0.16)] hover:border-cyber-cyan/80 hover:bg-cyber-cyan/10';

                        if (!selectedEncryptedChar || hintedChars.has(selectedEncryptedChar)) {
                            btnClass = 'bg-cyber-bg text-cyber-text/30 cursor-not-allowed border-transparent shadow-none';
                        } else if (isDuplicate) {
                            btnClass = 'bg-orange-900/45 text-orange-300 border-2 border-orange-500 font-bold shadow-[0_0_8px_rgba(251,146,60,0.35)]';
                        } else if (isUsed) {
                            btnClass = 'bg-cyber-bg/90 text-cyber-cyan/55 border border-cyber-cyan/20';
                        }

                        return (
                            <button
                                type="button"
                                key={key}
                                onClick={(e) => {
                                    e.stopPropagation();
                                    if (onGuess) onGuess(key);
                                }}
                                disabled={!selectedEncryptedChar || solved || hintedChars.has(selectedEncryptedChar)}
                                className={`
                                    relative flex-1 max-w-[40px] h-10 sm:h-12 rounded-md text-sm sm:text-lg font-semibold transition-all duration-100
                                    active:scale-90 active:bg-cyber-cyan/30 active:shadow-[0_0_12px_rgba(0,243,255,0.5)]
                                    ${btnClass}
                                `}
                            >
                                {key}
                                {isUsed && !isDuplicate && (
                                    <span className="absolute bottom-0.5 left-1/2 -translate-x-1/2 w-1.5 h-0.5 rounded-full bg-cyber-cyan/55" aria-hidden="true" />
                                )}
                                {isDuplicate && (
                                    <span className="absolute top-0.5 right-0.5 w-1.5 h-1.5 rounded-full bg-orange-400" aria-hidden="true" />
                                )}
                            </button>
                        );
                    })}
                </div>
            ))}
            <div className="flex justify-center mt-1.5 sm:mt-2">
                <button
                    type="button"
                    onClick={(e) => {
                        e.stopPropagation();
                        if (onDelete) onDelete();
                    }}
                    disabled={!selectedEncryptedChar || hintedChars.has(selectedEncryptedChar)}
                    className="px-8 py-2 bg-red-900/20 text-red-400 rounded-full text-xs sm:text-sm font-semibold hover:bg-red-900/40 disabled:opacity-45 border border-red-800/80 shadow-sm transition-all active:scale-95"
                >
                    Backspace / Erase
                </button>
            </div>
        </div>
    );
}
