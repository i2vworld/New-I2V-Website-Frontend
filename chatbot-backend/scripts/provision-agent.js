import { createReadStream, readFileSync, readdirSync } from "node:fs";
import { fileURLToPath } from "node:url";
import path from "node:path";
import { DefaultAzureCredential } from "@azure/identity";
import { AIProjectClient } from "@azure/ai-projects";

const root = fileURLToPath(new URL("../", import.meta.url));
const knowledgeDirectory = path.join(root, "knowledge");
const endpoint = process.env.FOUNDRY_PROJECT_ENDPOINT;
const model = process.env.FOUNDRY_MODEL || "gpt-4.1-mini";
const agentName = process.env.FOUNDRY_AGENT_NAME || "i2v-website-assistant";
const maxResults = Number(process.env.FOUNDRY_MAX_RESULTS || 3);
const existingVectorStoreId = process.env.FOUNDRY_VECTOR_STORE_ID;

if (!endpoint) {
  throw new Error("Set FOUNDRY_PROJECT_ENDPOINT before running this script.");
}

const project = new AIProjectClient(endpoint, new DefaultAzureCredential());
const openai = project.getOpenAIClient();
const files = readdirSync(knowledgeDirectory)
  .filter((name) => name.endsWith(".md"))
  .sort();

if (!files.length) {
  throw new Error(`No Markdown knowledge files found in ${knowledgeDirectory}`);
}

const ownsVectorStore = !existingVectorStoreId;
const vectorStore = existingVectorStoreId
  ? { id: existingVectorStoreId }
  : await openai.vectorStores.create({ name: `i2v-website-knowledge-${Date.now()}` });

try {
  if (ownsVectorStore) {
    console.log(`Creating a Foundry vector store for ${files.length} approved content files…`);
    for (const filename of files) {
      console.log(`Uploading ${filename}…`);
      // Small chunks keep each File Search hit cheap (~350 tokens vs ~800 default).
      const uploaded = await openai.files.create({
        file: createReadStream(path.join(knowledgeDirectory, filename)),
        purpose: "assistants",
      });
      const attached = await openai.vectorStores.files.createAndPoll(vectorStore.id, {
        file_id: uploaded.id,
        chunking_strategy: {
          type: "static",
          static: { max_chunk_size_tokens: 400, chunk_overlap_tokens: 80 },
        },
      });
      if (attached.status !== "completed") {
        throw new Error(`${filename} failed to index: ${attached.last_error?.message || attached.status}`);
      }
    }
  } else {
    console.log(`Reusing Foundry vector store ${vectorStore.id}…`);
  }

  const instructions = readFileSync(path.join(root, "agent", "instructions.md"), "utf8");
  console.log(`Creating agent version using model deployment ${model}…`);
  const agent = await project.agents.createVersion(agentName, {
    kind: "prompt",
    model,
    temperature: 0.2,
    instructions,
    tools: [
      {
        type: "file_search",
        vector_store_ids: [vectorStore.id],
        max_num_results: maxResults,
      },
    ],
  });

  console.log(JSON.stringify({
    agentName: agent.name,
    agentVersion: agent.version,
    vectorStoreId: vectorStore.id,
    model,
    projectEndpoint: endpoint,
  }, null, 2));
  console.log("Set FOUNDRY_AGENT_NAME and FOUNDRY_AGENT_VERSION on the API host.");
} catch (error) {
  if (ownsVectorStore) {
    console.error("Agent setup failed; removing the unused vector store.");
    await openai.vectorStores.delete(vectorStore.id).catch(() => undefined);
  }
  throw error;
}
