# Aventuras da Bíblia
## Documento mestre de produto, requisitos, arquitetura, identidade visual e roadmap

**Versão:** 1.0  
**Status:** Documento inicial para planejamento e implementação com GSD  
**Produto:** PWA infantil bíblico, offline-first  
**Faixa etária principal:** 4 a 6 anos  
**Abordagem teológica:** Batista reformada, fiel à teologia bíblica  
**Plataforma inicial:** Web/PWA, hospedada no GitHub Pages  
**Nome do projeto:** Aventuras da Bíblia

---

# 1. Visão do produto

## 1.1 Resumo

Aventuras da Bíblia é uma plataforma de aventuras interativas 2D para crianças de 4 a 6 anos. A criança explora ambientes inspirados na narrativa bíblica, conhece homens e mulheres que fizeram parte da história das Escrituras, participa de atividades lúdicas e acompanha histórias narradas por um narrador e por personagens.

O produto deve ensinar a Bíblia de maneira envolvente, compreensível e adequada à infância, sem transformar os relatos bíblicos em histórias fantasiosas desconectadas do texto. A narrativa deve mostrar Deus como protagonista da história da redenção e apresentar Jesus Cristo como seu centro e cumprimento.

A experiência deve funcionar integralmente offline depois da instalação e do carregamento inicial completo. A primeira versão não terá backend, autenticação online nem banco de dados remoto. Os conteúdos serão distribuídos junto com a aplicação; o progresso ficará armazenado localmente no dispositivo.

## 1.2 Declaração de visão

Ajudar crianças pequenas e suas famílias a conhecerem a grande história da Bíblia por meio de aventuras interativas, bonitas, seguras, acessíveis e teologicamente responsáveis.

## 1.3 Princípios do produto

1. **Fidelidade às Escrituras:** o texto bíblico é a autoridade para as histórias e ensinamentos.
2. **Deus no centro:** as histórias não devem apresentar seres humanos como heróis autossuficientes; devem destacar o caráter, as promessas, a santidade, a graça e a fidelidade de Deus.
3. **Cristo no centro da história da redenção:** a narrativa bíblica deve conduzir à pessoa e à obra de Jesus, sem forçar alegorias em cada detalhe.
4. **Adequação infantil:** linguagem simples, sessões curtas, instruções visuais e ausência de conteúdo gráfico ou assustador.
5. **Aprender brincando:** exploração, descoberta, interação e repetição significativa, sem pressão por desempenho.
6. **Sem punição:** não usar vidas limitadas, perda de progresso, humilhação, cronômetros punitivos ou mensagens que associem erro a fracasso moral.
7. **Privacidade por padrão:** sem anúncios, rastreadores, cadastro obrigatório ou coleta remota de dados na primeira versão.
8. **Offline-first:** as experiências principais devem funcionar sem conexão após a instalação e o cache inicial.
9. **Acessibilidade:** controles grandes, contraste adequado, áudio opcional, texto simples e alternativas às interações baseadas somente em som ou cor.
10. **Conteúdo revisável:** cada história deve ter referências bíblicas, estado editorial e aprovação antes de ser publicada.

## 1.4 Público-alvo

### Público principal
- Crianças de 4 a 6 anos.
- Crianças em fase pré-leitora ou em início de alfabetização.
- Uso em celular, tablet ou computador, normalmente com supervisão de um adulto.

### Público secundário
- Pais e responsáveis.
- Professores de escola bíblica infantil.
- Igrejas e ministérios infantis.

## 1.5 Necessidades do público

A criança precisa:
- Entender o que fazer sem depender da leitura.
- Interagir por toque, clique e arraste simples.
- Receber instruções faladas e demonstrações visuais.
- Explorar sem medo de errar.
- Reconhecer personagens e acontecimentos.
- Repetir atividades e revisitar histórias.

O responsável precisa:
- Saber qual passagem bíblica fundamenta a história.
- Consultar o objetivo de aprendizagem.
- Controlar áudio e narração.
- Consultar o progresso local.
- Entender que diálogos dramatizados não são citações bíblicas.
- Ter meios de exportar e importar o progresso.

---

# 2. Escopo do produto

## 2.1 Dentro do MVP

- PWA instalável.
- Hospedagem estática no GitHub Pages.
- Funcionamento offline depois do primeiro carregamento completo.
- Um mundo inicial: **Floresta das Promessas** (nome de trabalho; cenário narrativo pode ser ajustado para refletir a história selecionada).
- Seis personagens/episódios planejados para o catálogo, com conteúdo inicial priorizado.
- Três experiências interativas reutilizáveis:
  - exploração narrativa;
  - associação/memória;
  - quebra-cabeça ou atividade de organização.
- Narrador em português brasileiro e falas dramatizadas de personagens.
- Referências bíblicas visíveis na área dos responsáveis.
- Progresso local por perfil.
- Recompensas não competitivas.
- Configurações de som, música e narração.
- Área dos responsáveis protegida por uma interação simples.
- Exportação e importação de backup local.
- Testes de instalação, atualização e funcionamento offline.

## 2.2 Fora do MVP

- Contas online.
- Sincronização entre dispositivos.
- Ranking público ou competição entre crianças.
- Chat, comentários ou conteúdo gerado por usuários.
- Compras dentro do aplicativo.
- Anúncios.
- Painel administrativo remoto.
- Geração de histórias por IA em tempo de execução.
- Download de novos mundos dentro do jogo.
- Multiplayer.
- Aplicativo nativo publicado nas lojas.

