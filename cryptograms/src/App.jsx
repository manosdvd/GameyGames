import { useState, useEffect, useCallback, useMemo, useRef } from 'react';
import { Trophy, Star, Zap, Flame, Lock, Sparkles } from 'lucide-react';
import Header from './components/Header';
import QuoteDisplay from './components/QuoteDisplay';
import Keyboard from './components/Keyboard';
import GameControls from './components/GameControls';
import JuiceCanvas from './components/JuiceCanvas';
import { fetchNewGameData } from './utils/api';
import { isLetter } from './utils/cipher';
import {
    saveGameState,
    loadGameState,
    clearGameState,
    saveHighScore,
    loadHighScore,
    loadWinStreak,
    saveWinStreak,
    loadPulseMode,
    savePulseMode
} from './utils/storage';
import { calculateScore } from './utils/score';
import {
    playKeyPop,
    playErase,
    playDuplicateWarn,
    playWordCrack,
    playOverdriveReady,
    playHintZap,
    playClearGlitch,
    playVictoryFanfare,
    playUiClick
} from './utils/sound';

const SCAN_CHARGE_TARGET = 3;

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
    const [paidHints, setPaidHints] = useState(0);
    const [elapsedTime, setElapsedTime] = useState(0);
    const elapsedRef = useRef(0);

    // --- Juice & Codebreaker Progression State ---
    const [pulseMode, setPulseMode] = useState(() => loadPulseMode());
    const [winStreak, setWinStreak] = useState(() => loadWinStreak());
    const [wordStreak, setWordStreak] = useState(0);
    const [maxWordStreak, setMaxWordStreak] = useState(0);
    const [crackedWords, setCrackedWords] = useState(new Set());
    const [recentCrackedWord, setRecentCrackedWord] = useState(null);
    const [freeScans, setFreeScans] = useState(0);
    const [scanCharge, setScanCharge] = useState(0);
    const [lastUpdatedCipher, setLastUpdatedCipher] = useState(null);
    const [updatePulseTick, setUpdatePulseTick] = useState(0);
    const [callout, setCallout] = useState(null);
    const [displayedScore, setDisplayedScore] = useState(0);

    const rewardedWordsRef = useRef(new Set());
    const calloutTimerRef = useRef(null);
    const fxRef = useRef(null);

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

    const showCallout = useCallback((text, tone = 'green') => {
        if (calloutTimerRef.current) clearTimeout(calloutTimerRef.current);
        setCallout({ text, tone, id: Date.now() + Math.random() });
        calloutTimerRef.current = setTimeout(() => setCallout(null), 1380);
    }, []);

    useEffect(() => {
        return () => {
            if (calloutTimerRef.current) clearTimeout(calloutTimerRef.current);
        };
    }, []);

    const handleToggleSound = () => {
        if (window.GameSettings) {
            const on = window.GameSettings.toggle('sound');
            if (on) playUiClick(720);
        } else {
            setSoundEnabled(prev => !prev);
        }
    };

    const handleTogglePulseMode = (e) => {
        e.stopPropagation();
        const next = !pulseMode;
        setPulseMode(next);
        savePulseMode(next);
        playUiClick(next ? 740 : 480);
        showCallout(next ? 'PULSE MODE ON ⚡' : 'CLASSIC MODE', next ? 'cyan' : 'gold');
    };

    const handleTimeUpdate = useCallback((secs) => {
        elapsedRef.current = secs;
        setElapsedTime(secs);
    }, []);

    // Parsed word list & symbol telemetry
    const { wordEntries, uniqueCipherList, cipherFreqMap, cipherIndicesMap } = useMemo(() => {
        const entries = [];
        const freq = {};
        const idxMap = {};
        const uniqueSet = new Set();
        if (!originalQuote || !cipher) {
            return { wordEntries: entries, uniqueCipherList: [], cipherFreqMap: freq, cipherIndicesMap: idxMap };
        }

        let pos = 0;
        const rawWords = originalQuote.split(' ');
        rawWords.forEach((wordText, wordIndex) => {
            const letterIndices = [];
            for (let i = 0; i < wordText.length; i++) {
                const ch = wordText[i];
                const globalIdx = pos + i;
                if (isLetter(ch)) {
                    const enc = cipher[ch];
                    letterIndices.push(globalIdx);
                    if (enc) {
                        uniqueSet.add(enc);
                        freq[enc] = (freq[enc] || 0) + 1;
                        if (!idxMap[enc]) idxMap[enc] = [];
                        idxMap[enc].push(globalIdx);
                    }
                }
            }
            entries.push({
                wordIndex,
                startIndex: pos,
                text: wordText,
                letterIndices,
                letterCount: letterIndices.length
            });
            pos += wordText.length + 1;
        });

        return {
            wordEntries: entries,
            uniqueCipherList: Array.from(uniqueSet),
            cipherFreqMap: freq,
            cipherIndicesMap: idxMap
        };
    }, [originalQuote, cipher]);

    const filledUniqueCount = useMemo(() => {
        return uniqueCipherList.filter(enc => Boolean(userGuesses[enc])).length;
    }, [uniqueCipherList, userGuesses]);

    const progressPct = uniqueCipherList.length > 0
        ? Math.round((filledUniqueCount / uniqueCipherList.length) * 100)
        : 0;

    const selectedEncryptedChar = useMemo(() => {
        if (cursorIndex === null || !originalQuote || !cipher) return null;
        const plainChar = originalQuote[cursorIndex];
        return cipher[plainChar];
    }, [cursorIndex, originalQuote, cipher]);

    const selectedCipherFreq = selectedEncryptedChar ? (cipherFreqMap[selectedEncryptedChar] || 0) : 0;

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

    // Animated score count-up on victory
    useEffect(() => {
        if (!solved || !scoreData) {
            setDisplayedScore(0);
            return;
        }
        const target = scoreData.finalScore;
        const start = performance.now();
        const duration = 680;
        let rafId = null;
        const step = (ts) => {
            const p = Math.min(1, (ts - start) / duration);
            const eased = 1 - Math.pow(1 - p, 3);
            setDisplayedScore(Math.round(target * eased));
            if (p < 1) rafId = requestAnimationFrame(step);
        };
        rafId = requestAnimationFrame(step);
        return () => { if (rafId) cancelAnimationFrame(rafId); };
    }, [solved, scoreData]);

    const startNewGame = useCallback(async () => {
        setLoading(true);
        setSolved(false);
        setUserGuesses({});
        setCursorIndex(null);
        setCheckMode(false);
        setHintedChars(new Set());
        setPaidHints(0);
        setElapsedTime(0);
        elapsedRef.current = 0;
        setScoreData(null);
        setIsNewHighScore(false);
        setWordStreak(0);
        setMaxWordStreak(0);
        setCrackedWords(new Set());
        setRecentCrackedWord(null);
        setFreeScans(0);
        setScanCharge(0);
        setLastUpdatedCipher(null);
        setCallout(null);
        rewardedWordsRef.current = new Set();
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
        setWinStreak(loadWinStreak());

        const saved = loadGameState();
        if (saved && saved.originalQuote) {
            setOriginalQuote(saved.originalQuote);
            setAuthor(saved.author);
            setSource(saved.source);
            setCipher(saved.cipher);
            setReverseCipher(saved.reverseCipher);
            setUserGuesses(saved.userGuesses || {});
            setHintedChars(saved.hintedChars || new Set());
            setPaidHints(saved.paidHints !== undefined ? saved.paidHints : (saved.hintedChars?.size || 0));
            setSolved(Boolean(saved.solved));
            setElapsedTime(saved.elapsedTime || 0);
            elapsedRef.current = saved.elapsedTime || 0;
            setDifficulty(saved.difficulty !== undefined ? saved.difficulty : 0.5);
            const savedCracked = saved.crackedWords || new Set();
            setCrackedWords(savedCracked);
            rewardedWordsRef.current = new Set(savedCracked);
            setWordStreak(saved.wordStreak || 0);
            setMaxWordStreak(saved.maxWordStreak || 0);
            setFreeScans(saved.freeScans || 0);
            setScanCharge(saved.scanCharge || 0);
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
                paidHints,
                crackedWords,
                wordStreak,
                maxWordStreak,
                freeScans,
                scanCharge,
                solved,
                elapsedTime,
                scoreData,
                difficulty
            });
        }
    }, [
        loading, originalQuote, author, source, cipher, reverseCipher, userGuesses,
        hintedChars, paidHints, crackedWords, wordStreak, maxWordStreak, freeScans,
        scanCharge, solved, elapsedTime, scoreData, difficulty
    ]);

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

    // Evaluate Pulse Mode word cracks for a new guess snapshot
    const evaluateWordCracks = useCallback((nextGuesses) => {
        if (!pulseMode || !originalQuote || !wordEntries.length) return false;

        const nextCracked = new Set();
        const newlyCrackedEntries = [];

        for (const w of wordEntries) {
            if (w.letterCount < 2) continue;
            const isWordCorrect = w.letterIndices.every(idx => {
                const plain = originalQuote[idx];
                const enc = cipher[plain];
                return nextGuesses[enc] === plain;
            });
            if (isWordCorrect) {
                nextCracked.add(w.wordIndex);
                if (!rewardedWordsRef.current.has(w.wordIndex)) {
                    newlyCrackedEntries.push(w);
                }
            }
        }

        setCrackedWords(nextCracked);

        if (newlyCrackedEntries.length > 0) {
            newlyCrackedEntries.forEach(w => rewardedWordsRef.current.add(w.wordIndex));
            const allIndices = newlyCrackedEntries.flatMap(w => w.letterIndices);
            const latestWord = newlyCrackedEntries[newlyCrackedEntries.length - 1];
            const nextStreak = wordStreak + newlyCrackedEntries.length;

            setWordStreak(nextStreak);
            setMaxWordStreak(prev => Math.max(prev, nextStreak));
            setRecentCrackedWord({ wordIndex: latestWord.wordIndex, tick: Date.now() });

            // Charge earned Free Scan every 3 cracked words!
            let totalCharge = scanCharge + newlyCrackedEntries.length;
            let earnedScan = false;
            if (totalCharge >= SCAN_CHARGE_TARGET) {
                const earnedCount = Math.floor(totalCharge / SCAN_CHARGE_TARGET);
                totalCharge = totalCharge % SCAN_CHARGE_TARGET;
                setFreeScans(prev => prev + earnedCount);
                earnedScan = true;
            }
            setScanCharge(totalCharge);

            // Check if this move also solved the entire quote (let victory fanfare take lead if so)
            const willSolve = originalQuote.split('').every(ch => !isLetter(ch) || nextGuesses[cipher[ch]] === ch);
            if (!willSolve) {
                fxRef.current?.wordCrackWave(allIndices);
                if (earnedScan) {
                    playOverdriveReady();
                    showCallout('FREE SCAN READY ⚡', 'cyan');
                    window.GameSettings?.vibrate([20, 20, 35]);
                } else {
                    playWordCrack(nextStreak);
                    const msg = newlyCrackedEntries.length >= 2
                        ? `MULTI-CRACK ×${newlyCrackedEntries.length}!`
                        : nextStreak >= 5
                            ? `NEURAL OVERDRIVE ×${nextStreak}!`
                            : nextStreak >= 3
                                ? `FLOW STREAK ×${nextStreak}!`
                                : 'WORD CRACKED!';
                    showCallout(msg, nextStreak >= 3 ? 'gold' : 'green');
                    window.GameSettings?.vibrate([12, 18, 22]);
                }
            }
            return true;
        }
        return false;
    }, [pulseMode, originalQuote, wordEntries, cipher, wordStreak, scanCharge, showCallout]);

    // Detect full puzzle solve cleanly outside state updater
    useEffect(() => {
        if (loading || solved || !originalQuote || Object.keys(cipher).length === 0) return;
        const isComplete = originalQuote.split('').every(char => {
            if (!isLetter(char)) return true;
            const encrypted = cipher[char];
            return userGuesses[encrypted] === char;
        });

        if (isComplete) {
            setSolved(true);
            setCursorIndex(null);
            setCheckMode(false);
            setCallout(null);
            clearGameState();

            const result = calculateScore(originalQuote, elapsedRef.current, paidHints, maxWordStreak);
            setScoreData(result);
            window.GlobalScore?.add(result.finalScore);

            const nextStreak = winStreak + 1;
            setWinStreak(nextStreak);
            saveWinStreak(nextStreak);

            if (saveHighScore(result.finalScore)) {
                setIsNewHighScore(true);
                setHighScore(result.finalScore);
            }

            playVictoryFanfare();
            fxRef.current?.victoryFireworks();
            window.GameSettings?.vibrate([25, 30, 45, 30, 60]);
        }
    }, [loading, solved, originalQuote, cipher, userGuesses, paidHints, maxWordStreak, winStreak]);

    const handleGuess = useCallback((guessChar, advance = false) => {
        if (solved || !selectedEncryptedChar) return;
        if (hintedChars.has(selectedEncryptedChar)) {
            if (advance) moveCursorToNextUnfilled(userGuesses);
            return;
        }

        const newGuesses = { ...userGuesses };
        const affectedIndices = cipherIndicesMap[selectedEncryptedChar] || [];

        if (guessChar === null) {
            delete newGuesses[selectedEncryptedChar];
            playErase();
            setUserGuesses(newGuesses);
            evaluateWordCracks(newGuesses);
            return;
        }

        newGuesses[selectedEncryptedChar] = guessChar;
        setLastUpdatedCipher(selectedEncryptedChar);
        setUpdatePulseTick(t => t + 1);
        setUserGuesses(newGuesses);

        const cracked = evaluateWordCracks(newGuesses);

        // Check duplicate conflict
        const dupCount = Object.values(newGuesses).filter(v => v === guessChar).length;
        if (dupCount > 1) {
            playDuplicateWarn();
            window.GameSettings?.vibrate([20, 20]);
            fxRef.current?.burstAtIndices(affectedIndices, '#fb923c', 4, false);
        } else if (!cracked) {
            const nextFilled = uniqueCipherList.filter(enc => Boolean(newGuesses[enc])).length;
            const ratio = uniqueCipherList.length > 0 ? nextFilled / uniqueCipherList.length : 0;
            playKeyPop(ratio, affectedIndices.length);
            window.GameSettings?.vibrate(10);
            fxRef.current?.burstAtIndices(
                affectedIndices,
                affectedIndices.length >= 3 ? '#ff2ae0' : '#00f3ff',
                affectedIndices.length >= 4 ? 4 : 6,
                affectedIndices.length >= 2
            );
        }

        if (advance) {
            moveCursorToNextUnfilled(newGuesses);
        }
    }, [
        solved, selectedEncryptedChar, hintedChars, userGuesses, cipherIndicesMap,
        uniqueCipherList, moveCursorToNextUnfilled, evaluateWordCracks
    ]);

    // Physical keyboard handling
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

    const applyReveal = (targetEncrypted) => {
        const correctPlain = reverseCipher[targetEncrypted];
        const isFreeScan = pulseMode && freeScans > 0;
        const nextGuesses = { ...userGuesses, [targetEncrypted]: correctPlain };

        setHintedChars(prev => new Set(prev).add(targetEncrypted));
        setUserGuesses(nextGuesses);
        setLastUpdatedCipher(targetEncrypted);
        setUpdatePulseTick(t => t + 1);

        if (isFreeScan) {
            setFreeScans(prev => Math.max(0, prev - 1));
            showCallout('FREE SCAN APPLIED ⚡', 'cyan');
        } else {
            setPaidHints(prev => prev + 1);
        }

        const affectedIndices = cipherIndicesMap[targetEncrypted] || [];
        fxRef.current?.hintStrike(affectedIndices, isFreeScan);
        playHintZap(isFreeScan);
        window.GameSettings?.vibrate(25);
        evaluateWordCracks(nextGuesses);

        const firstIndex = originalQuote.indexOf(correctPlain);
        if (firstIndex !== -1) setCursorIndex(firstIndex);
    };

    const giveHint = () => {
        if (solved || !originalQuote) return;

        if (selectedEncryptedChar && !hintedChars.has(selectedEncryptedChar)) {
            applyReveal(selectedEncryptedChar);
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
            applyReveal(randomEncrypted);
        }
    };

    const toggleCheckWork = () => {
        setCheckMode(prev => !prev);
        playUiClick(520);
    };

    // Clears only incorrect guesses (preserves correct & hinted letters)
    const clearMistakes = () => {
        if (solved) return;
        let removed = 0;
        const removedIndices = [];
        const newGuesses = { ...userGuesses };
        Object.keys(newGuesses).forEach(enc => {
            if (hintedChars.has(enc)) return;
            if (newGuesses[enc] !== reverseCipher[enc]) {
                delete newGuesses[enc];
                removed++;
                if (cipherIndicesMap[enc]) removedIndices.push(...cipherIndicesMap[enc]);
            }
        });
        setUserGuesses(newGuesses);
        setCheckMode(false);
        if (removed > 0) {
            setWordStreak(0);
            setScanCharge(0);
            fxRef.current?.burstAtIndices(removedIndices, '#f87171', 6, false);
        }
        playClearGlitch(removed);
        window.GameSettings?.vibrate(removed > 0 ? 30 : 10);
        showCallout(removed > 0 ? `PURGED ${removed} ERROR${removed === 1 ? '' : 'S'}` : 'ALL SIGNALS CLEAN ✓', removed > 0 ? 'red' : 'green');
    };

    // Verification hook for live inspection
    useEffect(() => {
        window.__cryptoDebug = () => ({
            hasStarted,
            loading,
            solved,
            pulseMode,
            progressPct,
            wordStreak,
            maxWordStreak,
            crackedWordCount: crackedWords.size,
            freeScans,
            scanCharge,
            winStreak,
            selectedEncryptedChar,
            selectedCipherFreq,
            quoteLength: originalQuote ? originalQuote.length : 0,
            // Helper to return true plaintext for an encrypted char during automated verification
            peekSolution: (enc) => reverseCipher[enc] || null,
            firstWord: wordEntries.find(w => w.letterCount >= 2) || null
        });
        return () => { delete window.__cryptoDebug; };
    }, [
        hasStarted, loading, solved, pulseMode, progressPct, wordStreak, maxWordStreak,
        crackedWords, freeScans, scanCharge, winStreak, selectedEncryptedChar,
        selectedCipherFreq, originalQuote, reverseCipher, wordEntries
    ]);

    // Dynamic quote card aura intensifies as you close in on 100% decryption
    const cardAuraClass = solved
        ? 'border-cyber-green/70 shadow-[0_0_32px_rgba(0,255,157,0.22)]'
        : progressPct >= 80
            ? 'border-cyber-yellow/55 shadow-[0_0_28px_rgba(255,230,0,0.16)]'
            : progressPct >= 45
                ? 'border-cyber-magenta/45 shadow-[0_0_24px_rgba(255,0,255,0.14)]'
                : 'border-cyber-cyan/30 shadow-[0_0_20px_rgba(0,243,255,0.1)]';

    if (!hasStarted) {
        return (
            <div className="h-[100dvh] w-screen bg-cyber-bg flex flex-col items-center justify-center p-6 z-50 fixed inset-0">
                <a href="../index.html" className="back-btn absolute top-4 left-4">&larr; HUB</a>
                <div className="text-center max-w-md bg-cyber-surface/85 border border-cyber-cyan/35 rounded-2xl p-7 sm:p-8 backdrop-blur-md shadow-[0_0_42px_rgba(0,243,255,0.16)]">
                    <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-cyber-cyan/10 border border-cyber-cyan/35 text-cyber-cyan text-xs font-bold tracking-wider mb-4">
                        <Sparkles size={13} />
                        <span>NEURAL CIPHER CONSOLE</span>
                    </div>
                    <h1 className="text-3xl sm:text-4xl font-black text-cyber-cyan mb-3 tracking-widest" style={{ textShadow: 'var(--neon-cyan-glow)' }}>
                        CRYPTOGRAMS
                    </h1>
                    <p className="text-cyber-text/80 mb-5 text-sm sm:text-base leading-relaxed">
                        Crack substitution ciphers with live word-resonance bursts, flow streaks, and earned zero-penalty Free Scans.
                    </p>
                    <div className="flex flex-wrap justify-center gap-2 mb-7 text-[11px] font-semibold">
                        <span className="px-2.5 py-1 rounded-full bg-cyber-green/10 border border-cyber-green/35 text-cyber-green">⚡ Word-Crack Chords</span>
                        <span className="px-2.5 py-1 rounded-full bg-cyber-cyan/10 border border-cyber-cyan/35 text-cyber-cyan">✦ Free Scan Overdrive</span>
                        <span className="px-2.5 py-1 rounded-full bg-cyber-magenta/10 border border-cyber-magenta/35 text-cyber-magenta">🔥 Flow Combos</span>
                    </div>
                    <button
                        type="button"
                        onClick={() => {
                            setHasStarted(true);
                            playUiClick(620);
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
            <JuiceCanvas ref={fxRef} />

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
                <div className="max-w-4xl mx-auto px-3 sm:px-4 py-3 sm:py-5 pb-8">
                    {loading ? (
                        <div className="flex flex-col items-center justify-center h-64 text-cyber-cyan/70 animate-pulse">
                            <p className="font-mono text-sm tracking-widest">LOADING CIPHER...</p>
                        </div>
                    ) : (
                        <>
                            {/* Compact Telemetry & Mode Bar */}
                            <div className="flex flex-wrap justify-between items-center gap-2 mb-3 px-1">
                                <div className="flex items-center gap-3 text-xs font-semibold text-cyber-text/65 uppercase tracking-wider">
                                    <span>
                                        Best: <span className="text-cyber-yellow font-bold">{highScore.toLocaleString()}</span>
                                    </span>
                                    {winStreak > 0 && (
                                        <span className="inline-flex items-center gap-1 text-orange-400 font-bold" title="Solved puzzles in a row">
                                            <Flame size={13} className="fill-orange-400/40" />
                                            <span>{winStreak}</span>
                                        </span>
                                    )}
                                    {pulseMode && wordStreak >= 2 && !solved && (
                                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-cyber-green/15 border border-cyber-green/50 text-cyber-green font-black text-[11px]">
                                            <Zap size={11} className="fill-cyber-green/40" />
                                            <span>×{wordStreak} FLOW</span>
                                        </span>
                                    )}
                                </div>

                                <div className="flex items-center gap-1.5">
                                    <button
                                        type="button"
                                        onClick={handleTogglePulseMode}
                                        aria-pressed={pulseMode}
                                        title={pulseMode ? 'Pulse Mode: Word cracks chime & charge Free Scans' : 'Classic Mode: Pure blind deduction'}
                                        className={`inline-flex items-center gap-1 text-[11px] font-bold px-2.5 py-1 rounded-full border transition-all active:scale-95 ${
                                            pulseMode
                                                ? 'text-cyber-cyan bg-cyber-cyan/15 border-cyber-cyan/55'
                                                : 'text-cyber-text/70 bg-cyber-surface border-cyber-text/25'
                                        }`}
                                    >
                                        {pulseMode ? <Zap size={11} /> : <Lock size={11} />}
                                        <span>{pulseMode ? 'Pulse' : 'Classic'}</span>
                                    </button>

                                    {difficulty < 0.4 ? (
                                        <span className="text-[11px] font-bold px-2.5 py-1 rounded-full text-cyber-green bg-cyber-green/10 border border-cyber-green/35">
                                            Easy
                                        </span>
                                    ) : difficulty < 0.6 ? (
                                        <span className="text-[11px] font-bold px-2.5 py-1 rounded-full text-cyber-yellow bg-cyber-yellow/10 border border-cyber-yellow/35">
                                            Medium
                                        </span>
                                    ) : (
                                        <span className="text-[11px] font-bold px-2.5 py-1 rounded-full text-red-400 bg-red-500/10 border border-red-400/35">
                                            Hard
                                        </span>
                                    )}
                                </div>
                            </div>

                            {/* Quote Card with Live Decryption Progress Laser */}
                            <div className={`relative w-full bg-cyber-surface/90 rounded-2xl border overflow-hidden transition-all duration-300 mb-5 ${cardAuraClass}`}>
                                {/* Top Decryption Progress Strip */}
                                <div className="w-full h-1.5 bg-cyber-bg/90 relative overflow-hidden" aria-label={`Decryption progress ${progressPct}%`}>
                                    <div
                                        className="h-full transition-all duration-300 crypto-progress-bar"
                                        style={{
                                            width: `${solved ? 100 : progressPct}%`,
                                            backgroundImage: solved
                                                ? 'linear-gradient(90deg, #00ff9d, #00f3ff, #00ff9d)'
                                                : progressPct >= 80
                                                    ? 'linear-gradient(90deg, #00f3ff, #ffe600, #00ff9d, #00f3ff)'
                                                    : 'linear-gradient(90deg, #00f3ff, #ff2ae0, #00f3ff)'
                                        }}
                                    />
                                </div>

                                <div className="flex items-center justify-between px-4 pt-2.5 pb-1 text-[10px] sm:text-[11px] font-mono tracking-wider text-cyber-text/50">
                                    <span>
                                        {solved
                                            ? 'SIGNAL DECRYPTED ✓'
                                            : progressPct >= 85
                                                ? 'ALMOST CRACKED!'
                                                : 'DECRYPTING SIGNAL'}
                                    </span>
                                    <span className={solved ? 'text-cyber-green font-bold' : 'text-cyber-cyan/80 font-semibold'}>
                                        {filledUniqueCount}/{uniqueCipherList.length} SYMBOLS &bull; {solved ? 100 : progressPct}%
                                    </span>
                                </div>

                                {/* Floating Kinetic Callout Banner */}
                                {callout && (
                                    <div
                                        key={callout.id}
                                        className={`pointer-events-none absolute top-9 left-1/2 z-30 px-3.5 py-1 rounded-full text-xs font-black tracking-widest uppercase border backdrop-blur-md whitespace-nowrap crypto-callout-float ${
                                            callout.tone === 'cyan'
                                                ? 'bg-cyber-cyan/20 border-cyber-cyan text-cyber-cyan shadow-[0_0_16px_rgba(0,243,255,0.5)]'
                                                : callout.tone === 'gold'
                                                    ? 'bg-cyber-yellow/20 border-cyber-yellow text-cyber-yellow shadow-[0_0_16px_rgba(255,230,0,0.45)]'
                                                    : callout.tone === 'red'
                                                        ? 'bg-red-500/20 border-red-400 text-red-300'
                                                        : 'bg-cyber-green/20 border-cyber-green text-cyber-green shadow-[0_0_16px_rgba(0,255,157,0.45)]'
                                        }`}
                                    >
                                        {callout.text}
                                    </div>
                                )}

                                <div className="p-4 sm:p-8 pt-3 sm:pt-5 min-h-[150px] flex flex-col justify-center">
                                    <QuoteDisplay
                                        quote={originalQuote}
                                        cipher={cipher}
                                        userGuesses={userGuesses}
                                        cursorIndex={cursorIndex}
                                        selectedEncryptedChar={selectedEncryptedChar}
                                        checkMode={checkMode}
                                        solved={solved}
                                        hintedChars={hintedChars}
                                        duplicateLetters={duplicateLetters}
                                        crackedWords={crackedWords}
                                        recentCrackedWord={recentCrackedWord}
                                        pulseMode={pulseMode}
                                        lastUpdatedCipher={lastUpdatedCipher}
                                        updatePulseTick={updatePulseTick}
                                        onSelectChar={setCursorIndex}
                                    />

                                    {solved && (
                                        <div className="mt-6 text-center flex flex-col items-center gap-4">
                                            <div className="inline-flex items-center gap-2 text-cyber-green font-semibold px-5 py-2 bg-cyber-green/10 rounded-full border border-cyber-green/50 shadow-[0_0_18px_rgba(0,255,157,0.2)]">
                                                <Trophy size={18} />
                                                <span>Decrypted! &mdash; <span className="font-bold text-white">{author}</span></span>
                                            </div>

                                            {scoreData && (
                                                <div className="bg-cyber-bg/90 border border-cyber-cyan/35 rounded-xl p-4 w-full max-w-sm shadow-[0_0_24px_rgba(0,243,255,0.12)]">
                                                    <div className="flex items-center justify-center gap-2.5 mb-1">
                                                        <span className="px-2 py-0.5 rounded-md bg-cyber-magenta/20 border border-cyber-magenta/60 text-cyber-magenta font-black text-sm">
                                                            {scoreData.grade}
                                                        </span>
                                                        <div className="flex items-center gap-1.5 text-3xl font-black text-cyber-cyan tabular-nums">
                                                            {isNewHighScore && <Star className="text-cyber-yellow fill-cyber-yellow" size={22} />}
                                                            <span>{displayedScore.toLocaleString()}</span>
                                                        </div>
                                                    </div>
                                                    <div className="text-xs text-cyber-text/65 font-semibold uppercase tracking-widest mb-3">
                                                        {isNewHighScore ? '★ New High Score! ★' : scoreData.rank}
                                                    </div>

                                                    <div className="grid grid-cols-2 gap-x-4 gap-y-1.5 text-xs text-cyber-text">
                                                        <div className="flex justify-between">
                                                            <span className="text-cyber-text/65">Base:</span>
                                                            <span className="font-mono">{scoreData.baseScore}</span>
                                                        </div>
                                                        <div className="flex justify-between text-cyber-green">
                                                            <span>Flow Bonus:</span>
                                                            <span className="font-mono">+{scoreData.flowBonus || 0}</span>
                                                        </div>
                                                        <div className="flex justify-between text-red-400">
                                                            <span>Hints:</span>
                                                            <span className="font-mono">-{scoreData.penalty}</span>
                                                        </div>
                                                        <div className="flex justify-between text-orange-400">
                                                            <span>Win Streak:</span>
                                                            <span className="font-mono">🔥 {winStreak}</span>
                                                        </div>
                                                    </div>
                                                    <div className="mt-2.5 pt-2 border-t border-cyber-cyan/20 flex justify-between items-center text-xs font-bold text-cyber-cyan">
                                                        <span className="flex items-center gap-1"><Zap size={12} /> Speed Bonus</span>
                                                        <span>×{scoreData.multiplier.toFixed(1)} ({scoreData.rank})</span>
                                                    </div>
                                                </div>
                                            )}

                                            <button
                                                type="button"
                                                onClick={(e) => { e.stopPropagation(); startNewGame(); }}
                                                className="cyber-btn !px-8 !py-3 mt-1"
                                            >
                                                NEXT CIPHER &rarr;
                                            </button>
                                        </div>
                                    )}
                                </div>
                            </div>

                            <footer className="mt-3 text-center text-cyber-text/50 text-xs">
                                Cryptograms &bull; Source: {source || 'Curated Archive'}
                            </footer>
                        </>
                    )}
                </div>
            </main>

            {!solved && !loading && (
                <div
                    className="flex-none bg-cyber-surface/95 border-t border-cyber-cyan/40 z-20 w-full pb-2"
                    onClick={(e) => e.stopPropagation()}
                >
                    <GameControls
                        onHint={giveHint}
                        onCheck={toggleCheckWork}
                        onClear={clearMistakes}
                        checkMode={checkMode}
                        selectedEncryptedChar={selectedEncryptedChar}
                        selectedCipherFreq={selectedCipherFreq}
                        hintedChars={hintedChars}
                        freeScans={freeScans}
                        scanCharge={scanCharge}
                        scanChargeTarget={SCAN_CHARGE_TARGET}
                        pulseMode={pulseMode}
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
        </div>
    );
}
