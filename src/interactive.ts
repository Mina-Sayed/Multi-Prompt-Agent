import { StandaloneMultiPromptAgent } from './standalone.js';
import * as readline from 'readline';

class InteractiveAgent {
  private agent: StandaloneMultiPromptAgent;
  private rl: readline.Interface;

  constructor(customerId: string = 'customer_001') {
    this.agent = new StandaloneMultiPromptAgent(customerId);
    this.rl = readline.createInterface({
      input: process.stdin,
      output: process.stdout
    });
  }

  async start(): Promise<void> {
    console.log('🤖 Multi-Prompt Agent Interactive Mode');
    console.log('=====================================\n');

    try {
      await this.agent.initialize();
      
      console.log('\n💡 Available intents for current prompt:');
      this.showAvailableIntents();
      
      console.log('\n📝 Type your intent or message (type "help" for commands, "quit" to exit):');
      this.startConversation();
      
    } catch (error) {
      console.error('❌ Failed to initialize agent:', error);
      process.exit(1);
    }
  }

  private startConversation(): void {
    this.rl.question('You: ', async (input) => {
      const command = input.trim().toLowerCase();

      switch (command) {
        case 'quit':
        case 'exit':
          console.log('\n👋 Goodbye!');
          this.rl.close();
          process.exit(0);
          break;

        case 'help':
          this.showHelp();
          break;

        case 'status':
          this.showStatus();
          break;

        case 'history':
          this.showHistory();
          break;

        case 'reset':
          await this.resetAgent();
          break;

        case 'intents':
          this.showAvailableIntents();
          break;

        default:
          await this.handleUserInput(input);
          break;
      }

      // Continue the conversation
      this.startConversation();
    });
  }

  private async handleUserInput(input: string): Promise<void> {
    // First try to match exact intent
    const intent = this.extractIntent(input);
    const success = this.agent.handleIntent(intent);

    if (success) {
      console.log('\n💡 Available intents for current prompt:');
      this.showAvailableIntents();
    } else {
      // Smart AI responses for any input
      const smartResponse = this.generateSmartResponse(input);
      if (smartResponse) {
        console.log(`🤖 Agent: ${smartResponse}`);
        console.log('\n💡 You can also try these specific topics:');
        this.showAvailableIntents();
      } else {
        console.log(`❌ No transition found for intent: "${intent}"`);
        console.log('💡 Try one of these available intents:');
        this.showAvailableIntents();
      }
    }
  }

  private generateSmartResponse(input: string): string | null {
    const lowerInput = input.toLowerCase();
    
    // Technical issues
    if (lowerInput.includes('wifi') || lowerInput.includes('internet') || lowerInput.includes('connection')) {
      return "I understand you're having connectivity issues. Here are some quick steps: 1) Restart your router, 2) Check if other devices can connect, 3) Forget and reconnect to the network. If the problem persists, I can connect you with our technical team.";
    }
    
    if (lowerInput.includes('call') || lowerInput.includes('phone') || lowerInput.includes('dial')) {
      return "Having trouble with calls? Try these steps: 1) Check your signal strength, 2) Restart your device, 3) Make sure you have sufficient credit/plan. If calls still don't work, our technical support can help diagnose the issue.";
    }
    
    if (lowerInput.includes('slow') || lowerInput.includes('speed') || lowerInput.includes('lag')) {
      return "Experiencing slow performance? This could be due to network congestion, device performance, or service issues. Try restarting your device and check if other services are working normally. I can help troubleshoot further if needed.";
    }
    
    // Account related
    if (lowerInput.includes('password') || lowerInput.includes('login') || lowerInput.includes('access')) {
      return "For password or login issues, you can use the 'Forgot Password' feature on our login page. If you're still having trouble accessing your account, I can guide you through the recovery process or connect you with account support.";
    }
    
    if (lowerInput.includes('bill') || lowerInput.includes('charge') || lowerInput.includes('payment') || lowerInput.includes('money')) {
      return "I can help with billing questions! Whether it's about charges, payment methods, or understanding your bill, I'm here to assist. What specific billing question do you have?";
    }
    
    // General inquiries
    if (lowerInput.includes('plan') || lowerInput.includes('package') || lowerInput.includes('service')) {
      return "I'd be happy to help you learn about our plans and services! We offer various packages for different needs. Are you looking to upgrade, change your current plan, or learn about new services?";
    }
    
    if (lowerInput.includes('cancel') || lowerInput.includes('terminate') || lowerInput.includes('stop')) {
      return "I understand you might want to make changes to your service. Before we proceed, could you tell me more about your concerns? Sometimes there might be solutions that work better for you. If you still want to proceed with cancellation, I can guide you through the process.";
    }
    
    // Greeting responses
    if (lowerInput.includes('hello') || lowerInput.includes('hi') || lowerInput.includes('hey')) {
      return "Hello there! I'm your AI assistant from TechCorp Solutions. I'm here to help with any questions about our services, technical support, billing, or general information. What can I assist you with today?";
    }
    
    if (lowerInput.includes('thanks') || lowerInput.includes('thank you')) {
      return "You're very welcome! I'm glad I could help. Is there anything else you'd like to know about our services or any other questions I can assist you with?";
    }
    
    // Questions about the company/service
    if (lowerInput.includes('what') && (lowerInput.includes('service') || lowerInput.includes('company') || lowerInput.includes('do'))) {
      return "TechCorp Solutions provides comprehensive business technology services including cloud hosting, software development, IT consulting, cybersecurity, and 24/7 technical support. We help businesses of all sizes with their technology needs. What specific service interests you?";
    }
    
    if (lowerInput.includes('how') && lowerInput.includes('contact')) {
      return "You can contact us through this chat, call our support line, or visit our website. For immediate technical issues, I can help right now or connect you with a specialist. What type of assistance do you need?";
    }
    
    // Default intelligent response for unmatched inputs
    if (input.trim().length > 3) {
      return `I understand you're asking about "${input}". While I may not have a specific answer for that exact question, I'm here to help with technical support, billing questions, service information, or connecting you with the right specialist. Could you tell me more about what you're looking for?`;
    }
    
    return null;
  }

