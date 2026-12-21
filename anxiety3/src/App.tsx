import { useState, useEffect, useRef, useCallback } from 'react';
import type { CSSProperties } from 'react';
import './style.css';

declare global {
    interface Window {
        NeuroAudio?: { getContext: () => AudioContext | null };
        GameSettings?: {
            get: () => { sound: boolean; haptics: boolean; scanlines: boolean; reducedMotion: boolean };
            set: (k: string, v: unknown) => void;
            toggle: (k: string) => boolean;
            vibrate: (p: number | number[]) => void;
            subscribe: (cb: (s: { sound: boolean; haptics: boolean; scanlines: boolean; reducedMotion: boolean }) => void) => () => void;
        };
        GlobalScore?: { add: (pts: number) => void };
    }
}

// --- Icons ---
const IconPause = () => <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="6" y="4" width="4" height="16" /><rect x="14" y="4" width="4" height="16" /></svg>;
const IconBack = () => <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><line x1="19" y1="12" x2="5" y2="12" /><polyline points="12 19 5 12 12 5" /></svg>;

// --- Color Blind Shapes ---
const ShapeSquare = () => <svg className="w-full h-full p-1.5 text-white opacity-70" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="4"><rect x="3" y="3" width="18" height="18" rx="2" /></svg>;
const ShapeTriangle = () => <svg className="w-full h-full p-1.5 text-white opacity-70" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="4"><path d="M12 3L21 21H3L12 3Z" /></svg>;
const ShapeCircle = () => <svg className="w-full h-full p-1.5 text-white opacity-70" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="4"><circle cx="12" cy="12" r="9" /></svg>;
const ShapeStar = () => <svg className="w-full h-full p-1.5 text-white opacity-70" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="4"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" /></svg>;
const ShapeDiamond = () => <svg className="w-full h-full p-1.5 text-white opacity-70" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="4"><polygon points="12 2 22 12 12 22 2 12 12 2" /></svg>;
const ShapeCross = () => <svg className="w-full h-full p-1.5 text-white opacity-70" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="4"><line x1="5" y1="5" x2="19" y2="19" /><line x1="19" y1="5" x2="5" y2="19" /></svg>;

// --- Constants ---
const ROWS = 10;
const COLS = 8;
const COLORS = ['#DC2626', '#2563EB', '#16A34A', '#FACC15', '#7C3AED', '#06B6D4'];
const SHAPES = [ShapeSquare, ShapeTriangle, ShapeCircle, ShapeStar, ShapeDiamond, ShapeCross];

interface Block {
    id: string;
    color: string;
    colorIndex: number;
    row: number;
    col: number;
    isFalling: boolean;
    isNew: boolean;
}

const generateBlock = (row: number, col: number): Block => {
    const colorIndex = Math.floor(Math.random() * COLORS.length);
    return {
        id: Math.random().toString(36).slice(2, 11),
        color: COLORS[colorIndex],
        colorIndex,
        row, col, isFalling: false, isNew: false
    };
};

// Clamp minimum tick rate so high levels never become negative or runaway
const getTickRateForLevel = (lvl: number) => {
    if (lvl < 5) return 1200 - ((lvl - 1) * 200);
    if (lvl < 10) return 400 - ((lvl - 5) * 50);
    const progress = Math.min(1, (lvl - 10) / 5);
    return Math.max(70, Math.floor(180 * (1 - progress) + 70 * progress));
};

const getThresholdForLevel = (lvl: number) => 1000 + (lvl * 250);

function getLazyAudioContext(): AudioContext | null {
    if (window.NeuroAudio) return window.NeuroAudio.getContext();
    const AC = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AC) return null;
    if (!(getLazyAudioContext as unknown as { ctx?: AudioContext }).ctx) {
        (getLazyAudioContext as unknown as { ctx: AudioContext }).ctx = new AC();
    }
    const ctx = (getLazyAudioContext as unknown as { ctx: AudioContext }).ctx;
    if (ctx.state === 'suspended') ctx.resume().catch(() => {});
    return ctx;
}

