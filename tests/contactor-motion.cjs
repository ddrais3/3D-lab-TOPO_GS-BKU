const fs=require('fs'),vm=require('vm'),assert=require('assert');
const html=fs.readFileSync(fs.existsSync('TOPO-SPDU.html')?'TOPO-SPDU.html':'index.html','utf8');
const start=html.indexOf('      const actuatorOutZ =');
const end=html.indexOf('      const coilBlock',start);
function model(){const c={D:5.8,cGroup:{userData:{}},actuatorMat:{color:{setHex(v){this.value=v;}}},actuatorGroup:{position:{z:0},children:[{material:{color:{setHex(v){this.value=v;}}}}]}};vm.createContext(c);vm.runInContext(html.slice(start,end),c);return c;}
const a=model(),out=5.8*0.56,inside=out-0.36;
a.cGroup.userData.updateActuator(false,1/60);assert.equal(a.actuatorGroup.position.z,out);
a.cGroup.userData.updateActuator(true,1/60);assert(a.actuatorGroup.position.z<out&&a.actuatorGroup.position.z>inside);
for(let i=0;i<120;i++)a.cGroup.userData.updateActuator(true,1/60);
assert(Math.abs(a.actuatorGroup.position.z-inside)<1e-9);
a.cGroup.userData.updateActuator(false,1/60);assert(a.actuatorGroup.position.z>inside);
for(let i=0;i<120;i++)a.cGroup.userData.updateActuator(false,1/60);
assert(Math.abs(a.actuatorGroup.position.z-out)<1e-9);
const b=model(),c=model();for(const m of [b,c])m.cGroup.userData.updateActuator(false,0);
for(let i=0;i<30;i++)b.cGroup.userData.updateActuator(true,1/30);
for(let i=0;i<120;i++)c.cGroup.userData.updateActuator(true,1/120);
assert(Math.abs(b.actuatorGroup.position.z-c.actuatorGroup.position.z)<1e-10);
const ctx={};vm.createContext(ctx);const p=html.indexOf('        function evaluatePower(input)');vm.runInContext(html.slice(p,html.indexOf('        function powerState()',p)),ctx);
const base={source:true,mcb2:true,converter:true,stepdown:true,board:true,permit:true,mcb4:true,mcb10:true};
for(const key of ['source','mcb2','converter','board','permit'])assert.equal(ctx.evaluatePower({...base,[key]:false}).contactor,false);
for(const key of ['mcb4','mcb10','stepdown'])assert.equal(ctx.evaluatePower({...base,[key]:false}).contactor,true);
assert(html.includes('mountedSPDU.updateContactors(state.contactor, dt)'));
console.log('PASS: inward ON/outward OFF, startup pose, frame-rate independence, LVD trigger and load MCB independence.');

a.cGroup.userData.updateActuator(true,1/60);assert.equal(a.actuatorMat.color.value,0x22c55e);assert.equal(a.actuatorGroup.children[0].material.color.value,0x22c55e);a.cGroup.userData.updateActuator(false,1/60);assert.equal(a.actuatorMat.color.value,0x181b20);assert.equal(a.actuatorGroup.children[0].material.color.value,0x181b20);console.log('PASS: H green ON and dark OFF, including trace material.');
