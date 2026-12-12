import { t } from '../i18n/I18n.js';

const esc = v => String(v).replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;').replaceAll("'", '&#039;');

// Janela de confirmação/informação do próprio jogo. Substitui confirm()/alert() nativos, que podem ser bloqueados
// dentro de iframes (sandbox sem allow-modals), travam a página e não seguem o visual nem o teclado do jogo.
export class Dialog {
    constructor() {
        this.resolver = null;
        this.previousFocus = null;
    }

    get root() { return document.getElementById('dialog'); }
    get isOpen() { const root = this.root; return Boolean(root && !root.hidden); }

    bind() {
        this.root?.addEventListener('click', event => {
            const id = event.target?.id;
            if (id === 'dialog-confirm') this.close(true);
            else if (id === 'dialog-cancel' || event.target === this.root) this.close(false);
        });
        // Em captura: com a janela aberta, ESC/Tab pertencem a ela (não voltam o menu nem pausam a corrida).
        document.addEventListener('keydown', event => this.onKeyDown(event), true);
    }

    onKeyDown(event) {
        if (!this.isOpen) return;
        if (event.key === 'Escape') { event.preventDefault?.(); event.stopPropagation?.(); this.close(false); return; }
        if (event.key === 'Tab') {
            event.preventDefault?.();
            const buttons = [document.getElementById('dialog-cancel'), document.getElementById('dialog-confirm')].filter(b => b && !b.hidden);
            const index = buttons.indexOf(document.activeElement);
            const next = buttons[(index + (event.shiftKey ? -1 : 1) + buttons.length) % buttons.length];
            next?.focus?.();
        }
    }

    show({ title, lines = [], confirmLabel, cancelLabel = null, danger = false }) {
        const root = this.root;
        if (!root) return Promise.resolve(false);
        if (this.resolver) this.close(false);
        document.getElementById('dialog-title').textContent = title;
        document.getElementById('dialog-body').innerHTML = lines.map(line => `<p>${esc(line)}</p>`).join('');
        const confirm = document.getElementById('dialog-confirm'), cancel = document.getElementById('dialog-cancel');
        confirm.textContent = confirmLabel ?? t('dialog.ok');
        cancel.textContent = cancelLabel ?? '';
        cancel.hidden = cancelLabel === null;
        root.classList.toggle('danger', danger);
        this.previousFocus = document.activeElement;
        root.hidden = false;
        (danger && !cancel.hidden ? cancel : confirm).focus?.();
        return new Promise(resolve => { this.resolver = resolve; });
    }

    confirm({ title, body, confirmLabel, cancelLabel, danger = false }) {
        return this.show({ title, lines: [body], confirmLabel, cancelLabel: cancelLabel ?? t('dialog.cancel'), danger });
    }

    info({ title, lines }) { return this.show({ title, lines, confirmLabel: t('dialog.ok'), cancelLabel: null }); }

    close(result) {
        const root = this.root;
        if (!root || root.hidden) return;
        root.hidden = true;
        this.previousFocus?.focus?.();
        const resolve = this.resolver;
        this.resolver = null;
        resolve?.(result);
    }
}
