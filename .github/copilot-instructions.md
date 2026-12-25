# Copilot Instructions for McBopomofoWeb

## Project Overview

McBopomofoWeb is a TypeScript implementation of the McBopomofo (小麥注音) input method, porting the popular macOS Bopomofo input method to web-based platforms. The project provides automatic character selection for Chinese input using Bopomofo (注音) phonetic symbols.

### Target Platforms

- **Web browsers**: Example implementation for web pages
- **Chrome OS**: Chrome extension for input method
- **Windows**: PIME-based input method framework
- **MCP Server**: Model Context Protocol server exposing LLM tools
- **CLI Tool**: Command-line interface for text and Bopomofo conversion
- **Additional utilities**: Text conversion services (Chinese to Braille, etc.)

## Architecture Overview

### Core Modules (`/src/`)

#### Main Input Method (`/src/McBopomofo/`)

- **InputController.ts**: Main input handling logic and state management
- **KeyHandler.ts**: Keyboard event processing and key mapping
- **Key.ts**: Platform-neutral key representation used across the engine and tests
- **KeyMapping.ts**: Converts DOM or simplified keyboard events into `Key` instances
- **CandidateController.ts**: Manages candidate selection and display
- **InputHelperNumber.ts**: A helper class for handling number inputs.
- **InputState.ts**: Input state machine and mode management. It defines various states like `Inputting`, `ChoosingCandidate`, the feature-driven `Big5` / `Iroha` custom input states, the `IrohaCandidate` candidate-selection state, and a unified `NumberInput` state.
- **Service.ts**: Core input method service interface. Pass an optional separator to `convertTextToRawReadings` (default `"-"`, empty string for joined readings).
- **DictionaryServices.ts**: Dictionary and character-information lookup helpers used by candidate detail flows
- **WebLanguageModel.ts**: Language model for character prediction
- **UserOverrideModel.ts**: User customization and learning
- **CtrlEnterOption.ts**: Enumerates Ctrl+Enter conversion behaviors such as Bopomofo readings, HTML Ruby, braille, and pinyin
- **VariantAnnotator.ts**: Handles Bopomofo font support by annotating characters with Unicode IVS (Ideographic Variation Selectors) or PUA (Private Use Area) code points.
- **WebBpmfvsVariants.ts**, **WebBpmfvsPua.ts**: Data files for IVS and PUA mappings.
- **LocalizedStrings.ts**: Internationalization support

#### Supporting Modules

- **`/src/Mandarin/`**: Bopomofo phonetic processing, keyboard layouts, syllable parsing
- **`/src/BopomofoBraille/`**: Chinese to Braille conversion utilities
- **`/src/ChineseNumbers/`**: Chinese numeral processing (including Suzhou numerals)
- **`/src/RomanNumbers/`**: Roman numeral conversion utilities used by number-input workflows
- **`/src/Gramambular2/`**: Advanced text processing and reading grids (using the Viterbi algorithm for path selection)
- **`/src/LargeSync/`**: Chrome storage utilities for large data synchronization
- **`mcp.ts`**: MCP (Model Context Protocol) server exposing text and braille conversion tools to LLMs via `stdio`
- **`cli.ts`**: CLI tool providing command-line access to conversion functions.

### Build System

- **Primary builds**: `npm run build` (web), `npm run build:chromeos` (Chrome OS), `npm run build:pime` (Windows), `npm run build:mcp` (MCP server), `npm run build:cli` (CLI tool)
- **Type-checking**: `npm run ts-build`
- **Webpack configurations**: `webpack.config.js`, `webpack.config.chromeext.js`, `webpack.config.pime.js`, `webpack.config.mcp.js`, and `webpack.config.cli.js`
- **TypeScript compilation**: ES6 target with CommonJS modules
- **Babel runtime compatibility**: PIME output must remain compatible with older Node runtimes used by the PIME host process. That is why Babel stays in the toolchain for downleveling, even though the rest of the repo is TypeScript.

### Output Structure (`/output/`)

- **`/output/example/`**: Web demo and testing interface
- **`/output/chromeos/`**: Chrome OS extension files
- **`/output/pime/`**: Windows PIME input method files
- **`/output/mcp/`**: Compiled MCP server script and files

### Tools Directory (`/tools/`)

- Contains utilities for data management, such as `txt_to_map.py` and `encode.cpp`.
- Provides a `Makefile` to update the phrases database using `data.txt` from the upstream McBopomofo project.

