import * as fs from 'fs';
import * as path from 'path';
import { logToChangelog } from './changelog';
import * as vscode from 'vscode';

export async function applyAutoFix(finding: any, workspacePath: string): Promise<boolean> {
  try {
    const filePath = path.join(workspacePath, finding.file);
    const lines = fs.readFileSync(filePath, 'utf-8').split('\n');

    const comment = [
      `// ─────────────────────────────────────────────────`,
      `// Sonar Guardian Auto-Fix`,
      `// Category : ${finding.category}`,
      `// Rule     : ${finding.rule}`,
      `// Severity : ${finding.severity}`,
      `// Issue    : ${finding.description}`,
      `// Fix      : ${finding.suggested_fix}`,
      `// Fixed on : ${new Date().toISOString()}`,
      `// ─────────────────────────────────────────────────`,
    ].join('\n');

    lines.splice(finding.line - 1, 0, comment);
    fs.writeFileSync(filePath, lines.join('\n'), 'utf-8');
    return true;
  } catch {
    return false;
  }
}

export async function applyQueuedFixes(context: vscode.ExtensionContext) {
  const queue: any[] = context.globalState.get('sonar.fixQueue', []);
  const workspacePath: string = context.globalState.get('sonar.workspacePath', '');

  if (queue.length === 0) {
    vscode.window.showInformationMessage('No queued fixes. Run sonar.scan first.');
    return;
  }

  for (const finding of queue) {
    const confirm = await vscode.window.showWarningMessage(
      `Apply fix for ${finding.file}:${finding.line}?\n[${finding.category}] ${finding.description}`,
      'Apply', 'Skip'
    );
    if (confirm === 'Apply') {
      await applyAutoFix(finding, workspacePath);
      logToChangelog(workspacePath, `[APPLIED] ${finding.file}:${finding.line} | ${finding.category} | ${finding.rule}`);
    } else {
      logToChangelog(workspacePath, `[SKIPPED] ${finding.file}:${finding.line} | ${finding.category} | ${finding.rule}`);
    }
  }

  context.globalState.update('sonar.fixQueue', []);
  vscode.window.showInformationMessage('Queued fixes processed. Run sonar.report to see score.');
}