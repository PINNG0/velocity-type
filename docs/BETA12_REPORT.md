# Relatório da beta.12 — problemas encontrados e soluções

Método: analisar com evidência antes de mexer; corrigir só o que apresentou problema concreto; testar cada correção.
Tudo abaixo está coberto por testes automáticos (`npm test`, ~200 testes). **Não foi possível validar aqui:** o visual em navegador real, o `vite build` (feito por você no Windows) e o SDK dentro da CrazyGames — ver "Pendências manuais".

## Problemas encontrados e corrigidos

| # | Área | Problema (evidência) | Solução |
|---|---|---|---|
| 1 | Corridas | **A dificuldade quase não mudava o resultado.** Simulando 1 erro a cada 40 letras: até ~45 WPM o jogador sempre ficava em último, a partir de ~55 sempre vencia, e os 4 níveis exigiam quase o mesmo WPM (~52). O fator dos rivais variava só de 0,88 a 1,18. | Novo ritmo dos rivais por nível (`RaceSetup.rivalPaceFactor`), calibrado por simulação: o jogador passa a vencer os 3 rivais a partir de ~**32 WPM (Fácil), 45 (Normal), 62 (Difícil), 82 (Expert)**, nas 3 distâncias. A fórmula de velocidade do jogador **não** foi alterada. O automático (adaptativo) usa a mesma escala. |
| 2 | Corridas | A subida de 4º a 1º acontecia numa faixa estreita (~4 WPM). | O rival "Nova" ficou mais lento (148 → 138 km/h base): a escada 4º → 3º → 2º → 1º fica mais gradual. |
| 3 | Digitação | **Apóstrofo curvo (’) em 2 frases em inglês**: a maioria dos teclados não o digita, e com "pontuação" desligada ele continuava exigido. | `SettingsService.foldTypography`: aspas, travessões, reticências e espaços especiais viram ASCII **no texto e no que é digitado** (teclados com aspas inteligentes também funcionam). Dados corrigidos. |
| 4 | Digitação | Não havia garantia de que toda frase pode ser concluída com qualquer combinação de regras. | Teste percorre **todas** as frases com 6 combinações de regras (≈1.400 verificações) exigindo conclusão e 0 erro fantasma; outro teste exige só caracteres digitáveis (ASCII; acentos do português) e variedade mínima por tema/idioma. |
| 5 | CrazyGames | O SDK só era carregado se o endereço contivesse "crazygames" — falharia em outro domínio da CDN deles. | Carrega o script oficial em qualquer host e só integra se `environment` não for `disabled` (`?sdk=off` desliga). Testado com injeção do script, ambiente desativado e falha de rede. |
| 6 | CrazyGames | A pausa automática (troca de aba) chamava `gameplayStop`; a documentação pede que **não** se chame nesse caso. | Pausa automática não notifica a plataforma; a retomada só chama `gameplayStart` se a parada foi notificada. |
| 7 | CrazyGames | Espaço e setas podiam rolar a página (a documentação pede para impedir). | Guarda de teclado (campos, botões e interruptores mantêm o comportamento nativo) + `overscroll-behavior: none`. |
| 8 | Robustez | `confirm()`/`alert()` nativos (limpar histórico, detalhes) podem ser **bloqueados em iframes** e travam a página. | Janela própria do jogo (`ui/Dialog.js`): foco preso, ESC/Tab/setas, texto escapado, traduzida. Teste proíbe diálogos nativos no código. |
| 9 | Documentação | README dizia "Node 18+", mas o Vite 7 exige `^20.19` ou `>=22.12`. | README corrigido (o `package.json` e o workflow já estavam certos). |

## Verificado sem necessidade de correção
- **Vazamentos/estabilidade:** 50 corridas seguidas não acumulam ouvintes (documento e campo de digitação), logs, partículas nem dados; 400 corridas em vários dias mantêm histórico ≤ 200, perfil ≤ 100 entradas e < 600 KB salvos.
- **Recuperação:** corrida interrompida não grava nada; com todos os dados corrompidos o jogo abre com os padrões, guarda cópia `:corrupt` e permite jogar e salvar.
- **Resultados × desempenho:** mais WPM = chegada mais rápida; WPM/precisão/erros do resultado vêm da sessão real.
- **Física:** igual em 30/60/144/165 Hz. **Corridas** de 1/2/5 km, pausa, retomada e reinício cobertos pela simulação aleatória (4 sementes × 220 ações).
- **Integração:** nomes e comportamento de `game.settings.muteAudio`, `addSettingsChangeListener`, `loadingStart/Stop`, `gameplayStart/Stop`, `happytime` e `data.getItem/setItem/removeItem` conferidos na documentação oficial.

## Pendências manuais (não dá para validar fora do navegador/plataforma)
Ver `docs/BETA_CHECKLIST.md`. Em especial: aparência e alinhamento em 1920×1080, 1366×768, 907×510 e 821×462; `npm ci && npm run verify`; Preview tool da CrazyGames (gameplay start/stop, mute, dados); download do backup dentro do iframe da plataforma.

## Fora do escopo desta versão (conforme o plano)
Multiplayer, ranking, temporadas, novos modos, nova economia, redesign.
