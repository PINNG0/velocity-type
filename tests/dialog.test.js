import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { installMemoryStorage, baseResult } from './helpers/env.js';
import { installFakeDom } from './helpers/fakeDom.js';
import { UIManager } from '../src/ui/UIManager.js';
import { StorageService } from '../src/services/StorageService.js';
import { I18n } from '../src/i18n/I18n.js';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
test.afterEach(() => I18n.setLanguage('pt'));

function boot(language = 'en') {
    const storage = installMemoryStorage(), dom = installFakeDom();
    const ui = new UIManager(); ui.initialize();
    ui.elements.language.value = language; ui.persistSettings(); ui.applyLanguage();
    return { ui, dom, restore() { ui.menuView.stopResetTimer(); dom.restore(); storage.restore(); } };
}
const tick = () => new Promise(resolve => setTimeout(resolve, 0));
// O clique nos botões chega à janela por delegação (no navegador o evento borbulha do botão até #dialog).
const press = (t, id) => t.dom.el('dialog').dispatch('click', { target: { id } });

test('o código do jogo nunca usa confirm/alert/prompt nativos (podem ser bloqueados em iframe)', () => {
    const walk = d => fs.readdirSync(d, { withFileTypes: true }).flatMap(e => e.isDirectory() ? walk(path.join(d, e.name)) : [path.join(d, e.name)]);
    const offenders = walk(path.join(root, 'src')).filter(f => f.endsWith('.js') && /window\.(?:confirm|alert|prompt)\s*\(|(?<![\w.])(?:alert|prompt)\s*\(|(?<![\w.])confirm\s*\((?!\s*\{)/.test(fs.readFileSync(f, 'utf8').replace(/\/\*[\s\S]*?\*\//g, '').replace(/\/\/.*$/gm, ''))).map(f => path.relative(root, f));
    assert.deepEqual(offenders, []);
});

test('limpar histórico: janela do jogo; cancelar e ESC mantêm os dados; confirmar apaga', async () => {
    const t = boot('en');
    try {
        for (const id of ['a', 'b']) StorageService.saveResult(baseResult({ id }));
        const dialog = t.dom.el('dialog');
        t.dom.el('clear-records-button').click();
        assert.equal(dialog.hidden, false);
        assert.equal(t.dom.el('dialog-title').textContent, 'Clear history?');
        assert.match(t.dom.el('dialog-body').innerHTML, /Delete all race history/);
        assert.equal(t.dom.el('dialog-cancel').hidden, false);
        assert.equal(t.ui.navContainer(), dialog, 'setas e Enter atuam dentro da janela');

        press(t, 'dialog-cancel'); await tick();
        assert.equal(dialog.hidden, true); assert.equal(StorageService.getHistory().length, 2, 'cancelar mantém');

        t.dom.el('clear-records-button').click();
        const esc = t.dom.key('Escape'); await tick();
        assert.equal(esc.prevented, true); assert.equal(dialog.hidden, true); assert.equal(StorageService.getHistory().length, 2, 'ESC mantém');

        t.dom.el('clear-records-button').click();
        press(t, 'dialog-confirm'); await tick();
        assert.equal(dialog.hidden, true); assert.equal(StorageService.getHistory().length, 0, 'confirmar apaga');
        assert.ok(t.dom.el('toast-region').children.some(c => /deleted/.test(c.textContent)));
    } finally { t.restore(); }
});

test('detalhes da corrida abrem na janela do jogo, em inglês e português', async () => {
    const t = boot('en');
    try {
        const record = baseResult({ position: 2, wpm: 71, accuracy: 0.97, bestCombo: 33 });
        const pending = t.ui.recordsView.showRecordDetails(record);
        assert.equal(t.dom.el('dialog-title').textContent, 'Race details');
        assert.match(t.dom.el('dialog-body').innerHTML, /Position: 2 \/ 4/);
        assert.match(t.dom.el('dialog-body').innerHTML, /WPM: 71/);
        assert.equal(t.dom.el('dialog-cancel').hidden, true, 'só o botão OK');
        press(t, 'dialog-confirm'); assert.equal(await pending, true);
        t.ui.elements.language.value = 'pt'; t.ui.applyLanguage();
        t.ui.recordsView.showRecordDetails(record);
        assert.equal(t.dom.el('dialog-title').textContent, 'Detalhes da corrida');
        assert.match(t.dom.el('dialog-body').innerHTML, /Posição: 2 \/ 4/);
        t.dom.key('Escape');
    } finally { t.restore(); }
});

test('ESC e Tab pertencem à janela: não voltam o menu, e o texto é escapado', async () => {
    const t = boot('en');
    try {
        t.dom.click('[data-submenu]', { submenu: 'history' });
        t.ui.recordsView.dialog.show({ title: '<b>x</b>', lines: ['<script>alert(1)</script>'], confirmLabel: 'OK', cancelLabel: 'No' });
        assert.doesNotMatch(t.dom.el('dialog-body').innerHTML, /<script>/);
        assert.equal(t.dom.el('dialog-title').textContent, '<b>x</b>', 'título entra como texto');
        assert.equal(t.dom.key('Tab').prevented, true, 'Tab fica preso na janela');
        t.dom.key('Escape'); await tick();
        assert.equal(t.dom.el('dialog').hidden, true);
        assert.equal(t.dom.el('menu-subscreen').hidden, false, 'o menu continua aberto depois do ESC da janela');
        t.dom.key('Escape');
        assert.equal(t.dom.el('menu-subscreen').hidden, true, 'agora o ESC volta o menu');
    } finally { t.restore(); }
});
