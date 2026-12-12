import { getRaceMode } from '../config/RaceModes.js';

const clamp = (v, min, max) => Math.min(max, Math.max(min, v));

// Ritmo dos rivais por nível: velocidade da dificuldade → fator sobre a velocidade-base dos rivais.
// Calibrado por simulação (corrida de 2 km, 1 erro a cada 40 letras): o jogador passa a vencer os três rivais a partir de
// ~32 WPM no Fácil, ~45 no Normal, ~62 no Difícil e ~82 no Expert. Antes o fator só variava de 0,88 a 1,18 e os quatro
// níveis exigiam quase o mesmo WPM (~52): quem digitava até ~45 WPM sempre perdia e quem passava de ~55 sempre ganhava.
const RIVAL_PACE = [[0.58, 0.30], [0.72, 0.50], [0.96, 0.80], [1.20, 1.18], [1.44, 1.64], [1.80, 2.00]];

export function rivalPaceFactor(difficultySpeed) {
    const speed = clamp(Number(difficultySpeed) || 0.96, RIVAL_PACE[0][0], RIVAL_PACE.at(-1)[0]);
    for (let i = 1; i < RIVAL_PACE.length; i++) {
        const [s1, f1] = RIVAL_PACE[i];
        if (speed <= s1) { const [s0, f0] = RIVAL_PACE[i - 1]; return f0 + (f1 - f0) * (speed - s0) / (s1 - s0); }
    }
    return RIVAL_PACE.at(-1)[1];
}

// Monta (sem efeitos colaterais) a configuração da corrida a partir das opções e da dificuldade.
export function buildRaceSetup(settings, baseConfig, difficulty) {
    const mode = getRaceMode(settings?.mode);
    const difficultySpeed = clamp(Number(difficulty?.speed) || 0.96, 0.58, 1.8);
    const opponentSpeedFactor = rivalPaceFactor(difficultySpeed);
    const raceConfig = {
        ...baseConfig,
        race: { ...baseConfig.race, targetDistance: mode.distance },
        opponents: baseConfig.opponents.map(opponent => ({
            ...opponent,
            baseSpeed: opponent.baseSpeed * opponentSpeedFactor,
            skill: Math.min(1, opponent.skill * (0.9 + difficultySpeed * 0.1))
        }))
    };
    return { mode, targetDistance: mode.distance, difficultySpeed, opponentSpeedFactor, raceConfig };
}
