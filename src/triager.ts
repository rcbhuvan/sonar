import * as vscode from 'vscode';
import { applyAutoFix } from './fixer';
import { logToChangelog } from './changelog';

export async function triageResults(
  findings: any[],
  workspacePath: string,
  allowAutoFix: boolean,
  context: vscode.ExtensionContext
) {
  const queued: any[] = [];

  for (const finding of findings) {
    const tag = `[${finding.severity}] ${finding.file}:${finding.line} | ${finding.category} | ${finding.rule}`;

    if (finding.fix_type === 'auto_fix' && allowAutoFix) {
      const success = await applyAutoFix(finding, workspacePath);
      const status = success ? 'AUTO-FIXED' : 'AUTO-FIX FAILED';
      logToChangelog(workspacePath, `${tag} → ${status} | ${finding.description}`);
    } else if (finding.fix_type === 'hotspot') {
      logToChangelog(workspacePath, `${tag} → HOTSPOT (manual review required) | ${finding.description}`);
      logToChangelog(workspacePath, `  Suggested: ${finding.suggested_fix}`);
    } else {
      queued.push(finding);
      const reason = finding.fix_type === 'review_required'
        ? 'QUEUED (large change)'
        : 'DOCUMENTED (auto-fix disabled)';
      logToChangelog(workspacePath, `${tag} → ${reason} | ${finding.description}`);
      logToChangelog(workspacePath, `  Suggested: ${finding.suggested_fix}`);
    }
  }

  context.globalState.update('sonar.fixQueue', queued);
}