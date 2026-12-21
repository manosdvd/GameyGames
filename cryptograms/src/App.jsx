import { useState, useEffect, useCallback, useMemo, useRef } from 'react';
import { Trophy, Star, Zap } from 'lucide-react';
import Header from './components/Header';
import QuoteDisplay from './components/QuoteDisplay';
import Keyboard from './components/Keyboard';
import GameControls from './components/GameControls';
import { fetchNewGameData } from './utils/api';
import { isLetter } from './utils/cipher';
import { saveGameState, loadGameState, clearGameState, saveHighScore, loadHighScore } from './utils/storage';
import { calculateScore } from './utils/score';

function playCryptoTone(freq, duration = 0.06, type = 'sine', volume = 0.05) {
    try {
        if (window.GameSettings && !window.GameSettings.get().sound) return;
        const ctx = window.NeuroAudio?.getContext();
        if (!ctx) return;
        const now = ctx.currentTime;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = type;
        osc.frequency.setValueAtTime(freq, now);
        gain.gain.setValueAtTime(volume, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + duration);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now);
        osc.stop(now + duration + 0.02);
    } catch (e) {}
}

export default function App() {
    const [loading, setLoading] = useState(true);
    const [originalQuote, setOriginalQuote] = useState(null);
    const [author, setAuthor] = useState('');
    const [source, setSource] = useState('');
    const [cipher, setCipher] = useState({});
    const [reverseCipher, setReverseCipher] = useState({});
    const [userGuesses, setUserGuesses] = useState({});
    const [difficulty, setDifficulty] = useState(0.5);
    const [cursorIndex, setCursorIndex] = useState(null);

    const [solved, setSolved] = useState(false);
    const [checkMode, setCheckMode] = useState(false);
    const [hintedChars, setHintedChars] = useState(new Set());
    const [showConfetti, setShowConfetti] = useState(false);
    const [elapsedTime, setElapsedTime] = useState(0);
    const elapsedRef = useRef(0);

    const [highScore, setHighScore] = useState(0);
    const [scoreData, setScoreData] = useState(null);
    const [isNewHighScore, setIsNewHighScore] = useState(false);
    const [hasStarted, setHasStarted] = useState(false);

    const [soundEnabled, setSoundEnabled] = useState(() =>
        window.GameSettings ? window.GameSettings.get().sound : true
    );

    useEffect(() => {
        if (!window.GameSettings) return;
        return window.GameSettings.subscribe((state) => {
            setSoundEnabled(Boolean(state.sound));
        });
    }, []);

    const handleToggleSound = () => {
        if (window.GameSettings) {
            const on = window.GameSettings.toggle('sound');
            if (on) playCryptoTone(720, 0.05);
        } else {
            setSoundEnabled(prev => !prev);
        }
    };

    const handleTimeUpdate = useCallback((secs) => {
        elapsedRef.current = secs;
        setElapsedTime(secs);
    }, []);

    const confettiPieces = useMemo(() => {
        const icons = ['✦', '◆', '★', '●'];
        const colors = ['#00f3ff', '#ff00ff', '#ffe600', '#00ff88'];
        return Array.from({ length: 24 }, (_, i) => ({
            id: i,
            left: `${(i * 17 + 7) % 98}%`,
            duration: `${2.2 + (i % 5) * 0.55}s`,
            delay: `${(i % 6) * 0.28}s`,
            size: `${12 + (i % 4) * 5}px`,
            icon: icons[i % icons.length],
            color: colors[i % colors.length]
        }));
    }, []);

    const selectedEncryptedChar = useMemo(() => {
        if (cursorIndex === null || !originalQuote || !cipher) return null;
        const plainChar = originalQuote[cursorIndex];
        return cipher[plainChar];
    }, [cursorIndex, originalQuote, cipher]);

    const duplicateLetters = useMemo(() => {
        const counts = {};
        const duplicates = new Set();
        Object.values(userGuesses).forEach(char => {
            counts[char] = (counts[char] || 0) + 1;
        });
        Object.entries(counts).forEach(([char, count]) => {
            if (count > 1) duplicates.add(char);
        });
        return duplicates;
    }, [userGuesses]);

    const startNewGame = useCallback(async () => {
        setLoading(true);
        setSolved(false);
        setUserGuesses({});
        setCursorIndex(null);
        setCheckMode(false);
        setHintedChars(new Set());
        setShowConfetti(false);
        setElapsedTime(0);
        elapsedRef.current = 0;
        setScoreData(null);
        setIsNewHighScore(false);
        clearGameState();

        const data = await fetchNewGameData();
        setOriginalQuote(data.quote);
        setAuthor(data.author);
        setSource(data.source);
        setCipher(data.cipher);
        setReverseCipher(data.reverseCipher);
        setDifficulty(data.difficulty !== undefined ? data.difficulty : 0.5);
        setLoading(false);
    }, []);

    // Load saved state or start fresh
    useEffect(() => {
        setHighScore(loadHighScore());

        const saved = loadGameState();
        if (saved && saved.originalQuote) {
            setOriginalQuote(saved.originalQuote);
            setAuthor(saved.author);
            setSource(saved.source);
            setCipher(saved.cipher);
            setReverseCipher(saved.reverseCipher);
            setUserGuesses(saved.userGuesses);
            setHintedChars(saved.hintedChars);
            setSolved(saved.solved);
            setElapsedTime(saved.elapsedTime || 0);
            elapsedRef.current = saved.elapsedTime || 0;
            setDifficulty(saved.difficulty !== undefined ? saved.difficulty : 0.5);
            if (saved.solved && saved.scoreData) {
                setScoreData(saved.scoreData);
            }
            setLoading(false);
        } else {
            startNewGame();
        }
    }, [startNewGame]);

    // Save in-progress game only (never overwrite cleared solved state)
    useEffect(() => {
        if (!loading && originalQuote && !solved) {
            saveGameState({
                originalQuote,
                author,
                source,
                cipher,
                reverseCipher,
                userGuesses,
                hintedChars,
                solved,
                elapsedTime,
                scoreData,
                difficulty
            });
        }
    }, [loading, originalQuote, author, source, cipher, reverseCipher, userGuesses, hintedChars, solved, elapsedTime, scoreData, difficulty]);

    const getLetterIndices = useCallback(() => {
        if (!originalQuote) return [];
        return originalQuote.split('').map((c, i) => isLetter(c) ? i : -1).filter(i => i !== -1);
    }, [originalQuote]);

    // Auto-focus first empty cell on load
    useEffect(() => {
        if (!loading && !solved && cursorIndex === null && originalQuote) {
            const indices = getLetterIndices();
            if (indices.length > 0) {
                let firstUnfilled = indices.find(idx => {
                    const char = originalQuote[idx];
                    const enc = cipher[char];
                    return !userGuesses[enc];
                });
                if (firstUnfilled === undefined) firstUnfilled = indices[0];
                setCursorIndex(firstUnfilled);
            }
        }
    }, [loading, solved, originalQuote, getLetterIndices, cipher, userGuesses, cursorIndex]);

    const moveCursor = useCallback((direction) => {
        if (cursorIndex === null) {
            const indices = getLetterIndices();
            if (indices.length > 0) setCursorIndex(indices[0]);
            return;
        }
        const indices = getLetterIndices();
        const currentPos = indices.indexOf(cursorIndex);
        if (currentPos === -1) return;
        const newPos = Math.max(0, Math.min(indices.length - 1, currentPos + direction));
        setCursorIndex(indices[newPos]);
    }, [cursorIndex, getLetterIndices]);

    const moveCursorToNextUnfilled = useCallback((guessesOverride) => {
        if (!originalQuote || cursorIndex === null) return;
        const activeGuesses = guessesOverride || userGuesses;
        const indices = getLetterIndices();
        const currentPos = indices.indexOf(cursorIndex);
        if (currentPos === -1) return;

        let nextIndex = -1;
        for (let i = currentPos + 1; i < indices.length; i++) {
            const rawIndex = indices[i];
            const enc = cipher[originalQuote[rawIndex]];
            if (!activeGuesses[enc]) {
                nextIndex = rawIndex;
                break;
            }
        }
        if (nextIndex === -1) {
            // Wrap around to find any remaining empty slot
            for (let i = 0; i < currentPos; i++) {
                const rawIndex = indices[i];
                const enc = cipher[originalQuote[rawIndex]];
                if (!activeGuesses[enc]) {
                    nextIndex = rawIndex;
                    break;
                }
            }
        }

        if (nextIndex !== -1) {
            setCursorIndex(nextIndex);
        } else {
            moveCursor(1);
        }
    }, [cursorIndex, originalQuote, cipher, userGuesses, getLetterIndices, moveCursor]);

    const moveCursorLeft = useCallback(() => {
        if (!originalQuote || cursorIndex === null) return;
        const indices = getLetterIndices();
        const currentPos = indices.indexOf(cursorIndex);
        if (currentPos === -1) return;
        let nextPos = currentPos - 1;
        while (nextPos >= 0) {
            const rawIndex = indices[nextPos];
            const enc = cipher[originalQuote[rawIndex]];
            if (!hintedChars.has(enc)) {
                setCursorIndex(rawIndex);
                return;
            }
            nextPos--;
        }
    }, [cursorIndex, originalQuote, cipher, hintedChars, getLetterIndices]);

    // Cleanly detect puzzle solve outside state updater
    useEffect(() => {
        if (loading || solved || !originalQuote || Object.keys(cipher).length === 0) return;
        const isComplete = originalQuote.split('').every(char => {
            if (!isLetter(char)) return true;
            const encrypted = cipher[char];
            return userGuesses[encrypted] === char;
        });

        if (isComplete) {
            setSolved(true);
            setShowConfetti(true);
            setCursorIndex(null);
            setCheckMode(false);
            clearGameState();
            const result = calculateScore(originalQuote, elapsedRef.current, hintedChars.size);
            setScoreData(result);
            window.GlobalScore?.add(result.finalScore);
            if (saveHighScore(result.finalScore)) {
                setIsNewHighScore(true);
                setHighScore(result.finalScore);
            }
        }
    }, [loading, solved, originalQuote, cipher, userGuesses, hintedChars.size]);

    const handleGuess = useCallback((guessChar, advance = false) => {
        if (solved || !selectedEncryptedChar) return;
        if (hintedChars.has(selectedEncryptedChar)) {
            if (advance) moveCursorToNextUnfilled(userGuesses);
            return;
        }

        const newGuesses = { ...userGuesses };
        if (guessChar === null) {
            delete newGuesses[selectedEncryptedChar];
            playCryptoTone(320, 0.04, 'triangle', 0.03);
        } else {
            newGuesses[selectedEncryptedChar] = guessChar;
            playCryptoTone(640, 0.045, 'sine', 0.04);
            window.GameSettings?.vibrate(10);
        }

        setUserGuesses(newGuesses);
        if (advance && guessChar !== null) {
            moveCursorToNextUnfilled(newGuesses);
        }
    }, [solved, selectedEncryptedChar, hintedChars, userGuesses, moveCursorToNextUnfilled]);

    // Physical keyboard handling (blocked on start screen and for Ctrl/Cmd/Alt shortcuts)
    useEffect(() => {
        const handleKeyDown = (e) => {
            if (!hasStarted || solved || loading) return;
            if (e.ctrlKey || e.metaKey || e.altKey) return;

            if (e.key === 'ArrowRight') {
                e.preventDefault();
                moveCursor(1);
                return;
            }
            if (e.key === 'ArrowLeft') {
                e.preventDefault();
                moveCursor(-1);
                return;
            }

            const key = e.key.toUpperCase();
            if (key.length === 1 && isLetter(key)) {
                if (cursorIndex !== null && selectedEncryptedChar) {
                    e.preventDefault();
                    handleGuess(key, true);
                }
            } else if (e.key === 'Backspace' || e.key === 'Delete') {
                if (cursorIndex !== null && selectedEncryptedChar) {
                    e.preventDefault();
                    handleGuess(null, false);
                    if (e.key === 'Backspace') {
                        moveCursorLeft();
                    }
                }
            }
        };

        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, [hasStarted, cursorIndex, selectedEncryptedChar, solved, loading, moveCursor, handleGuess, moveCursorLeft]);

    const giveHint = () => {
        if (solved || !originalQuote) return;

        if (selectedEncryptedChar && !hintedChars.has(selectedEncryptedChar)) {
            const correctPlain = reverseCipher[selectedEncryptedChar];
            setHintedChars(prev => new Set(prev).add(selectedEncryptedChar));
            setUserGuesses(prev => ({ ...prev, [selectedEncryptedChar]: correctPlain }));
            playCryptoTone(880, 0.09, 'sine', 0.06);
            window.GameSettings?.vibrate(25);
            return;
        }

        const availableHints = [];
        'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('').forEach(plainChar => {
            if (!originalQuote.includes(plainChar)) return;
            const encrypted = cipher[plainChar];
            if (hintedChars.has(encrypted)) return;
            if (userGuesses[encrypted] !== plainChar) {
                availableHints.push(encrypted);
            }
        });

        if (availableHints.length > 0) {
            const randomEncrypted = availableHints[Math.floor(Math.random() * availableHints.length)];
            const correctPlain = reverseCipher[randomEncrypted];
            setHintedChars(prev => new Set(prev).add(randomEncrypted));
            setUserGuesses(prev => ({ ...prev, [randomEncrypted]: correctPlain }));
            playCryptoTone(880, 0.09, 'sine', 0.06);
            window.GameSettings?.vibrate(25);
            const firstIndex = originalQuote.indexOf(correctPlain);
            if (firstIndex !== -1) setCursorIndex(firstIndex);
        }
    };

    const toggleCheckWork = () => {
        setCheckMode(prev => !prev);
        playCryptoTone(520, 0.05);
    };

    // Clears only incorrect guesses (preserves correct & hinted letters)
    const clearMistakes = () => {
        if (solved) return;
        let removed = 0;
        const newGuesses = { ...userGuesses };
        Object.keys(newGuesses).forEach(enc => {
            if (hintedChars.has(enc)) return;
            if (newGuesses[enc] !== reverseCipher[enc]) {
                delete newGuesses[enc];
                removed++;
            }
        });
        setUserGuesses(newGuesses);
        setCheckMode(false);
        playCryptoTone(removed > 0 ? 280 : 440, 0.07, 'triangle', 0.05);
        window.GameSettings?.vibrate(removed > 0 ? 30 : 10);
        window.showNeuroToast?.(
            removed > 0 ? `CLEARED ${removed} ERROR${removed === 1 ? '' : 'S'}` : 'NO ERRORS FOUND',
            removed > 0 ? 'Correct letters preserved' : 'Looking sharp!',
            1800
        );
    };

    if (!hasStarted) {
        return (
            <div className="h-[100dvh] w-screen bg-cyber-bg flex flex-col items-center justify-center p-6 z-50 fixed inset-0">
                <a href="../index.html" className="back-btn absolute top-4 left-4">&larr; HUB</a>
                <div className="text-center max-w-md bg-cyber-surface/80 border border-cyber-cyan/30 rounded-2xl p-8 backdrop-blur-md shadow-[0_0_40px_rgba(0,243,255,0.12)]">
                    <h1 className="text-3xl sm:text-4xl font-black text-cyber-cyan mb-4 tracking-widest" style={{ textShadow: 'var(--neon-cyan-glow)' }}>
                        CRYPTOGRAMS
                    </h1>
                    <p className="text-cyber-text/80 mb-8 text-sm sm:text-base leading-relaxed">
                        Decode classic quotes by cracking the substitution cipher. Every matching symbol represents the same letter.
                    </p>
                    <button
                        type="button"
                        onClick={() => {
                            setHasStarted(true);
                            playCryptoTone(523.25, 0.08);
                        }}
                        className="cyber-btn !px-10 !py-3.5 !text-base"
                    >
                        START DECRYPTING
                    </button>
                </div>
            </div>
        );
    }

    return (
        <div
            className="h-[100dvh] bg-cyber-bg text-cyber-text font-sans selection:bg-cyber-magenta flex flex-col overflow-hidden"
            onClick={() => setCursorIndex(null)}
        >
            <Header
                loading={loading}
                onNewGame={() => startNewGame()}
                solved={solved}
                time={elapsedTime}
                onTimeUpdate={handleTimeUpdate}
                soundEnabled={soundEnabled}
                onToggleSound={handleToggleSound}
            />

            <main className="flex-grow overflow-y-auto w-full bg-cyber-bg relative">
                <div className="max-w-4xl mx-auto px-3 sm:px-4 py-4 sm:py-6 pb-8">
                    {loading ? (
                        <div className="flex flex-col items-center justify-center h-64 text-cyber-cyan/70 animate-pulse">
                            <p className="font-mono text-sm tracking-widest">LOADING CIPHER...</p>
                        </div>
                    ) : (
                        <>
                            <div className="flex justify-between items-center mb-4 px-1">
                                <div className="text-xs font-semibold text-cyber-text/60 uppercase tracking-wider">
                                    High Score: <span className="text-cyber-yellow">{highScore.toLocaleString()}</span>
                                </div>
                                <div className="flex items-center gap-2">
                                    {difficulty < 0.4 ? (
                                        <span className="text-xs font-bold px-2.5 py-1 rounded-full text-cyber-green bg-cyber-green/10 border border-cyber-green/35">
                                            Easy
                                        </span>
                                    ) : difficulty < 0.6 ? (
                                        <span className="text-xs font-bold px-2.5 py-1 rounded-full text-cyber-yellow bg-cyber-yellow/10 border border-cyber-yellow/35">
                                            Medium
                                        </span>
                                    ) : (
                                        <span className="text-xs font-bold px-2.5 py-1 rounded-full text-red-400 bg-red-500/10 border border-red-400/35">
                                            Hard
                                        </span>
                                    )}
                                </div>
                            </div>

                            <div className="w-full bg-cyber-surface/90 p-4 sm:p-8 rounded-2xl shadow-lg border border-cyber-cyan/25 min-h-[150px] flex flex-col justify-center mb-5">
                                <QuoteDisplay
                                    quote={originalQuote}
                                    cipher={cipher}
                                    userGuesses={userGuesses}
                                    cursorIndex={cursorIndex}
                                    selectedEncryptedChar={selectedEncryptedChar}
                                    checkMode={checkMode}
                                    solved={solved}
                                    hintedChars={hintedChars}
                                    onSelectChar={setCursorIndex}
                                />

                                {solved && (
                                    <div className="mt-6 text-center flex flex-col items-center gap-4">
                                        <div className="inline-flex items-center gap-2 text-cyber-green font-semibold px-5 py-2 bg-cyber-green/10 rounded-full border border-cyber-green/45">
                                            <Trophy size={18} />
                                            <span>Solved! &mdash; <span className="font-bold text-white">{author}</span></span>
                                        </div>

                                        {scoreData && (
                                            <div className="bg-cyber-bg/90 border border-cyber-cyan/30 rounded-xl p-4 w-full max-w-sm">
                                                <div className="flex items-center justify-center gap-2 text-2xl font-black text-cyber-cyan mb-1">
                                                    {isNewHighScore && <Star className="text-cyber-yellow fill-cyber-yellow" size={20} />}
                                                    <span>{scoreData.finalScore.toLocaleString()}</span>
                                                </div>
                                                <div className="text-xs text-cyber-text/60 font-medium uppercase tracking-widest mb-3">
                                                    {isNewHighScore ? 'New High Score!' : 'Final Score'}
                                                </div>

                                                <div className="grid grid-cols-2 gap-2 text-xs text-cyber-text">
                                                    <div className="flex justify-between">
                                                        <span>Base:</span>
                                                        <span className="font-mono">{scoreData.baseScore}</span>
                                                    </div>
                                                    <div className="flex justify-between text-red-400">
                                                        <span>Hints:</span>
                                                        <span className="font-mono">-{scoreData.penalty}</span>
                                                    </div>
                                                </div>
                                                <div className="mt-2 pt-2 border-t border-cyber-cyan/20 flex justify-between items-center text-xs font-bold text-cyber-cyan">
                                                    <span className="flex items-center gap-1"><Zap size={12} /> Speed Bonus</span>
                                                    <span>x{scoreData.multiplier.toFixed(1)} ({scoreData.rank})</span>
                                                </div>
                                            </div>
                                        )}

                                        <button
                                            type="button"
                                            onClick={(e) => { e.stopPropagation(); startNewGame(); }}
                                            className="cyber-btn !px-8 !py-3 mt-2"
                                        >
                                            PLAY AGAIN
                                        </button>
                                    </div>
                                )}
                            </div>

                            <footer className="mt-4 text-center text-cyber-text/50 text-xs">
                                Cryptograms &bull; Source: {source || 'Curated Archive'}
                            </footer>
                        </>
                    )}
                </div>
            </main>

            {!solved && !loading && (
                <div
                    className="flex-none bg-cyber-surface/95 border-t border-cyber-cyan/40 z-20 w-full pb-3"
                    onClick={(e) => e.stopPropagation()}
                >
                    <GameControls
                        onHint={giveHint}
                        onCheck={toggleCheckWork}
                        onClear={clearMistakes}
                        checkMode={checkMode}
                        selectedEncryptedChar={selectedEncryptedChar}
                        hintedChars={hintedChars}
                    />
                    <Keyboard
                        onGuess={(char) => handleGuess(char, true)}
                        onDelete={() => {
                            handleGuess(null, false);
                            moveCursorLeft();
                        }}
                        selectedEncryptedChar={selectedEncryptedChar}
                        solved={solved}
                        hintedChars={hintedChars}
                        usedLetters={new Set(Object.values(userGuesses))}
                        duplicateLetters={duplicateLetters}
                    />
                </div>
            )}

            {solved && showConfetti && (
                <div className="fixed inset-0 pointer-events-none overflow-hidden z-50" aria-hidden="true">
                    {confettiPieces.map((p) => (
                        <div
                            key={p.id}
                            className="absolute animate-fall"
                            style={{
                                left: p.left,
                                top: '-5%',
                                animationDuration: p.duration,
                                animationDelay: p.delay,
                                fontSize: p.size,
                                color: p.color
                            }}
                        >
                            {p.icon}
                        </div>
                    ))}
                </div>
            )}
            <style>{`
                @keyframes fall {
                    0% { transform: translateY(0) rotate(0deg); opacity: 1; }
                    100% { transform: translateY(105dvh) rotate(360deg); opacity: 0; }
                }
                .animate-fall {
                    animation-name: fall;
                    animation-timing-function: linear;
                    animation-iteration-count: 1;
                    animation-fill-mode: forwards;
                }
            `}</style>
        </div>
    );
}
