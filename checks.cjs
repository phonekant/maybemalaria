// Run with node checks.cjs. These tests do not contact third parties.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const read = file => fs.readFileSync(file, 'utf8');
const context = vm.createContext({});
const { assess, incidence } = vm.runInContext(
  read('incidence.js') + read('guidance.js') + '\n({ assess, incidence })', context
);
const cases = [
  ['KE','Nairobi','Very low'], ['KE','Mombasa','Varies by area'],
  ['GH','Accra','High'], ['TH','Bangkok','None listed'],
  ['TH','Phuket','Varies by area'], ['MM','Yangon','Uncertain'],
  ['US','Nairobi','No endemic spread'], ['ZZ','Unknown','Not classified'],
  ['IN','Mumbai','Low'], ['BR','Manaus','Low'], ['NG','Lagos','High'],
  ['ZA','Johannesburg','None listed'], [undefined,'GPS','Location needed']
];
for (const [country_code,name,level] of cases) {
  assert.equal(assess({country_code,name}).level,level,name);
}
assert.equal(assess({country_code:'KE',name:'Nairobi',feature_code:'ADM1'}).level, 'Varies by area');
assert.equal(Object.keys(incidence).length,107);
for (const rates of Object.values(incidence)) {
  assert.equal(rates.length,5);
  assert.ok(rates.every(r => r === null || (Number.isFinite(r) && r >= 0)));
}
assert.equal(incidence.MM[4],14.78);
assert.equal(incidence.GH[4],195.77);
assert.equal(incidence.TH[4],0.58);
const html = read('index.html');
for(const file of ['script.js','scene.js']) {
  const code = read(file);
  new vm.Script(code);
  for (const [,id] of code.matchAll(/byId\('(.+?)'\)/g)) assert.ok(html.includes('id="'+id+'"'),id);
}
assert.ok(!html.includes('WesHack'));
console.log('Passed destination rules, five-year series, page references and script syntax.');
assert.doesNotMatch(html + read('script.js'), /·|&middot;|&#x20;/);
assert.doesNotMatch(read('styles.css'), /border-(top|bottom|block):/);
for (const [, file] of html.matchAll(/data-(?:wide|small|ultra|tall|poster-wide|poster-tall)="([^"]+)"/g)) {
  assert.ok(fs.statSync(file).size > 0, file);
}
