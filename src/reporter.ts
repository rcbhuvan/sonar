import * as vscode from 'vscode';
import { logToChangelog } from './changelog';

export async function generateReport(context: vscode.ExtensionContext) {
  const original: any[] = context.globalState.get('sonar.lastFindings', []);
  const remaining: any[] = context.globalState.get('sonar.fixQueue', []);
  const workspacePath: string = context.globalState.get('sonar.workspacePath', '');

  const total = original.length;
  const fixed = total - remaining.length;
  const score = total > 0 ? Math.round((fixed / total) * 100) : 100;

  // Count by category
  const bugs = original.filter(f => f.category === 'Bug').length;
  const smells = original.filter(f => f.category === 'CodeSmell').length;
  const vulns = original.filter(f => f.category === 'Vulnerability').length;
  const hotspots = original.filter(f => f.category === 'Hotspot').length;

  const report = [
    `========== SONAR GUARDIAN REPORT ==========`,
    `Total issues found  : ${total}`,
    `  Bugs              : ${bugs}`,
    `  Code Smells       : ${smells}`,
    `  Vulnerabilities   : ${vulns}`,
    `  Hotspots          : ${hotspots}`,
    `Issues resolved     : ${fixed}`,
    `Issues remaining    : ${remaining.length}`,
    `Quality Gate Score  : ${score}%`,
    `============================================`,
    remaining.length > 0 ? `\nPending issues:` : '',
    ...remaining.map(f => `  - ${f.file}:${f.line} [${f.severity}] ${f.category} | ${f.rule} — ${f.description}`)
  ].join('\n');

  logToChangelog(workspacePath, `\n${report}\n`);

  vscode.window.showInformationMessage(
    `Sonar Report: ${fixed}/${total} fixed (${score}%). See changelog.log for details.`
  );
}