## Development Practices

### Code Style

- **Language**: TypeScript with strict mode enabled
- **Testing**: Jest with `babel-jest`, `@babel/preset-typescript`, `jest-junit`, and checked-in coverage artifacts during local development
- **Linting**: ESLint flat config in `eslint.config.js`
- **File naming**: PascalCase for classes, camelCase for files

## Coding Conventions

- Use modern TypeScript 6. Prefer `const` + arrow functions, explicit return types on exported symbols, and named exports (no default exports in this repo).
- Keep data-structure types close to their usage (e.g., interfaces in the same file). Add brief inline comments only for non-obvious logic such as Unicode range calculations in `InputTableManager`.
- When mutating state, create new objects instead of altering inputs in place—most consumers rely on immutability for predictable UI rendering.

### Key Development Patterns

1. **State Management**: Centralized input state with clear transitions
2. **Event Handling**: Comprehensive key event processing with platform abstractions
3. **Modular Design**: Clear separation between phonetic processing, UI, and platform-specific code
4. **Extensive Testing**: Test-driven development with unit tests for all major components

### Working with Input Methods

- **Bopomofo phonetics**: Use `BopomofoSyllable` and `BopomofoReadingBuffer` for phonetic processing
- **Character selection**: Leverage `CandidateController` for managing selection UI
- **Feature-driven modes**: `SelectingFeature` can route into `Big5`, `NumberInput`, `SelectingDateMacro`, and `Iroha`; `IrohaCandidate` is handled through the same candidate window flow as other selection states.
- **Keyboard layouts**: Extend `BopomofoKeyboardLayout` for different input schemes
- **Platform integration**: Implement platform-specific adapters in respective output directories

### Platform Quirks & Workarounds

- **Google Docs (Chrome OS)**: Google Docs repeatedly sends `onReset` events. Workarounds are implemented (e.g., in `chromeos_ime.ts`) to prevent aggressive IME state resets by conditionally rejecting `onReset`.
- **Bopomofo fonts on Chrome OS**: Pronunciation-specific Bopomofo font rendering in Google Docs requires Chrome OS 146 or later; do not assume older Chrome OS builds can display these IVS-backed variants correctly.
- **PIME availability on Windows**: On non-Traditional-Chinese Windows installs, McBopomofo will not appear until the Traditional Chinese language pack is added in Windows language settings.
- **Candidate manipulation**: Users can boost (`+`) or exclude (`-`) specific candidates dynamically during the candidate selection phrase.

### Bopomofo Font Support (Unicode IVS)

The input method supports rendering Bopomofo alongside Chinese characters using specialized fonts (e.g., from ButTaiwan). This is achieved through:

1.  **VariantAnnotator.ts**: Core logic to find and apply IVS/PUA annotations based on the character and its reading.
2.  **Data Mappings**: `WebBpmfvsVariants.ts` (IVS) and `WebBpmfvsPua.ts` (PUA).
3.  **Platform Toggle**: Platforms like Chrome OS and PIME can toggle this feature. When enabled, the committed text includes these variation selectors. Note that cursor index calculations in `pime.ts` and `chromeos_ime.ts` may need adjustments to account for these extra characters.

### Working with the MCP Server

- **Building**: Run `npm run build:mcp` to compile the MCP server to `output/mcp/index.js`.
- **Running**: The server communicates via standard input/output (`stdio`). It can be started using `node output/mcp/index.js` or the wrapper `output/mcp/run.sh`.
- **Tools**: It exposes LLM tools for text, Bopomofo, Pinyin, Bopomofo annotation font, and Braille conversion (e.g., `convertBrailleToText`, `convertTextToBraille`, `convertBpmfToBraille`, `convertBrailleToBpmf`, `convertTextToPinyin`, `convertTextToBpmfReadings`, `convertTextToBpmfReadingsWithSpaces`, `convertTextToBpmfAnnotatedText`, `annotateSingleCharacter`).
- **Braille formats**: MCP Braille tools accept `format: "unicode" | "ascii"` and default to `unicode`; match this with `Service.convertTextToBraille` / `convertTextToAsciiBraille` and `Service.convertBrailleToText` / `convertAsciiBrailleToText`.
- **Annotation-font HTML output**: When generating HTML that relies on Bopomofo annotation font code points, include the stylesheet `https://oikasu1.github.io/fonts/twfonts.css` and use supported font families such as `BpmfZihiSerif-Regular`, `BpmfZihiSans-Regular`, or `BpmfZihiKaiStd-Regular`.

