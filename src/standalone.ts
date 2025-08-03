import { AgentManager } from './agentManager';
import type { AgentPrompt, IntentContext, AgentState, ConversationEntry } from './types';

/**
 * Standalone MultiPromptAgent for testing without LiveKit dependency
 * This version focuses on the core prompt management logic
 */
export class StandaloneMultiPromptAgent {
  private agentManager: AgentManager;
  private state: AgentState;

  constructor(customerId: string) {
    this.agentManager = new AgentManager(customerId);
    this.state = {
      customerId,
      currentPromptId: null,
      conversationHistory: []
    };
  }

  async initialize(): Promise<void> {
    try {
      // Validate schema first
      const validation = this.agentManager.validateSchema();
      if (!validation.valid) {
        throw new Error(`Schema validation failed: ${validation.errors.join(', ')}`);
      }

      // Get initial prompt
      const initialPrompt = this.agentManager.getInitialPrompt();
      if (!initialPrompt) {
        throw new Error(`No initial prompt found for customer ${this.state.customerId}`);
      }
      
      this.state.currentPromptId = initialPrompt.id;

      console.log('🤖 Initial prompt:', initialPrompt.text);

      // Add initial prompt to conversation history
      this.addToHistory('agent', initialPrompt.text, undefined, initialPrompt.id);

      console.log(`✅ Standalone agent initialized for customer ${this.state.customerId}`);

    } catch (error) {
      console.error('❌ Failed to initialize standalone agent:', error);
      throw error;
    }
  }

  handleIntent(intent: string, confidence: number = 1.0): boolean {
    if (!this.state.currentPromptId) {
      console.log('⚠️ No current prompt set');
      return false;
    }

    const context: IntentContext = { intent, confidence, timestamp: new Date() };
    const nextPrompt = this.agentManager.getNextPrompt(this.state.currentPromptId, context);
    
    if (nextPrompt) {
      const previousPromptId = this.state.currentPromptId;
      this.state.currentPromptId = nextPrompt.id;
      
      console.log(`🔄 Transitioning from '${previousPromptId}' to '${nextPrompt.id}'`);
      console.log(`💬 Agent response: "${nextPrompt.text}"`);
      
      this.addToHistory('agent', nextPrompt.text, intent, nextPrompt.id);
      return true;
    } else {
      console.log(`⚠️ No transition found for intent: ${intent}`);
      return false;
    }
  }

  private getCurrentPrompt(): AgentPrompt | undefined {
    if (!this.state.currentPromptId) return undefined;
    return this.agentManager.getPromptById(this.state.currentPromptId);
  }

  private addToHistory(type: 'user' | 'agent', content: string, intent?: string, promptId?: string): void {
    const entry: ConversationEntry = {
      timestamp: new Date(),
      type,
      content,
      intent,
      promptId
    };
    
    this.state.conversationHistory.push(entry);
    
    // Keep only last 50 entries to prevent memory issues
    if (this.state.conversationHistory.length > 50) {
      this.state.conversationHistory = this.state.conversationHistory.slice(-50);
    }
  }

  // Public API methods
  getCurrentPromptText(): string | null {
    const prompt = this.getCurrentPrompt();
    return prompt ? prompt.text : null;
  }

  getCurrentPromptId(): string | null {
    return this.state.currentPromptId;
  }

  getState(): Readonly<AgentState> {
    return { ...this.state };
  }

  getConversationHistory(): Readonly<ConversationEntry[]> {
    return [...this.state.conversationHistory];
  }

  getAllAvailablePrompts(): AgentPrompt[] {
    return this.agentManager.getAllPrompts();
  }

  getAvailableTransitions(): { intent: string; nextPromptId: string; condition: string }[] {
    const currentPrompt = this.getCurrentPrompt();
    if (!currentPrompt) return [];

    return currentPrompt.transitions.map(t => ({
      intent: this.extractIntentFromCondition(t.condition),
      nextPromptId: t.next_prompt_id,
      condition: t.condition
    }));
  }

  private extractIntentFromCondition(condition: string): string {
    const match = condition.match(/intent == '([^']+)'/);
    return match ? match[1] : 'unknown';
  }

  validateConfiguration(): { valid: boolean; errors: string[] } {
    return this.agentManager.validateSchema();
  }

  reset(): void {
    this.state.currentPromptId = null;
    this.state.conversationHistory = [];
  }

  // Simulate a complete conversation flow
  async simulateConversation(intents: string[]): Promise<void> {
    console.log('\n🎭 Starting conversation simulation...\n');
    
    for (let i = 0; i < intents.length; i++) {
      const intent = intents[i];
      console.log(`👤 User intent ${i + 1}: "${intent}"`);
      
      const transitioned = this.handleIntent(intent);
      if (!transitioned) {
        console.log('❌ Conversation flow stopped - no valid transition');
        break;
      }
      
      // Show available next steps
      const availableTransitions = this.getAvailableTransitions();
      if (availableTransitions.length > 0) {
        console.log('   🔗 Available transitions:');
        availableTransitions.forEach(t => {
          console.log(`      → "${t.intent}" → ${t.nextPromptId}`);
        });
      } else {
        console.log('   🏁 End of conversation flow (no transitions available)');
      }
      
      console.log('');
      
      // Small delay for readability
      await new Promise(resolve => setTimeout(resolve, 500));
    }
    
    console.log('✨ Conversation simulation completed!\n');
  }
}

// Example usage for testing
async function runStandaloneExample(): Promise<void> {
  console.log('🚀 Standalone Multi-Prompt Agent Example (No LiveKit)\n');

  const agent = new StandaloneMultiPromptAgent('customer_001');

  try {
    await agent.initialize();
    
    // Show initial state
    console.log('\n📊 Initial State:');
    console.log(`   Current Prompt: ${agent.getCurrentPromptId()}`);
    console.log(`   Available Transitions: ${agent.getAvailableTransitions().map(t => t.intent).join(', ')}\n`);

    // Simulate realistic conversation flows
    console.log('📋 Testing multiple conversation paths:\n');

    // Test 1: Support flow
    console.log('=== Test 1: Support Flow ===');
    await agent.simulateConversation(['support', 'technical', 'escalate']);
    
    // Reset for next test
    agent.reset();
    await agent.initialize();

    // Test 2: Sales flow
    console.log('\n=== Test 2: Sales Flow ===');
    await agent.simulateConversation(['sales', 'enterprise']);
    
    // Reset for next test
    agent.reset();
    await agent.initialize();

    // Test 3: Complex flow
    console.log('\n=== Test 3: Complex Flow ===');
    await agent.simulateConversation(['billing', 'payment']);

    // Show final conversation history
    console.log('📝 Final Conversation History:');
    const history = agent.getConversationHistory();
    history.forEach((entry, index) => {
      const time = entry.timestamp.toLocaleTimeString();
      console.log(`   ${index + 1}. [${time}] ${entry.type}: ${entry.content.substring(0, 60)}...`);
    });

  } catch (error) {
    console.error('❌ Error:', error);
  }
}

// Handle Ctrl+C gracefully
process.on('SIGINT', () => {
  console.log('\n👋 Goodbye!');
  process.exit(0);
});

// Run the standalone example
if (import.meta.url.endsWith(process.argv[1])) {
  runStandaloneExample().catch(console.error);
}