Esses itens podem ser avaliados em versões futuras, após validação do produto.

## 2.3 Premissas

- O conteúdo essencial estará incluído no pacote de publicação.
- O primeiro acesso e a instalação exigem conexão.
- O navegador pode impor limites de armazenamento e remover dados em determinadas condições; por isso, haverá backup exportável.
- GitHub Pages hospeda arquivos estáticos, não executa APIs ou processos de backend.
- A instalação PWA e alguns comportamentos variam entre navegadores e sistemas operacionais.
- O projeto será desenvolvido inicialmente por um desenvolvedor com apoio de agentes de IA.

---

# 3. Experiência do produto

## 3.1 Jornada principal

1. O responsável abre o endereço do jogo e instala/adiciona à tela inicial.
2. A aplicação baixa os arquivos essenciais e confirma a disponibilidade offline.
3. A criança escolhe ou abre um perfil local.
4. A criança chega ao mapa ilustrado.
5. Escolhe uma história disponível.
6. Assiste/ouve a introdução narrativa.
7. Explora cenas e realiza atividades.
8. Recebe uma conclusão positiva e uma recompensa simbólica.
9. O progresso é salvo automaticamente.
10. Pode revisitar a história ou voltar ao mapa.

## 3.2 Navegação principal

- **Início:** continuar aventura, escolher perfil e acessar mapa.
- **Mapa bíblico:** regiões/episódios disponíveis.
- **Biblioteca de personagens:** personagens e referências bíblicas.
- **Coleção:** itens e lembranças conquistados.
- **Responsáveis:** progresso, configurações, referências e backup.

## 3.3 Sessões

- Projetar atividades curtas, idealmente de 3 a 8 minutos.
- Permitir sair de uma atividade sem perder progresso já concluído.
- Não usar notificações para induzir retorno.
- Não usar sequência diária, recompensa por login ou pressão por continuidade.

## 3.4 Recompensas

Recompensas devem celebrar descoberta e participação, não medir valor pessoal ou espiritual.

Permitido:
- estrelas de descoberta;
- ilustrações colecionáveis;
- pequenos itens decorativos;
- animações de celebração;
- desbloqueio de histórias após conclusão de pré-requisitos narrativos.

Evitar:
- ranking;
- comparação entre irmãos;
- punição por erro;
- recompensa aleatória com lógica de aposta;
- mensagens como “Deus está mais feliz com você porque ganhou”;
- associar pontuação a fé, salvação ou aprovação divina.

---

# 4. Conteúdo bíblico e diretrizes teológicas

## 4.1 Confissão editorial

O conteúdo será desenvolvido a partir de uma perspectiva batista reformada, mantendo fidelidade ao texto bíblico e à teologia bíblica. O jogo não deve substituir a leitura das Escrituras, a instrução dos pais ou a vida da igreja.

A narrativa deve:
- respeitar o contexto histórico e literário;
- distinguir claramente o que o texto bíblico afirma de detalhes usados para dramatização;
- evitar especulações apresentadas como fatos;
- não inventar eventos relevantes;
- não atribuir falas fictícias a Deus, Jesus ou personagens bíblicos como se fossem citações das Escrituras;
- evitar moralismo isolado, mostrando a ação e a graça de Deus;
- tratar pecado, juízo, sofrimento e morte com seriedade e linguagem apropriada à idade;
- não banalizar milagres ou acontecimentos centrais.

## 4.2 Cristo no centro

A Bíblia deve ser apresentada como uma história unificada da criação, queda, redenção e consumação. Jesus Cristo é o centro e o cumprimento da história da redenção.

Orientações:
- Não transformar toda pessoa, objeto ou acontecimento do Antigo Testamento em alegoria de Jesus.
- Mostrar conexões bíblicas quando o próprio texto bíblico ou a teologia bíblica as sustentar.
- Apresentar promessas, alianças, reino, sacrifícios e profecias com cuidado e linguagem infantil.
- Nas histórias dos Evangelhos, destacar a identidade, os ensinamentos, os milagres, a morte e a ressurreição de Jesus com reverência.
- Não representar a crucificação com violência gráfica.
- Não reduzir a obra de Cristo a “ser bonzinho” ou apenas a exemplo moral.

## 4.3 Dramatização e diálogos

A experiência terá:
- narrador que contextualiza a história;
- personagens que podem falar em cenas dramatizadas;
- atividades que reforçam observação, memória e compreensão.

Regras:
- Diálogos criados para a experiência devem ser identificados internamente como dramatização.
- Não usar aspas ou formatação que façam uma fala inventada parecer citação bíblica.
- Quando houver fala bíblica adaptada, preservar o sentido e registrar a referência.
- Evitar inventar pensamentos íntimos, motivações ou conversas não relatadas no texto.
- O narrador pode explicar transições e contexto, mas não deve preencher lacunas bíblicas com certezas.

## 4.4 Estrutura de conteúdo por história

Cada episódio deve conter:
- identificador;
- título;
- período/categoria;
- personagens;
- referências bíblicas;
- resumo fiel;
- objetivo de aprendizagem;
- ideia teológica central;
- roteiro do narrador;
- diálogos dramatizados identificados;
- cenas;
- atividades;
- vocabulário infantil;
- orientação para responsáveis;
- notas de sensibilidade;
- estado editorial;
- revisor e data de aprovação.

## 4.5 Catálogo inicial sugerido

O catálogo abaixo é uma proposta de planejamento, não uma afirmação de que todos os episódios estarão prontos no primeiro lançamento.

