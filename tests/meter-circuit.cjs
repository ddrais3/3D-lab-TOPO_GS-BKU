const fs=require('fs'),vm=require('vm'),assert=require('assert');
const html=fs.readFileSync(fs.existsSync('TOPO-SPDU.html')?'TOPO-SPDU.html':'index.html','utf8');new vm.Script(html.match(/<script>([\s\S]*?)<\/script>/)[1]);
const c={};vm.createContext(c);vm.runInContext(html.slice(html.indexOf('      const METER_NODE_BY_ID='),html.indexOf('      const meterUI='))+'globalThis.mapping=METER_NODE_BY_ID;',c);
const base={source:true,dc1:true,dc2:true,mcb2:true,converter:true,board:true,permit:true,mcb4:true};
const nodes=['BAT_P','BAT_N','TB1_P','TB1_N','DC1_IN','DC2_IN','DC1_OUT','DC2_OUT','BUS_P','BUS_N','TB3_P','TB3_N','MCB2_IN','MCB2_OUT','CONTROL_P','CONTROL_N','K_IN_P','K_IN_N','K_OUT_P','K_OUT_N','SENSOR_IN','SENSOR_OUT','UK_P','UK_N','BOX_UK_P','MCB4_IN','MCB4_OUT','VSAT_P','VSAT_N','MODEM_P','MODEM_N','ROUTER_P','ROUTER_N','FAN_P','FAN_N'];
for(const node of Object.values(c.mapping))assert(nodes.includes(node),'Unmapped UI node '+node);
const cases=[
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
let pairs=0;for(let bits=0;bits<256;bits++){const input=Object.fromEntries(Object.keys(base).map((k,i)=>[k,!!(bits&(1<<i))]));const g=c.solveVsatCircuit(input);assert.equal(g.coil,input.source&&input.dc1&&input.dc2&&input.mcb2&&input.converter&&input.board&&input.permit);assert.equal(g.measure('UNKNOWN','UNKNOWN'),null);
 for(const a of nodes){assert.equal(g.measure(a,a),0);for(const b of nodes){const ab=g.measure(a,b),ba=g.measure(b,a);if(ab===null)assert.strictEqual(ba,null);else {assert([0,50,-50].includes(ab));assert.equal(ab,-ba);}pairs++;}}
 for(const d of ['MODEM','ROUTER','FAN']){const result=g.measure(d+'_P',d+'_N');assert.strictEqual(result,g.coil&&input.mcb4?50:null);}
}
console.log(`PASS: syntax; ${nodes.length} nodes; ${cases.length} reference cases; 256 states; ${pairs} probe pairs.`);
