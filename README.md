# Velocity Type

**Velocity Type** é um jogo de corrida single-player em que a velocidade
do seu carro depende da sua habilidade de digitação. Cada letra digitada
corretamente contribui para acelerar; sequências sem erros formam combos
e ativam impulsos de turbo. Erros interrompem o combo e prejudicam seu
ritmo.

O jogo está disponível em **português e inglês** e combina corridas
contra rivais, configurações de desafio e sistemas de progressão.

> *Typing racing game: every correct letter is your throttle. Chain
> combos for turbo boosts, pass your rivals and cross the line first.*

------------------------------------------------------------------------

## Visão geral

No Velocity Type, digitar não é apenas uma atividade paralela à corrida:
é o mecanismo central de movimentação. O jogador acompanha o texto
apresentado durante a prova e precisa equilibrar velocidade e precisão
para avançar pela pista e disputar a chegada com os adversários.

Durante as corridas, é possível acompanhar indicadores como velocidade
de digitação, precisão, erros, combo e posição. Ao terminar, os
resultados alimentam o histórico e os sistemas de progressão do jogador.

## Funcionalidades

-   **Corridas de digitação:** avance pela pista digitando corretamente
    os textos apresentados.
-   **Rivais controlados pelo jogo:** dispute a posição e tente cruzar a
    linha de chegada primeiro.
-   **Distâncias diferentes:** escolha corridas Curta (1 km), Média (2
    km) ou Longa (5 km).
-   **Níveis de dificuldade:** selecione Fácil, Normal, Difícil, Expert
    ou a dificuldade automática.
-   **Combos e turbo:** mantenha sequências sem erros para alcançar os
    marcos de 25, 50 e 100 acertos consecutivos.
-   **Conteúdo em dois idiomas:** jogue em português ou inglês, com
    frases organizadas por temas.
-   **Regras de digitação:** personalize as regras disponíveis para
    adequar o desafio à sua preferência.
-   **Progressão:** acumule XP, avance de nível e acompanhe objetivos e
    conquistas.
-   **Personalização visual:** desbloqueie pinturas para os carros.
-   **Histórico e dados locais:** consulte resultados anteriores e
    utilize os recursos de exportação e importação disponíveis no jogo.
-   **Navegação por teclado:** utilize as teclas direcionais e Enter
    para navegar pelos menus.

## Como jogar

### 1. Escolha a corrida

Você pode iniciar rapidamente usando as últimas configurações ou abrir a
configuração da corrida para escolher:

  Configuração   Opções
  -------------- ----------------------------------------------
  Distância      Curta (1 km), Média (2 km) e Longa (5 km)
  Dificuldade    Fácil, Normal, Difícil, Expert ou automática
  Idioma         Português ou inglês
  Conteúdo       Temas de frases disponíveis
  Regras         Opções de personalização da digitação

### 2. Digite para acelerar

Durante a corrida, digite o texto apresentado na tela. Cada letra
correta contribui para a velocidade do carro. Manter a sequência sem
erros aumenta o combo e permite alcançar impulsos de turbo.

    Combo Efeito
  ------- -------------
       25 Mini turbo
       50 Turbo
      100 Super turbo

Um erro interrompe a sequência atual. Use `Backspace` para corrigir o
texto quando necessário.

### 3. Acompanhe seu desempenho

Durante a prova, observe os indicadores de desempenho e sua posição em
relação aos rivais. Ao concluir, confira o resultado e acompanhe sua
evolução pelo histórico e pelos recursos de progressão.

### Teclas e controles

  Tecla             Ação
  ----------------- -----------------------
  `Backspace`       Corrigir a digitação
  `ESC` ou `Tab`    Pausar a corrida
  `↑` `↓` `←` `→`   Navegar pelos menus
  `Enter`           Confirmar uma seleção
  `ESC` nos menus   Voltar

------------------------------------------------------------------------

## Executar localmente

### Requisitos

-   **Node.js:** versão `^20.19` ou `>=22.12`, conforme a exigência do
    Vite 7.
-   **npm:** instalado junto com o Node.js.

Para conferir as versões instaladas:

``` bash
node --version
npm --version
```

### Instalação

Clone o repositório e entre na pasta do projeto:

``` bash
git clone https://github.com/PINNG0/velocity-type.git
cd velocity-type
```

Instale as dependências:

``` bash
npm ci
```

### Iniciar o servidor de desenvolvimento

``` bash
npm run dev
```

Por padrão, o Vite disponibiliza o jogo em:

``` text
http://localhost:5173
```

### Outros comandos

  -----------------------------------------------------------------------
  Comando                             Finalidade
  ----------------------------------- -----------------------------------
  `npm run dev`                       Inicia o servidor de
                                      desenvolvimento

  `npm test`                          Executa os testes automatizados

  `npm run verify`                    Verifica sintaxe, testes e build
                                      limpo, incluindo o conteúdo de
                                      `dist/`

  `npm run build`                     Gera a versão de produção na pasta
                                      `dist/`

  `npm run preview`                   Executa uma prévia local da versão
                                      compilada

  `npm run cleanup`                   Remove arquivos antigos de versões
                                      anteriores, quando encontrados
  -----------------------------------------------------------------------

