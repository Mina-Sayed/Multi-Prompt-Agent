# Multi-Prompt Agent Copilot Instructions

## Architecture Overview

This is a **LiveKit-based conversational agent system** with dynamic prompt management. The core architecture consists of:

- **AgentManager**: Handles customer-specific prompt configuration and state transitions
- **LiveKit Integration**: Real-time audio/video communication (`livekitService.ts`, `token.ts`)
- **Schema-driven Configuration**: Customer agent configs stored in JSON (`agentSchema.json`)

## Key Patterns & Conventions

### JSON Schema Configuration
- Customer agent configurations are centralized in `src/schema/agentSchema.json`
- Each customer has `agent_config` with `initial_prompt_id` and array of `prompts`
- Prompts contain `transitions` with `condition` and `next_prompt_id` for flow control
- Conditions use simple string equality: `intent == 'support'`

### Agent State Management
```typescript
// Pattern: Find prompts by ID through customer lookup
const customer = this.getCustomer();
const prompt = customer.agent_config.prompts.find(p => p.id === promptId);
```

### LiveKit Integration
- Uses environment variables: `LIVEKIT_URL`, `LIVEKIT_API_KEY`, `LIVEKIT_API_SECRET`
- Token generation pattern: `AccessToken` with room grants
- Connection pattern: `room.connect(url, token)`

## Development Workflow

### Build & Run
```bash
pnpm dev          # Start development server with nodemon
```

### Dependencies
- **Runtime**: `livekit-client`, `livekit-server-sdk`, `dotenv`
- **Dev**: TypeScript with `ts-node`, `nodemon` for hot reload
- **Package Manager**: pnpm (required - see `packageManager` field)

### Module System
- Uses ES modules (`"type": "module"` in package.json)
- Import JSON with `resolveJsonModule: true` in tsconfig
- Absolute imports configured with `baseUrl: "./"` and `paths: { "*": ["src/*"] }`

## Integration Points

### Environment Configuration
Required environment variables in `.env`:
- `LIVEKIT_URL`: WebSocket URL for LiveKit server
- `LIVEKIT_API_KEY`: API key for token generation
- `LIVEKIT_API_SECRET`: Secret for JWT signing

### Data Flow
1. **AgentManager** loads customer config from JSON schema
2. **Token generation** creates LiveKit access tokens for room joining
3. **Room connection** establishes real-time communication
4. **Prompt transitions** driven by intent recognition context

### External Dependencies
- **LiveKit Cloud**: Real-time communication infrastructure
- **Customer Schema**: JSON-based configuration (currently single test customer)

## File Organization

- `src/agentManager.ts`: Core prompt management and transitions
- `src/livekitService.ts`: Room connection and LiveKit integration  
- `src/utils/token.ts`: JWT token generation for LiveKit auth
- `src/schema/agentSchema.json`: Customer agent configurations
- `src/index.ts`: Main entry point (currently empty - needs implementation)

## Development Notes

- TypeScript with strict mode enabled
- JSON imports require explicit type assertions
- LiveKit tokens are scoped to specific rooms and identities
- Prompt transitions currently support simple intent-based conditions
- Customer lookup assumes single customer per agent instance

## Common Tasks

When adding new customers: Update `agentSchema.json` with new customer config
When extending transitions: Modify condition parsing in `AgentManager.getNextPrompt()`
When adding LiveKit features: Extend `livekitService.ts` with new room capabilities
When debugging: Check environment variables and LiveKit connection logs
