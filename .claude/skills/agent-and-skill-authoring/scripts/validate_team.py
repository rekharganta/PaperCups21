#!/usr/bin/env python3
"""Validate the project's agent team: frontmatter, skill wiring, orchestrator routing, roster and team size."""
import os, re, sys

ROOT = os.environ.get("CLAUDE_PROJECT_DIR") or os.path.abspath(os.path.join(os.path.dirname(__file__), "../../../.."))
AG, SK = os.path.join(ROOT, ".claude/agents"), os.path.join(ROOT, ".claude/skills")
COLORS = {"red", "blue", "green", "yellow", "purple", "orange", "pink", "cyan"}
errors, warns = [], []

def frontmatter(path):
    text = open(path, encoding="utf-8").read()
    if not text.startswith("---\n"):
        errors.append(f"{path}: frontmatter must start on line 1"); return {}, text
    end = text.find("\n---", 4)
    if end < 0:
        errors.append(f"{path}: unterminated frontmatter"); return {}, text
    fm, key = {}, None
    for line in text[4:end].splitlines():
        if not line.strip() or line.lstrip().startswith("#"): continue
        m = re.match(r"^([A-Za-z_-]+):\s*(.*)$", line)
        if m:
            key, val = m.group(1), m.group(2).split(" #")[0].strip()
            fm[key] = val if val else []
        elif line.strip().startswith("- ") and key and isinstance(fm.get(key), list):
            fm[key].append(line.strip()[2:].strip())
    return fm, text[end + 4:]

skills = {}
for d in sorted(os.listdir(SK)):
    p = os.path.join(SK, d, "SKILL.md")
    if not os.path.isfile(p):
        errors.append(f"skill folder {d} has no SKILL.md"); continue
    fm, body = frontmatter(p)
    skills[d] = fm
    if fm.get("name") and fm["name"] != d: errors.append(f"skill {d}: name '{fm['name']}' != folder")
    if not fm.get("description"): errors.append(f"skill {d}: missing description")
    elif len(fm["description"]) > 1536: errors.append(f"skill {d}: description > 1536 chars")
    n = body.count("\n")
    if n > 500: errors.append(f"skill {d}: SKILL.md body {n} lines (> 500)")
    if fm.get("context") == "fork" and fm.get("agent") and not (
        os.path.isfile(os.path.join(AG, fm["agent"] + ".md")) or fm["agent"] in {"Explore", "Plan", "general-purpose"}):
        errors.append(f"skill {d}: fork agent '{fm['agent']}' not found")

agents, used = {}, set()
for f in sorted(os.listdir(AG)):
    if not f.endswith(".md"): continue
    p = os.path.join(AG, f)
    fm, body = frontmatter(p)
    name = fm.get("name")
    if not name or not fm.get("description"):
        errors.append(f"agent {f}: needs name and description"); continue
    if ":" in name or name.startswith("-"): errors.append(f"agent {name}: invalid name")
    if name in agents: errors.append(f"agent {name}: duplicate name")
    agents[name] = fm
    if fm.get("color") and fm["color"] not in COLORS: errors.append(f"agent {name}: bad color {fm['color']}")
    for s in fm.get("skills") or []:
        used.add(s)
        if s not in skills: errors.append(f"agent {name}: preloads missing skill '{s}'")
        elif str(skills[s].get("disable-model-invocation", "")).lower() in {"true", "yes", "on", "1"}:
            errors.append(f"agent {name}: skill '{s}' has disable-model-invocation and cannot be preloaded")
    if not body.strip(): errors.append(f"agent {name}: empty system prompt")
    if fm.get("model") not in {"opus", "sonnet", "haiku", "fable", "inherit"} and not str(fm.get("model", "")).startswith("claude-"):
        errors.append(f"agent {name}: model must be set explicitly (got {fm.get('model')!r})")
    if "## Persona" not in body: errors.append(f"agent {name}: missing ## Persona section")
    if f"knowledge/{name}/" not in body: errors.append(f"agent {name}: does not reference knowledge/{name}/")
    if not os.path.isfile(os.path.join(ROOT, "knowledge", name, "README.md")):
        errors.append(f"agent {name}: missing knowledge/{name}/README.md")

experts = [a for a in agents if a not in {"orchestrator", "meta-agent"}]
for a in experts:
    if "Agent" in re.split(r"[,\s()]+", agents[a].get("tools", "") if isinstance(agents[a].get("tools"), str) else ""):
        warns.append(f"expert {a} has the Agent tool (only the orchestrator should)")
for required in ("orchestrator", "meta-agent"):
    if required not in agents: errors.append(f"missing {required} agent")
if "orchestrator" in agents:
    tools = agents["orchestrator"].get("tools", "")
    m = re.search(r"Agent\(([^)]*)\)", tools if isinstance(tools, str) else "")
    listed = {x.strip() for x in m.group(1).split(",")} if m else set()
    for a in experts:
        if a not in listed: errors.append(f"orchestrator Agent(...) list misses '{a}'")
    for a in listed - set(experts): errors.append(f"orchestrator lists unknown agent '{a}'")
routing = open(os.path.join(SK, "team-orchestration/SKILL.md")).read() if "team-orchestration" in skills else ""
roster_p = os.path.join(ROOT, "docs/expert-roster.md")
roster = open(roster_p).read() if os.path.isfile(roster_p) else ""
if not roster: errors.append("docs/expert-roster.md missing")
for a in experts:
    if f"`{a}`" not in routing: errors.append(f"routing table in team-orchestration misses '{a}'")
    if roster and f"`{a}`" not in roster: errors.append(f"roster misses '{a}'")
for s in skills:
    if s not in used and skills[s].get("user-invocable", "true") == "false":
        warns.append(f"skill {s} is hidden from users and preloaded by no agent")
brains_p = os.path.join(ROOT, "docs/agent-brains.md")
brains = open(brains_p).read() if os.path.isfile(brains_p) else ""
if not brains: errors.append("docs/agent-brains.md missing")
for a in agents:
    if brains and f"`{a}`" not in brains: errors.append(f"agent-brains.md misses '{a}'")
if not 10 <= len(agents) <= 50: errors.append(f"team size {len(agents)} outside 10-50")

print(f"Agents: {len(agents)} ({len(experts)} experts + coordination) | Skills: {len(skills)}")
for w in warns: print("WARN ", w)
for e in errors: print("ERROR", e)
print("OK: team is valid" if not errors else f"{len(errors)} error(s)")
sys.exit(1 if errors else 0)
