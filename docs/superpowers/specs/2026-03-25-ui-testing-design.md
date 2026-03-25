# UI + Testing Enhancement - Design Spec

## Overview

Add Terminal REPL interface, Web UI, comprehensive test suite, and developer testing workflow to the EKDClaw AI Orchestrator.

---

## 1. Terminal REPL (`/cli/`)

### Purpose
Interactive command-line interface for testing and development without Telegram.

### Files
- `cli/repl.js` - Main REPL implementation
- `cli/menu.js` - Interactive menu system
- `cli/colors.js` - ANSI color utilities

### Features
- **Agent selector** - Menu to pick which agent to test (1-5 keys)
- **Direct mode** - Type messages freely after selecting agent
- **History** - Arrow keys navigate previous messages (readline)
- **Commands**: `/help`, `/quit`, `/agents`, `/clear`, `/test <agent>`
- **Color output** - Success (green), error (red), info (cyan)
- **Standalone** - Can run without Telegram token

### Architecture
```
REPL
├── MenuRenderer (shows agent list, commands)
├── InputHandler (readline, history, command parsing)
├── AgentExecutor (loads agent, runs with context)
└── OutputFormatter (colors, timestamps)
```

### Flow
```
User starts REPL
→ Shows agent menu
→ User picks agent (1-5)
→ Direct input mode
→ Each message → orchestrator.handle()
→ Response displayed
→ Repeat or /quit
```

---

## 2. Web UI

### Purpose
Browser-based interface for testing and demonstration.

### Files
- `public/index.html` - Single page HTML/CSS/JS
- `server/web.js` - Express server (optional, or integrate into index.js)

### Architecture
```
Browser                 Express Server
  │                          │
  ├─── GET / ──────────────►│ serves index.html
  │                         │
  ├─── POST /api/message ──►│
  │   body: {message}       │→ orchestrator.handle()
  │                         │   │
  │◄── 200 {response} ◄─────│◄─┘
  │
HTML/JS handles:
  - Message input
  - Chat history display
  - Auto-scroll
  - Timestamps
  - Connection status
```

### Dependencies
- `express` - Web server
- `cors` - Cross-origin for dev

### API Endpoints
- `GET /` - Serve `public/index.html`
- `POST /api/message` - `{message, agent?}` → `{response, intent, agent}`

---

## 3. Test Suite

### Framework
- **Jest** - Testing framework
- **@jest/globals** - For ES modules
- **fetch mock** - Mock API calls

### Test Files
```
/tests
  /tools
    llm.tool.test.js      - LLM calls, JSON mode, error handling
    github.tool.test.js    - API calls mocked
    scraper.tool.test.js   - HTML parsing utilities
    telegram.tool.test.js  - Send/receive mocked

  /core
    orchestrator.test.js   - Full flow, agent dispatch
    router.test.js         - Intent routing
    intentResolver.test.js  - LLM parsing (mocked)

  /agents
    trend.agent.test.js    - Mock github tool
    assistant.agent.test.js - Mock memory
    agentBuilder.agent.test.js - Mock fs, LLM

  /memory
    db.test.js            - SQLite operations

  /cli
    repl.test.js          - Command parsing, menu

  /web
    api.test.js           - Express routes
```

### Test Structure
```js
describe('component name', () => {
  beforeEach(() => { /* setup */ });
  afterEach(() => { /* cleanup */ });

  test('should do thing', () => {
    expect(result).toBe(expected);
  });
});
```

### Mock Strategy
- **LLM**: Mock fetch to MiniMax API
- **GitHub**: Mock fetch to GitHub API
- **Telegram**: Mock node-telegram-bot-api
- **Memory**: Use in-memory SQLite (`:memory:`)
- **File system**: Mock `fs` operations with `jest.mock('fs')`

---

## 4. Developer Process

### Scripts (package.json)
```json
{
  "scripts": {
    "test": "NODE_OPTIONS='--experimental-vm-modules' jest",
    "test:watch": "npm test -- --watch",
    "test:coverage": "npm test -- --coverage",
    "cli": "node cli/repl.js",
    "web": "node server/web.js",
    "dev": "node --watch index.js"
  }
}
```

### Testing Commands
| Command | Purpose |
|---------|---------|
| `npm test` | Run full suite |
| `npm run test:watch` | Watch mode (re-run on changes) |
| `npm run test:coverage` | Coverage report |
| `npm run cli` | Terminal REPL |
| `npm run web` | Browser UI |
| `npm run dev` | Watch mode for development |

### Workflow
1. Make changes
2. `npm run test:watch` in terminal
3. See tests pass/fail in real-time
4. Use `npm run cli` to manual test
5. Use `npm run web` to browser test

---

## 5. File Structure (Updated)

```
/cli
  repl.js          # Main REPL entry
  menu.js          # Interactive menu
  colors.js        # ANSI colors

/public
  index.html       # Web UI

/server
  web.js          # Express server

/tests
  /tools
    llm.tool.test.js
    github.tool.test.js
    scraper.tool.test.js
    telegram.tool.test.js
  /core
    orchestrator.test.js
    router.test.js
    intentResolver.test.js
  /agents
    trend.agent.test.js
    assistant.agent.test.js
    agentBuilder.agent.test.js
  /memory
    db.test.js
  cli.test.js
  web.test.js
```

---

## Dependencies to Add
- `jest` - Testing framework
- `express` - Web server
- `cors` - CORS middleware
- `chalk` or `ansi-colors` - Terminal colors (or inline)

---

## Success Criteria

1. `npm test` runs all tests (mocked, no real API calls)
2. `npm run cli` shows interactive menu, can test agents
3. `npm run web` serves browser UI at localhost:3000
4. All existing functionality unchanged
5. Tests can run without `.env` file (mocks used)
