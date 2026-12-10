// POST /api/team-plan  {question}  →  {framing, experts:[{agent, firstName, title, focus}]}
// Ada (the orchestrator) decides which 2–5 experts to bring in and what each should cover.
import { AGENTS, LIMITS, MODEL_IDS, checkSetup, checkBudget, readJson, json, systemFor, createMessage, cleanText } from "../lib/core.mjs";

const EXPERT_IDS = Object.keys(AGENTS).filter((id) => id !== "orchestrator" && id !== "meta-agent");
const ROSTER = EXPERT_IDS.map((id) => `- ${id}: ${AGENTS[id].firstName}, ${AGENTS[id].title}. ${AGENTS[id].description.replace(/^[^-]+ - /, "")}`).join("\n");

const PLAN_PROMPT = `# Task: plan the team
You are Ada, the team lead. Read the founder's question and choose the 2 to ${LIMITS.maxTeamExperts} experts who should answer it (fewer is better when that is enough).
Always include financial-modeler when money, price, cost, volume or headcount changes; always include sustainability-claims-counsel when an environmental claim is involved.
For each expert, write a one or two sentence "focus" telling them exactly which part to answer.
Also write a one-sentence "framing" of what the founder really needs to decide.

## Experts you can choose from
${ROSTER}`;

const SCHEMA = {
  type: "json_schema",
  schema: {
    type: "object",
    additionalProperties: false,
    required: ["framing", "experts"],
    properties: {
      framing: { type: "string" },
      experts: {
        type: "array",
        items: {
          type: "object",
          additionalProperties: false,
          required: ["agent", "focus"],
          properties: { agent: { type: "string", enum: EXPERT_IDS }, focus: { type: "string" } },
        },
      },
    },
  },
};

export default async (req) => {
  const [body, bad] = await readJson(req);
  if (bad) return bad;
  const denied = checkSetup(req) || (await checkBudget());
  if (denied) return denied;
  const question = cleanText(body.question, LIMITS.questionChars);
  if (!question) return json(400, { error: "Type a question first." });

  try {
    const { msg } = await createMessage({
      model: MODEL_IDS.opus,
      system: systemFor("orchestrator", PLAN_PROMPT),
      messages: [{ role: "user", content: question }],
      maxTokens: 4000,
      effort: "low",
      format: SCHEMA,
      signal: req.signal,
    });
    if (msg.stop_reason === "refusal") return json(422, { error: "The team lead declined this question." });
    const text = msg.content.find((b) => b.type === "text")?.text ?? "{}";
    const plan = JSON.parse(text);
    const seen = new Set();
    const experts = (plan.experts || [])
      .filter((e) => EXPERT_IDS.includes(e.agent) && !seen.has(e.agent) && seen.add(e.agent))
      .slice(0, LIMITS.maxTeamExperts)
      .map((e) => ({ agent: e.agent, firstName: AGENTS[e.agent].firstName, title: AGENTS[e.agent].title, focus: cleanText(e.focus, 600) }));
    if (!experts.length) return json(502, { error: "The team lead could not pick experts. Try rephrasing." });
    return json(200, { framing: cleanText(plan.framing, 600), experts });
  } catch (e) {
    if (req.signal?.aborted) return json(499, { error: "Stopped." });
    console.error("team plan failed", e);
    return json(502, { error: e?.status === 429 ? "Claude is rate-limited right now. Try again in a minute." : "The team lead could not plan this question." });
  }
};

export const config = { path: "/api/team-plan" };
