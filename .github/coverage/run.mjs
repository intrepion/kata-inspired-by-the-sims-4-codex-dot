import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {fileURLToPath,pathToFileURL} from 'node:url';
import {spawnSync} from 'node:child_process';

const tool = path.dirname(fileURLToPath(import.meta.url));
const cwd = path.resolve(tool, '../..');
const temporary = fs.mkdtempSync(path.join(os.tmpdir(), 'the-sims-4-coverage-'));
const report = process.argv[2] ? path.resolve(process.argv[2]) : path.join(temporary, 'coverage.json');
const raw = path.join(temporary, 'raw');
fs.mkdirSync(raw);
const env = {...process.env, KATA_COVERAGE_CONFIG:path.join(tool, 'scope.json')};
delete env.KATA_COVERAGE_RUN;

function run(args, extra = {}) {
  const result = spawnSync(process.execPath,args,{cwd,env:{...env,...extra},stdio:'inherit'});
  if (result.error) throw result.error;
  if (result.status !== 0) throw Error('Coverage command failed: ' + (result.status ?? result.signal));
}

try {
  const testFiles = fs.readdirSync(path.join(cwd,'tests')).filter(n=>/\.test\.[jt]s$/.test(n)).sort().map(n=>path.join(cwd,'tests',n));
  testFiles.push(...fs.readdirSync(path.join(tool,'tests')).filter(name=>name.endsWith('.case.mjs')).sort().map(name=>path.join(tool,'tests',name)));
  const hook = JSON.stringify('--import='+pathToFileURL(path.join(tool,'loader.mjs')).href);
  run(['--test',...testFiles],{KATA_COVERAGE_RUN:raw,NODE_OPTIONS:[env.NODE_OPTIONS,hook].filter(Boolean).join(' ')});
  run([path.join(tool,'report.mjs'),raw,report]);
  console.log('Coverage data:',report);
} finally {
  fs.rmSync(raw,{recursive:true,force:true});
}