| Personagem/episódio | Referências-base | Ênfase |
|---|---|---|
| Noé e a arca | Gênesis 6–9 | Juízo, graça e fidelidade de Deus |
| Abraão e Sara | Gênesis 12; 15; 17; 21 | Promessas e fidelidade de Deus |
| Moisés e o êxodo | Êxodo 1–14 | Deus ouve, liberta e conduz seu povo |
| Rute e Noemi | Rute 1–4 | Providência, lealdade e redenção |
| Davi e Golias | 1 Samuel 16–17 | Confiança no Senhor, não na aparência ou força humana |
| Ester | Ester 1–10 | Providência e coragem responsável |
| Daniel | Daniel 1–6 | Fidelidade a Deus |
| Maria e o nascimento de Jesus | Lucas 1–2; Mateus 1–2 | Cumprimento das promessas e encarnação |
| Jesus e os discípulos | Evangelhos | Reino de Deus, identidade e obra de Cristo |
| Pedro | Evangelhos; Atos 1–5 | Chamado, falha, graça e serviço |
| Paulo | Atos 9; 13–28 | Graça, missão e anúncio do evangelho |
| Priscila e Áquila | Atos 18; Romanos 16:3–5 | Serviço e ensino na igreja |

### Priorização do primeiro conteúdo jogável

Começar com **Noé e a arca** como episódio piloto, desde que o roteiro seja revisado biblicamente e a atividade não transforme o juízo do dilúvio em mero jogo de coleta de animais. A experiência pode trabalhar observação, organização e cuidado, mas deve preservar o significado do relato.

Em seguida, desenvolver:
1. Davi e Golias;
2. Moisés e a travessia do mar;
3. Ester ou Rute;
4. uma história centrada diretamente no ministério de Jesus.

A seleção final deve ser validada pelo responsável teológico/editorial do projeto.

## 4.6 Revisão editorial

Estados possíveis:
- `draft`: em elaboração;
- `theological_review`: aguardando revisão bíblico-teológica;
- `approved`: aprovado para publicação;
- `published`: incluído na versão pública.

Nenhum episódio deve entrar na versão de produção sem:
- referências conferidas;
- roteiro revisado;
- dramatizações identificadas;
- atividade adequada à faixa etária;
- revisão de sensibilidade;
- aprovação editorial.

---

# 5. Requisitos funcionais

Os identificadores abaixo devem ser preservados durante o planejamento e desenvolvimento.

## 5.1 Aplicação e navegação

- **FR-001:** a aplicação deve apresentar uma tela inicial infantil com acesso claro ao mapa.
- **FR-002:** a aplicação deve permitir navegação por toque, clique e teclado quando aplicável.
- **FR-003:** a aplicação deve permitir voltar ao mapa sem perder progresso concluído.
- **FR-004:** a aplicação deve oferecer navegação simples, com poucos níveis.
- **FR-005:** a aplicação deve adaptar o layout a celulares, tablets e computadores.
- **FR-006:** a aplicação deve exibir uma indicação compreensível de disponibilidade offline na área dos responsáveis.

## 5.2 Perfis locais

- **FR-010:** permitir criar perfis locais sem e-mail ou cadastro online.
- **FR-011:** permitir selecionar um perfil existente.
- **FR-012:** permitir editar nome/apelido e avatar.
- **FR-013:** permitir remover um perfil mediante confirmação na área dos responsáveis.
- **FR-014:** isolar progresso de cada perfil no armazenamento local.

Não solicitar nome completo, data de nascimento, endereço, escola, fotografia ou outros dados pessoais desnecessários.

## 5.3 Histórias e personagens

- **FR-020:** apresentar catálogo de histórias.
- **FR-021:** apresentar personagens com ilustração, descrição simples e referências.
- **FR-022:** apresentar a introdução narrada de cada episódio.
- **FR-023:** permitir avançar, repetir e pausar a narração.
- **FR-024:** apresentar diálogos dramatizados sem confundi-los com citações bíblicas.
- **FR-025:** apresentar referências bíblicas e orientação para responsáveis.
- **FR-026:** permitir revisitar episódios concluídos.

## 5.4 Minijogos

- **FR-030:** oferecer exploração interativa de cenário.
- **FR-031:** oferecer atividade de associação/memória.
- **FR-032:** oferecer quebra-cabeça ou organização de objetos.
- **FR-033:** fornecer instruções faladas e demonstrações visuais.
- **FR-034:** oferecer feedback positivo e compreensível.
- **FR-035:** permitir tentar novamente sem punição.
- **FR-036:** não depender exclusivamente de cor, som ou leitura para concluir uma atividade.

## 5.5 Progresso e recompensas

- **FR-040:** salvar progresso automaticamente.
- **FR-041:** registrar episódios iniciados e concluídos.
- **FR-042:** registrar recompensas e itens descobertos.
- **FR-043:** desbloquear conteúdos segundo regras locais e transparentes.
- **FR-044:** permitir consultar a coleção.
- **FR-045:** manter progresso após fechar e reabrir a aplicação, enquanto os dados do navegador forem preservados.

## 5.6 Área dos responsáveis

- **FR-050:** disponibilizar uma área separada da experiência infantil.
- **FR-051:** proteger o acesso por uma interação simples adequada ao responsável, sem tratá-la como autenticação de alta segurança.
- **FR-052:** apresentar progresso por perfil.
- **FR-053:** permitir configurar narração, música e efeitos.
- **FR-054:** apresentar referências bíblicas e objetivos das histórias.
- **FR-055:** apresentar status de armazenamento e disponibilidade offline.
- **FR-056:** permitir exportar backup dos dados locais.
- **FR-057:** permitir importar backup validado.
- **FR-058:** permitir apagar dados locais com confirmação explícita.

