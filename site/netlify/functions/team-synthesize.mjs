// POST /api/team-synthesize  {question, framing, answers:[{agent, text}]}  →  streamed combined answer from Ada.
import { AGENTS, LIMITS, MODEL_IDS, checkSetup, checkBudget, readJson, json, systemFor, streamAnswer, effortDefault, cleanText } from "../lib/core.mjs";

const SYNTH_PROMPT = `# Task: synthesize the team's answer
You are Ada, the team lead. The experts' replies are below. Write ONE combined answer for the founder:
1. **Bottom line** in 2-3 sentences.
2. **What to do**: numbered steps with owners (expert first names).
3. **Key numbers**, keeping each expert's labels (verified / from docs / assumption). If experts disagree, say so, explain why and give your call.
4. **Open questions / what a licensed professional must confirm.**
5. Last line: "Experts consulted: <first names and titles>".
Do not invent facts the experts did not give. Keep it under 600 words.`;

export default async (req) => {
  const [body, bad] = await readJson(req);
  if (bad) return bad;
  const denied = checkSetup(req) || (await checkBudget());
  if (denied) return denied;
  const question = cleanText(body.question, LIMITS.questionChars);
  const answers = (Array.isArray(body.answers) ? body.answers : [])
    .filter((a) => AGENTS[a?.agent] && a.agent !== "orchestrator" && a.agent !== "meta-agent")
    .slice(0, LIMITS.maxTeamExperts)
    .map((a) => `<expert id="${a.agent}" name="${AGENTS[a.agent].firstName}" title="${AGENTS[a.agent].title}">\n${cleanText(a.text, LIMITS.answerChars)}\n</expert>`);
  if (!question || !answers.length) return json(400, { error: "Need the question and at least one expert answer." });

  return streamAnswer({
    model: MODEL_IDS.opus,
    system: systemFor("orchestrator", SYNTH_PROMPT),
    messages: [{
      role: "user",
      content: `Founder's question:\n${question}\n\nFraming: ${cleanText(body.framing, 600)}\n\nExpert replies:\n${answers.join("\n\n")}`,
    }],
    maxTokens: 4000,
    effort: effortDefault(),
    signal: req.signal,
  });
};

export const config = { path: "/api/team-synthesize" };
