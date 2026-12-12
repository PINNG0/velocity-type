import test from 'node:test';
import assert from 'node:assert/strict';
import { GameConfig } from '../src/config/GameConfig.js';
import { buildRaceSetup, rivalPaceFactor } from '../src/controllers/RaceSetup.js';
import { AdaptiveDifficultyService } from '../src/services/AdaptiveDifficultyService.js';
import { Race } from '../src/domain/race/Race.js';
import { RaceSystem } from '../src/systems/RaceSystem.js';
import { TypingSession } from '../src/domain/typing/TypingSession.js';
import { TypingChallenge } from '../src/domain/typing/TypingChallenge.js';
import { tierForCombo } from '../src/domain/race/TurboRules.js';

// Corrida completa com digitação constante (1 erro a cada 40 letras, que gera tropeço) contra os 3 rivais.
function play({ mode, level, wpm, errorEvery = 40 }) {
    let now = 0;
    const clock = () => now;
    const setup = buildRaceSetup({ mode }, GameConfig, AdaptiveDifficultyService.choose(level));
    const race = new Race(setup.raceConfig); race.start();
    const session = new TypingSession(new TypingChallenge('a'.repeat(300000)), { ...GameConfig.typing, clock }); session.start();
    const system = new RaceSystem(race, session, setup.raceConfig);
    const cps = wpm * 5 / 60, dt = 1 / 60;
    let typed = 0, carry = 0, sinceError = 0;
    for (let t = 0; t < 1200 && !race.finished; t += dt) {
        now += dt * 1000; carry += cps * dt;
        while (carry >= 1) {
            carry -= 1;
            const before = session.combo;
            if (errorEvery && ++sinceError >= errorEvery) { sinceError = 0; session.processInput('a'.repeat(typed) + '\u0001'); race.stumble(); session.processInput('a'.repeat(typed)); }
            typed++; session.processInput('a'.repeat(typed));
            const tier = session.combo > before ? tierForCombo(session.combo) : null;
            if (tier) race.activateTurbo(tier);
        }
        system.update(dt);
    }
    assert.ok(race.finished, 'a corrida termina');
    return { position: race.playerPosition, won: race.playerWon, seconds: race.elapsedSeconds };
}

// Limites calibrados: abaixo o jogador perde, acima ele vence (3 rivais, todas as distâncias).
const THRESHOLD = { easy: 32, medium: 45, hard: 62, 'very-hard': 82 };

test('a dificuldade realmente muda o resultado: cada nível exige um WPM maior para vencer', () => {
    for (const [level, limit] of Object.entries(THRESHOLD)) {
        for (const mode of ['short', 'medium', 'long']) {
            assert.equal(play({ mode, level, wpm: limit - 12 }).won, false, `${level}/${mode}: ${limit - 12} WPM não deveria vencer`);
            assert.equal(play({ mode, level, wpm: limit + 12 }).won, true, `${level}/${mode}: ${limit + 12} WPM deveria vencer`);
        }
    }
});

test('equilíbrio: iniciante vence o Fácil, digitador médio vence o Normal, rápido vence o Difícil, muito rápido vence o Expert', () => {
    assert.equal(play({ mode: 'medium', level: 'easy', wpm: 38 }).won, true);
    assert.equal(play({ mode: 'medium', level: 'medium', wpm: 52 }).won, true);
    assert.equal(play({ mode: 'medium', level: 'hard', wpm: 72 }).won, true);
    assert.equal(play({ mode: 'medium', level: 'very-hard', wpm: 95 }).won, true);
    assert.equal(play({ mode: 'medium', level: 'very-hard', wpm: 45 }).won, false, 'Expert não é para iniciantes');
    assert.equal(play({ mode: 'medium', level: 'easy', wpm: 20 }).won, false);
});

test('quem perde não fica sempre em último: perto do limite o jogador passa rivais de um em um', () => {
    const positions = [36, 41, 44, 47].map(wpm => play({ mode: 'medium', level: 'medium', wpm }).position);
    assert.ok(positions.some(p => p === 2 || p === 3), `posições: ${positions}`);
    assert.deepEqual([...positions].sort((a, b) => b - a), positions, 'mais WPM nunca piora a posição');
});

test('ritmo dos rivais: cresce com o nível e cobre os níveis do modo automático', () => {
    const levels = [0.58, 0.72, 0.84, 0.96, 1.08, 1.2, 1.32, 1.44, 1.6, 1.8].map(rivalPaceFactor);
    assert.deepEqual([...levels].sort((a, b) => a - b), levels, 'crescente');
    assert.ok(levels[0] >= 0.3 && levels.at(-1) <= 2.0);
    assert.equal(rivalPaceFactor(undefined), rivalPaceFactor(0.96), 'valor ausente = Normal');
    assert.equal(rivalPaceFactor(99), rivalPaceFactor(1.8));
    assert.equal(rivalPaceFactor(-1), rivalPaceFactor(0.58));
});

test('os resultados refletem o desempenho: mais WPM = chegada mais rápida', () => {
    const a = play({ mode: 'short', level: 'medium', wpm: 60 }), b = play({ mode: 'short', level: 'medium', wpm: 100 });
    assert.ok(b.seconds < a.seconds * 0.8, `${b.seconds.toFixed(1)}s vs ${a.seconds.toFixed(1)}s`);
});