## 5.7 PWA e offline

- **FR-060:** oferecer manifest válido e instalação PWA quando suportada.
- **FR-061:** instalar Service Worker em produção.
- **FR-062:** armazenar shell da aplicação para abertura offline.
- **FR-063:** armazenar recursos essenciais de todos os episódios anunciados como disponíveis.
- **FR-064:** exibir estado de preparação offline.
- **FR-065:** permitir jogar sem conexão depois do cache completo.
- **FR-066:** implementar estratégia segura de atualização do cache.
- **FR-067:** oferecer diagnóstico de recursos ausentes ou falha de cache na área dos responsáveis.

---

# 6. Requisitos não funcionais

- **NFR-001 — Desempenho:** carregar a interface inicial rapidamente em dispositivos móveis de entrada, com recursos otimizados.
- **NFR-002 — Responsividade:** funcionar em telas pequenas e grandes, com prioridade para toque.
- **NFR-003 — Offline:** nenhuma funcionalidade essencial do MVP pode exigir requisição de rede durante a execução.
- **NFR-004 — Privacidade:** não coletar dados pessoais nem enviar progresso para servidores.
- **NFR-005 — Segurança:** validar os arquivos de backup importados e limitar o tamanho de dados aceitos.
- **NFR-006 — Persistência:** tratar falhas de IndexedDB e oferecer mensagens compreensíveis.
- **NFR-007 — Acessibilidade:** controles grandes, contraste, foco visível e alternativas a estímulos sensoriais.
- **NFR-008 — Manutenibilidade:** módulos de jogo independentes e contratos tipados.
- **NFR-009 — Testabilidade:** lógica de progresso e regras de desbloqueio cobertas por testes automatizados.
- **NFR-010 — Compatibilidade:** testar versões atuais dos navegadores Chromium, Firefox e Safari, registrando limitações específicas.
- **NFR-011 — Conteúdo:** conteúdo bíblico aprovado antes da publicação.
- **NFR-012 — Resiliência:** falhas de áudio, animação ou armazenamento não devem corromper o progresso.
- **NFR-013 — Uso infantil responsável:** sem anúncios, loot boxes, compras, ranking, chat ou mecânicas compulsivas.
- **NFR-014 — Tamanho:** estabelecer orçamento de tamanho para bundle, imagens, spritesheets e áudio; medir no pipeline de build.

---

# 7. Identidade visual e UX

## 7.1 Direção de arte

Estilo: ilustração 2D cartoon, acolhedora, colorida, com acabamento consistente e leitura visual clara.

Características:
- personagens expressivos e amigáveis;
- cenários ricos em detalhes, mas sem poluição;
- formas arredondadas;
- contornos consistentes;
- paleta alegre e equilibrada;
- animações suaves;
- elementos de interface grandes e claros;
- ambientação inspirada no contexto bíblico, sem estética medieval genérica quando inadequada ao período.

Evitar:
- aparência de template genérico de jogo;
- excesso de gradientes, brilhos e efeitos;
- personagens caricatos de maneira desrespeitosa;
- violência gráfica;
- cenários excessivamente escuros ou assustadores;
- excesso de texto em telas infantis.

## 7.2 Paleta de referência

A paleta definitiva deve ser validada em protótipos e testada quanto a contraste.

- Azul profundo: `#244C67` — títulos, elementos estruturais.
- Azul céu: `#79C7E8` — céu e superfícies secundárias.
- Verde natureza: `#70B77E` — natureza e estados positivos.
- Amarelo sol: `#F6CF65` — destaques e recompensas.
- Coral suave: `#EF927C` — ações secundárias.
- Creme: `#FFF4DF` — fundos claros.
- Marrom texto: `#59483D` — texto principal.

Não usar apenas a cor para indicar estado. Combinar cor, ícone e texto/forma.

## 7.3 Tipografia

- Fonte principal: uma sans-serif arredondada e altamente legível, por exemplo Nunito ou Atkinson Hyperlegible.
- Títulos: peso forte, poucas palavras.
- Texto de instrução: curto, tamanho confortável.
- Evitar blocos longos e caixa alta.
- Hospedar os arquivos de fonte localmente para funcionamento offline e evitar dependência de CDN.

## 7.4 Componentes de interface

- Botões com área de toque recomendada de pelo menos 48 × 48 CSS px; preferir maiores nas ações principais.
- Cartões de história com ilustração dominante.
- Indicadores de progresso simples.
- Feedback visual e sonoro configurável.
- Botão de áudio sempre identificável.
- Confirmação antes de ações destrutivas.
- Animações respeitando `prefers-reduced-motion`.
- Não exigir precisão motora fina.

## 7.5 Áudio

- Português brasileiro.
- Narrador acolhedor, claro e pausado.
- Vozes de personagens distintas, mas sem caricatura.
- Música ambiente discreta.
- Efeitos sonoros curtos.
- Controle independente para narração, música e efeitos.
- Todos os arquivos de áudio essenciais armazenados localmente.
- Legenda/transcrição curta disponível para responsáveis e acessibilidade.

## 7.6 Direção de personagens

