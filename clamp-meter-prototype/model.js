const stage=document.getElementById('stage');
const scene=new THREE.Scene();scene.background=new THREE.Color(0xe9f0f5);
const camera=new THREE.PerspectiveCamera(40,1,.01,30);camera.position.set(.45,.3,.85);
const renderer=new THREE.WebGLRenderer({antialias:true});renderer.setPixelRatio(Math.min(devicePixelRatio,2));renderer.outputEncoding=THREE.sRGBEncoding;stage.appendChild(renderer.domElement);
const controls=new THREE.OrbitControls(camera,renderer.domElement);controls.target.set(0,.12,0);controls.enableDamping=true;controls.minDistance=.35;controls.maxDistance=2;
scene.add(new THREE.HemisphereLight(0xffffff,0x75869a,1.4));const light=new THREE.DirectionalLight(0xffffff,.8);light.position.set(-.4,.8,.8);scene.add(light);
const mat=(color,metalness=0)=>new THREE.MeshStandardMaterial({color,roughness:.58,metalness});
const black=mat(0x20262c),grip=mat(0x292c30),red=mat(0xe52925),darkRed=mat(0xaa1518),silver=mat(0xb6c0c6,.5),screen=mat(0xb6c9c2),gold=mat(0xd5a33b,.4);
const group=new THREE.Group();scene.add(group);
function box(parent,w,h,d,x,y,z,m){const q=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),m);q.position.set(x,y,z);parent.add(q);return q}
function cyl(parent,rt,rb,h,x,y,z,m,segments=24){const q=new THREE.Mesh(new THREE.CylinderGeometry(rt,rb,h,segments),m);q.position.set(x,y,z);parent.add(q);return q}
function tube(parent,points,r,m){const curve=new THREE.CatmullRomCurve3(points.map(p=>new THREE.Vector3(...p)));const q=new THREE.Mesh(new THREE.TubeGeometry(curve,48,r,8,false),m);parent.add(q);return q}
function print(text,w,h,x,y,z,size=48,color='#dce8ea',bg=null){const c=document.createElement('canvas');c.width=512;c.height=128;const cx=c.getContext('2d');if(bg){cx.fillStyle=bg;cx.fillRect(0,0,512,128)}cx.fillStyle=color;cx.font=`bold ${size}px Arial`;cx.textAlign='center';cx.textBaseline='middle';cx.fillText(text,256,64);const tex=new THREE.CanvasTexture(c);const mesh=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({map:tex,transparent:true}));mesh.position.set(x,y,z);group.add(mesh);return mesh}
// Meter body and rubber side grips.
box(group,.128,.285,.042,0,.075,0,black);box(group,.138,.06,.045,0,.205,0,grip);
box(group,.012,.18,.045,-.065,.045,0,grip);box(group,.012,.18,.045,.065,.045,0,grip);
for(let i=0;i<5;i++){box(group,.017,.003,.047,-.067,-.04+i*.023,0,black);box(group,.017,.003,.047,.067,-.04+i*.023,0,black)}
// Clamp jaw: two bent red arms around a central opening.
const jaw=new THREE.Group();group.add(jaw);
tube(jaw,[[-.043,.225,0],[-.046,.27,0],[-.035,.337,0],[-.018,.357,0],[0,.359,0]],.013,red);
tube(jaw,[[.044,.225,0],[.047,.27,0],[.035,.337,0],[.018,.357,0],[0,.359,0]],.013,red);
box(group,.122,.013,.052,0,.218,0,black);box(group,.035,.052,.027,-.07,.178,0,red);
// Selector ring and knob.
const ring=new THREE.Mesh(new THREE.TorusGeometry(.041,.007,8,32),darkRed);ring.position.set(.012,.143,.025);group.add(ring);
const knob=cyl(group,.029,.029,.013,.012,.143,.033,red,32);knob.rotation.x=Math.PI/2;
box(group,.005,.022,.004,.012,.152,.043,darkRed);
print('DC V   •   AC A',.105,.018,0,.191,.025,33,'#e5e9e9');
// LCD and pushbuttons.
box(group,.105,.071,.006,0,.013,.025,black);box(group,.089,.054,.008,0,.014,.03,screen);
print('48.0',.083,.037,0,.01,.035,77,'#233b3b');
for(const [x,t] of [[-.037,'HOLD'],[.0,'SEL'],[.037,'REL']]){const b=cyl(group,.011,.011,.005,x,.077,.027,black,20);b.rotation.x=Math.PI/2;print(t,.029,.009,x,.057,.03,32)}
print('CLAMP METER',.10,.014,0,-.044,.025,35);
// Two recessed COM and V/ohm input sockets.
for(const [x,label,color] of [[-.031,'COM',black],[.031,'V Ω',red]]){const p=cyl(group,.014,.014,.004,x,-.062,.025,color,24);p.rotation.x=Math.PI/2;const inner=cyl(group,.007,.007,.006,x,-.062,.029,black,20);inner.rotation.x=Math.PI/2;print(label,.045,.01,x,-.085,.026,30)}
// Separate leads/probes displayed beside the meter.
const leads=new THREE.Group();group.add(leads);
for(const [x,m] of [[-.18,black],[.18,red]]){tube(leads,[[x,-.15,0],[x+Math.sign(x)*.015,-.20,0],[x+Math.sign(x)*.02,-.27,0],[x,-.31,0]],.003,m);cyl(leads,.009,.011,.08,x,-.16,.01,m);cyl(leads,.003,.003,.045,x,-.095,.01,silver,12)}
function view(x,y,z){camera.position.set(x,y,z);controls.target.set(0,.12,0);controls.update()}
document.getElementById('front').onclick=()=>view(0,.12,.8);document.getElementById('side').onclick=()=>view(.75,.12,.13);document.getElementById('back').onclick=()=>view(0,.12,-.8);
let open=false;document.getElementById('jaw').onclick=e=>{open=!open;jaw.children[1].rotation.z=open?-.36:0;e.target.textContent=open?'Tutup rahang':'Buka rahang'};
document.getElementById('probes').onclick=e=>{leads.visible=!leads.visible;e.target.textContent=leads.visible?'Sembunyikan probe':'Tampilkan probe'};
function resize(){const w=stage.clientWidth,h=stage.clientHeight;renderer.setSize(w,h);camera.aspect=w/h;camera.updateProjectionMatrix()}new ResizeObserver(resize).observe(stage);resize();(function animate(){requestAnimationFrame(animate);controls.update();renderer.render(scene,camera)})();