export default function App() {
    const [soundEnabled, setSoundEnabled] = useState(() => window.GameSettings ? window.GameSettings.get().sound : true);
    const [hapticsEnabled, setHapticsEnabled] = useState(() => window.GameSettings ? window.GameSettings.get().haptics : true);
    const [colorBlind, setColorBlind] = useState(() => {
        try { return localStorage.getItem('anxiety_colorblind') === 'true'; } catch { return false; }
    });
    const [isPaused, setIsPaused] = useState(false);

    useEffect(() => {
        if (!window.GameSettings) return;
        return window.GameSettings.subscribe((s) => {
            setSoundEnabled(Boolean(s.sound));
            setHapticsEnabled(Boolean(s.haptics));
        });
    }, []);

    const toggleSound = () => {
        if (window.GameSettings) window.GameSettings.toggle('sound');
        else setSoundEnabled(p => !p);
    };
    const toggleHaptics = () => {
        if (window.GameSettings) window.GameSettings.toggle('haptics');
        else setHapticsEnabled(p => !p);
    };
    const toggleColorBlind = () => {
        setColorBlind(prev => {
            const next = !prev;
            try { localStorage.setItem('anxiety_colorblind', String(next)); } catch {}
            return next;
        });
    };

    // Game State
    const [board, setBoard] = useState<(Block | null)[][]>([]);
    const [previewRow, setPreviewRow] = useState<(Block | null)[]>(Array(COLS).fill(null));
    const [score, setScore] = useState(0);
    const [highScore, setHighScore] = useState(() => {
        try { return parseInt(localStorage.getItem('anxiety_highscore') || '0', 10) || 0; } catch { return 0; }
    });
    const [level, setLevel] = useState(1);
    const [levelScore, setLevelScore] = useState(0);
    const [gameOver, setGameOver] = useState(false);
    const [gameStarted, setGameStarted] = useState(false);
    const [selectedBlock, setSelectedBlock] = useState<{ r: number; c: number } | null>(null);
    const [shake, setShake] = useState(false);
    const [levelAnim, setLevelAnim] = useState(false);
    const [particles, setParticles] = useState<{ id: number; r: number; c: number; color: string; tx: string; ty: string }[]>([]);
    const [floatingTexts, setFloatingTexts] = useState<{ id: number; r: number; c: number; text: string; color: string; offsetX: number; offsetY: number }[]>([]);
    const [comboChain, setComboChain] = useState(0);
    const [tickRate, setTickRate] = useState(1200);
    const [previewIndex, setPreviewIndex] = useState(0);

    // Refs to avoid interval churn and duplicate game-over calls
    const boardRef = useRef<(Block | null)[][]>(board);
    const previewRowRef = useRef<(Block | null)[]>(previewRow);
    const previewIndexRef = useRef(previewIndex);
    const gameOverRef = useRef(gameOver);
    const justDroppedRef = useRef(false);
    const soundRef = useRef(soundEnabled);
    const hapticsRef = useRef(hapticsEnabled);

    useEffect(() => { boardRef.current = board; }, [board]);
    useEffect(() => { previewRowRef.current = previewRow; }, [previewRow]);
    useEffect(() => { previewIndexRef.current = previewIndex; }, [previewIndex]);
    useEffect(() => { gameOverRef.current = gameOver; }, [gameOver]);
    useEffect(() => { soundRef.current = soundEnabled; }, [soundEnabled]);
    useEffect(() => { hapticsRef.current = hapticsEnabled; }, [hapticsEnabled]);

    const triggerHaptic = useCallback((pattern: number | number[]) => {
        if (!hapticsRef.current) return;
        try {
            if (navigator.vibrate) navigator.vibrate(pattern);
        } catch {}
    }, []);

    const playTone = useCallback((freq: number, type: OscillatorType, duration: number, vol = 0.09) => {
        if (!soundRef.current) return;
        try {
            const audioCtx = getLazyAudioContext();
            if (!audioCtx) return;
            const osc = audioCtx.createOscillator();
            const gain = audioCtx.createGain();
            osc.type = type;
            osc.frequency.setValueAtTime(freq, audioCtx.currentTime);
            gain.gain.setValueAtTime(vol, audioCtx.currentTime);
            gain.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + duration);
            osc.connect(gain);
            gain.connect(audioCtx.destination);
            osc.start();
            osc.stop(audioCtx.currentTime + duration);
        } catch {}
    }, []);

    const playMatchSound = useCallback((combo: number) => {
        const baseFreq = 300 + (combo * 85);
        playTone(baseFreq, 'sine', 0.25, 0.14);
        playTone(baseFreq * 1.5, 'triangle', 0.1, 0.07);
    }, [playTone]);

    const playDropSound = useCallback(() => playTone(100, 'square', 0.1, 0.04), [playTone]);
    const playTickSound = useCallback((i: number) => playTone(380 + (i * 75), 'sawtooth', 0.04, 0.03), [playTone]);
    const playSwapSound = useCallback(() => playTone(560, 'sine', 0.08, 0.07), [playTone]);
    const playLevelUpSound = useCallback(() => {
        playTone(440, 'square', 0.09, 0.12);
        setTimeout(() => playTone(600, 'square', 0.09, 0.12), 95);
        setTimeout(() => playTone(800, 'square', 0.18, 0.12), 190);
    }, [playTone]);
    const playGameOverSound = useCallback(() => {
        playTone(160, 'sawtooth', 0.5, 0.18);
        setTimeout(() => playTone(105, 'sawtooth', 0.6, 0.18), 180);
    }, [playTone]);

    const triggerGameOver = useCallback(() => {
        if (gameOverRef.current) return;
        gameOverRef.current = true;
        setGameOver(true);
        setIsPaused(false);
        playGameOverSound();
        triggerHaptic(300);
        setShake(true);
        setTimeout(() => setShake(false), 450);
    }, [playGameOverSound, triggerHaptic]);

    const initGame = () => {
        getLazyAudioContext();
        const newBoard: (Block | null)[][] = [];
        for (let r = 0; r < ROWS; r++) {
            const row: (Block | null)[] = [];
            for (let c = 0; c < COLS; c++) {
                if (r >= ROWS - 5) {
                    let block = generateBlock(r, c);
                    while (
                        (c >= 2 && block.color === row[c - 1]?.color && block.color === row[c - 2]?.color) ||
                        (r >= ROWS - 3 && block.color === newBoard[r - 1][c]?.color && block.color === newBoard[r - 2][c]?.color)
                    ) block = generateBlock(r, c);
                    row.push(block);
                } else row.push(null);
            }
            newBoard.push(row);
        }
        boardRef.current = newBoard;
        previewRowRef.current = Array(COLS).fill(null);
        previewIndexRef.current = 0;
        gameOverRef.current = false;
        justDroppedRef.current = false;

        setBoard(newBoard);
        setPreviewRow(Array(COLS).fill(null));
        setPreviewIndex(0);
        setScore(0);
        setLevel(1);
        setLevelScore(0);
        setGameOver(false);
        setGameStarted(true);
        setTickRate(getTickRateForLevel(1));
        setSelectedBlock(null);
        setParticles([]);
        setFloatingTexts([]);
        setComboChain(0);
        setIsPaused(false);
    };

    const createExplosion = useCallback((r: number, c: number, color: string) => {
        const newParticles = Array.from({ length: 8 }, (_, i) => {
            const angle = (Math.PI * 2 * i) / 8;
            return {
                id: Math.random(),
                r, c, color,
                tx: `${Math.cos(angle) * 90}px`,
                ty: `${Math.sin(angle) * 90}px`
            };
        });
        setParticles(prev => [...prev, ...newParticles]);
        setTimeout(() => setParticles(prev => prev.filter(p => !newParticles.includes(p))), 550);
    }, []);

    const showFloatingText = useCallback((r: number, c: number, text: string, color = '#fff') => {
        const id = Math.random();
        const offsetX = (Math.random() - 0.5) * 18;
        const offsetY = (Math.random() - 0.5) * 18;
        setFloatingTexts(prev => [...prev, { id, r, c, text, color, offsetX, offsetY }]);
        setTimeout(() => setFloatingTexts(prev => prev.filter(t => t.id !== id)), 1100);
    }, []);

    // Level progression (preserves overflow score) + high score
    useEffect(() => {
        if (!gameStarted || gameOver) return;
        const threshold = getThresholdForLevel(level);
        if (levelScore >= threshold) {
            const newLevel = level + 1;
            setLevel(newLevel);
            setLevelScore(prev => Math.max(0, prev - threshold));
            playLevelUpSound();
            triggerHaptic([80, 40, 80]);
            setLevelAnim(true);
            setTimeout(() => setLevelAnim(false), 500);
            showFloatingText(Math.floor(ROWS / 2) - 2, Math.floor(COLS / 2), `LEVEL ${newLevel}!`, '#00f3ff');
            setTickRate(getTickRateForLevel(newLevel));
            window.GlobalScore?.add(75);
        }
        if (score > highScore) {
            setHighScore(score);
            try { localStorage.setItem('anxiety_highscore', score.toString()); } catch {}
        }
    }, [levelScore, gameStarted, gameOver, level, score, highScore, playLevelUpSound, triggerHaptic, showFloatingText]);

    // Stable drop tick interval (no churn on every previewIndex change)
    useEffect(() => {
        if (!gameStarted || gameOver || isPaused) return;
        const id = setInterval(() => {
            if (gameOverRef.current) return;
            const idx = previewIndexRef.current;
            if (idx >= COLS) {
                const cur = boardRef.current;
                if (cur[0]?.some(Boolean)) {
                    triggerGameOver();
                    return;
                }
                const nextBoard = cur.map(row => [...row]);
                const pRow = previewRowRef.current;
                for (let c = 0; c < COLS; c++) {
                    if (pRow[c]) nextBoard[0][c] = { ...pRow[c]!, row: 0, col: c };
                }
                boardRef.current = nextBoard;
                previewRowRef.current = Array(COLS).fill(null);
                previewIndexRef.current = 0;
                justDroppedRef.current = true;
                setBoard(nextBoard);
                setPreviewRow(Array(COLS).fill(null));
                setPreviewIndex(0);
                playDropSound();
                triggerHaptic(35);
            } else {
                const nextPreview = [...previewRowRef.current];
                nextPreview[idx] = generateBlock(-1, idx);
                previewRowRef.current = nextPreview;
                previewIndexRef.current = idx + 1;
                setPreviewRow(nextPreview);
                setPreviewIndex(idx + 1);
                playTickSound(idx);
            }
        }, tickRate);
        return () => clearInterval(id);
    }, [gameStarted, gameOver, isPaused, tickRate, playDropSound, playTickSound, triggerHaptic, triggerGameOver]);

    const isSettled = (r: number, c: number, b: (Block | null)[][]) => {
        let curr = r;
        while (curr < ROWS - 1) {
            if (b[curr + 1][c] === null) return false;
            curr++;
        }
        return true;
    };

    const checkMatches = useCallback((b: (Block | null)[][], currentCombo: number) => {
        const matches = new Set<string>();
        const hRuns: { r: number; c: number; color: string }[][] = [];
        const vRuns: { r: number; c: number; color: string }[][] = [];

        const scanLine = (isRow: boolean) => {
            const outer = isRow ? ROWS : COLS;
            const inner = isRow ? COLS : ROWS;
            for (let i = 0; i < outer; i++) {
                let run: { r: number; c: number; color: string }[] = [];
                for (let j = 0; j < inner; j++) {
                    const r = isRow ? i : j;
                    const c = isRow ? j : i;
                    const blk = b[r][c];
                    const settled = blk && isSettled(r, c, b);
                    if (settled) {
                        if (run.length === 0 || blk.color === run[0].color) {
                            run.push({ r, c, color: blk.color });
                        } else {
                            if (run.length >= 3) {
                                (isRow ? hRuns : vRuns).push(run);
                                run.forEach(p => matches.add(`${p.r},${p.c}`));
                            }
                            run = [{ r, c, color: blk.color }];
                        }
                    } else {
                        if (run.length >= 3) {
                            (isRow ? hRuns : vRuns).push(run);
                            run.forEach(p => matches.add(`${p.r},${p.c}`));
                        }
                        run = [];
                    }
                }
                if (run.length >= 3) {
                    (isRow ? hRuns : vRuns).push(run);
                    run.forEach(p => matches.add(`${p.r},${p.c}`));
                }
            }
        };
        scanLine(true);
        scanLine(false);

        if (matches.size > 0) {
            const nb = b.map(r => [...r]);
            let mult = 1;
            [...hRuns, ...vRuns].forEach(run => {
                if (run.length === 4) mult = Math.max(mult, 2);
                if (run.length >= 5) mult = Math.max(mult, 3);
            });
            const bonus = currentCombo > 0 ? (currentCombo * 0.5) + 1 : 1;
            const isDropCombo = justDroppedRef.current;
            const dropMultiplier = isDropCombo ? 5 : 1;
            const pts = Math.floor(matches.size * 10 * mult * bonus * dropMultiplier);

            const anchor = hRuns[0]?.[0] || vRuns[0]?.[0] || { r: 4, c: 4 };
            let txt = `+${pts}`;
            if (currentCombo > 1) txt += ` x${bonus.toFixed(1)}`;
            if (mult > 1) txt = (mult === 2 ? '4-MATCH! ' : 'MEGA! ') + txt;
            if (isDropCombo) txt = 'DROP COMBO! ' + txt;
            showFloatingText(anchor.r, anchor.c, txt, isDropCombo ? '#ff00ff' : '#ffe600');

            matches.forEach(k => {
                const [r, c] = k.split(',').map(Number);
                if (nb[r][c]) createExplosion(r, c, nb[r][c]!.color);
                nb[r][c] = null;
            });
            return { matched: true, board: nb, points: pts };
        }
        return { matched: false };
    }, [createExplosion, showFloatingText]);

    // Gravity runs first, then match check runs on the POST-gravity board (no overwrites!)
    useEffect(() => {
        if (!gameStarted || gameOver || isPaused) return;
        const int = setTimeout(() => {
            let moved = false;
            const afterGravity = board.map(r => [...r]);
            for (let c = 0; c < COLS; c++) {
                for (let r = ROWS - 2; r >= 0; r--) {
                    if (afterGravity[r][c] && !afterGravity[r + 1][c]) {
                        afterGravity[r + 1][c] = { ...afterGravity[r][c]!, row: r + 1 };
                        afterGravity[r][c] = null;
                        moved = true;
                    }
                }
            }

            const res = checkMatches(afterGravity, comboChain);
            if (res.matched && res.board && res.points) {
                playMatchSound(comboChain);
                triggerHaptic([25, 20]);
                boardRef.current = res.board;
                setBoard(res.board);
                setScore(s => s + res.points!);
                setLevelScore(s => s + res.points!);
                setComboChain(c => c + 1);
                window.GlobalScore?.add(Math.max(5, Math.min(40, Math.round(res.points / 15))));
                setShake(true);
                setTimeout(() => setShake(false), 260);
            } else if (moved) {
                boardRef.current = afterGravity;
                setBoard(afterGravity);
            } else {
                justDroppedRef.current = false;
            }
        }, 65);
        return () => clearTimeout(int);
    }, [board, gameStarted, gameOver, isPaused, comboChain, checkMatches, playMatchSound, triggerHaptic]);

    const handleBlockClick = (r: number, c: number) => {
        if (gameOver || !gameStarted || isPaused) return;
        const blk = board[r]?.[c];

        if (!selectedBlock) {
            if (!blk) return;
            setSelectedBlock({ r, c });
            playTone(500, 'sine', 0.05, 0.08);
            triggerHaptic(10);
            justDroppedRef.current = false;
            return;
        }

        if (selectedBlock.r === r && selectedBlock.c === c) {
            setSelectedBlock(null);
            return;
        }

        const nb = board.map(rw => [...rw]);
        const b1 = nb[selectedBlock.r]?.[selectedBlock.c];
        // Guard against gravity moving the selected block before the second tap
        if (!b1) {
            setSelectedBlock(blk ? { r, c } : null);
            return;
        }
        const b2 = nb[r][c];

        if (b2) {
            nb[selectedBlock.r][selectedBlock.c] = { ...b2, row: selectedBlock.r, col: selectedBlock.c };
            nb[r][c] = { ...b1, row: r, col: c };
        } else {
            nb[selectedBlock.r][selectedBlock.c] = null;
            nb[r][c] = { ...b1, row: r, col: c };
        }

        playSwapSound();
        triggerHaptic(22);
        justDroppedRef.current = false;

        const res = checkMatches(nb, 0);
        if (res.matched && res.board && res.points) {
            boardRef.current = res.board;
            setBoard(res.board);
            setScore(s => s + res.points!);
            setLevelScore(s => s + res.points!);
            setComboChain(1);
            playMatchSound(1);
            triggerHaptic([25, 20]);
            window.GlobalScore?.add(Math.max(5, Math.min(40, Math.round(res.points / 15))));
            setShake(true);
            setTimeout(() => setShake(false), 260);
        } else {
            boardRef.current = nb;
            setBoard(nb);
            setComboChain(0);
        }
        setSelectedBlock(null);
    };

    useEffect(() => {
        const onKey = (e: KeyboardEvent) => {
            if (e.key === 'Escape' && gameStarted && !gameOver) {
                setIsPaused(p => !p);
            }
        };
        window.addEventListener('keydown', onKey);
        return () => window.removeEventListener('keydown', onKey);
    }, [gameStarted, gameOver]);

    const togglePause = () => setIsPaused(prev => !prev);
    const progress = Math.min(100, (levelScore / getThresholdForLevel(level)) * 100);

    // Start Screen (only shown before first game, NOT when gameOver is true!)
    if (!gameStarted && !gameOver) {
        return (
            <div className="h-[100dvh] w-full bg-[#050512] flex flex-col items-center justify-center p-6 relative">
                <div className="scanlines" aria-hidden="true"></div>
                <a href="../index.html" className="back-btn absolute top-4 left-4">&larr; HUB</a>
                <h1 className="text-5xl sm:text-6xl font-black text-red-500 mb-3 tracking-wide" style={{ fontFamily: '"Black Ops One", cursive' }}>ANXIETY</h1>
                <p className="text-gray-300 mb-8 font-mono text-sm tracking-widest text-center">SWAP &amp; MATCH BEFORE THE STACK OVERFLOWS</p>

                <button
                    type="button"
                    onClick={initGame}
                    className="cursor-pointer px-10 py-4 bg-red-600 hover:bg-red-500 text-white font-bold rounded-full shadow-[0_0_24px_rgba(220,38,38,0.5)] transition-transform active:scale-95 text-lg tracking-wider"
                >
                    START GAME
                </button>
                <p className="mt-6 text-gray-500 text-xs font-mono">HIGH SCORE: {highScore}</p>
            </div>
        );
    }

    return (
        <div className={`h-[100dvh] w-full flex flex-col relative ${shake ? 'shake' : ''} bg-gray-900 overflow-hidden select-none`}>
            <div className="scanlines" aria-hidden="true"></div>

            <header className="flex-none p-2 z-10 bg-gray-900/95 border-b border-gray-800">
                <div className="flex justify-between items-center mb-2 gap-2">
                    <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2">
                            <a href="../index.html" className="back-btn flex items-center gap-1 text-xs !py-1.5 !px-3"><IconBack /> HUB</a>
                            <h1 className="text-lg sm:text-2xl font-black text-red-500 tracking-tighter leading-none truncate" style={{ fontFamily: '"Black Ops One", cursive' }}>ANXIETY</h1>
                        </div>
                        <div className="text-xs text-gray-400 flex gap-3 items-center mt-1">
                            <span className={levelAnim ? 'level-up-anim font-bold' : ''}>LVL:{level}</span>
                            <div className="w-24 h-2 bg-gray-800 rounded overflow-hidden border border-gray-700">
                                <div className="h-full bg-cyan-400 transition-all duration-300" style={{ width: `${progress}%` }}></div>
                            </div>
                        </div>
                    </div>
                    <div className="flex items-center gap-3">
                        <div className="text-right">
                            <div className="text-[10px] text-gray-400 font-bold">HIGH: {highScore}</div>
                            <div className="text-xl sm:text-2xl font-bold text-white leading-none tabular-nums">{score}</div>
                            <div className="text-[10px] text-gray-400">SCORE</div>
                        </div>
                        <button type="button" onClick={togglePause} aria-label={isPaused ? 'Resume game' : 'Pause game'} className="p-2 bg-gray-800 rounded-full border border-gray-600 hover:bg-gray-700 text-white">
                            <IconPause />
                        </button>
                    </div>
                </div>
                <div className="flex w-full h-7 md:h-9 bg-black/50 p-1 rounded border border-gray-700 relative overflow-hidden">
                    <div className={`absolute inset-0 pointer-events-none transition-opacity duration-200 ${previewIndex > 5 ? 'bg-red-900/35 pulse-red' : 'opacity-0'}`}></div>
                    {Array(COLS).fill(0).map((_, i) => {
                        const Shape = previewRow[i] && SHAPES[previewRow[i]!.colorIndex];
                        return (
                            <div key={`prev-${i}`} className="flex-1 h-full mx-[2px] rounded flex items-center justify-center border border-gray-800/50 bg-gray-800/30 relative">
                                {previewRow[i] && (
                                    <>
                                        <div className="absolute inset-0 rounded shadow-inner border-t border-white/20" style={{ backgroundColor: previewRow[i]!.color }}></div>
                                        {colorBlind && Shape && <div className="absolute inset-0 flex items-center justify-center p-1"><Shape /></div>}
                                    </>
                                )}
                            </div>
                        );
                    })}
                </div>
            </header>

            <main className="flex-grow relative p-2 z-10 overflow-hidden cursor-crosshair flex items-center justify-center">
                <div className="grid-container">
                    {Array.from({ length: ROWS }).map((_, r) => (
                        Array.from({ length: COLS }).map((_, c) => {
                            const block = board[r]?.[c];
                            const Shape = block && SHAPES[block.colorIndex];
                            const isSelected = selectedBlock && selectedBlock.r === r && selectedBlock.c === c;
                            return (
                                <button
                                    type="button"
                                    key={`cell-${r}-${c}`}
                                    onClick={() => handleBlockClick(r, c)}
                                    aria-label={block ? `Row ${r + 1}, Column ${c + 1}` : `Empty row ${r + 1}, column ${c + 1}`}
                                    className={`w-full h-full rounded cursor-pointer relative p-0 border-0 ${!block ? 'bg-gray-800/20' : ''} ${isSelected ? 'ring-2 ring-white z-20' : ''}`}
                                >
                                    {block && (
                                        <div
                                            className="w-full h-full rounded shadow-lg border-t border-white/30 block relative overflow-visible"
                                            style={{
                                                backgroundColor: block.color,
                                                boxShadow: '0 4px 6px rgba(0,0,0,0.5)'
                                            }}
                                        >
                                            <div className="absolute inset-0 rounded bg-gradient-to-br from-white/20 to-black/30 pointer-events-none"></div>
                                            {colorBlind && Shape && (
                                                <div className="absolute inset-0 flex items-center justify-center p-1.5 pointer-events-none opacity-85">
                                                    <Shape />
                                                </div>
                                            )}
                                            {isSelected && (
                                                <div className="absolute inset-0 border-2 border-white rounded selected-ring opacity-75"></div>
                                            )}
                                        </div>
                                    )}
                                    {particles.filter(p => p.r === r && p.c === c).map(p => (
                                        <div key={p.id} className="particle w-3 h-3 rounded-full z-30" style={{ backgroundColor: p.color, left: '50%', top: '50%', '--tx': p.tx, '--ty': p.ty, boxShadow: `0 0 10px ${p.color}` } as CSSProperties}></div>
                                    ))}
                                    {floatingTexts.filter(t => t.r === r && t.c === c).map(t => (
                                        <div key={t.id} className="floating-score" style={{ color: t.color, left: '50%', top: '50%', transform: `translate(${t.offsetX}px, ${t.offsetY}px)` }}>
                                            {t.text}
                                        </div>
                                    ))}
                                </button>
                            );
                        })
                    ))}
                </div>
            </main>

            {(gameOver || isPaused) && (
                <div className="absolute inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
                    <div className="bg-gray-900 border-2 border-red-500 rounded-2xl p-6 max-w-sm w-full text-center shadow-[0_0_50px_rgba(220,38,38,0.3)]">
                        <h2 className="text-3xl sm:text-4xl font-black text-white mb-2" style={{ fontFamily: '"Black Ops One"' }}>
                            {gameOver ? 'GAME OVER' : 'PAUSED'}
                        </h2>
                        {gameOver && (
                            <div className="mb-6">
                                <p className="text-2xl font-bold text-red-400">SCORE: {score}</p>
                                <p className="text-xs font-mono text-gray-400 mt-1">HIGH: {highScore} &bull; LVL {level}</p>
                            </div>
                        )}

                        {!gameOver && (
                            <div className="flex flex-col gap-2 mb-5 text-left text-sm">
                                <button type="button" onClick={toggleSound} className="flex justify-between items-center px-4 py-2 bg-gray-800 rounded-lg border border-gray-700 text-white">
                                    <span>Sound</span>
                                    <span className={soundEnabled ? 'text-cyan-400 font-bold' : 'text-gray-500'}>{soundEnabled ? 'ON' : 'OFF'}</span>
                                </button>
                                <button type="button" onClick={toggleHaptics} className="flex justify-between items-center px-4 py-2 bg-gray-800 rounded-lg border border-gray-700 text-white">
                                    <span>Haptics</span>
                                    <span className={hapticsEnabled ? 'text-cyan-400 font-bold' : 'text-gray-500'}>{hapticsEnabled ? 'ON' : 'OFF'}</span>
                                </button>
                                <button type="button" onClick={toggleColorBlind} className="flex justify-between items-center px-4 py-2 bg-gray-800 rounded-lg border border-gray-700 text-white">
                                    <span>Color Blind Shapes</span>
                                    <span className={colorBlind ? 'text-cyan-400 font-bold' : 'text-gray-500'}>{colorBlind ? 'ON' : 'OFF'}</span>
                                </button>
                            </div>
                        )}

                        <button type="button" onClick={gameOver ? initGame : togglePause} className="w-full py-3.5 bg-red-600 hover:bg-red-500 text-white font-bold rounded-full mb-3 tracking-wider">
                            {gameOver ? 'TRY AGAIN' : 'RESUME'}
                        </button>
                        <a href="../index.html" className="block w-full py-3 bg-gray-800 hover:bg-gray-700 text-gray-200 font-bold rounded-full">
                            RETURN TO HUB
                        </a>
                    </div>
                </div>
            )}
        </div>
    );
}