Os personagens devem:
- ter aparência coerente com o contexto histórico e cultural, evitando estereótipos;
- manter consistência visual entre cenas;
- usar expressões compreensíveis;
- ter spritesheets organizadas por personagem;
- possuir estados mínimos: idle, walk, interact, happy e, quando necessário, sad/thoughtful.

A representação de Deus não deve ser feita como personagem visual antropomórfico. A representação de Jesus deve ser reverente, consistente e não caricatural. A direção artística deve ser aprovada editorialmente antes da produção de muitos assets.

---

# 8. Arquitetura técnica

## 8.1 Stack definida

| Camada | Tecnologia | Uso |
|---|---|---|
| UI | React + TypeScript | Menus, mapa, perfis e área dos responsáveis |
| Build | Vite | Desenvolvimento e build estático |
| Game engine | Phaser 3 | Cenas, sprites, física, interação e animação |
| PWA | `vite-plugin-pwa` + Workbox | Manifest e Service Worker |
| Persistência | IndexedDB + Dexie.js | Perfis e progresso |
| Estado de UI | Zustand | Estado compartilhado da interface |
| Áudio | Phaser Audio inicialmente | Áudio dentro dos jogos |
| Testes unitários | Vitest | Regras e serviços |
| Testes E2E | Playwright | Fluxos da aplicação |
| Hospedagem | GitHub Pages | Arquivos estáticos |

Fixar versões estáveis e compatíveis no `package.json` e no lockfile. Não atualizar major versions automaticamente durante uma fase de implementação.

## 8.2 Princípio de separação

- React controla a aplicação e a navegação.
- Phaser controla a experiência interativa dentro do canvas.
- Um adaptador de integração comunica eventos entre React e Phaser.
- Serviços de domínio controlam progresso, perfis e desbloqueios.
- Dexie encapsula a persistência.
- Conteúdo bíblico é distribuído como dados estáticos versionados.
- O Service Worker controla o cache e a abertura offline.

Evitar colocar regras de negócio diretamente em componentes React ou cenas Phaser.

## 8.3 Diagrama lógico

```text
GitHub Pages
    |
    v
PWA / React
    |
    +---- Interface: Home, Map, Characters, Parent Zone
    |
    +---- Application Services
    |        |
    |        +---- Profile Service
    |        +---- Progress Service
    |        +---- Rewards Service
    |        +---- Backup Service
    |
    +---- Game Adapter
    |        |
    |        v
    |      Phaser Engine
    |        |
    |        +---- Shared Scenes
    |        +---- Story Scenes
    |        +---- Minigame Modules
    |
    +---- Content Catalog (JSON/TS)
    |
    +---- Dexie / IndexedDB
    |
    +---- Service Worker / Workbox
             |
             +---- App Shell Cache
             +---- Asset Cache
             +---- Audio Cache
```

## 8.4 Estrutura de pastas proposta

```text
aventuras-da-biblia/
├── public/
│   ├── assets/
│   │   ├── characters/
│   │   ├── environments/
│   │   ├── audio/
│   │   ├── ui/
│   │   └── stories/
│   ├── icons/
│   └── manifest.webmanifest
├── src/
│   ├── app/
│   │   ├── routes/
│   │   └── providers/
│   ├── components/
│   ├── features/
│   │   ├── home/
│   │   ├── world-map/
│   │   ├── profiles/
│   │   ├── character-library/
│   │   ├── rewards/
│   │   └── parent-zone/
│   ├── bible/
│   │   ├── characters/
│   │   ├── stories/
│   │   ├── references/
│   │   ├── schemas/
│   │   └── editorial/
│   ├── game/
│   │   ├── core/
│   │   ├── scenes/
│   │   ├── systems/
│   │   ├── entities/
│   │   ├── adapters/
│   │   └── modules/
│   │       ├── exploration/
│   │       ├── memory/
│   │       └── puzzle/
│   ├── services/
│   ├── stores/
│   ├── database/
│   ├── offline/
│   ├── styles/
│   └── utils/
├── tests/
│   ├── unit/
│   └── e2e/
├── scripts/
├── .github/
│   └── workflows/
├── index.html
├── vite.config.ts
├── tsconfig.json
└── package.json
```

## 8.5 Modelo de conteúdo

Exemplo conceitual de história:

```typescript
type EditorialStatus =
  | "draft"
  | "theological_review"
  | "approved"
  | "published";

interface BiblicalStory {
  id: string;
  title: string;
  period: string;
  characters: string[];
  biblicalReferences: string[];
  summary: string;
  mainLesson: string;
  theologicalTheme: string;
  scenes: StoryScene[];
  activities: ActivityDefinition[];
  parentNotes: string;
  editorialStatus: EditorialStatus;
  contentVersion: number;
}

interface StoryScene {
  id: string;
  background: string;
  narratorText: string;
  dialogue?: DialogueLine[];
  interactions: InteractionDefinition[];
  nextSceneId?: string;
}

interface DialogueLine {
  characterId: string;
  text: string;
  kind: "dramatization" | "adapted-scripture";
  biblicalReference?: string;
}

interface ActivityDefinition {
  id: string;
  type: "exploration" | "memory" | "puzzle";
  config: Record<string, unknown>;
}
```

O schema real deve usar validação em runtime, por exemplo Zod, para detectar conteúdo malformado durante build ou testes. O tipo TypeScript sozinho não valida JSON em execução.

## 8.6 Contrato dos módulos de jogo

Cada módulo deve declarar:
- identificador único;
- versão;
- cenas de entrada;
- assets requeridos;
- eventos emitidos;
- condição de conclusão;
- dados de progresso serializáveis.

