import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { installMemoryStorage, baseResult } from './helpers/env.js';
import { installFakeDom } from './helpers/fakeDom.js';
import { UIManager } from '../src/ui/UIManager.js';
import { RaceController } from '../src/controllers/RaceController.js';
import { GameState, GamePhase } from '../src/core/GameState.js';
import { GameConfig } from '../src/config/GameConfig.js';
import { StorageService, StorageKeys } from '../src/services/StorageService.js';
import { ProgressionService } from '../src/services/ProgressionService.js';
import { ProfileService } from '../src/services/ProfileService.js';
import { SettingsService } from '../src/services/SettingsService.js';
import { Logger } from '../src/services/Logger.js';
import { I18n } from '../src/i18n/I18n.js';

const phrases = JSON.parse(fs.readFileSync(new URL('../public/data/words/phrases.json', import.meta.url), 'utf8'));
test.afterEach(() => I18n.setLanguage('pt'));

function boot(initialStorage = {}) {
    const storage = installMemoryStorage(initialStorage), dom = installFakeDom();
    const ui = new UIManager(); ui.initialize();
    ui.runCountdown = async () => {}; ui.typingDisplay = { reset() {}, renderQueue() {} };
    const audio = { muted: false, volume: 0.7, initialize() {}, stopEngine() {}, startEngine() {}, updateEngine() {}, sfx() {}, setVolume() {}, setMuted: m => m, toggleMute() { return false; } };
    const controller = new RaceController(new GameState(), ui, { ...GameConfig, ui: { finishDelayMs: 0 } }, { audio, assets: { loadJSON: async () => phrases } });
    controller.initialize();
    return { ui, dom, controller, storage, restore() { ui.menuView.stopResetTimer(); dom.restore(); storage.restore(); } };
}

async function playRace(c, { errors = 0 } = {}) {
    await c.startRace();
    assert.equal(c.state.phase, GamePhase.RACING);
    const input = c.ui.getTypingInput();
    for (let i = 0; i < 1500 && c.state.phase === GamePhase.RACING; i++) {
        if (i % 3 === 0) { if (errors && i % (3 * errors) === 0) { input.value = (c.typingSession.input || '') + '\u0001'; c.handleTyping(input.value); } input.value = c.typingQueue.currentText; c.handleTyping(input.value); }
        c.update(0.05);
    }
    assert.equal(c.state.phase, GamePhase.FINISHED);
}

test('sessão longa: 50 corridas seguidas não acumulam ouvintes, partículas, logs nem dados', async () => {
    Logger.clear();
    const t = boot();
    try {
        const c = t.controller, input = c.ui.getTypingInput();
        await playRace(c);
        const docBaseline = t.dom.documentListeners(), inputBaseline = input.listenerCount();
        for (let n = 2; n <= 50; n++) {
            await playRace(c, { errors: n % 3 ? 8 : 0 });
            if (n % 2) { t.dom.el('results-menu-button').click(); } else { t.dom.el('restart-button').click(); await new Promise(r => setTimeout(r, 0)); if (c.state.phase === GamePhase.RACING) c.returnToMenu(); }
            assert.equal(t.dom.documentListeners(), docBaseline, `corrida ${n}: ouvintes do documento`);
            assert.equal(input.listenerCount(), inputBaseline, `corrida ${n}: ouvintes do campo de digitação`);
        }
        assert.ok(Logger.getEntries().length <= Logger.maxEntries);
        assert.equal(Logger.counters.error, 0, Logger.getEntries({ level: 'error' }).map(e => e.message).join('; '));
        assert.ok(StorageService.getHistory().length <= 200);
        const profile = ProfileService.load();
        assert.ok(profile.history.length <= 100 && profile.awardedIds.length <= 300);
        const bytes = [...t.storage.api.store.values()].reduce((sum, v) => sum + v.length, 0);
        assert.ok(bytes < 400 * 1024, `dados salvos: ${(bytes / 1024).toFixed(0)} KB`);
        assert.equal(c.ui.opponentRenderer.elements.size, 0, 'carros dos rivais removidos ao voltar ao menu');
        assert.ok((c.ui.effectsRenderer.streaks?.length ?? 0) <= 140 && (c.ui.effectsRenderer.confetti?.length ?? 0) <= 140, 'partículas limitadas');
    } finally { t.restore(); }
});

test('dados salvos continuam limitados depois de centenas de corridas e vários dias', () => {
    const env = installMemoryStorage();
    try {
        for (let i = 0; i < 400; i++) {
            const result = baseResult({ id: `r${i}`, categories: [`t${i % 7}`], position: 1 + (i % 4), playerWon: i % 4 === 0 });
            StorageService.saveResult(result);
            ProgressionService.processRace(result, { now: new Date(2026, 9, 1 + Math.floor(i / 5), 12) });
        }
        assert.equal(StorageService.getHistory().length, 200);
        const profile = ProfileService.load();
        assert.ok(profile.history.length <= 100 && profile.awardedIds.length <= 300);
        const bytes = [...env.api.store.values()].reduce((sum, v) => sum + v.length, 0);
        assert.ok(bytes < 600 * 1024, `${(bytes / 1024).toFixed(0)} KB`);
        assert.ok(Object.keys(JSON.parse(env.api.store.get(StorageKeys.profile)).daily.counts).length <= 50);
    } finally { env.restore(); }
});

test('recuperação: corrida interrompida não grava nada; dados corrompidos são isolados e o jogo abre com padrões', async () => {
    const first = boot();
    let stored;
    try {
        const c = first.controller;
        await playRace(c);
        first.ui.elements.language.value = 'en'; first.ui.persistSettings();
        await c.startRace();                                  // segunda corrida: o navegador "fecha" no meio
        for (let i = 0; i < 40; i++) c.update(0.05);
        assert.equal(StorageService.getHistory().length, 1, 'só a corrida concluída foi gravada');
        stored = new Map(first.storage.api.store);
    } finally { first.restore(); }

    // reabre com os mesmos dados: perfil, histórico e configurações voltam
    const second = boot(Object.fromEntries(stored));
    try {
        assert.equal(StorageService.getHistory().length, 1);
        assert.ok(ProfileService.load().totalXp > 0);
        assert.equal(SettingsService.load().language, 'en');
        assert.equal(second.controller.state.phase, GamePhase.MENU);
    } finally { second.restore(); }

    // reabre com tudo corrompido
    const broken = Object.fromEntries([...stored.keys()].map(key => [key, '{corrompido']));
    const third = boot(broken);
    try {
        assert.equal(third.controller.state.phase, GamePhase.MENU, 'o jogo abre mesmo com todos os dados corrompidos');
        assert.deepEqual(StorageService.getHistory(), []);
        assert.equal(ProfileService.load().totalXp, 0);
        assert.equal(SettingsService.load().difficulty, 'medium');
        assert.ok(third.storage.api.store.has(`${StorageKeys.profile}:corrupt`), 'cópia do valor corrompido guardada para recuperação');
        await playRace(third.controller);
        assert.equal(StorageService.getHistory().length, 1, 'e dá para jogar e salvar normalmente depois');
    } finally { third.restore(); }
});
