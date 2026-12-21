import { useMemo } from 'react';
import { isLetter } from '../utils/cipher';

export default function QuoteDisplay({
    quote,
    cipher,
    userGuesses,
    cursorIndex,
    selectedEncryptedChar,
    checkMode,
    solved,
    hintedChars,
    onSelectChar
}) {
    const words = useMemo(() => {
        if (!quote) return [];
        const tokens = [];
        let currentIndex = 0;
        const rawWords = quote.split(' ');

        rawWords.forEach((wordText, i) => {
            tokens.push({
                text: wordText,
                startIndex: currentIndex,
                type: 'word'
            });
            currentIndex += wordText.length;
            if (i < rawWords.length - 1) {
                currentIndex += 1;
            }
        });
        return tokens;
    }, [quote]);

    const renderWord = (wordObj, index) => {
        const { text, startIndex } = wordObj;
        const isLast = index === words.length - 1;

        return (
            <div key={`${startIndex}-${text}`} className={`flex flex-wrap max-w-full gap-0.5 sm:gap-1 ${isLast ? '' : 'mr-3 sm:mr-7'} mb-4 sm:mb-6`}>
                {text.split('').map((char, charOffset) => {
                    const currentIdx = startIndex + charOffset;

                    if (!isLetter(char)) {
                        return (
                            <div key={`punct-${currentIdx}`} className="flex flex-col justify-end w-2.5 sm:w-5 h-12 sm:h-16 pb-1.5 items-center shrink-0">
                                <span className="text-base sm:text-2xl text-cyber-text font-bold block">{char}</span>
                            </div>
                        );
                    }

                    const encryptedChar = cipher[char];
                    const isCursor = cursorIndex === currentIdx;
                    const isSelectedGroup = selectedEncryptedChar === encryptedChar;
                    const userGuess = userGuesses[encryptedChar] || '';
                    const isHinted = hintedChars.has(encryptedChar);

                    // Only flag filled incorrect guesses red in Check Mode
                    const isWrong = checkMode && Boolean(userGuess) && userGuess !== char;
                    const isCorrect = solved || (checkMode && userGuess === char) || isHinted;

                    return (
                        <button
                            type="button"
                            key={`char-${currentIdx}`}
                            id={`char-${currentIdx}`}
                            onClick={(e) => {
                                e.stopPropagation();
                                onSelectChar(currentIdx);
                            }}
                            aria-label={`Cipher ${encryptedChar}${userGuess ? `, guessed ${userGuess}` : ', blank'}`}
                            className="flex flex-col items-center cursor-pointer transition-transform duration-150 w-7 sm:w-11 relative shrink-0 focus:outline-none"
                        >
                            <span className={`
                                text-[10px] sm:text-xs font-semibold mb-0.5 sm:mb-1 select-none transition-colors
                                ${isSelectedGroup ? 'text-cyber-cyan font-bold' : 'text-cyber-text/55'}
                                ${isHinted ? 'text-cyber-green' : ''}
                            `}>
                                {encryptedChar}
                            </span>

                            <span className={`
                                w-full aspect-square border-2 rounded-md sm:rounded-lg flex items-center justify-center
                                text-sm sm:text-xl font-bold uppercase select-none transition-colors
                                ${isCursor ? 'border-cyber-cyan bg-cyber-magenta/25 shadow-[0_0_12px_rgba(0,243,255,0.35)] -translate-y-0.5' : ''}
                                ${isSelectedGroup && !isCursor ? 'bg-cyber-cyan/15 border-cyber-cyan/60' : ''}
                                ${!isSelectedGroup && !isCursor ? 'border-cyber-cyan/30 hover:border-cyber-cyan/60 bg-cyber-surface' : ''}
                                ${isHinted ? 'bg-cyber-green/20 border-cyber-green/70 text-cyber-green' : ''}
                                ${solved ? 'text-cyber-green border-cyber-green' : 'text-cyber-text'}
                                ${isWrong ? 'bg-red-500/20 border-red-400 text-red-300' : ''}
                                ${checkMode && isCorrect && !solved && !isHinted ? 'text-cyber-green border-cyber-green/80' : ''}
                            `}>
                                {userGuess}
                            </span>
                        </button>
                    );
                })}
            </div>
        );
    };

    return (
        <div className="flex flex-wrap justify-center content-center">
            {words.map((wordObj, i) => renderWord(wordObj, i))}
        </div>
    );
}
