const fs=require('fs'),vm=require('vm'),assert=require('assert');
const html=fs.readFileSync(fs.existsSync('TOPO-SPDU.html')?'TOPO-SPDU.html':'index.html','utf8');new vm.Script(html.match(/<script>([\s\S]*?)<\/script>/)[1]);
const c={};vm.createContext(c);vm.runInContext(html.slice(html.indexOf('      const METER_NODE_BY_ID='),html.indexOf('      const meterUI='))+'globalThis.mapping=METER_NODE_BY_ID;',c);
const base={source:true,dc1:true,dc2:true,mcb2:true,converter:true,board:true,permit:true,mcb4:true,mcb10:true};
const nodes=['BTS_K_IN_P','BTS_K_IN_N','BTS_K_OUT_P','BTS_K_OUT_N','BTS_SENSOR_IN','BTS_SENSOR_OUT','BTS_UK_P','BTS_UK_N','MCB10_IN','MCB10_OUT','BOX_BTS_P','BTS_P','BTS_N','BAT_P','BAT_N','TB1_P','TB1_N','DC1_IN','DC2_IN','DC1_OUT','DC2_OUT','BUS_P','BUS_N','TB3_P','TB3_N','MCB2_IN','MCB2_OUT','CONTROL_P','CONTROL_N','K_IN_P','K_IN_N','K_OUT_P','K_OUT_N','SENSOR_IN','SENSOR_OUT','UK_P','UK_N','BOX_UK_P','MCB4_IN','MCB4_OUT','VSAT_P','VSAT_N','MODEM_P','MODEM_N','ROUTER_P','ROUTER_N','FAN_P','FAN_N'];
for(const node of Object.values(c.mapping))assert(nodes.includes(node)||/^PV[12][PN]_(IN|OUT)$/.test(node),'Unmapped UI node '+node);
const cases=[
 [{},'BTS_P','BTS_N',50],[{},'BTS_N','BTS_P',-50],
 [{mcb10:false},'BTS_P','BTS_N',null],[{mcb10:false},'BTS_P','MCB10_IN',50],
 [{mcb4:false},'BTS_P','BTS_N',50],[{mcb10:false},'MODEM_P','MODEM_N',50],
 [{permit:false},'BTS_K_IN_P','BTS_K_IN_N',50],[{permit:false},'BTS_K_OUT_P','BTS_K_OUT_N',null],
 [{},'BTS_SENSOR_IN','BTS_SENSOR_OUT',0],[{mcb2:false},'BTS_P','BTS_N',null],

 [{},'DC1_IN','DC2_OUT',50],[{},'DC1_OUT','DC2_IN',50],
 [{dc1:false},'DC1_IN','DC2_OUT',50],[{dc2:false},'DC1_OUT','DC2_IN',50],
 [{dc1:false},'BUS_P','BUS_N',null],[{dc2:false},'BUS_P','BUS_N',null],
 [{dc1:false,dc2:false},'BAT_P','BAT_N',50],
 [{mcb2:false},'MCB2_IN','BUS_N',50],[{mcb2:false},'MCB2_OUT','BUS_N',null],
 [{mcb4:false},'UK_P','MCB4_IN',50],[{mcb4:false},'VSAT_P','VSAT_N',null],
 [{permit:false},'K_IN_P','K_IN_N',50],[{permit:false},'UK_P','UK_N',null],
 [{board:false},'MODEM_P','MODEM_N',null],[{converter:false},'FAN_P','FAN_N',null],
 [{},'SENSOR_IN','SENSOR_OUT',0],[{},'ROUTER_N','ROUTER_P',-50],
 [{},'MODEM_P','FAN_P',0],[{},'TB3_P','TB3_N',50],[{},'CONTROL_P','CONTROL_N',50]
];for(const [patch,red,black,want] of cases)assert.strictEqual(c.solveVsatCircuit({...base,...patch}).measure(red,black),want,JSON.stringify({patch,red,black}));
let pairs=0;for(let bits=0;bits<512;bits++){const input=Object.fromEntries(Object.keys(base).map((k,i)=>[k,!!(bits&(1<<i))]));const g=c.solveVsatCircuit(input);assert.equal(g.coil,input.source&&input.dc1&&input.dc2&&input.mcb2&&input.converter&&input.board&&input.permit);assert.equal(g.measure('UNKNOWN','UNKNOWN'),null);
 for(const a of nodes){assert.equal(g.measure(a,a),0);for(const b of nodes){const ab=g.measure(a,b),ba=g.measure(b,a);if(ab===null)assert.strictEqual(ba,null);else {assert([0,50,-50].includes(ab));assert.equal(ab,-ba);}pairs++;}}
 assert.strictEqual(g.measure('BTS_P','BTS_N'),g.coil&&input.mcb10?50:null);
 for(const d of ['MODEM','ROUTER','FAN']){const result=g.measure(d+'_P',d+'_N');assert.strictEqual(result,g.coil&&input.mcb4?50:null);}
}
console.log(`PASS: syntax; ${nodes.length} nodes; ${cases.length} reference cases; 512 states; ${pairs} probe pairs.`);
const supplyPairs=[['DRV_V_P','COIL_V_N',48],['COIL_B_P','DRV_B_N',48],['D12_P','RPI_N',12],['RPI_P','D12_N',12],['D5_P','SWITCH_N',5],['SWITCH_P','D5_N',5]];
for(let bits=0;bits<1024;bits++){const keys=[...Object.keys(base),'stepdown'];const x=Object.fromEntries(keys.map((k,i)=>[k,!!(bits&(1<<i))]));const g=c.solveVsatCircuit(x);const power12=x.source&&x.dc1&&x.dc2&&x.mcb2&&x.converter;for(const [p,n,v] of supplyPairs){const enabled=v===48?g.coil:v===12?power12:power12&&x.stepdown;assert.equal(g.measure(p,n),enabled?v:0);assert.equal(g.measure(n,p),enabled?-v:0);}assert.equal(g.measure('D12_P','BUS_N'),power12?12:0);assert.equal(g.measure('D5_P','D12_N'),power12&&x.stepdown?5:0); const v12=power12?12:0,v5=power12&&x.stepdown?5:0; for(const [a,b,want] of [['D12_P','D5_P',v12-v5],['BUS_P','D12_P',x.source&&x.dc1&&x.dc2?50-v12:null],['BAT_P','D5_P',x.source&&x.dc2?50-v5:null],['D12_N','D5_N',0]]){assert.strictEqual(g.measure(a,b),want);assert.equal(g.measure(b,a),want===null?null:-want);}}
console.log('PASS: 1024 control-supply combinations, reversed probes, coil drive, switch and RPi feeds.');

for(const [patch,a,b,v] of [[{},'BAT_P','D12_P',38],[{},'BAT_P','D5_P',45],[{},'RPI_P','SWITCH_P',7],[{stepdown:false},'RPI_P','SWITCH_P',12],[{converter:false},'BAT_P','RPI_P',50],[{mcb2:false},'RPI_P','SWITCH_P',0],[{dc2:false},'BAT_P','D12_P',null]]){const g=c.solveVsatCircuit({...base,...patch});assert.strictEqual(g.measure(a,b),v);assert.equal(g.measure(b,a),v===null?null:-v);}
console.log('PASS: common-return cross measurements 38/45/7V, disabled outputs 0V, floating returns, reversed polarity.');