O módulo não deve gravar diretamente no IndexedDB. Deve emitir eventos ou chamar interfaces de domínio fornecidas pelo Game Adapter.

Exemplo:

```typescript
interface GameModuleDefinition {
  id: string;
  version: number;
  entryScene: string;
  requiredAssets: string[];
}

type GameEvent =
  | { type: "ACTIVITY_COMPLETED"; activityId: string }
  | { type: "STORY_COMPLETED"; storyId: string }
  | { type: "REWARD_EARNED"; rewardId: string }
  | { type: "RETURN_TO_MAP" };
```

## 8.7 Persistência local

Usar Dexie sobre IndexedDB.

Entidades sugeridas:

- `profiles`
- `storyProgress`
- `activityProgress`
- `rewards`
- `settings`
- `metadata`

Requisitos:
- versionar o schema;
- implementar migrações;
- usar transações quando uma conclusão atualizar várias tabelas;
- tratar indisponibilidade de IndexedDB;
- não armazenar dados pessoais desnecessários;
- não presumir que dados locais são backup permanente.

## 8.8 Backup

Exportar um arquivo JSON versionado contendo somente dados do usuário:
- versão do formato;
- data de exportação;
- perfis locais;
- progresso;
- recompensas;
- configurações.

Não incluir assets do jogo, código ou conteúdo bíblico estático.

Na importação:
- validar schema;
- limitar tamanho do arquivo;
- rejeitar campos desconhecidos perigosos quando apropriado;
- mostrar resumo do que será importado;
- pedir confirmação;
- criar transação segura;
- oferecer política clara para substituir ou mesclar dados.

## 8.9 Estratégia PWA e cache

- App shell com estratégia adequada para abrir sem rede.
- Assets estáticos versionados e armazenados em cache.
- Conteúdo essencial do MVP incluído no build.
- Não usar fontes, imagens ou APIs externas em runtime.
- Não anunciar um episódio como disponível offline antes de confirmar os recursos necessários.
- Evitar cache indiscriminado de todas as URLs.
- Definir limite e política de limpeza de caches antigos.
- Atualização com notificação discreta na área dos responsáveis.
- Não interromper uma aventura em andamento para atualizar.
- Testar abertura após fechamento completo do navegador.

Importante: o Service Worker só é confiável em contexto seguro e a instalação PWA varia por navegador. GitHub Pages fornece HTTPS. A aplicação deve informar limitações de plataforma sem prometer comportamento idêntico em todos os dispositivos.

## 8.10 GitHub Pages

- Build estático com Vite.
- Configurar `base` conforme o nome do repositório, ou `/` se usar domínio próprio.
- Usar GitHub Actions para build e deploy.
- Configurar fallback de rotas para SPA, ou preferir roteamento compatível com hospedagem estática.
- Validar caminhos de assets com o `base` configurado.
- Não guardar segredos no repositório.
- Não criar endpoints fictícios: GitHub Pages não executa backend.

---

# 9. Requisitos de segurança, privacidade e proteção infantil

1. Não incluir publicidade.
2. Não incluir links externos na área infantil.
3. Não incluir chat, comentários ou conteúdo de usuários.
4. Não solicitar cadastro online.
5. Não coletar localização, contatos, fotos ou identificadores.
6. Não incluir analytics de terceiros no MVP.
7. Não permitir que a área infantil abra páginas externas.
8. Proteger a área dos responsáveis contra acesso acidental, deixando claro que o bloqueio infantil não é segurança forte.
9. Permitir apagar os dados locais.
10. Explicar que limpar dados do navegador pode apagar o progresso.
11. Não incluir monetização ou compras na primeira versão.
12. Revisar acessibilidade, linguagem e conteúdo com adultos responsáveis.

Se o produto evoluir para coleta ou sincronização de dados, realizar avaliação específica de LGPD, proteção de dados de crianças e requisitos legais aplicáveis antes de implementar.

---

# 10. Roadmap de implementação

O roadmap abaixo é uma sequência de fases e critérios de conclusão, não uma promessa rígida de prazo. O GSD deve detalhar tarefas após inspecionar o repositório e confirmar o estado real do projeto.

## Fase 0 — Descoberta e decisões

Entregas:
- confirmar escopo do MVP;
- confirmar arquitetura e versões;
- definir convenções de código;
- definir direção visual;
- definir fluxo principal;
- criar critérios editoriais;
- selecionar episódio piloto.

Critérios de conclusão:
- decisões registradas;
- requisitos rastreáveis;
- nenhuma dependência de backend no MVP;
- episódio piloto e referências definidos.

## Fase 1 — Fundação técnica

Entregas:
- projeto React, TypeScript e Vite;
- Phaser integrado em uma área controlada;
- estrutura de pastas;
- lint, format e testes;
- pipeline de build;
- deploy inicial no GitHub Pages.

Critérios de conclusão:
- build reproduzível;
- deploy funcional;
- canvas Phaser abre e encerra corretamente;
- nenhum erro de console no fluxo básico.

## Fase 2 — PWA e armazenamento local

Entregas:
- manifest;
- Service Worker;
- cache do app shell;
- Dexie e schema inicial;
- serviço de perfil;
- serviço de progresso;
- diagnóstico offline.

Critérios de conclusão:
- aplicação abre offline após preparação;
- perfil e progresso persistem após reinício;
- erros de armazenamento tratados;
- versão e atualização do cache testadas.

## Fase 3 — Design system e navegação

