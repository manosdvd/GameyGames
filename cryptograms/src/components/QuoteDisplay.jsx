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
    duplicateLetters,
    crackedWords,
    recentCrackedWord,
    pulseMode,
    lastUpdatedCipher,
    updatePulseTick,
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
                wordIndex: i
            });
            currentIndex += wordText.length;
            if (i < rawWords.length - 1) {
                currentIndex += 1;
            }
        });
        return tokens;
    }, [quote]);

    // Precompute ordinal rank for staggered ripples across matching cipher letters
    const matchOrderMap = useMemo(() => {
        const map = {};
        if (!quote || !lastUpdatedCipher) return map;
        let ord = 0;
        for (let i = 0; i < quote.length; i++) {
            const ch = quote[i];
            if (isLetter(ch) && cipher[ch] === lastUpdatedCipher) {
                map[i] = ord++;
            }
        }
        return map;
    }, [quote, cipher, lastUpdatedCipher]);

    const renderWord = (wordObj, index) => {
        const { text, startIndex, wordIndex } = wordObj;
        const isLast = index === words.length - 1;
        const isWordCracked = pulseMode && !solved && crackedWords?.has(wordIndex);
        const isWordJustCracked = pulseMode && recentCrackedWord?.wordIndex === wordIndex;

        return (
            <div
                key={`${startIndex}-${text}`}
                className={`flex flex-wrap max-w-full gap-0.5 sm:gap-1 ${isLast ? '' : 'mr-3 sm:mr-7'} mb-4 sm:mb-6 transition-transform duration-200`}
            >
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
                    const isDuplicate = !solved && Boolean(userGuess) && duplicateLetters?.has(userGuess);

                    // Only flag filled incorrect guesses red in Check Mode
                    const isWrong = checkMode && Boolean(userGuess) && userGuess !== char;
                    const isCorrect = solved || (checkMode && userGuess === char) || isHinted;

                    const isJustUpdated = !solved && lastUpdatedCipher === encryptedChar && Boolean(userGuess);
                    const matchOrd = matchOrderMap[currentIdx] ?? 0;

                    let animClass = '';
                    let animDelay = '0ms';
                    let animKey = `tile-${currentIdx}`;

                    if (solved) {
                        animClass = 'crypto-victory-wave';
                        animDelay = `${Math.min(900, currentIdx * 16)}ms`;
                        animKey = `tile-${currentIdx}-solved`;
                    } else if (isWordJustCracked) {
                        animClass = 'crypto-word-crack';
                        animDelay = `${charOffset * 38}ms`;
                        animKey = `tile-${currentIdx}-crack-${recentCrackedWord.tick}`;
                    } else if (isJustUpdated) {
                        animClass = isDuplicate ? 'crypto-tile-warn' : 'crypto-tile-pop';
                        animDelay = isDuplicate ? '0ms' : `${Math.min(180, matchOrd * 24)}ms`;
                        animKey = `tile-${currentIdx}-upd-${updatePulseTick}`;
                    }

                    let boxStyle = 'border-cyber-cyan/30 hover:border-cyber-cyan/60 bg-cyber-surface text-cyber-text';
                    if (solved) {
                        boxStyle = 'text-cyber-green border-cyber-green bg-cyber-green/15 shadow-[0_0_12px_rgba(0,255,157,0.3)]';
                    } else if (isWrong) {
                        boxStyle = 'bg-red-500/20 border-red-400 text-red-300 shadow-[0_0_10px_rgba(248,113,113,0.3)]';
                    } else if (isHinted) {
                        boxStyle = 'bg-cyber-green/20 border-cyber-green/75 text-cyber-green shadow-[0_0_10px_rgba(0,255,157,0.22)]';
                    } else if (isDuplicate) {
                        boxStyle = isCursor
                            ? 'border-orange-400 bg-orange-500/25 text-orange-200 shadow-[0_0_14px_rgba(251,146,60,0.5)] -translate-y-0.5'
                            : 'border-orange-500/75 bg-orange-500/15 text-orange-300';
                    } else if (isCursor) {
                        boxStyle = 'border-cyber-cyan bg-cyber-magenta/25 text-white shadow-[0_0_16px_rgba(0,243,255,0.45)] -translate-y-0.5';
                    } else if (isSelectedGroup) {
                        boxStyle = 'bg-cyber-cyan/15 border-cyber-cyan/70 text-white shadow-[0_0_8px_rgba(0,243,255,0.2)]';
                    } else if (isWordCracked || (checkMode && isCorrect)) {
                        boxStyle = 'border-cyber-green/65 bg-cyber-green/10 text-cyber-green';
                    }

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
                                ${isHinted || isWordCracked ? 'text-cyber-green' : ''}
                            `}>
                                {encryptedChar}
                            </span>

                            <span
                                key={animKey}
                                style={animClass ? { animationDelay: animDelay } : undefined}
                                className={`
                                    w-full aspect-square border-2 rounded-md sm:rounded-lg flex items-center justify-center
                                    text-sm sm:text-xl font-bold uppercase select-none transition-colors
                                    ${boxStyle}
                                    ${animClass}
                                `}
                            >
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
