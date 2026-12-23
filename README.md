# Agentic Amit

## Free prompts from my videos

| Prompt | What it does |
|---|---|
| [AUDIT](free-prompts/AUDIT.md) | Checks your own app for seven holes |
| [EDIT](free-prompts/EDIT.md) | Sets up Claude to edit your videos, in five prompts |
| [LAUNCH](free-prompts/LAUNCH.md) | Ten things to check before you share your site |
| [RULES](free-prompts/RULES.md) | A fill-in template for asking AI for something |
| [SETUP](free-prompts/SETUP.md) | Writes your Claude instructions with you |

Looking for BUILD? That's [Before You Build](https://github.com/maraja/before-you-build).

## Website Studio

A Codex skill for building websites around a visitor’s real decision. It covers art direction, responsive layouts, interaction, cinematic scrolling, accessibility checks and optional production logging.

[Download the latest skill](https://github.com/maraja/agenticamit/releases/latest/download/website-studio.zip) · [Read the playbook](website-studio/SKILL.md) · [See the sources and licenses](website-studio/references/sources.md) · [Get the version shown in Video 36](https://github.com/maraja/agenticamit/releases/tag/video-36)

The update after filming adds [decision and typography checks](website-studio/references/decision.md) informed by Charles Liu’s design lessons. Test a correction and verify its outcome. For the exact version used on camera, choose the Video 36 release.

### Install in Codex

Ask Codex to install the `website-studio` folder from this repository using the skill installer. You can also download the release ZIP, extract it and put its `website-studio` directory under `~/.codex/skills/` or your custom `CODEX_HOME/skills/`. Back up any previous copy first. Start a new session after installation.

### Try it

> Use $website-studio to make a neighbourhood print shop where I can choose paper and ink, see a proof and download it. Show me two genuinely different phone layouts. Try the chosen one with a keyboard, then change the ink and check the export.

The [integration guide](website-studio/references/integrations.md) explains optional tools. Use an existing project environment for browser checks. External services may require separate access. Recording is opt-in. Read the [logging guide](website-studio/references/record.md) before sharing production data.

Upstream code and reference material retain their individual notices. See [credits and terms](website-studio/references/sources.md) before redistributing. The installable folder excludes private research frames, project recordings and credentials.