  private extractIntent(input: string): string {
    const lowerInput = input.toLowerCase();
    
    // Common intent mappings
    const intentMappings: Record<string, string> = {
      'support': 'support',
      'help': 'support',
      'technical': 'technical',
      'tech': 'technical',
      'billing': 'billing',
      'bill': 'billing',
      'payment': 'payment',
      'pay': 'payment',
      'sales': 'sales',
      'buy': 'sales',
      'purchase': 'sales',
      'general': 'general',
      'info': 'general',
      'account': 'account',
      'escalate': 'escalate',
      'human': 'escalate',
      'agent': 'escalate',
      'subscription': 'subscription',
      'subscribe': 'subscription',
      'invoice': 'invoice',
      'enterprise': 'enterprise',
      'business': 'enterprise',
      'small_business': 'small_business',
      'small business': 'small_business',
      'demo': 'demo',
      'company': 'company',
      'services': 'services',
      'password': 'password',
      'access': 'access',
      'resolved': 'resolved',
      'fixed': 'resolved',
      'done': 'resolved',
      'no': 'no',
      'yes': 'yes',
      'order': 'order',
      'return': 'return',
      'product': 'product'
    };

    // Check for direct matches
    for (const [keyword, intent] of Object.entries(intentMappings)) {
      if (lowerInput.includes(keyword)) {
        return intent;
      }
    }

    // If no match found, try to extract the most relevant word
    const words = lowerInput.split(' ');
    for (const word of words) {
      if (intentMappings[word]) {
        return intentMappings[word];
      }
    }

    // Default to the first word if no mapping found
    return words[0] || 'unknown';
  }

  private showAvailableIntents(): void {
    const transitions = this.agent.getAvailableTransitions();
    if (transitions.length > 0) {
      transitions.forEach(t => {
        console.log(`   → "${t.intent}" (goes to: ${t.nextPromptId})`);
      });
    } else {
      console.log('   🏁 No more transitions available (end of conversation)');
    }
  }

  private showHelp(): void {
    console.log('\n📖 Available Commands:');
    console.log('   help     - Show this help message');
    console.log('   status   - Show current agent status');
    console.log('   history  - Show conversation history');
    console.log('   intents  - Show available intents');
    console.log('   reset    - Reset the conversation');
    console.log('   quit     - Exit the program');
    console.log('\n💬 Intent Examples:');
    console.log('   "support" - Get technical support');
    console.log('   "billing" - Ask about billing');
    console.log('   "sales" - Inquire about products');
    console.log('   "escalate" - Talk to a human');
  }

  private showStatus(): void {
    const state = this.agent.getState();
    console.log('\n📊 Agent Status:');
    console.log(`   Customer: ${state.customerId}`);
    console.log(`   Current Prompt: ${state.currentPromptId}`);
    console.log(`   Current Message: "${this.agent.getCurrentPromptText()}"`);
    console.log(`   History Length: ${state.conversationHistory.length} entries`);
  }

  private showHistory(): void {
    const history = this.agent.getConversationHistory();
    console.log('\n📝 Conversation History:');
    if (history.length === 0) {
      console.log('   (No conversation history)');
      return;
    }

    history.forEach((entry, index) => {
      const time = entry.timestamp.toLocaleTimeString();
      const icon = entry.type === 'agent' ? '🤖' : '👤';
      const intent = entry.intent ? ` [${entry.intent}]` : '';
      console.log(`   ${index + 1}. ${icon} [${time}]${intent} ${entry.content}`);
    });
  }

  private async resetAgent(): Promise<void> {
    console.log('\n🔄 Resetting conversation...');
    this.agent.reset();
    await this.agent.initialize();
    console.log('✅ Conversation reset successfully!');
    this.showAvailableIntents();
  }
}

// Handle graceful shutdown
process.on('SIGINT', () => {
  console.log('\n\n👋 Goodbye!');
  process.exit(0);
});

// Start the interactive agent
async function main() {
  const customerId = process.argv[2] || 'customer_001';
  const interactive = new InteractiveAgent(customerId);
  await interactive.start();
}

// Run if this file is executed directly
if (import.meta.url.endsWith(process.argv[1])) {
  main().catch(console.error);
}

export { InteractiveAgent };
