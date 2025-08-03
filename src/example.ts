import { MultiPromptAgent } from './index.js';

/**
 * Simple example of running the Multi-Prompt Agent
 * This demonstrates the basic usage without the full test suite
 */
async function runExample() {
  console.log('🚀 Multi-Prompt Agent Example\n');

  // Create agent for TechCorp Solutions (customer_001)
  const agent = new MultiPromptAgent('customer_001');

  try {
    // Initialize agent and join LiveKit room
    await agent.initialize('demo-room', 'demo-agent');
    
    console.log('✅ Agent connected and ready!\n');
    console.log('📱 Current prompt:', agent.getCurrentPromptText());

    // Simulate a customer conversation flow
    console.log('\n🎭 Simulating customer conversation...\n');

    // Customer asks for support
    console.log('👤 Customer: "I need help with my account"');
    agent.triggerIntent('support');
    await delay(1000);
    console.log('🤖 Agent:', agent.getCurrentPromptText());

    // Customer mentions technical issue
    console.log('\n👤 Customer: "I have a technical problem"');
    agent.triggerIntent('technical');
    await delay(1000);
    console.log('🤖 Agent:', agent.getCurrentPromptText());

    // Customer wants to escalate
    console.log('\n👤 Customer: "I need to speak with someone"');
    agent.triggerIntent('escalate');
    await delay(1000);
    console.log('🤖 Agent:', agent.getCurrentPromptText());

    console.log('\n✨ Conversation flow completed!');

  } catch (error) {
    console.error('❌ Error:', error);
  } finally {
    // Clean up
    await agent.disconnect();
    console.log('\n🧹 Agent disconnected');
  }
}

function delay(ms: number): Promise<void> {
  return new Promise(resolve => setTimeout(resolve, ms));
}

// Handle Ctrl+C gracefully
process.on('SIGINT', () => {
  console.log('\n👋 Goodbye!');
  process.exit(0);
});

// Run the example
runExample().catch(console.error);
