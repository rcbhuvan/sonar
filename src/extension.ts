import * as vscode from 'vscode';
import { scanWorkspace } from './scanner';
import { applyQueuedFixes } from './fixer';
import { generateReport } from './reporter';
import { registerChatParticipant } from './chatParticipant';

export function activate(context: vscode.ExtensionContext) {

  context.subscriptions.push(
    vscode.commands.registerCommand('sonar.scan', async () => {
      const autoFix = await vscode.window.showQuickPick(
        ['Yes, auto-apply small fixes', 'No, document everything only'],
        { placeHolder: 'Auto-apply safe small fixes?' }
      );
      const allowAutoFix = autoFix?.startsWith('Yes') ?? false;
      await scanWorkspace(context, allowAutoFix);
    })
  );

  context.subscriptions.push(
    vscode.commands.registerCommand('sonar.applyFixes', async () => {
      await applyQueuedFixes(context);
    })
  );

  context.subscriptions.push(
    vscode.commands.registerCommand('sonar.report', async () => {
      await generateReport(context);
    })
  );

  context.subscriptions.push(
    vscode.commands.registerCommand('sonar.listModels', async () => {
      const models = await vscode.lm.selectChatModels({});
      if (models.length === 0) {
        vscode.window.showErrorMessage('No models found.');
      } else {
        models.forEach(m => {
          console.log(`MODEL → vendor: ${m.vendor} | family: ${m.family} | id: ${m.id}`);
        });
        vscode.window.showInformationMessage(`Found ${models.length} model(s). Check Debug Console.`);
      }
    })
  );

  registerChatParticipant(context);
}

export function deactivate() {}