### Working with the CLI Tool

- **Building**: Run `npm run build:cli` to compile the CLI tool to `output/cli/index.js`.
- **Running**: Use `node output/cli/index.js` or install globally to use the `mcbopomofo` command.
- **Commands**: Supports `text-to-braille`, `braille-to-text`, `text-to-pinyin`, `text-to-bpmf`, `text-to-bpmf-spaced`, `bpmf-to-braille`, `braille-to-bpmf`, and `text-to-annotated`.
- **Input**: Supports both command-line arguments and piped input from stdin.
- **Options**: Use `--format=ascii` for ASCII braille output/input.

### Testing Guidelines

- Run tests with: `npm run test`
- Test coverage: `npm run test:coverage`
- Focus areas: Input state transitions, phonetic parsing, character selection logic
- Mock external dependencies and platform-specific APIs
- Jest is configured through `babel-jest` plus `@babel/preset-typescript`.
- Keep `.ts` test files flowing through Babel so Jest can run without `ts-jest`, which avoids the dependency conflict with modern Babel while preserving the PIME-compatible runtime path.

## Testing & tooling

- Always follow Kent Beck's TDD flow: write a failing test, make it pass, then refactor.
- Unit tests are required for all new or modified code. Place tests beside implementation files as `*.test.ts`.
- When code is modified, also update this copilot-instructions.md file if relevant.
- AI agents may call `test:coverage` (via agent) to find code not covered by tests and should address coverage gaps.

### Building and Deployment

```bash
# Development
npm install
npm run build:dev          # Development build with source maps
npm run build:watch        # Watch mode for development

# Production builds
npm run build              # Web bundle
npm run build:chromeos     # Chrome OS extension
npm run build:pime         # Windows PIME version
npm run build:mcp          # MCP Server definition

# Testing
npm run test               # Run all tests
npm run eslint             # Code linting
```

## Important Files and Patterns

### Configuration Files

- **`tsconfig.json`**: TypeScript configuration (ES6 target, strict mode)
- **`jest.config.js`**: Testing configuration with Babel/Jest transforms
- **`webpack.config.*.js`**: Platform-specific build configurations
- **`eslint.config.js`**: Flat ESLint configuration and ignore rules

### Data Files

- **`WebData.ts`**: Contains large language model data (>500KB)
- Platform-specific manifests and configuration in respective output directories

### Key Interfaces

- **`Key`**: Represents keyboard input with platform abstraction
- **`InputState`**: Manages input method state and mode transitions, including feature-menu flows such as `Big5`, `NumberInput`, `Iroha`, and `IrohaCandidate`
- **`BopomofoSyllable`**: Core phonetic representation
- **`CandidateController`**: Manages candidate selection and ranking (including user overrides via `+`/`-` keys)

## Common Tasks

### Adding New Features

1. **Input processing**: Extend `KeyHandler` or `InputController`
   Feature-triggered custom input modes should usually add both a dedicated state in `InputState.ts` and matching `InputController` candidate/preedit handling.
2. **Phonetic support**: Work with `Mandarin/` module components
3. **UI components**: Update `InputUI` interfaces
4. **Platform support**: Add platform-specific implementations in output directories

### Debugging

- Use Jest tests to isolate component behavior
- Enable webpack source maps for debugging built code
- Platform-specific debugging varies (Chrome DevTools, PIME logs, etc.)

### Performance Considerations

- **Large bundle size**: Current bundle is 3.81MB (consider code splitting for web deployment)
- **Language model**: `WebData.ts` is large (500KB+) - consider lazy loading
- **Memory usage**: Optimize for resource-constrained environments like Chrome OS

## Contributing Guidelines

- Follow existing TypeScript patterns and naming conventions
- Add comprehensive tests for new functionality
- Consider cross-platform compatibility
- Update documentation for API changes
- Test on target platforms when possible

## Additional Resources

- **Main documentation**: `/README.md` (in Chinese)
- **English documentation**: `/README.en.md`
- **Architecture docs**: `/README.COMPONENTS.md` and `/README.STATES.md`
- **Platform-specific guides**: `/output/pime/README.md` is currently the only platform README checked into `output/`
- **Word Add-in**: See `/others/word_addin/` for Microsoft Word integration
- **Community**: Follow Code of Conduct in `CODE_OF_CONDUCT.md`

