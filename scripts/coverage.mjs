import {readFileSync} from 'node:fs';
const report=JSON.parse(readFileSync('coverage/coverage-summary.json','utf8'));
const files=Object.entries(report).filter(([name])=>/\/src\/(components|pages)\/.*\.tsx$/.test(name)&&!name.includes('.test.'));
const tested=files.filter(([,v])=>v.lines.pct>=50);
const percent=Math.round(100*tested.length/files.length);
console.log('COMPONENT_COVERAGE '+JSON.stringify({files:files.length,atLeast50PercentLineCoverage:tested.length,percent,overall:report.total.lines.pct,details:files.map(([name,v])=>({file:name.split('/src/')[1],lines:v.lines.pct}))}));
if(!files.length||percent<50)process.exitCode=1;
