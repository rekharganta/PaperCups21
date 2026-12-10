// POST /api/ask  {agent, question, context?}  →  streamed answer from one expert.
// Also used by the "whole team" mode for each expert's part (context = the team lead's brief).
import { AGENTS, LIMITS, checkSetup, checkBudget, readJson, json, systemFor, streamAnswer, modelFor, effortDefault, cleanText } from "../lib/core.mjs";

export default async (req) => {
  const [body, bad] = await readJson(req);
  if (bad) return bad;
  const denied = checkSetup(req) || (await checkBudget());
  if (denied) return denied;

  const agentId = String(body.agent || "");
  if (!AGENTS[agentId] || agentId === "orchestrator" || agentId === "meta-agent") {
    return json(400, { error: "Unknown expert." });
  }
  const question = cleanText(body.question, LIMITS.questionChars);
  if (!question) return json(400, { error: "Type a question first." });
  const brief = cleanText(body.context, 2000);

  const content = brief
    ? `Question from the founder:\n${question}\n\nYour part, from Ada (team lead):\n${brief}\n\nAnswer only your part, in the expert reply format. Other experts cover the rest.`
    : question;

  return streamAnswer({
    model: modelFor(agentId),
    system: systemFor(agentId),
    messages: [{ role: "user", content }],
    maxTokens: brief ? 3000 : 4000,
    effort: brief ? "low" : effortDefault(),
    signal: req.signal,
  });
};

export const config = { path: "/api/ask" };