Entregas:
- paleta e tipografia;
- componentes;
- tela inicial;
- mapa;
- biblioteca de personagens;
- seleção de perfil;
- área dos responsáveis.

Critérios de conclusão:
- interface responsiva;
- controles adequados a toque;
- navegação sem becos sem saída;
- estados de carregamento, vazio e erro implementados.

## Fase 4 — Episódio piloto

Entregas:
- roteiro bíblico de Noé;
- revisão editorial;
- cenário e personagens;
- cenas narrativas;
- narração e diálogos;
- primeira atividade de exploração;
- conclusão e salvamento.

Critérios de conclusão:
- episódio jogável do início ao fim;
- referências bíblicas conferidas;
- dramatizações identificadas;
- progresso salvo;
- experiência adequada à faixa etária revisada por adulto.

## Fase 5 — Framework de atividades e demais jogos

Entregas:
- sistema reutilizável de atividades;
- jogo de memória;
- quebra-cabeça;
- integração das atividades ao episódio;
- regras de conclusão e recompensa.

Critérios de conclusão:
- atividades reutilizam componentes e sistemas;
- cada atividade funciona sem rede;
- nenhum módulo acessa diretamente a persistência;
- testes das regras principais.

## Fase 6 — Conteúdo e progressão

Entregas:
- catálogo inicial de episódios;
- biblioteca de personagens;
- mapa com desbloqueios;
- coleção de recompensas;
- progresso por perfil;
- orientação para responsáveis.

Critérios de conclusão:
- conteúdo publicado tem status editorial aprovado;
- desbloqueios são determinísticos;
- progresso isolado por perfil;
- revisitar episódio não duplica recompensas indevidamente.

## Fase 7 — Backup, qualidade e lançamento

Entregas:
- exportação/importação;
- testes offline em dispositivos;
- testes de atualização;
- otimização de assets;
- revisão de privacidade;
- checklist de lançamento;
- documentação de manutenção.

Critérios de conclusão:
- backup exporta e restaura dados;
- jogo funciona em modo avião após preparação;
- nenhum recurso essencial depende de rede;
- fluxo principal passa nos testes E2E;
- build publicado e validado no GitHub Pages.

---

# 11. Estratégia de testes

## 11.1 Testes unitários

Cobrir:
- regras de desbloqueio;
- cálculo de progresso;
- atribuição de recompensas;
- migração de schema;
- validação de backup;
- validação de conteúdo;
- regras de conclusão de atividades.

## 11.2 Testes de integração

Cobrir:
- React ↔ Game Adapter;
- Game Adapter ↔ Phaser;
- serviços ↔ Dexie;
- Service Worker ↔ assets;
- troca de perfil;
- retomada de progresso.

## 11.3 Testes E2E

Fluxo mínimo:
1. abrir aplicação;
2. criar perfil local;
3. selecionar episódio;
4. iniciar atividade;
5. concluir atividade;
6. verificar recompensa;
7. voltar ao mapa;
8. fechar e reabrir;
9. confirmar persistência;
10. ativar modo offline;
11. abrir e jogar novamente.

## 11.4 Matriz de dispositivos

Testar, no mínimo:
- Android/Chrome em celular;
- Android/Chrome em tablet;
- iOS/Safari em iPhone ou iPad;
- Windows/Chrome ou Edge;
- desktop com teclado e mouse.

Registrar limitações de instalação e armazenamento por plataforma.

---

# 12. Métricas de sucesso do MVP

Não usar métricas invasivas nem telemetria infantil. Avaliar por testes locais, observação com responsáveis e revisão de qualidade.

Indicadores:
- criança consegue iniciar uma aventura sem ajuda de leitura;
- instruções são compreendidas;
- controles funcionam em telas de toque;
- história pode ser concluída sem internet;
- progresso persiste após reinício;
- responsável encontra referências bíblicas facilmente;
- responsáveis consideram o conteúdo fiel e adequado;
- nenhum erro crítico bloqueia o fluxo principal;
- aplicação não solicita dados pessoais desnecessários.

---

# 13. Riscos e mitigação

| Risco | Mitigação |
|---|---|
| Escopo crescer demais | Limitar MVP a um episódio completo e framework reutilizável |
| Conteúdo bíblico impreciso | Revisão editorial obrigatória e referências rastreáveis |
| Assets muito pesados | Otimizar spritesheets, áudio e imagens; medir bundle |
| Cache offline incompleto | Manifesto de assets por episódio e testes em modo avião |
| Perda de progresso | Backup exportável e tratamento de falhas |
| Phaser acoplado à UI | Game Adapter e eventos tipados |
| Inconsistência visual | Design system e guia de arte |
| Limitações PWA no iOS | Testes reais e documentação das limitações |
| Dramatização confundida com Escritura | Metadados e identificação explícita de diálogos dramatizados |
| Uso excessivo pela criança | Sessões curtas, sem streaks, anúncios ou recompensas compulsivas |

---

# 14. Decisões técnicas já tomadas

Estas decisões devem ser consideradas baseline pelo GSD. Alterações devem ser justificadas por uma necessidade concreta e registradas.

