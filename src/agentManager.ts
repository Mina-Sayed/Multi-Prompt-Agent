import promptsSchema from './schema/agentSchema.json';
import type { AgentPrompt, Customer, IntentContext, AgentSchema } from './types.js';

export class AgentManager {
  private schema: AgentSchema;

  constructor(private customerId: string) {
    this.schema = promptsSchema as AgentSchema;
  }

  getInitialPrompt(): AgentPrompt | undefined {
    const customer = this.getCustomer();
    return customer?.agent_config.prompts.find(p => p.id === customer.agent_config.initial_prompt_id);
  }

  getNextPrompt(currentPromptId: string, context: IntentContext): AgentPrompt | null {
    const customer = this.getCustomer();
    if (!customer) return null;

    const currentPrompt = customer.agent_config.prompts.find(p => p.id === currentPromptId);
    if (!currentPrompt) return null;

    for (const transition of currentPrompt.transitions) {
      if (this.evaluateCondition(transition.condition, context)) {
        const nextPrompt = customer.agent_config.prompts.find(p => p.id === transition.next_prompt_id);
        return nextPrompt || null;
      }
    }

    return null;
  }

  getCustomer(): Customer | undefined {
    return this.schema.customers.find(c => c.id === this.customerId);
  }

  getAllPrompts(): AgentPrompt[] {
    const customer = this.getCustomer();
    return customer?.agent_config.prompts || [];
  }

  getPromptById(promptId: string): AgentPrompt | undefined {
    const customer = this.getCustomer();
    return customer?.agent_config.prompts.find(p => p.id === promptId);
  }

  private evaluateCondition(condition: string, context: IntentContext): boolean {
    // Simple intent matching for now
    if (condition.includes("intent == '")) {
      const intentMatch = condition.match(/intent == '([^']+)'/);
      if (intentMatch) {
        return context.intent === intentMatch[1];
      }
    }

    // Can be extended for more complex conditions
    return false;
  }

  validateSchema(): { valid: boolean; errors: string[] } {
    const errors: string[] = [];
    const customer = this.getCustomer();

    if (!customer) {
      errors.push(`Customer with ID '${this.customerId}' not found`);
      return { valid: false, errors };
    }

    // Validate initial prompt exists
    const initialPrompt = this.getInitialPrompt();
    if (!initialPrompt) {
      errors.push(`Initial prompt '${customer.agent_config.initial_prompt_id}' not found`);
    }

    // Validate all transition targets exist
    for (const prompt of customer.agent_config.prompts) {
      for (const transition of prompt.transitions) {
        const targetPrompt = this.getPromptById(transition.next_prompt_id);
        if (!targetPrompt) {
          errors.push(`Transition target '${transition.next_prompt_id}' from prompt '${prompt.id}' not found`);
        }
      }
    }

    return { valid: errors.length === 0, errors };
  }
}
