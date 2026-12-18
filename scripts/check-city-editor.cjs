// Run in a temporary VS Code extension development host.
const assert=require('node:assert/strict');
exports.run=async()=>{
  const vscode=require('vscode');
  const ext=vscode.extensions.getExtension('qubit-office-local.city-inbox');
  assert.ok(ext);
  await ext.activate();
  const commands=await vscode.commands.getCommands(true);
  for(const name of ['join','send','inbox','leave'])assert.ok(commands.includes('qubitCity.'+name));
  console.log('City commands registered');
};
