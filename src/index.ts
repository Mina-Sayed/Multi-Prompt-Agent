import { AgentManager } from './agentManager';
import { joinRoom, LiveKitAgentService } from './livekitService';
import type { AgentPrompt, IntentContext, AgentState, ConversationEntry } from './types';
import dotenv from 'dotenv';

dotenv.config();

export class MultiPromptAgent {
  private agentManager: AgentManager;
  private livekitService: LiveKitAgentService;
  private state: AgentState;
  private roomConnection: { roomName: string; identity: string; token: string } | null = null;

  constructor(customerId: string) {
    this.agentManager = new AgentManager(customerId);
    this.livekitService = new LiveKitAgentService();
    this.state = {
      customerId,
      currentPromptId: null,
      conversationHistory: []
    };
  }

  async initialize(roomName: string, identity: string): Promise<void> {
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
      this.state.roomName = roomName;
      this.state.identity = identity;

      console.log('🤖 Initial prompt:', initialPrompt.text);

      // Connect to LiveKit room (server-side)
      this.roomConnection = await joinRoom(identity, roomName);
      console.log(`🔗 Agent connected to LiveKit room: ${roomName}`);

      // Add initial prompt to conversation history
      this.addToHistory('agent', initialPrompt.text, undefined, initialPrompt.id);

      // Send initial message to room
      await this.sendMessage(initialPrompt.text);

      console.log(`✅ Agent initialized for customer ${this.state.customerId}`);

      // Start simulating conversation for demo
      this.startConversationSimulation();

    } catch (error) {
      console.error('❌ Failed to initialize agent:', error);
      throw error;
    }
  }

  private startConversationSimulation(): void {
    // Simulate conversation flow for demonstration
    setTimeout(() => {
      console.log('🎭 Starting conversation simulation...');
      this.simulateSmartIntentDetection();
    }, 3000);
  }

  private async simulateSmartIntentDetection(): Promise<void> {
    // Get current prompt and available transitions
    const currentPrompt = this.getCurrentPrompt();
    if (!currentPrompt || currentPrompt.transitions.length === 0) {
      console.log('🏁 No more transitions available - conversation complete');
      return;
    }

    // Extract valid intents from current prompt transitions
    const validIntents = currentPrompt.transitions.map(t => {
      const match = t.condition.match(/intent == '([^']+)'/);
      return match ? match[1] : null;
    }).filter((intent): intent is string => intent !== null);

    if (validIntents.length === 0) {
      console.log('🏁 No valid intents found - conversation complete');
      return;
    }

    // Pick a random valid intent for this prompt
    const randomIntent = validIntents[Math.floor(Math.random() * validIntents.length)];
    const confidence = Math.random() * 0.3 + 0.7; // 0.7 to 1.0
    
    console.log(`🧠 Detected intent: ${randomIntent} (confidence: ${confidence.toFixed(2)})`);
    await this.handleIntent(randomIntent, confidence);

    // Continue simulation after a delay
    setTimeout(() => {
      this.simulateSmartIntentDetection();
    }, 4000);
  }

  private async handleIntent(intent: string, confidence: number = 1.0): Promise<void> {
    if (!this.state.currentPromptId) return;

    const context: IntentContext = { intent, confidence, timestamp: new Date() };
    const nextPrompt = this.agentManager.getNextPrompt(this.state.currentPromptId, context);
    
    if (nextPrompt) {
      const previousPromptId = this.state.currentPromptId;
      this.state.currentPromptId = nextPrompt.id;
      
      console.log(`🔄 Transitioning from '${previousPromptId}' to '${nextPrompt.id}'`);
      console.log(`💬 Agent response: "${nextPrompt.text}"`);
      
      this.addToHistory('agent', nextPrompt.text, intent, nextPrompt.id);
      await this.sendMessage(nextPrompt.text);
    } else {
      console.log(`⚠️ No transition found for intent: ${intent}`);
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

  private async sendMessage(message: string): Promise<void> {
    if (this.roomConnection) {
      try {
        const data = {
          type: 'agent_message',
          content: message,
          timestamp: new Date().toISOString(),
          promptId: this.state.currentPromptId,
          customerId: this.state.customerId
        };

        await this.livekitService.sendDataToRoom(this.roomConnection.roomName, data);
        console.log(`📤 Message sent to room: "${message.substring(0, 50)}..."`);
        
      } catch (error) {
        console.error('❌ Failed to send message:', error);
      }
    }
  }

  // Public API methods
  async disconnect(): Promise<void> {
    if (this.roomConnection) {
      try {
        await this.livekitService.deleteRoom(this.roomConnection.roomName);
      } catch (error) {
        // Room deletion might fail, that's ok
      }
      this.roomConnection = null;
    }
    console.log('🔌 Agent disconnected');
  }

  async triggerIntent(intent: string, confidence: number = 1.0): Promise<void> {
    await this.handleIntent(intent, confidence);
  }

  getCurrentPromptText(): string | null {
    const prompt = this.getCurrentPrompt();
    return prompt ? prompt.text : null;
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

  validateConfiguration(): { valid: boolean; errors: string[] } {
    return this.agentManager.validateSchema();
  }
}

// Example usage - only run if this file is executed directly
async function main() {
  try {
    const agent = new MultiPromptAgent('customer_001');
    await agent.initialize('test-room', 'agent-bot');

    // Keep the process running
    process.on('SIGINT', async () => {
      console.log('\nShutting down agent...');
      await agent.disconnect();
      process.exit(0);
    });

    // Simulate some interactions for testing
    setTimeout(() => agent.triggerIntent('support'), 5000);
    setTimeout(() => agent.triggerIntent('billing'), 10000);

  } catch (error) {
    console.error('Error running agent:', error);
    process.exit(1);
  }
}

// Run if this file is executed directly
const currentUrl = new URL(import.meta.url);
const scriptPath = process.argv[1];
if (currentUrl.pathname === scriptPath) {
  main();
}