- Nome: Aventuras da Bíblia.
- Público: crianças de 4 a 6 anos.
- Gênero: aventura e exploração.
- Arte: 2D cartoon.
- Plataforma: PWA.
- Offline: requisito obrigatório para o conteúdo do MVP.
- Hospedagem: GitHub Pages.
- Backend: não haverá no MVP.
- Banco remoto: não haverá no MVP.
- Persistência local: IndexedDB com Dexie.
- UI: React + TypeScript.
- Game engine: Phaser 3.
- Build: Vite.
- PWA: vite-plugin-pwa/Workbox.
- Estado da interface: Zustand.
- Testes: Vitest e Playwright.
- Teologia: batista reformada, fiel à teologia bíblica.
- Narrativa: narrador + personagens em diálogos dramatizados identificados.
- Centro da narrativa: Jesus Cristo como centro e cumprimento da história da redenção.
- Privacidade: sem cadastro, anúncios ou telemetria no MVP.
- Primeiro episódio piloto: Noé e a arca, sujeito à revisão editorial.

---

# 15. Instruções de execução para GSD

O GSD deve atuar como responsável por decompor o projeto em fases, planos e tarefas verificáveis. Não deve tentar implementar todo o produto em uma única execução.

## 15.1 Primeira execução

1. Inspecionar o repositório e identificar código existente.
2. Ler este documento integralmente.
3. Verificar versões atuais e compatibilidade das dependências propostas.
4. Identificar decisões ainda abertas.
5. Criar/atualizar os artefatos de planejamento do GSD.
6. Produzir roadmap com fases pequenas e verificáveis.
7. Não iniciar implementação antes de apresentar a estrutura do plano, a menos que o fluxo padrão do GSD exija explicitamente a criação inicial do projeto.

## 15.2 Regras para o agente

- Não inventar conteúdo bíblico.
- Não escrever diálogos fictícios como se fossem citações das Escrituras.
- Não marcar conteúdo como aprovado sem revisão humana.
- Não adicionar backend, autenticação ou banco remoto ao MVP.
- Não adicionar bibliotecas sem explicar a necessidade.
- Não criar abstrações genéricas antes de existir um caso real de uso.
- Não criar um minijogo monolítico com toda a lógica dentro de uma cena.
- Não permitir que cenas Phaser acessem diretamente IndexedDB.
- Não usar recursos remotos em runtime.
- Não afirmar que o modo offline está pronto sem testes em modo avião.
- Não considerar um build bem-sucedido como prova de funcionamento offline.
- Não publicar segredos ou dados pessoais no repositório.
- Manter testes e documentação atualizados.
- Fazer commits pequenos e descritivos, se o fluxo de trabalho do projeto utilizar Git.

## 15.3 Definition of Done global

Uma funcionalidade só está concluída quando:
- atende aos requisitos relacionados;
- funciona em tela pequena e grande quando aplicável;
- possui estados de erro e carregamento;
- não depende de rede se for parte da experiência offline;
- possui testes adequados;
- não introduz erros de console;
- segue o design system;
- respeita as diretrizes editoriais e de proteção infantil;
- está documentada quando introduz uma decisão ou contrato técnico.

## 15.4 Prompt inicial sugerido para GSD

Use o texto abaixo na primeira execução:

> Leia integralmente o documento `PROJECT.md` do projeto Aventuras da Bíblia. Este documento é a fonte principal de visão, escopo, requisitos, arquitetura, identidade visual, diretrizes teológicas e roadmap.
>
> Primeiro, inspecione o repositório e o ambiente. Não presuma que arquivos, dependências ou funcionalidades já existem. Compare o estado atual com as decisões registradas no documento.
>
> Em seguida, use o fluxo GSD para estruturar o projeto em fases, requisitos, planos e tarefas pequenas, com critérios de verificação objetivos. Preserve os identificadores FR e NFR para rastreabilidade.
>
> Priorize a fundação técnica, PWA offline e persistência local antes de implementar conteúdo extenso. Desenvolva um episódio piloto completo antes de expandir o catálogo.
>
> Respeite rigorosamente as diretrizes bíblicas: toda história deve ter referências, dramatizações devem ser identificadas e nenhum conteúdo pode ser considerado editorialmente aprovado sem revisão humana.
>
> Não adicione backend, autenticação online, banco remoto, anúncios ou telemetria ao MVP. A aplicação deve ser publicável como site estático no GitHub Pages.
>
> Antes de implementar, apresente o diagnóstico do repositório, as decisões em aberto e o plano GSD proposto. Depois avance fase por fase, validando cada entrega com testes.

---

# 16. Referências oficiais

- Phaser: https://phaser.io/
- Phaser API: https://docs.phaser.io/
- React: https://react.dev/
- TypeScript: https://www.typescriptlang.org/docs/
- Vite: https://vite.dev/
- Vite PWA: https://vite-pwa-org.netlify.app/
- Workbox: https://developer.chrome.com/docs/workbox/
- Dexie.js: https://dexie.org/
- Zustand: https://zustand.docs.pmnd.rs/
- Vitest: https://vitest.dev/
- Playwright: https://playwright.dev/
- GitHub Pages: https://docs.github.com/en/pages
- MDN — IndexedDB: https://developer.mozilla.org/docs/Web/API/IndexedDB_API
- MDN — Service Worker API: https://developer.mozilla.org/docs/Web/API/Service_Worker_API

---

## Encerramento

Aventuras da Bíblia deve nascer como um produto pequeno, coerente e muito bem executado: uma experiência infantil segura, bíblica, visualmente consistente e realmente offline.

A prioridade não é a quantidade de histórias, mas a qualidade da experiência e a fidelidade do conteúdo. O primeiro marco de sucesso é uma criança conseguir explorar e concluir uma história bíblica completa, compreender a ideia central com ajuda de um adulto e querer conhecer a próxima história.
