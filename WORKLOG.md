# WORKLOG

## 2026-06-02T11:35:00.804Z — Bootstrap session

- **角色**：Builder
- next_role: Tester
- 所有 System Prompt 必須外置於 `prompts/` 目錄（agent-core 自舉所植入的鐵律）。
- prompts_directory_path: prompts

### `<Execution_Evidence>`

```
$ agent-core init
[agent-core] init complete @ <cwd>
  + TASK.md
  + WORKLOG.md
  + agent-governance.json
  + shared/
  + prompts/
  + .github/workflows/agent-core-gate.yml
```

> 啟動專案後，請在 `<Execution_Evidence>` 區塊中替換為真實的 terminal log（指令、stdout/stderr、exit code），`agent-core check` 才會通過 R3 不變式。
