import test from 'node:test';
import assert from 'node:assert/strict';
import { installMemoryStorage } from './helpers/env.js';
import { installFakeDom } from './helpers/fakeDom.js';
import { UIManager } from '../src/ui/UIManager.js';

// A página nunca deve rolar com Espaço ou setas (exigência da CrazyGames), sem atrapalhar campos, botões e interruptores.
test('Espaço e setas não rolam a página, mas campos, seleção, botões e controle deslizante mantêm o comportamento nativo', () => {
    const storage = installMemoryStorage(), dom = installFakeDom();
    try {
        const ui = new UIManager(); ui.initialize();
        const press = (key, tagName, extra = {}) => dom.key(key, { target: { tagName, ...extra } });
        for (const key of [' ', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight']) assert.equal(press(key, 'BODY').prevented, true, `${key} no corpo da página`);
        for (const tag of ['INPUT', 'TEXTAREA', 'SELECT']) for (const key of [' ', 'ArrowLeft', 'ArrowDown']) assert.equal(press(key, tag).prevented, false, `${key} em ${tag}`);
        assert.equal(press(' ', 'BUTTON').prevented, false, 'Espaço aciona o botão');
        assert.equal(press(' ', 'SUMMARY').prevented, false);
        assert.equal(press('ArrowDown', 'BUTTON').prevented, true, 'seta em botão não rola a página');
        assert.equal(press('a', 'BODY').prevented, false, 'letras nunca são bloqueadas');
        assert.equal(press(' ', 'DIV', { isContentEditable: true }).prevented, false);
    } finally { dom.restore(); storage.restore(); }
});
