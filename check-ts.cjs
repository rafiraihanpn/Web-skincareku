const fs = require('fs');
const ts = require('typescript');

const config = JSON.parse(fs.readFileSync('tsconfig.json', 'utf8'));
const parsed = ts.parseJsonConfigFileContent(config, ts.sys, process.cwd());

console.log('Total files found:', parsed.fileNames.length);

const program = ts.createProgram(parsed.fileNames, parsed.options);
const diagnostics = ts.getPreEmitDiagnostics(program);

console.log('Total diagnostics:', diagnostics.length);

diagnostics.forEach(d => {
  if (d.file) {
    const { line, character } = d.file.getLineAndCharacterOfPosition(d.start);
    console.log(`${d.file.fileName}:${line + 1}:${character + 1} - ${ts.flattenDiagnosticMessageText(d.messageText, '\n')}`);
  } else {
    console.log(ts.flattenDiagnosticMessageText(d.messageText, '\n'));
  }
});
