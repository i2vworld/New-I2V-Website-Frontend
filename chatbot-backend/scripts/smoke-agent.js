import { DefaultAzureCredential } from "@azure/identity";
import { AIProjectClient } from "@azure/ai-projects";
import { readFileSync } from "node:fs";

const endpoint = process.env.FOUNDRY_PROJECT_ENDPOINT;
const agentName = process.env.FOUNDRY_AGENT_NAME || "i2v-website-assistant";
const agentVersion = process.env.FOUNDRY_AGENT_VERSION;

if (!endpoint) {
  throw new Error("Set FOUNDRY_PROJECT_ENDPOINT before running this script.");
}

const project = new AIProjectClient(endpoint, new DefaultAzureCredential());
const openai = project.getOpenAIClient();
const checks = JSON.parse(
  readFileSync(new URL("../tests/agent-acceptance.json", import.meta.url), "utf8"),
);
const hasStartAndLimit = process.argv.length > 3;
const startIndex = hasStartAndLimit ? Math.max(0, Number(process.argv[2]) - 1) : 0;
const requestedLimit = Number(hasStartAndLimit
  ? process.argv[3]
  : process.argv[2] || Math.min(2, checks.length));
const selectedChecks = checks.slice(
  startIndex,
  startIndex + Math.max(1, Math.min(requestedLimit, checks.length - startIndex)),
);
let failedChecks = 0;
let attemptedChecks = 0;

for (const check of selectedChecks) {
  attemptedChecks += 1;
  try {
    const response = await openai.responses.create(
      { input: check.question, max_output_tokens: 450 },
      {
        body: {
          agent_reference: {
            name: agentName,
            type: "agent_reference",
            ...(agentVersion ? { version: agentVersion } : {}),
          },
        },
      },
    );
    const answer = response.output_text || "";
    const normalized = answer.toLowerCase();
    const failures = [
      ...(check.mustContainAll || [])
        .filter((text) => !normalized.includes(text.toLowerCase()))
        .map((text) => `missing "${text}"`),
      ...(check.mustContainAny?.length && !check.mustContainAny.some((text) => normalized.includes(text.toLowerCase()))
        ? [`missing any of: ${check.mustContainAny.join(", ")}`]
        : []),
      ...(check.mustContainGroups || [])
        .filter((group) => !group.some((text) => normalized.includes(text.toLowerCase())))
        .map((group) => `missing all group alternatives: ${group.join(", ")}`),
      ...(check.mustNotContain || [])
        .filter((text) => normalized.includes(text.toLowerCase()))
        .map((text) => `contains forbidden "${text}"`),
    ];

    if (failures.length) failedChecks += 1;
    console.log(`\n[${failures.length ? "REVIEW" : "PASS"}] ${check.name}`);
    console.log(`Q: ${check.question}`);
    console.log(`A: ${answer || "(no text response)"}`);
    if (failures.length) console.log(`Checks: ${failures.join("; ")}`);
  } catch (error) {
    failedChecks += 1;
    console.error(`\n[ERROR] ${check.name}: ${error.message}`);
    if (error.status === 429) {
      console.error("Stopping the run because the model deployment is rate limited.");
      break;
    }
  }
}

console.log(`\nAcceptance summary: ${attemptedChecks - failedChecks}/${attemptedChecks} checks passed.`);
if (attemptedChecks < selectedChecks.length) {
  console.log(`${selectedChecks.length - attemptedChecks} checks were not run.`);
}
if (failedChecks) process.exitCode = 1;
