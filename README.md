::: {align="center"}
# VELOCITY TYPE

### Digite. Acelere. Ultrapasse.

Um jogo de corrida em que cada letra digitada corretamente coloca seu
carro mais perto da vitória.

[**▶ JOGAR VELOCITY TYPE**](https://pinng0.github.io/velocity-type/)

**Português · English** · **Single-player**
:::

------------------------------------------------------------------------

## Sobre o jogo

**Velocity Type** combina corrida arcade e digitação. Durante cada
prova, você precisa digitar os textos apresentados para acelerar, manter
sequências sem erros para ativar turbos e disputar a chegada contra
rivais controlados pelo jogo.

A proposta é transformar velocidade e precisão de digitação em
desempenho na pista. Digitar rápido ajuda, mas manter a precisão e
construir combos também faz diferença.

## O que você encontra

  -----------------------------------------------------------------------
  Recurso                             Descrição
  ----------------------------------- -----------------------------------
  **Corridas**                        Dispute provas contra rivais e
                                      tente cruzar a linha de chegada
                                      primeiro.

  **Distâncias**                      Escolha entre Curta (1 km), Média
                                      (2 km) e Longa (5 km).

  **Dificuldade**                     Selecione Fácil, Normal, Difícil,
                                      Expert ou automática.

  **Digitação**                       Textos em português e inglês,
                                      organizados por temas.

  **Combos e turbo**                  Sequências sem erros liberam
                                      impulsos durante a corrida.

  **Regras personalizáveis**          Ajuste as opções de digitação
                                      disponíveis no jogo.

  **Progressão**                      Ganhe XP, suba de nível e acompanhe
                                      objetivos e conquistas.

  **Personalização**                  Desbloqueie pinturas para os
                                      carros.

  **Histórico**                       Consulte resultados e utilize os
                                      recursos de exportação e importação
                                      disponíveis.
  -----------------------------------------------------------------------

## Como jogar

### 1. Prepare sua corrida

Use **Jogar rápido** para começar com as últimas configurações ou acesse
a configuração da corrida para escolher distância, dificuldade, idioma,
temas e regras de digitação.

### 2. Digite para acelerar

Digite o texto exibido na tela. Cada letra correta contribui para a
velocidade do carro. Mantenha uma sequência sem erros para construir seu
combo:

    Combo Impulso
  ------- -------------
       25 Mini turbo
       50 Turbo
      100 Super turbo

Um erro interrompe o combo. Você pode usar `Backspace` para corrigir a
digitação.

### 3. Dispute a chegada

Acompanhe sua velocidade, precisão, erros, combo e posição durante a
prova. Ao terminar, confira o resultado e acompanhe seu progresso.

### Controles

  Tecla             Ação
  ----------------- -----------------------
  `Backspace`       Corrigir a digitação
  `ESC` ou `Tab`    Pausar a corrida
  `↑` `↓` `←` `→`   Navegar pelos menus
  `Enter`           Confirmar uma seleção
  `ESC` nos menus   Voltar

------------------------------------------------------------------------

## Executar o projeto localmente

### Requisitos

-   **Node.js:** `^20.19` ou `>=22.12` (requisito do Vite 7).
-   **npm:** instalado junto com o Node.js.

Confira as versões instaladas:

``` bash
node --version
npm --version
```

### Instalação

Clone o repositório e entre na pasta:

``` bash
git clone https://github.com/PINNG0/velocity-type.git
cd velocity-type
```

Instale as dependências:

``` bash
npm ci
```

### Iniciar em modo de desenvolvimento

``` bash
npm run dev
```

Abra o endereço informado pelo Vite. Por padrão:

``` text
http://localhost:5173
```

### Comandos disponíveis

  -----------------------------------------------------------------------
  Comando                             O que faz
  ----------------------------------- -----------------------------------
  `npm run dev`                       Inicia o servidor de
                                      desenvolvimento.

  `npm test`                          Executa os testes automatizados.

  `npm run verify`                    Verifica sintaxe, executa os testes
                                      e valida um build limpo e seu
                                      conteúdo.

  `npm run build`                     Gera a versão de produção na pasta
                                      `dist/`.

  `npm run preview`                   Executa uma prévia local da versão
                                      compilada.

  `npm run cleanup`                   Remove arquivos antigos de versões
                                      anteriores, quando encontrados.
  -----------------------------------------------------------------------

> `npm run cleanup` é útil principalmente quando uma versão nova é
> extraída sobre uma pasta antiga. Não é necessário executá-lo a cada
> inicialização.

------------------------------------------------------------------------

## Testes e validação

O projeto possui testes automatizados para diferentes áreas, incluindo
lógica de domínio, corrida, digitação, interface, progressão,
armazenamento e estabilidade.

Para executar os testes:

``` bash
npm test
```

Para executar a verificação mais abrangente configurada no projeto:

``` bash
npm run verify
```

Antes de publicar alterações, execute a verificação e confira se todos
os testes e a geração do build terminam corretamente.

## Organização do código

O projeto separa as regras centrais do jogo, os sistemas de execução, a
interface e os recursos de suporte.

``` text
velocity_type/
├── .github/
│   └── workflows/        # Automação de build e publicação
├── docs/                 # Documentação técnica e notas da beta
├── public/
│   └── data/
│       └── words/        # Textos utilizados nas corridas
├── scripts/              # Scripts auxiliares
├── src/
│   ├── config/           # Configurações, modos e progressão
│   ├── controllers/      # Fluxos de controle e entrada
│   ├── core/             # Ciclo principal, estado e eventos
│   ├── domain/            # Entidades e regras centrais do jogo
│   ├── i18n/              # Traduções e idiomas
│   ├── rendering/         # Pista, carros e efeitos visuais
│   ├── services/          # Armazenamento, áudio, conteúdo e integrações
│   ├── systems/           # Sistemas de corrida e digitação
│   └── ui/                # Telas, componentes e estilos
└── tests/                 # Testes automatizados
```

### Principais responsabilidades

-   **`config/`** --- parâmetros do jogo, modos, progressão e interface.
-   **`controllers/`** --- coordenação das entradas e dos fluxos de
    corrida.
-   **`core/`** --- infraestrutura central, ciclo do jogo, estado e
    eventos.
-   **`domain/`** --- entidades e regras principais, separadas da
    interface.
-   **`systems/`** --- funcionamento dos sistemas de corrida e
    digitação.
-   **`services/`** --- armazenamento, backup, XP, áudio, conteúdo,
    registros e integração com a CrazyGames.
-   **`rendering/`** --- desenho da pista, cenário, carros e efeitos.
-   **`i18n/`** --- textos em português e inglês.
-   **`ui/`** --- telas, componentes e elementos da interface.
-   **`public/data/`** --- dados utilizados pelo jogo, incluindo os
    textos das corridas.
-   **`tests/`** --- testes automatizados das funcionalidades e dos
    fluxos do projeto.

## Conteúdo das corridas

As frases utilizadas no jogo ficam em:

``` text
public/data/words/phrases.json
```

O arquivo organiza o conteúdo por idioma e tema. Para adicionar ou
editar frases, mantenha a estrutura existente e execute:

``` bash
npm test
```

Os testes verificam aspectos do conteúdo, incluindo duplicatas e tamanho
das frases.

## Documentação adicional

  -----------------------------------------------------------------------
  Arquivo                             Descrição
  ----------------------------------- -----------------------------------
  `docs/ARCHITECTURE.md`              Arquitetura, responsabilidades,
                                      fluxos, dados salvos e logs.

  `docs/BETA_CHECKLIST.md`            Verificações para a versão beta.

  `docs/CRAZYGAMES.md`                Requisitos e orientações para a
                                      plataforma CrazyGames.

  `CHANGELOG.md`                      Histórico geral de alterações.

  `docs/releases/`                    Notas específicas de cada versão.
  -----------------------------------------------------------------------

## Depuração

Durante o desenvolvimento, os registros do jogo podem ser consultados no
console do navegador:

``` javascript
velocityType.logs()
```

O projeto também possui mecanismos de diagnóstico para ajudar a
investigar problemas durante a execução local.

## Estado do projeto

O Velocity Type está na linha de desenvolvimento **0.3.0-beta**. Como se
trata de uma versão beta, ajustes, correções e melhorias ainda podem ser
realizados.

Consulte o [`CHANGELOG.md`](CHANGELOG.md) e a pasta
[`docs/releases/`](docs/releases/) para acompanhar as alterações
registradas.

## Relatar problemas

Ao informar um problema, inclua, sempre que possível:

-   Navegador e sistema operacional utilizados.
-   Passos para reproduzir o problema.
-   O comportamento esperado.
-   O que aconteceu de fato.
-   Mensagens de erro relevantes.

Não compartilhe dados pessoais ou arquivos de backup que contenham
informações que você não deseja tornar públicas.

## Licença

Consulte o arquivo [`LICENSE`](LICENSE), na raiz do repositório, para
conhecer os termos de uso e distribuição.

------------------------------------------------------------------------

::: {align="center"}
**Velocity Type** · Digitação que vira velocidade.

[Jogar agora](https://pinng0.github.io/velocity-type/) · [Repositório no
GitHub](https://github.com/PINNG0/velocity-type)
:::
