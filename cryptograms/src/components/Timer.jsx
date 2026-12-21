import { useState, useEffect, useRef } from 'react';
import { Timer as TimerIcon } from 'lucide-react';

export default function Timer({ solved, loading, initialSeconds = 0, onTimeUpdate }) {
    const [seconds, setSeconds] = useState(initialSeconds);
    const secondsRef = useRef(seconds);

    useEffect(() => {
        setSeconds(initialSeconds);
        secondsRef.current = initialSeconds;
    }, [initialSeconds]);

    useEffect(() => {
        secondsRef.current = seconds;
    }, [seconds]);

    useEffect(() => {
        if (solved || loading) return;

        const interval = setInterval(() => {
            setSeconds(prev => prev + 1);
        }, 1000);

        return () => clearInterval(interval);
    }, [solved, loading]);

    // Sync to parent safely outside state updater
    useEffect(() => {
        if (!onTimeUpdate) return;
        if (solved || (seconds > 0 && seconds % 5 === 0)) {
            onTimeUpdate(seconds);
        }
    }, [seconds, solved, onTimeUpdate]);

    const formatTime = (secs) => {
        const m = Math.floor(secs / 60);
        const s = secs % 60;
        return `${m}:${s.toString().padStart(2, '0')}`;
    };

    return (
        <div className="flex items-center gap-1.5 text-cyber-cyan font-medium px-3 py-1 bg-cyber-bg/80 rounded-full text-xs sm:text-sm border border-cyber-cyan/30">
            <TimerIcon size={14} />
            <span className="tabular-nums">{formatTime(seconds)}</span>
        </div>
    );
}
