import { MultiPromptAgent } from './index.js';
import { AgentManager } from './agentManager.js';
import type { AgentPrompt } from './types.js';

class AgentTester {
  private agent: MultiPromptAgent;
  private agentManager: AgentManager;

  constructor(private customerId: string) {
    this.agent = new MultiPromptAgent(customerId);
    this.agentManager = new AgentManager(customerId);
  }

  async runTest(roomName: string, identity: string): Promise<void> {
    console.log('🤖 Starting Multi-Prompt Agent Test\n');
    
    try {
      // Initialize agent
      await this.agent.initialize(roomName, identity);
      console.log('✅ Agent initialized successfully\n');

      // Test conversation flows
      await this.testConversationFlows();

      // Test schema validation
      this.testSchemaStructure();

    } catch (error) {
      console.error('❌ Test failed:', error);
    }
  }

  private async testConversationFlows() {
    console.log('🔄 Testing conversation flows...\n');

    const testScenarios = [
      { intent: 'support', description: 'Customer needs technical support' },
      { intent: 'billing', description: 'Customer has billing questions' },
      { intent: 'sales', description: 'Customer interested in products' },
      { intent: 'technical', description: 'Customer has technical issues' },
      { intent: 'escalate', description: 'Customer wants human assistance' },
      { intent: 'invalid_intent', description: 'Testing invalid intent handling' }
    ];

    for (const scenario of testScenarios) {
      console.log(`📞 Scenario: ${scenario.description}`);
      console.log(`   Intent: ${scenario.intent}`);
      
      const beforePrompt = this.agent.getCurrentPromptText();
      console.log(`   Before: "${beforePrompt}"`);
      
      this.agent.triggerIntent(scenario.intent);
      
      const afterPrompt = this.agent.getCurrentPromptText();
      console.log(`   After: "${afterPrompt}"`);
      
      const transitionOccurred = beforePrompt !== afterPrompt;
      console.log(`   Transition: ${transitionOccurred ? '✅ Success' : '⚠️ No change'}\n`);
      
      // Wait a bit between scenarios
      await new Promise(resolve => setTimeout(resolve, 1000));
    }
  }

  private testSchemaStructure(): void {
    console.log('📋 Testing schema structure...\n');

    try {
      const customer = this.agentManager.getCustomer();
      if (!customer) {
        console.error('❌ Customer not found');
        return;
      }

      console.log(`📊 Customer: ${customer.name} (ID: ${customer.id})`);
      
      const prompts = this.agentManager.getAllPrompts();
      console.log(`📝 Total prompts: ${prompts.length}`);
      
      console.log('\n🔗 Prompt flow analysis:');
      prompts.forEach((prompt: AgentPrompt) => {
        console.log(`   📌 ${prompt.id}: "${prompt.text.substring(0, 50)}..."`);
        console.log(`      Transitions: ${prompt.transitions.length}`);
        prompt.transitions.forEach(transition => {
          console.log(`         → ${transition.condition} → ${transition.next_prompt_id}`);
        });
        console.log('');
      });

      // Test initial prompt
      const initialPrompt = this.agentManager.getInitialPrompt();
      console.log(`🎯 Initial prompt: ${initialPrompt?.id || 'NOT FOUND'}`);

      // Test schema validation
      const validation = this.agentManager.validateSchema();
      console.log(`\n🔍 Schema validation: ${validation.valid ? '✅ Valid' : '❌ Invalid'}`);
      if (!validation.valid) {
        validation.errors.forEach(error => console.log(`   ❌ ${error}`));
      }

    } catch (error) {
      console.error('❌ Schema test failed:', error);
    }
  }

  async cleanup(): Promise<void> {
    console.log('🧹 Cleaning up...');
    await this.agent.disconnect();
    console.log('✅ Cleanup complete');
  }
}

// Interactive testing function
async function runInteractiveTest() {
  const customerId = process.argv[2] || 'customer_001';
  const roomName = process.argv[3] || 'test-room';
  const identity = process.argv[4] || 'test-agent';

  console.log(`🚀 Running interactive test with:`);
  console.log(`   Customer ID: ${customerId}`);
  console.log(`   Room: ${roomName}`);
  console.log(`   Identity: ${identity}\n`);

  const tester = new AgentTester(customerId);

  // Handle graceful shutdown
  process.on('SIGINT', async () => {
    console.log('\n\n⏹️ Shutting down test...');
    await tester.cleanup();
    process.exit(0);
  });

  try {
    await tester.runTest(roomName, identity);
    
    // Keep running for manual testing
    console.log('\n⌨️  Manual testing mode - try these commands:');
    console.log('   - support, billing, sales, technical, escalate');
    console.log('   - Press Ctrl+C to exit\n');

    // Keep the process alive for interactive testing
    setInterval(() => {}, 1000);

  } catch (error) {
    console.error('💥 Test suite failed:', error);
    await tester.cleanup();
    process.exit(1);
  }
}

// Multi-customer testing
async function runMultiCustomerTest() {
  console.log('🏢 Testing multiple customers...\n');

  const customers = ['customer_001', 'customer_002'];
  
  for (const customerId of customers) {
    try {
      console.log(`\n🏪 Testing ${customerId}:`);
      const tester = new AgentTester(customerId);
      await tester.runTest(`room-${customerId}`, `agent-${customerId}`);
      await tester.cleanup();
    } catch (error) {
      console.error(`❌ Failed testing ${customerId}:`, error);
    }
  }
}

// Run appropriate test based on command line arguments
if (process.argv.includes('--multi')) {
  runMultiCustomerTest();
} else {
  runInteractiveTest();
}

export { AgentTester };
