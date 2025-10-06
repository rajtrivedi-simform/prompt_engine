import "dotenv/config";
import { ChatMistralAI } from "@langchain/mistralai";
import { HumanMessage, SystemMessage } from "@langchain/core/schema";

const llm = new ChatMistralAI({
  apiKey: process.env.MISTRAL_API_KEY,
  model: "mistral-small",
  temperature: 0.7,
});

export const promptEngine = async (userQuery, userClarifications = "") => {
  if (!userQuery || userQuery.length === 0) {
    throw new Error("Query is required to start the engine!");
  }

  const clarifierResponse = await clarifyQuery(userQuery.trim());

  let refinedPrompt;
  if (
    !clarifierResponse.toLowerCase().includes("no clarification needed") &&
    userClarifications.length === 0
  ) {
    throw new Error("User clarifications are required but not provided.");
  } else {
    refinedPrompt = await promptRefiner(
      userQuery.trim(),
      clarifierResponse,
      userClarifications.trim()
    );
  }

  const validated = await validateQuery(refinedPrompt);

  if (validated.issues !== undefined) {
    throw new Error("Validation failed: " + validated.issues);
  }

  return refinedPrompt;
};

const clarifyQuery = async (prompt) => {
  const messages = [
    new SystemMessage(
      "You are a Senior Level Prompt Engineer, Your Task here is to check users prompt for any ambiguities and incompleteness. If you find any ambiguities generate 3-4 questions to clear that."
    ),
    new HumanMessage(`User prompt: "${prompt}"`),
    new HumanMessage(
      "If this prompt is ambiguous or lacks necessary detail, generate clarifying questions. Otherwise respond 'No clarification needed.'"
    ),
  ];

  const response = await llm.invoke(messages);

  return response.content;
};

const promptRefiner = async (
  originalResponse,
  clarifierResponse,
  userClarification
) => {
  const messages = [
    new SystemMessage(
      "You are a experienced prompt refiner: your work is to refine prompt and make them clear, detailed and ready to use based on clarification"
    ),
    new HumanMessage(`User Prompt: ${originalResponse}`),
    new HumanMessage(`Clarifier Response: ${clarifierResponse}`),
    new HumanMessage(`User's Clarifications: ${userClarification}`),
    new HumanMessage(
      "Your task here is to produce a new and refined version of the original prompt in context with clarifier's response and user's clarification"
    ),
  ];

  const response = await llm.invoke(messages);

  return response.content;
};

const validateQuery = async (refinedPrompt) => {
  const messages = [
    new SystemMessage(
      "You are a validator for refined user prompts. Check for clarity, appropriateness, length, and whether it's ready for final use."
    ),
    new HumanMessage(`Refined prompt: "${refinedPrompt}"`),
    new HumanMessage(
      "If the prompt is valid, respond 'Valid'. Otherwise list specific issues."
    ),
  ];

  const response = await llm.invoke(messages);
  const content = response.content;

  const isValid = content.trim().toLowerCase().startsWith("valid");
  return {
    valid: isValid,
    issues: isValid ? undefined : content,
  };
};
