import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { makeClock } from './helpers/env.js';
import { SettingsService } from '../src/services/SettingsService.js';
import { TypingSession } from '../src/domain/typing/TypingSession.js';
import { TypingChallenge } from '../src/domain/typing/TypingChallenge.js';
import { GameConfig } from '../src/config/GameConfig.js';

const phrases = JSON.parse(fs.readFileSync(new URL('../public/data/words/phrases.json', import.meta.url), 'utf8'));
const PT_ACCENTS = 'áàâãéêíóôõúüçÁÀÂÃÉÊÍÓÔÕÚÜÇ';
const ALL_ON = { accents: true, punctuation: true, caseSensitive: true, numbersExact: true };
const isCode = text => /[{};]|=>|\b(?:const|let|var|function|class)\s+[A-Za-z_$]/.test(text);

test('pontuação tipográfica vira ASCII no texto e na digitação (apóstrofo curvo, aspas, travessão, reticências)', () => {
    assert.equal(SettingsService.foldTypography('Newton’s “lei” – 3…'), 'Newton\'s "lei" - 3...');
    for (const rules of [ALL_ON, { ...ALL_ON, punctuation: false }]) {
        const target = SettingsService.normalizeText('Newton’s law', rules);
        assert.equal(SettingsService.normalizeInput("Newton's law", rules), target, 'apóstrofo reto digitado vale');
        assert.equal(SettingsService.normalizeInput('Newton’s law', rules), target, 'apóstrofo curvo (teclado com aspas inteligentes) também vale');
    }
    assert.equal(SettingsService.normalizeText('Newton’s law', { ...ALL_ON, punctuation: false }), 'Newtons law', 'com pontuação desligada o apóstrofo também sai');
    assert.equal(SettingsService.normalizeText('a\u00a0b', ALL_ON), 'a b', 'espaço sem quebra vira espaço');
    assert.equal(SettingsService.normalizeText('const a = ’x’;', ALL_ON, true), 'const a = ’x’;', 'código não é alterado');
});

test('frases: só caracteres digitáveis (ASCII em inglês; ASCII + acentos do português), sem espaços estranhos', () => {
    for (const [lang, packs] of Object.entries(phrases.packs)) {
        const allowed = lang === 'pt' ? PT_ACCENTS : '';
        for (const [category, list] of Object.entries(packs)) {
            for (const text of list) {
                const bad = [...text].filter(ch => ch.charCodeAt(0) > 126 && !allowed.includes(ch));
                assert.deepEqual(bad, [], `${lang}/${category}: caractere difícil de digitar em "${text.slice(0, 50)}…"`);
                assert.ok(!/\s{2}/.test(text) && text === text.trim(), `${lang}/${category}: espaços`);
                assert.ok(text.length >= 8 && text.length <= 300, `${lang}/${category}: tamanho ${text.length}`);
            }
        }
    }
});

test('distribuição das frases: todos os temas com variedade mínima nos dois idiomas, sem repetição', () => {
    for (const [lang, packs] of Object.entries(phrases.packs)) {
        for (const category of ['computing', 'science', 'people', 'code']) {
            const list = packs[category];
            assert.ok(list.length >= 25, `${lang}/${category}: só ${list.length} frases`);
            assert.equal(new Set(list).size, list.length, `${lang}/${category}: repetidas`);
        }
        assert.ok(packs.mixed.length >= 100, `${lang}/mixed`);
    }
});

// Toda frase precisa poder ser concluída, caractere a caractere, com QUALQUER combinação de regras.
test('toda frase é concluível com 100% de precisão em todas as combinações de regras', () => {
    const combos = [ALL_ON, { accents: false, punctuation: false, caseSensitive: false, numbersExact: false }, ...['accents', 'punctuation', 'caseSensitive', 'numbersExact'].map(k => ({ ...ALL_ON, [k]: false }))];
    const seen = new Set();
    let checked = 0;
    for (const packs of Object.values(phrases.packs)) for (const list of Object.values(packs)) for (const raw of list) {
        if (seen.has(raw)) continue;
        seen.add(raw);
        for (const rules of combos) {
            const code = isCode(raw);
            const target = SettingsService.normalizeText(raw, rules, code);
            if (!target) continue;
            const session = new TypingSession(new TypingChallenge(target), { ...GameConfig.typing, clock: makeClock() });
            session.start();
            for (let i = 1; i <= raw.length; i++) session.processInput(SettingsService.normalizeInput(raw.slice(0, i), rules, code));
            assert.equal(session.isComplete, true, `não conclui: "${raw.slice(0, 60)}" com ${JSON.stringify(rules)}`);
            assert.equal(session.incorrectCharacters, 0, `erros fantasma em "${raw.slice(0, 60)}" com ${JSON.stringify(rules)}`);
            checked++;
        }
    }
    assert.ok(checked > 1200, `verificações: ${checked}`);
});
