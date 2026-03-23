import * as vscode from 'vscode';
import { scanWorkspace } from './scanner';
import { applyQueuedFixes } from './fixer';
import { generateReport } from './reporter';

export function registerChatParticipant(context: vscode.ExtensionContext) {

  const participant = vscode.chat.createChatParticipant(
    'sonar.guardian',
    async (
      request: vscode.ChatRequest,
      chatContext: vscode.ChatContext,
      stream: vscode.ChatResponseStream,
      token: vscode.CancellationToken
    ) => {
      switch (request.command) {

        case 'scan': {
          stream.markdown('🔬 **Starting Sonar workspace scan...**\n\n');
          await scanWorkspace(context, false);
          stream.markdown('✅ Scan complete. Check `changelog.log` in your workspace root.\n');
          stream.markdown('Run `@sonar /report` to see your quality gate score.');
          break;
        }

        case 'fix': {
          stream.markdown('🔧 **Applying queued fixes...**\n\n');
          await applyQueuedFixes(context);
          stream.markdown('✅ Done. Run `@sonar /report` to see updated score.');
          break;
        }

        case 'report': {
          const original: any[] = context.globalState.get('sonar.lastFindings', []);
          const remaining: any[] = context.globalState.get('sonar.fixQueue', []);
          const total = original.length;
          const fixed = total - remaining.length;
          const score = total > 0 ? Math.round((fixed / total) * 100) : 100;

          const bugs = original.filter(f => f.category === 'Bug').length;
          const smells = original.filter(f => f.category === 'CodeSmell').length;
          const vulns = original.filter(f => f.category === 'Vulnerability').length;
          const hotspots = original.filter(f => f.category === 'Hotspot').length;

          stream.markdown(`## 🔬 Sonar Guardian Report\n`);
          stream.markdown(`| Metric | Value |\n|---|---|\n`);
          stream.markdown(`| Total issues | ${total} |\n`);
          stream.markdown(`| Bugs | ${bugs} |\n`);
          stream.markdown(`| Code Smells | ${smells} |\n`);
          stream.markdown(`| Vulnerabilities | ${vulns} |\n`);
          stream.markdown(`| Hotspots | ${hotspots} |\n`);
          stream.markdown(`| Resolved | ${fixed} |\n`);
          stream.markdown(`| Remaining | ${remaining.length} |\n`);
          stream.markdown(`| **Quality Gate Score** | **${score}%** |\n\n`);

          if (remaining.length > 0) {
            stream.markdown(`### Pending Issues\n`);
            for (const f of remaining) {
              stream.markdown(`- \`${f.file}:${f.line}\` — **[${f.severity}] ${f.category}** | ${f.rule} — ${f.description}\n`);
            }
          } else {
            stream.markdown(`🎉 All issues resolved! Quality gate should pass.`);
          }
          break;
        }

        case 'explain': {
          const userQuestion = request.prompt;
          stream.markdown(`💬 **Explaining: ${userQuestion}**\n\n`);

          const models = await vscode.lm.selectChatModels({});
          const model = models[0];
          if (!model) {
            stream.markdown('❌ No Copilot model available.');
            break;
          }

          const messages = [
            vscode.LanguageModelChatMessage.User(
              `You are a SonarQube code quality expert. Answer this clearly with examples:\n\n${userQuestion}`
            )
          ];

          const response = await model.sendRequest(messages, {}, token);
          for await (const chunk of response.text) {
            stream.markdown(chunk);
          }
          break;
        }

        default: {
          const findings: any[] = context.globalState.get('sonar.lastFindings', []);
          const userPrompt = request.prompt;

          const models = await vscode.lm.selectChatModels({});
          const model = models[0];
          if (!model) {
            stream.markdown('❌ No Copilot model available.');
            break;
          }

          const contextSummary = findings.length > 0
            ? `Last scan found ${findings.length} issues:\n` +
              findings.map(f => `- ${f.file}:${f.line} [${f.severity}] ${f.category} | ${f.rule} — ${f.description}`).join('\n')
            : 'No scan has been run yet.';

          const messages = [
            vscode.LanguageModelChatMessage.User(
              `You are a SonarQube code quality expert embedded in VS Code.\n\nCurrent scan context:\n${contextSummary}\n\nUser question: ${userPrompt}`
            )
          ];

          const response = await model.sendRequest(messages, {}, token);
          for await (const chunk of response.text) {
            stream.markdown(chunk);
          }
          break;
        }
      }
    }
  );

  participant.iconPath = new vscode.ThemeIcon('search');

  participant.followupProvider = {
    provideFollowups: () => {
      return [
        { prompt: '/report', label: '📊 See quality gate score', command: 'report' },
        { prompt: '/fix',    label: '🔧 Apply queued fixes',     command: 'fix'    },
        { prompt: '/scan',   label: '🔬 Scan again',             command: 'scan'   }
      ];
    }
  };

  context.subscriptions.push(participant);
}