> O comando `npm run cleanup` é voltado à limpeza de arquivos antigos
> após extrair uma versão atualizada sobre uma pasta já existente. Não é
> necessário executá-lo em toda inicialização.

------------------------------------------------------------------------

## Testes e validação

O projeto possui testes automatizados para verificar diferentes partes
do jogo, incluindo domínio, corrida, digitação, interface, progressão,
armazenamento e estabilidade.

Para executar a suíte de testes:

``` bash
npm test
```

Para executar a verificação mais abrangente disponível no projeto:

``` bash
npm run verify
```

A verificação inclui análise de sintaxe, execução dos testes e geração
de um build limpo, além da conferência dos arquivos produzidos em
`dist/`.

Antes de publicar uma alteração, é recomendado executar `npm run verify`
e conferir o resultado.

------------------------------------------------------------------------

## Estrutura do projeto

O código é organizado por responsabilidades para separar regras do jogo,
lógica de corrida, interface e recursos de suporte.

``` text
velocity_type/
├── docs/                 # Documentação técnica e notas da beta
├── public/
│   └── data/
│       └── words/        # Conteúdo textual das corridas
├── scripts/              # Scripts auxiliares
├── src/
│   ├── config/           # Configurações de jogo, modos e progressão
│   ├── controllers/      # Fluxos de controle e entrada
│   ├── core/             # Ciclo principal, estado e eventos
│   ├── domain/           # Entidades e regras centrais do jogo
│   ├── i18n/             # Traduções e idiomas
│   ├── rendering/        # Desenho da pista, carros e efeitos
│   ├── services/         # Persistência, áudio, conteúdo e integrações
│   ├── systems/          # Sistemas de corrida e digitação
│   └── ui/               # Telas, componentes e interface
└── tests/                # Testes automatizados
```

### Responsabilidades principais

-   **`config/`** concentra parâmetros e definições utilizadas pelo
    jogo.
-   **`controllers/`** coordena ações do jogador, configurações e fluxo
    das corridas.
-   **`core/`** contém a infraestrutura central, como ciclo do jogo,
    estado e comunicação por eventos.
-   **`domain/`** reúne entidades e regras do domínio, mantendo a lógica
    principal separada da interface.
-   **`systems/`** implementa sistemas responsáveis pelo funcionamento
    da corrida e da digitação.
-   **`services/`** reúne serviços de suporte, como armazenamento,
    áudio, conteúdo, registros e integração com a CrazyGames.
-   **`rendering/`** cuida da representação visual da pista, dos carros
    e dos efeitos.
-   **`i18n/`** mantém os textos traduzidos para português e inglês.
-   **`ui/`** contém as telas e os componentes da interface.
-   **`public/data/`** armazena dados carregados pelo jogo, incluindo os
    textos das corridas.
-   **`tests/`** reúne os testes automatizados.

------------------------------------------------------------------------

## Conteúdo das corridas

As frases utilizadas nas corridas ficam em:

``` text
public/data/words/phrases.json
```

O conteúdo é organizado por idioma e tema. Para adicionar ou editar
frases, altere esse arquivo respeitando a estrutura existente e execute:

``` bash
npm test
```

Os testes verificam aspectos do conteúdo, incluindo duplicatas e
tamanhos das frases.

------------------------------------------------------------------------

## Documentação adicional

O repositório também possui documentação específica para assuntos
técnicos e de publicação:

  -----------------------------------------------------------------------
  Arquivo                             Conteúdo
  ----------------------------------- -----------------------------------
  `docs/ARCHITECTURE.md`              Organização interna,
                                      responsabilidades, fluxos, dados
                                      salvos e registros

  `docs/BETA_CHECKLIST.md`            Lista de verificações para a versão
                                      beta

  `docs/CRAZYGAMES.md`                Requisitos e orientações
                                      relacionados à plataforma
                                      CrazyGames

  `CHANGELOG.md`                      Histórico de alterações do projeto

  `docs/releases/`                    Notas específicas de cada versão
  -----------------------------------------------------------------------

------------------------------------------------------------------------

## Depuração

Durante o desenvolvimento, é possível consultar os registros do jogo
pelo console do navegador:

``` javascript
velocityType.logs()
```

O projeto também disponibiliza mecanismos de diagnóstico para auxiliar
na investigação de problemas durante a execução local.

------------------------------------------------------------------------

## Estado do projeto

O Velocity Type está em desenvolvimento na linha **0.3.0-beta**. Versões
beta podem receber correções, ajustes de equilíbrio e melhorias antes de
uma versão estável.

Consulte o `CHANGELOG.md` e a pasta `docs/releases/` para acompanhar as
alterações registradas em cada versão.

## Relatar problemas

Ao relatar um problema, procure incluir:

-   Navegador e sistema operacional utilizados.
-   Etapas necessárias para reproduzir o problema.
-   O comportamento esperado.
-   O que aconteceu de fato.
-   Mensagens de erro relevantes, quando disponíveis.

Evite compartilhar dados pessoais ou arquivos de backup que contenham
informações que você não deseja tornar públicas.

------------------------------------------------------------------------

## Licença

Consulte o arquivo [`LICENSE`](LICENSE) na raiz do repositório para
conhecer os termos de uso e distribuição do projeto.
