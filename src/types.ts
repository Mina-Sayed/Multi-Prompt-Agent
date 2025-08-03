// Type definitions for the Multi-Prompt Agent System

export interface AgentPrompt {
  id: string;
  text: string;
  transitions: PromptTransition[];
}

export interface PromptTransition {
  condition: string;
  next_prompt_id: string;
}

export interface AgentConfig {
  initial_prompt_id: string;
  prompts: AgentPrompt[];
}

export interface Customer {
  id: string;
  name: string;
  agent_config: AgentConfig;
}

export interface AgentSchema {
  customers: Customer[];
}

export interface IntentContext {
  intent: string;
  // Additional context can be added here
  confidence?: number;
  entities?: Record<string, any>;
  timestamp?: Date;
}

export interface AgentState {
  customerId: string;
  currentPromptId: string | null;
  conversationHistory: ConversationEntry[];
  roomName?: string;
  identity?: string;
}

export interface ConversationEntry {
  timestamp: Date;
  type: 'user' | 'agent';
  content: string;
  intent?: string;
  promptId?: string;
}

export interface AgentEvents {
  promptChanged: (oldPrompt: string | null, newPrompt: string | null) => void;
  intentDetected: (intent: string, confidence?: number) => void;
  userJoined: (identity: string) => void;
  userLeft: (identity: string) => void;
  messageReceived: (content: string, from: string) => void;
  error: (error: Error) => void;
}
