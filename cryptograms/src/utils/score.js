export const calculateScore = (quote, elapsedTime, hintCount, maxWordStreak = 0) => {
    const length = quote.replace(/[^A-Z]/g, '').length;

    // Base Score
    const BASE_PER_CHAR = 100;
    const baseScore = length * BASE_PER_CHAR;

    // Flow Streak Bonus (for chaining word cracks!)
    const flowBonus = Math.max(0, maxWordStreak) * 150;

    // Penalties (only paid hints penalize; earned Free Scans cost 0)
    const PENALTY_PER_HINT = 250;
    const penalty = hintCount * PENALTY_PER_HINT;

    // Speed Multiplier
    const secondsPerChar = length > 0 ? elapsedTime / length : 10;
    let multiplier = 1.0;
    let rank = 'Codebreaker';
    let grade = 'B';

    if (secondsPerChar < 2.0) {
        multiplier = 2.0;
        rank = 'Quantum Legend';
        grade = 'S+';
    } else if (secondsPerChar < 3.5) {
        multiplier = 1.5;
        rank = 'Neural Ace';
        grade = 'A+';
    } else if (secondsPerChar < 5.0) {
        multiplier = 1.2;
        rank = 'Cipher Runner';
        grade = 'A';
    }

    let rawScore = baseScore + flowBonus - penalty;
    if (rawScore < 0) rawScore = 0;

    const finalScore = Math.round(rawScore * multiplier);

    return {
        finalScore,
        baseScore,
        flowBonus,
        penalty,
        multiplier,
        rank,
        grade
    };
};
