# llm-tempo

llm-tempo learns how long your Claude Code tasks take and injects calibrated time estimates into future sessions. It hooks into the Claude Code lifecycle to classify prompts, track tool usage, and record actual durations, then uses that history to replace cold-start guesses with real data from your own workflow.

## Install

```bash
npx llm-tempo setup
```

This copies hook scripts to `~/.llm-tempo/hooks/`, creates a `history.jsonl` file for task data, and registers three hooks in `~/.claude/settings.json`.

## How It Works

llm-tempo uses three Claude Code hooks that run automatically during each session:

### 1. UserPromptSubmit

When you submit a prompt, this hook:

- Classifies the task type by matching keywords in the first 200 characters
- Looks up historical durations for that task type
- Injects a time estimate into the conversation context
- Saves session state (start time, task type, project name) to a temp file

### 2. PostToolUse

After each tool call (Read, Edit, Write, Bash), this hook increments a counter in the session state. These counts are saved with the completed task record.

### 3. Stop

When Claude Code finishes a response, this hook:

- Calculates wall-clock duration from the saved start time
- Writes a record to `~/.llm-tempo/history.jsonl` with the task type, duration, tool call counts, and project basename
- Cleans up the temp file

## Task Types

Prompts are classified by the first keyword match in this order:

| Type | Keywords |
|------|----------|
| fix | fix, bug, error, crash, broken, issue, debug |
| feat | create, implement, build, new, feature |
| refactor | refactor, rename, move, restructure, clean up, reorganize |
| test | test, tests, spec, coverage, assert, verify |
| docs | doc, readme, comment, explain, document, description |
| chore | update, upgrade, install, config, dependency, bump |
| unknown | (no match) |

## Default Priors

Before enough history accumulates (fewer than 5 records for a given type), llm-tempo uses these cold-start estimates (in seconds):

| Type | Low | Median | High |
|------|-----|--------|------|
| fix | 45 | 75 | 120 |
| feat | 120 | 240 | 600 |
| refactor | 90 | 150 | 300 |
| chore | 30 | 60 | 90 |
| docs | 30 | 45 | 90 |
| test | 60 | 90 | 180 |
| unknown | 45 | 120 | 300 |

Once 5 or more records exist for a task type, llm-tempo switches to empirical estimates using the median, p10, and p90 from your actual history.

## Stats

View a summary of your recorded task durations:

```bash
npx llm-tempo stats
```

This prints a table with count, median, p10, and p90 for each task type.

## Data Privacy

**Stored** (in `~/.llm-tempo/history.jsonl`):

- Task type classification (fix, feat, etc.)
- Wall-clock duration in seconds
- Tool call counts (Read, Edit, Write, Bash)
- Prompt character length
- Project directory basename (e.g. `my-app`, not the full path)
- Timestamp and a random record ID

**Not stored**:

- Prompt text or message content
- File paths or filenames
- Source code or file contents
- Any data sent to external servers (all data stays local)

## Uninstall

```bash
npx llm-tempo setup --uninstall
```

This removes the hooks from `~/.claude/settings.json`. Your history file at `~/.llm-tempo/history.jsonl` is preserved.

## License

MIT
