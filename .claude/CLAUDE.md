<!-- GSD:project-start source:PROJECT.md -->

## Project

**Aventuras da Bíblia**

PWA infantil de aventuras bíblicas em 2D, offline-first, para crianças de 4 a 6 anos, usada normalmente com um adulto. A criança explora cenários, ouve a narração, faz atividades lúdicas e conhece a história bíblica a partir de uma perspectiva batista reformada.

Documento mestre (fonte principal, com detalhes de conteúdo, visual, arquitetura e testes): `../PROJECT.md`.

**Core Value:** Uma criança consegue explorar e concluir uma história bíblica completa e fiel às Escrituras, sem depender de leitura e sem internet.

### Constraints

- **Tech stack**: React, TypeScript, Vite, Phaser 3, vite-plugin-pwa/Workbox, Dexie, Zustand, Vitest, Playwright — definidos no documento (§8.1, §14)
- **Hospedagem**: GitHub Pages, somente arquivos estáticos — sem processos de backend
- **Offline**: nenhuma função essencial usa rede; fontes, imagens e áudio são locais
- **Editorial**: nada é marcado como aprovado sem revisão humana; fala inventada nunca parece citação bíblica
- **Arquitetura**: cenas Phaser não acessam IndexedDB; regras de negócio ficam fora de componentes e cenas
- **Privacidade**: não coletar dados pessoais

<!-- GSD:project-end -->

<!-- GSD:stack-start source:STACK.md -->

## Technology Stack

Technology stack not yet documented. Will populate after codebase mapping or first phase.
<!-- GSD:stack-end -->

<!-- GSD:conventions-start source:CONVENTIONS.md -->

## Conventions

Conventions not yet established. Will populate as patterns emerge during development.
<!-- GSD:conventions-end -->

<!-- GSD:architecture-start source:ARCHITECTURE.md -->

## Architecture

Architecture not yet mapped. Follow existing patterns found in the codebase.
<!-- GSD:architecture-end -->

<!-- GSD:skills-start source:skills/ -->

## Project Skills

No project skills found. Add skills to any of: `.claude/skills/`, `.agents/skills/`, `.cursor/skills/`, `.github/skills/`, or `.codex/skills/` with a `SKILL.md` index file.
<!-- GSD:skills-end -->

<!-- GSD:workflow-start source:GSD defaults -->

## GSD Workflow Enforcement

Before using Edit, Write, or other file-changing tools, start work through a GSD command so planning artifacts and execution context stay in sync.

Use these entry points:
- `/gsd-fast` for a trivial task inline, with no subagents and no PLAN.md
- `/gsd-quick` for small fixes, doc updates, and ad-hoc tasks
- `/gsd-debug` for investigation and bug fixing
- `/gsd-execute-phase` for planned phase work

Do not make direct repo edits outside a GSD workflow unless the user explicitly asks to bypass it.
<!-- GSD:workflow-end -->

<!-- GSD:profile-start -->

## Developer Profile

> Profile not yet configured. Run `/gsd-profile-user` to generate your developer profile.
> This section is managed by `generate-claude-profile` -- do not edit manually.
<!-- GSD:profile-end -->
