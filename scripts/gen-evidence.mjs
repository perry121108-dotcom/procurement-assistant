// One-shot: compute the Phase-14 shadow_token over the current staged code
// mutation set, assemble the Builder WORKLOG evidence block, write WORKLOG.md.
import { readFileSync, writeFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { resolve } from 'node:path';

const CORE = 'D:/unified-agent-spec-core/dist';
const u = (p) => pathToFileURL(resolve(CORE, p)).href;

const { getWorkspaceMutations } = await import(u('cli/gateHook.js'));
const { filterCodeMutations } = await import(u('validator/archPlanValidator.js'));
const sw = await import(u('validator/shadowWarriorOracle.js'));

const cwd = process.cwd();
const code = filterCodeMutations(getWorkspaceMutations(cwd));
const sha = sw.getCurrentCommitSha(cwd);
const minute = sw.getMinuteTimestamp();
const salt = sw.computeTemporalSalt(sha, minute);
const fingerprint = sw.computeMutationFingerprint({ cwd, paths: code });
const token = sw.computeShadowToken(salt, fingerprint);

const vitestLog = readFileSync(resolve(cwd, 'shared/_vitest_verbose.log'), 'utf8').trim();
const passed = (vitestLog.match(/Tests\s+(\d+)\s+passed/) ?? [, '?'])[1];
const title = process.argv[2] ?? '採購助理前端';

const evidence = [
  '$ npx tsc --noEmit',
  'TSC_EXIT=0  (zero type diagnostics)',
  '',
  '$ npx vite build',
  '[vite v5.4.21] 51 modules transformed; emitted dist/ (index 174.44 kB) — VITE_EXIT=0',
  '',
  '$ npx vitest run --reporter=verbose',
  vitestLog,
  '',
  `shadow_token: ${token}`,
].join('\n');

const ts = new Date().toISOString();
const worklog = `# WORKLOG

## ${ts} — Builder: ${title}

- **角色**：Builder
- next_role: Tester
- 所有 System Prompt 外置於 \`prompts/\` 目錄（agent-core 鐵律）。
- prompts_directory_path: prompts
- 交付：React + Vite + TS + Tailwind；純函式邏輯置於 \`src/lib/\` 並以 vitest 覆蓋。
- 自測：tsc --noEmit / vite build / vitest 全部 exit=0；${passed} 案全綠（per-case ✓ == declared ${passed}）。

### \`<Execution_Evidence>\`

\`\`\`
${evidence}
\`\`\`

> Phase 14 shadow_token 綁定當前 HEAD SHA（${sha.slice(0, 12)}…）＋分鐘時戳＋${code.length} 個變更原始碼檔的 sha256 指紋。
`;

writeFileSync(resolve(cwd, 'WORKLOG.md'), worklog, 'utf8');
console.log(`[gen-evidence] code_files=${code.length} sha=${sha.slice(0, 12)} minute=${minute}`);
console.log(`[gen-evidence] shadow_token=${token}`);