## AI Coding and Test-Driven Development (TDD)

When AI is working on this project, always follow Kent Beck's Test-Driven Development (TDD) flow:

1. **Write a failing unit test first** for any new feature or bug fix.
2. **Write the minimum code** needed to make the test pass.
3. **Refactor** the code while keeping all tests green.
4. **Repeat** for each new feature or change.

**Unit tests are required for all code changes.**

When the code is modified, also update this AGENTS.md file to reflect any new rules, conventions, or requirements.

AI agents may call a subagent to run `npm run test:coverage` to find code that is not covered by tests, and should add or improve tests to increase coverage as needed.

---

## Testing & tooling

- Always follow Kent Beck's TDD flow: write a failing test, make it pass, then refactor.
- Unit tests are required for all new or modified code. Place tests beside implementation files as `*.test.ts`.
- When code is modified, also update this copilot-instructions.md file if relevant.
- Jest runs through `babel-jest` with `@babel/preset-typescript` because the repo still needs a Babel layer for PIME-compatible output; `ts-jest` is intentionally not part of the test pipeline.
- Playwright E2E coverage for the local web demo lives under `e2e/`, serves `output/example/` via a local static server, and runs with `npm run test:e2e`.
- Use `npm run ts-build` for type-checking and `npm run eslint` to enforce the TypeScript ESLint ruleset. Keep CI-friendly scripts free of watch flags.
- AI agents may call `test:coverage` (via agent) to find code not covered by tests and should address coverage gaps.

## Documentation expectations

- Update this file when introducing new subsystems so Copilot understands how to wire things together.
- Prefer concise prose and actionable bullet points that tell Copilot _what to favor or avoid_ rather than lengthy narratives.
- Public exports and integrator-facing methods should carry TSDoc comments; when adding or editing them, keep `src/publicApiDocumentation.test.ts` updated so missing API docs fail tests.

## Commit expectations

- Follow Conventional Commits for every commit title (e.g., `feat: add reverse lookup cache`).
- Always include 3–4 short lines after the title that summarize the change, rationale, and any testing performed so history stays self-explanatory.

## Additional Agent Notes

- **DO NOT** modify any files under the `node_modules` directory.
- Before merging, run `npm run test` and ensure Chrome OS build still compiles via `npm run build:chromeos`.
- CI now runs `npm run build:mcp` across Node 18-24; run this build locally when changing MCP-related code to mirror CI.
- CI also runs `npm run build`, `npm run test:coverage`, `npm run build:chromeos`, and `npm run build:pime` across Node 18-24.
- Codecov uploads in GitHub Actions use `codecov/codecov-action@v5` from the Node 24.x coverage job and currently still pass `secrets.CODECOV_TOKEN`.
- New language model data must include a short note in `README.md` summarizing changes for translators.
- `AGENTS.md` is a symlink to this file, so edits here also update agent-facing instructions.

### PIME mixed composition

- Single Shift preserves a completed Inputting composition; unfinished readings, candidates, and Marking cannot toggle. Empty alphabet mode passes keys through.
- Active alphabet input uses InputController.mcbopomofoKeyEvent(key, true). Printable ASCII ends Marking or cancels ChoosingCandidate before literal insertion; configured selection keycaps retain native handling even for empty slots. Reserved _literal_<ASCII code> grid readings bypass converters and phrase dictionaries.
- Keep canHandleMixedInput (Shift eligibility), canInsertLiteral (literal eligibility), and hasActiveInputState (interactive routing) separate. Route all active feature/input states in alphabet mode; Empty, EmptyIgnoringPrevious, and Committing have no active interaction.
- Apply Caps Lock XOR Shift only to alphabet-mode literal letters. Preserve the upstream Chinese-mode Caps Lock reset behavior.
- Decode literals only for UI/export; keep internal candidate readings unchanged. Dictionary lookup and character information use actual text.
- Reject literal ranges for vocabulary changes with a localized hint. Filter loaded phrase maps and PIME writers; exclude literals from override learning. Chinese-only ranges retain normal behavior.
- PIME tests mock filesystem and child processes; never access real user configuration.

- Normalize Committing to Empty before PIME key-down/key-up routing; do not depend on onCompositionTerminated. The transition must not reset UI or commit text again.
