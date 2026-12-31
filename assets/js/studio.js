/* Original 3D showroom v0.2: PBR maps, beveled geometry, soft lighting, local Three.js. */
(function(){
const viewer=document.querySelector('#viewer'),canvas=document.querySelector('#room');
if(!viewer||!canvas)return;
const startStudio=()=>{
const T=THREE;
const colors={marble:['#edebe2','#bdb9ae','#7e7970'],granite:['#4b4b47','#96938b','#282c2b'],quartzite:['#d8c6a8','#ad8e6b','#806348'],compact:['#b9b4aa','#cbc6bb','#8b8983']};
function rng(seed){return ()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296}}
function textureImage(kind){
 const c=document.createElement('canvas');c.width=c.height=768;const ctx=c.getContext('2d'),r=rng(131+kind.charCodeAt(0)),w=c.width;const pal=colors[kind],base=pal[0];ctx.fillStyle=base;ctx.fillRect(0,0,w,w);
 if(kind==='granite'){
  for(let i=0;i<22000;i++){ctx.globalAlpha=.12+r()*.46;ctx.fillStyle=pal[1+Math.floor(r()*2)];const x=r()*w,y=r()*w,s=1+r()*6;ctx.fillRect(x,y,s,s*.6+r()*2)}
 } else {
  for(let i=0;i<150;i++){let x=r()*w,y=r()*w,rad=30+r()*200,g=ctx.createRadialGradient(x,y,0,x,y,rad);g.addColorStop(0,pal[1]+'28');g.addColorStop(1,pal[1]+'00');ctx.globalAlpha=.7;ctx.fillStyle=g;ctx.fillRect(x-rad,y-rad,rad*2,rad*2)}
  if(kind!=='compact'){
   for(let i=0;i<33;i++){let offset=r()*1400-400,phase=r()*6.28,amp=20+r()*80;ctx.globalAlpha=i<9?.35:.12;ctx.strokeStyle=i<9?pal[2]:pal[1];ctx.lineWidth=i<9?1+r()*4:.5+r()*2;ctx.beginPath();for(let y=-50;y<w+60;y+=5){let x=offset+y*(kind==='quartzite'?.48:.7)+Math.sin(y/100+phase)*amp+Math.sin(y/33+phase)*11+Math.sin(y/12)*3;if(y===-50)ctx.moveTo(x,y);else ctx.lineTo(x,y)}ctx.stroke()}
  }
  for(let i=0;i<12000;i++){ctx.globalAlpha=.05+r()*.09;ctx.fillStyle=r()<.5?'#fff':'#302a20';ctx.fillRect(r()*w,r()*w,1+r()*2,1+r()*2)}
 }
 ctx.globalAlpha=1;return c;
}
function woodImage(kind){
 const c=document.createElement('canvas');c.width=512;c.height=512;const x=c.getContext('2d'),r=rng(789),base={oak:'#b18c62',walnut:'#654433',sand:'#d2c4b0'}[kind];x.fillStyle=base;x.fillRect(0,0,512,512);
 for(let i=0;i<900;i++){const a=r()*512,b=r()*512;x.strokeStyle=r()<.55?'#392c22':'#f0d8b7';x.globalAlpha=.025+r()*.09;x.lineWidth=.3+r()*1.5;x.beginPath();x.moveTo(a,-8);for(let y=0;y<=520;y+=16)x.lineTo(a+Math.sin(y/95+b)*3+Math.sin(y/31+b)*.8,y);x.stroke()}
 x.globalAlpha=1;return c
}
window.rochaTextures=textureImage;
let renderer;
try{renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:false,powerPreference:'high-performance'})}catch(e){document.querySelector('#viewer-hint').textContent='Visualização estática · 3D indisponível neste dispositivo';document.querySelector('.viewer-actions').hidden=true;return}
renderer.setPixelRatio(Math.min(devicePixelRatio,1.7));renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;renderer.outputColorSpace=T.SRGBColorSpace;renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=.87;
const scene=new T.Scene();scene.background=new T.Color('#bdb4a7');scene.fog=new T.Fog('#bdb4a7',25,90);
const camera=new T.PerspectiveCamera(39,1,.1,90);
const defaultView={theta:.64,phi:1.04,r:9.7}; // 13 - (3 × 1.1), equivalent to three zoom-in clicks
const target=new T.Vector3(0,.96,-.33),state={...defaultView},goal={...state};const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
let dirty=true;
// Broad light sources baked into an environment map for realistic reflections.
const env=new T.Scene();env.background=new T.Color('#77736d');
function envPanel(w,h,x,y,z,rx,ry,color,intensity){
 const m=new T.MeshBasicMaterial({color:new T.Color(color).multiplyScalar(intensity*.65),side:T.DoubleSide,toneMapped:false});
 const o=new T.Mesh(new T.PlaneGeometry(w,h),m);o.position.set(x,y,z);o.rotation.set(rx,ry,0);env.add(o)
}
envPanel(8,5,2,7,2,-Math.PI/2,0,'#fff3de',4.1);
envPanel(4,6,6,2.5,1,0,-Math.PI/2,'#f3f6ff',3.5);
envPanel(4,4,-6,3,0,0,Math.PI/2,'#ffdec0',1.8);
envPanel(7,4,0,3,-6,0,0,'#f6e6ce',1.5);
try{const pmrem=new T.PMREMGenerator(renderer);scene.environment=pmrem.fromScene(env,.045,.1,60).texture;pmrem.dispose()}catch(e){console.warn('Env map unavailable',e)}
env.traverse(o=>{if(o.geometry)o.geometry.dispose();if(o.material)o.material.dispose()});
function mat(color,roughness=.65,metalness=0,envMapIntensity=.55){return new T.MeshStandardMaterial({color,roughness,metalness,envMapIntensity})}
function tex(c){const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=Math.min(8,renderer.capabilities.getMaxAnisotropy());return t}
const stoneTextures={},woodTextures={},textureLoader=new T.TextureLoader();
const stoneRepeat={marble:.38,granite:1.6,quartzite:.38,compact:.55};
function prepareMap(url,role,repeat){
 if(!url)return null;
 const t=textureLoader.load(url,()=>{dirty=true});t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.setScalar(repeat);
 t.anisotropy=Math.min(8,renderer.capabilities.getMaxAnisotropy());t.colorSpace=role==='color'?T.SRGBColorSpace:T.NoColorSpace;return t
}
function mapSet(kind,isStone){
 const roles={marble:['color','normal','rough'],granite:['color','normal','rough'],quartzite:['color'],compact:['color'],oak:['color','normal','rough'],walnut:['color','normal','rough'],sand:['color','normal','rough']};
 const data=window.ROCHA_TEXTURES?.[kind]||(location.protocol!=='file:'?Object.fromEntries(roles[kind].map(role=>[role,'assets/materials/'+kind+'-'+role+'.webp'])):null),repeat=isStone?stoneRepeat[kind]:.9;
 if(data?.color){return {color:prepareMap(data.color,'color',repeat),normal:prepareMap(data.normal,'normal',repeat),rough:prepareMap(data.rough,'rough',repeat)}}
 const c=tex(isStone?textureImage(kind):woodImage(kind));c.repeat.setScalar(repeat);return {color:c,normal:null,rough:null}
}
for(const k of Object.keys(colors))stoneTextures[k]=mapSet(k,true);
for(const k of ['oak','walnut','sand'])woodTextures[k]=mapSet(k,false);
woodTextures.offwhite=woodTextures.sand;
const initialStone=stoneTextures[window.rochaSelection?.stone||'quartzite'],initialWood=woodTextures[window.rochaSelection?.wood||'oak'];
const stone=new T.MeshPhysicalMaterial({map:initialStone.color,normalMap:initialStone.normal,normalScale:new T.Vector2(.18,.18),roughnessMap:initialStone.rough,roughness:.55,metalness:0,clearcoat:.28,clearcoatRoughness:.28,envMapIntensity:.62});
const wood=new T.MeshPhysicalMaterial({map:initialWood.color,normalMap:initialWood.normal,normalScale:new T.Vector2(.19,.19),roughnessMap:initialWood.rough,roughness:.85,clearcoat:.075,clearcoatRoughness:.45,envMapIntensity:.40});
// Light finishes use a neutral pigment over the grain rather than a dark multiplication tint.
const finishTint={value:new T.Color('#e9ddcb')},finishMix={value:0};
wood.onBeforeCompile=shader=>{
 shader.uniforms.rochaFinishTint=finishTint;shader.uniforms.rochaFinishMix=finishMix;
 shader.fragmentShader='uniform vec3 rochaFinishTint;\nuniform float rochaFinishMix;\n'+shader.fragmentShader;
 shader.fragmentShader=shader.fragmentShader.replace('#include <map_fragment>','#include <map_fragment>\ndiffuseColor.rgb=mix(diffuseColor.rgb,rochaFinishTint,rochaFinishMix);');
};
function applyWood(kind){
 const v=woodTextures[kind];if(!v)return;
 const pale=kind==='sand',white=kind==='offwhite';
 finishTint.value.set(white?'#f7f3eb':'#e8dcca');finishMix.value=white?.94:pale?.68:0;
 wood.map=v.color;wood.normalMap=v.normal;wood.normalScale.setScalar(white?.035:pale?.10:.19);
 wood.roughnessMap=white?null:v.rough;wood.roughness=white?.65:.85;wood.needsUpdate=true;
}
applyWood(window.rochaSelection?.wood||'oak');
const plaster=mat('#dfd9cd',.95,0,.4), wall=mat('#b8b2a7',.92),black=mat('#191a19',.3,.15,1.0), brass=mat('#ac8a52',.25,.83,1.2),steel=mat('#b4b3ad',.23,.88,1.15),warm=mat('#d8cbb9',.75),darkwood=mat('#4a392d',.65),ceramic=new T.MeshPhysicalMaterial({color:'#dbd0ba',roughness:.26,clearcoat:.2,envMapIntensity:.85}),linen=mat('#b4a290',.91),glass=new T.MeshPhysicalMaterial({color:'#303937',roughness:.13,metalness:.3,clearcoat:1,envMapIntensity:1.2});
const floor=mat('#d1c4b1',.87,0,.35),floorSeam=mat('#afa79a',.93),joint=mat('#5a5144',.87);
const geoCache=new Map();
function physicalUV(g){
 const pos=g.attributes.position,norm=g.attributes.normal,uv=g.attributes.uv;
 for(let i=0;i<pos.count;i++){let x=pos.getX(i),y=pos.getY(i),z=pos.getZ(i),a=Math.abs(norm.getX(i)),b=Math.abs(norm.getY(i)),c=Math.abs(norm.getZ(i));
  if(b>a&&b>c)uv.setXY(i,x,z);else if(c>a)uv.setXY(i,x,y);else uv.setXY(i,z,y);
 }uv.needsUpdate=true;return g
}
function geo(w,h,d,r=0){
 r=Math.min(r,w*.23,h*.23,d*.23);const k=[w,h,d,r].map(n=>n.toFixed(4)).join(',');
 if(geoCache.has(k))return geoCache.get(k);
 let g;
 if(r>.001){let s=new T.Shape();s.moveTo(-w/2+r,-h/2+r);s.lineTo(w/2-r,-h/2+r);s.lineTo(w/2-r,h/2-r);s.lineTo(-w/2+r,h/2-r);s.closePath();g=new T.ExtrudeGeometry(s,{depth:d-2*r,bevelEnabled:true,bevelSegments:3,steps:1,bevelSize:r,bevelThickness:r,curveSegments:1});g.center()}else g=new T.BoxGeometry(w,h,d);
 physicalUV(g);geoCache.set(k,g);return g
}
function box(w,h,d,x,y,z,m,r=0,rz=0){const o=new T.Mesh(geo(w,h,d,r),m);o.position.set(x,y,z);o.rotation.z=rz;o.castShadow=true;o.receiveShadow=true;scene.add(o);return o}
function cyl(r1,r2,h,x,y,z,m,n=40){const o=new T.Mesh(new T.CylinderGeometry(r1,r2,h,n),m);o.position.set(x,y,z);o.castShadow=true;o.receiveShadow=true;scene.add(o);return o}
function sphere(r,x,y,z,m,sx=1,sy=1,sz=1){const o=new T.Mesh(new T.SphereGeometry(r,32,20),m);o.scale.set(sx,sy,sz);o.position.set(x,y,z);o.castShadow=true;o.receiveShadow=true;scene.add(o);return o}
function tube(points,r,m){const cv=new T.CatmullRomCurve3(points.map(p=>new T.Vector3(...p)));const o=new T.Mesh(new T.TubeGeometry(cv,40,r,12,false),m);o.castShadow=true;o.receiveShadow=true;scene.add(o);return o}
function handle(x,y,z,w,vertical=false){
 if(vertical){box(.025,w,.025,x,y,z,brass,.008);for(let e of [-1,1])box(.025,.022,.035,x,y+w*.42*e,z-.02,brass,.004)}
 else{box(w,.023,.028,x,y,z,brass,.008);for(let e of [-1,1])box(.024,.022,.036,x+w*.42*e,y,z-.02,brass,.004)}
}
function beam(w,h,d,x,y,z){box(w,h,d,x,y,z,plaster,.008)}
// Finite architectural platform, matte limestone-style large format floor and realistic grout.
const stage=box(8.5,.21,6.0,0,-.11,-.38,darkwood,.022);box(8.43,.04,5.92,0,.015,-.38,floorSeam,.006);
for(let ix=0;ix<7;ix++)for(let iz=0;iz<5;iz++){
 const w=8.4/7,d=5.9/5,t=mat(new T.Color('#d5cabb').lerp(new T.Color('#bcb2a3'),((ix*13+iz*7)%13)/70),.85,0,.3);
 box(w-.012,.039,d-.012,-4.2+w*(ix+.5),.044,-3.35+d*(iz+.5),t,.002)
}
beam(8.5,3.34,.17,0,1.66,-3.36);beam(.16,3.34,3.2,-4.17,1.66,-1.76);
box(8.38,.095,.033,0,.12,-3.25,darkwood,.008);
// Cabinet carcasses, recessed plinths and fine seams between individually bevelled doors.
box(7.55,.14,.76,0,.13,-2.79,black,.008);
// Open cabinet void beneath the cutout, with the full depth of an undermount sink.
box(4.59,.82,.8,-1.505,.62,-2.77,joint,.008);
box(2.21,.82,.8,2.695,.62,-2.77,joint,.008);box(.8,.58,.8,1.19,.50,-2.77,joint,.008);
box(.028,.82,.82,3.795,.62,-2.77,wood,.006);
function roundRect(w,h,r,cx=0,cy=0,path=new T.Shape()){
 const l=cx-w/2,b=cy-h/2,R=cx+w/2,t=cy+h/2;
 path.moveTo(l+r,b);path.lineTo(R-r,b);path.quadraticCurveTo(R,b,R,b+r);path.lineTo(R,t-r);
 path.quadraticCurveTo(R,t,R-r,t);path.lineTo(l+r,t);path.quadraticCurveTo(l,t,l,t-r);
 path.lineTo(l,b+r);path.quadraticCurveTo(l,b,l+r,b);path.closePath();return path;
}
const slab=roundRect(7.73,.98,.018);
slab.holes.push(roundRect(.70,.44,.047,1.19,-.06,new T.Path()));
const slabGeo=new T.ExtrudeGeometry(slab,{depth:.085,bevelEnabled:false,curveSegments:10});
slabGeo.rotateX(-Math.PI/2);physicalUV(slabGeo);
const slabMesh=new T.Mesh(slabGeo,stone);slabMesh.position.set(0,1.0375,-2.73);slabMesh.castShadow=slabMesh.receiveShadow=true;scene.add(slabMesh);
for(let i=0;i<10;i++){
 const x=-3.42+i*.76;
 if(i===2||i===3||i===4){for(let j=0;j<3;j++){let y=.36+j*.235;box(.736,.222,.045,x,y,-2.333,wood,.006);handle(x,y+.047,-2.297,.23)}}
 else{box(.736,.72,.05,x,.59,-2.33,wood,.007);handle(x,.89,-2.29,.23)}
}
box(7.7,1.15,.062,0,1.69,-3.23,stone,.005);
// Dark frame below overheads and subtle strip lighting.
box(7.64,.055,.48,0,2.22,-3.015,darkwood,.005);
for(let i=0;i<10;i++){
 const x=-3.42+i*.76;box(.744,.89,.51,x,2.72,-2.995,wood,.008);box(.733,.85,.05,x,2.72,-2.715,wood,.009);handle(x,2.35,-2.674,.18)
}
const stripMat=new T.MeshBasicMaterial({color:'#ffdba1',toneMapped:false});box(7.35,.021,.026,0,2.189,-2.76,stripMat,.002);
for(let x of [-2.7,-.9,.9,2.7]){let l=new T.PointLight('#ffd5a0',2.8,3.4,2);l.position.set(x,2.13,-2.68);scene.add(l)}
// Floor-to-ceiling cabinet and in-column oven/microwave.
box(.66,2.98,2.55,-3.79,1.56,-1.24,wood,.009);
for(let z of [-2.09,-1.25]){
 box(.055,2.84,.815,-3.425,1.56,z,wood,.008);
 const h=box(.035,.59,.024,-3.373,1.3,z+.29,brass,.008)
}
box(.052,.62,.78,-3.422,.52,-.31,wood,.008);
box(.052,.28,.78,-3.422,.98,-.31,wood,.008);
for(let [y,h] of [[1.49,.61],[2.13,.53]]){
 box(.055,h,.78,-3.416,y,-.31,black,.009);box(.065,h-.15,.62,-3.377,y-.035,-.31,glass,.013);box(.071,.039,.66,-3.337,y+h*.36,-.31,steel,.008);
 for(let z of [-.52,-.10]){let knob=cyl(.036,.036,.026,-3.377,y+h*.38,z,steel,24);knob.rotation.z=Math.PI/2}
}
box(.055,.47,.78,-3.42,2.67,-.31,wood,.008);
// Inset cooktop with glass and fine burner detailing.
box(.86,.025,.52,-1.15,1.137,-2.68,glass,.012);
for(let a of [-1.35,-.95])for(let b of [-2.81,-2.55]){
 let ring=new T.Mesh(new T.TorusGeometry(.098,.008,10,32),steel);ring.rotation.x=Math.PI/2;ring.position.set(a,1.154,b);scene.add(ring)
}
for(let i=0;i<4;i++)box(.018,.005,.018,-.78+i*.034,1.152,-2.91,mat('#d4c7ac',.45),.001);
// Stainless steel bowl with rounded corners, sloped walls and recessed drain.
const basinMat=new T.MeshPhysicalMaterial({color:'#b5b7b5',metalness:.86,roughness:.32,envMapIntensity:1.1,side:T.DoubleSide});
function ringPoints(w,d,r){const pts=[];for(let k=0;k<4;k++){const a=k*Math.PI/2,cx=(k===0||k===3?1:-1)*(w/2-r),cz=(k<2?1:-1)*(d/2-r);for(let j=0;j<8;j++){const ang=a+j*Math.PI/14;pts.push([cx+r*Math.cos(ang),cz+r*Math.sin(ang)])}}return pts}
const sinkRings=[[.754,.494,.066,1.119],[.702,.442,.047,1.117],[.646,.387,.050,1.074],[.566,.303,.046,.923],[.536,.273,.038,.911]],sinkPos=[],sinkIndices=[];
for(const [w,d,r,y] of sinkRings)for(const [x,z] of ringPoints(w,d,r))sinkPos.push(x+1.19,y,z-2.67);
const ringN=32;for(let k=0;k<sinkRings.length-1;k++)for(let j=0;j<ringN;j++){const a=k*ringN+j,b=k*ringN+(j+1)%ringN; sinkIndices.push(a,b,a+ringN,b,b+ringN,a+ringN)}
const sinkGeo=new T.BufferGeometry();sinkGeo.setAttribute('position',new T.Float32BufferAttribute(sinkPos,3));sinkGeo.setIndex(sinkIndices);sinkGeo.computeVertexNormals();
const bowlMesh=new T.Mesh(sinkGeo,basinMat);bowlMesh.receiveShadow=true;scene.add(bowlMesh);
const sinkFloor=new T.ShapeGeometry(roundRect(.537,.274,.038));sinkFloor.rotateX(-Math.PI/2);
const floorMesh=new T.Mesh(sinkFloor,basinMat);floorMesh.position.set(1.19,.911,-2.67);floorMesh.receiveShadow=true;scene.add(floorMesh);
cyl(.048,.048,.005,1.19,.916,-2.67,steel,48);cyl(.032,.032,.006,1.19,.919,-2.67,black,40);
for(let k=0;k<7;k++){const a=k*Math.PI*2/7;cyl(.003,.003,.002,1.19+.020*Math.cos(a),.923,-2.67+.020*Math.sin(a),steel,8)}
tube([[1.19,1.13,-2.97],[1.19,1.44,-2.97],[1.19,1.54,-2.86],[1.19,1.49,-2.73],[1.19,1.42,-2.72]],.024,steel);
cyl(.057,.057,.024,1.19,1.15,-2.97,steel);
// Side-mounted tap control: the metal hub overlaps the faucet body and the lever.
const mixerHub=cyl(.034,.034,.100,1.231,1.22,-2.97,steel,40);mixerHub.rotation.z=Math.PI/2;
tube([[1.266,1.22,-2.97],[1.303,1.236,-2.97],[1.303,1.345,-2.97]],.014,steel);
// Island with individually modelled waterfall sides, chamfered slabs and flush fluted panels.
box(3.5,.09,1.77,.25,1.15,.56,stone,.012);
box(.10,1.09,1.77,-1.45,.56,.56,stone,.009);box(.10,1.09,1.77,1.95,.56,.56,stone,.009);
box(3.27,.11,1.26,.25,.11,.34,black,.007);
box(3.25,.96,1.31,.25,.61,.37,joint,.01);
box(3.23,.94,.038,.25,.61,1.04,wood,.006);
for(let i=0;i<46;i++){const x=-1.32+i*.069;box(.04,.92,.042,x,.61,1.074,wood,.005)}
for(let i=0;i<4;i++){
 let x=-.97+i*.813;box(.79,.85,.043,x,.60,-.307,wood,.006);handle(x,.89,-.344,.22)
}
// Upholstered seating with padded rounded cushions, curved back and fine metallic frame.
for(let x of [-.86,.25,1.36]){
 const z=2.01;box(.54,.095,.49,x,.69,z,darkwood,.035);box(.53,.11,.48,x,.766,z,linen,.043);
 box(.53,.23,.083,x,.98,z+.205,linen,.032);
 for(let dx of [-.205,.205]){
  tube([[x+dx,.71,z-.165],[x+dx*1.12,.38,z-.205],[x+dx*1.2,.08,z-.24]],.021,black);
  tube([[x+dx,.91,z+.20],[x+dx,.70,z+.16],[x+dx*1.16,.35,z+.21],[x+dx*1.2,.08,z+.25]],.022,black);
  box(.025,.025,.42,x+dx,.30,z,black,.007)
 }
 box(.46,.027,.031,x,.30,z+.213,brass,.008)
}
// Suspended architectural lighting: black rods, flared brushed metal shades and diffusers.
const lightMat=new T.MeshBasicMaterial({color:'#fff0c9',toneMapped:false});
for(let x of [-.79,.25,1.29]){
 cyl(.012,.012,.61,x,2.94,.56,black);
 cyl(.065,.065,.08,x,2.61,.56,brass);cyl(.09,.22,.23,x,2.47,.56,brass);
 cyl(.183,.183,.023,x,2.345,.56,lightMat);let l=new T.SpotLight('#ffe2b4',4.8,4.5,.58,.65,2);l.position.set(x,2.32,.56);l.target.position.set(x,1.13,.56);scene.add(l,l.target)
}
// Ceramic vessels with hollow mouths, subtle glaze grain, a serving bowl and realistic foliage.
function speckledGlaze(base,seed){
 const c=document.createElement('canvas');c.width=c.height=256;const ctx=c.getContext('2d'),r=rng(seed);
 ctx.fillStyle=base;ctx.fillRect(0,0,256,256);
 for(let i=0;i<3300;i++){ctx.fillStyle=r()<.55?'rgba(70,50,29,.075)':'rgba(255,255,250,.15)';ctx.fillRect(r()*256,r()*256,.6+r()*1.6,.6+r()*1.4)}
 const t=tex(c);return new T.MeshPhysicalMaterial({map:t,roughness:.48,clearcoat:.22,clearcoatRoughness:.48,envMapIntensity:.65,side:T.DoubleSide});
}
const creamGlaze=speckledGlaze('#d9cfbc',210),taupeGlaze=speckledGlaze('#94816d',261),clayGlaze=speckledGlaze('#9c6b51',280);
function latheObject(x,y,z,m,profile,scale=1){
 const pts=profile.map(([r,h])=>new T.Vector2(r*scale,h*scale));
 const o=new T.Mesh(new T.LatheGeometry(pts,64),m);o.position.set(x,y,z);o.castShadow=true;o.receiveShadow=true;scene.add(o);return o;
}
function vase(x,y,z,m,scale=1){return latheObject(x,y,z,m,[[0,0],[.10,0],[.139,.025],[.164,.10],[.157,.19],[.132,.26],[.091,.31],[.065,.35],[.064,.415],[.080,.423],[.080,.438],[.060,.438],[.052,.419],[.052,.37],[.074,.31],[.114,.26],[.140,.18],[.140,.09],[.115,.036],[0,.036]],scale)}
vase(.93,1.195,.3,creamGlaze,.94);vase(1.25,1.195,.35,taupeGlaze,.59);
latheObject(-.64,1.195,.61,taupeGlaze,[[0,0],[.17,0],[.21,.026],[.273,.083],[.29,.12],[.285,.133],[.265,.134],[.248,.105],[.194,.048],[.16,.028],[0,.028]],1);
const fruitMats=[mat('#a9a45e',.65),mat('#b7a16b',.64),mat('#a17b55',.55),mat('#d2b66e',.62)];
for(let i=0;i<5;i++){const a=i*2.399,r=i===4?.02:.137,x=-.64+Math.cos(a)*r,z=.61+Math.sin(a)*r,y=1.34+(i===4?.06:0);const fruit=sphere(.080+(i%3)*.005,x,y,z,fruitMats[i%4],1,.88,1);fruit.rotation.z=.15*Math.sin(a);tube([[x,y+.059,z],[x+.009,y+.092,z-.006]],.0045,darkwood)}
box(.30,.044,.42,-2.61,1.15,-2.6,darkwood,.005);box(.25,.03,.36,-2.60,1.186,-2.61,warm,.003);
vase(2.71,1.122,-2.7,clayGlaze,1.04);
// Leaf color map with a central vein, secondary veins and tapering curved blade geometry.
function leafTexture(){
 const c=document.createElement('canvas');c.width=128;c.height=256;const ctx=c.getContext('2d'),r=rng(231);
 const g=ctx.createLinearGradient(0,0,128,210);g.addColorStop(0,'#405b35');g.addColorStop(.48,'#819b59');g.addColorStop(1,'#3c5830');ctx.fillStyle=g;ctx.fillRect(0,0,128,256);
 for(let i=0;i<2500;i++){ctx.fillStyle=r()<.5?'rgba(240,255,190,.075)':'rgba(12,40,9,.09)';ctx.fillRect(r()*128,r()*256,1+r()*2,1+r()*3)}
 ctx.strokeStyle='#a9bb7d';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(64,256);ctx.quadraticCurveTo(61,130,64,0);ctx.stroke();
 for(let i=0;i<11;i++){const y=235-i*20;for(let side of [-1,1]){ctx.strokeStyle='rgba(208,221,154,.43)';ctx.lineWidth=.8;ctx.beginPath();ctx.moveTo(64,y);ctx.quadraticCurveTo(64+side*24,y-10,64+side*61,y-35);ctx.stroke()}}
 return tex(c)
}
const leafMap=leafTexture(),leafMats=['#d5ddb7','#a9bd90','#b9cba0'].map(c=>new T.MeshPhysicalMaterial({color:c,map:leafMap,roughness:.72,clearcoat:.10,side:T.DoubleSide,envMapIntensity:.55}));
function leaf(origin,dir,length,width,m,twist){
 const vertices=[],uv=[],indices=[],rows=14,cols=5;
 for(let i=0;i<=rows;i++){const t=i/rows,span=Math.pow(Math.sin(Math.PI*t),.72)*width;
 for(let j=0;j<=cols;j++){const u=j/cols*2-1;vertices.push(u*span/2,length*t,.038*Math.sin(Math.PI*t)*(1-u*u)-.050*t*t+twist*u*t);uv.push(j/cols,t)}}
 for(let i=0;i<rows;i++)for(let j=0;j<cols;j++){const a=i*(cols+1)+j,b=a+cols+1;indices.push(a,b,a+1,b,b+1,a+1)}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(vertices,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(indices);g.computeVertexNormals();
 const o=new T.Mesh(g,m);o.position.copy(origin);o.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),dir.clone().normalize());o.castShadow=true;scene.add(o);
}
function plant(x,y,z,scale,branches){
 const r=rng(111+branches);
 for(let i=0;i<branches;i++){const a=i*2.399,spread=(.16+r()*.16)*scale,height=(.30+r()*.25)*scale;
 const end=new T.Vector3(x+Math.cos(a)*spread,y+height,z+Math.sin(a)*spread);
 tube([[x,y,z],[x+Math.cos(a)*spread*.5,y+height*.6,z+Math.sin(a)*spread*.5],end.toArray()],.0045*scale,darkwood);
 for(let j=0;j<3;j++){const t=.53+j*.20,origin=new T.Vector3(x+(end.x-x)*t,y+(end.y-y)*t,z+(end.z-z)*t),ang=a+(j%2?1.3:-.7);
 leaf(origin,new T.Vector3(Math.cos(ang),.40+j*.21,Math.sin(ang)),(.15+r()*.06)*scale,(.057+r()*.022)*scale,leafMats[(i+j)%3],(r()-.5)*.024)}
 }}
plant(2.71,1.55,-2.7,1.05,7);
plant(.93,1.60,.3,.68,4);
// Balanced warm architectural key light, diffuse sky bounce and subtle accent lighting.
scene.add(new T.HemisphereLight('#f6f1e7','#756757',.84));
let key=new T.DirectionalLight('#fff1d8',2.25);key.position.set(5.3,8,5);key.castShadow=true;
key.shadow.mapSize.set(innerWidth<800?1024:2048,innerWidth<800?1024:2048);key.shadow.camera.left=-7;key.shadow.camera.right=7;key.shadow.camera.top=7;key.shadow.camera.bottom=-7;key.shadow.camera.near=.5;key.shadow.camera.far=19;key.shadow.bias=-.00025;key.shadow.normalBias=.018;key.shadow.radius=3.5;scene.add(key);
let fill=new T.DirectionalLight('#dce8f4',.60);fill.position.set(-4,5,3);scene.add(fill);
let rim=new T.DirectionalLight('#ffe0b0',.38);rim.position.set(4,4,-4);scene.add(rim);
const ground=box(140,.1,140,0,-.28,0,mat('#b6ad9e',.9,0,.25));ground.castShadow=false;
// Ambient-contact patches make the objects visibly rest on the floor without costly AO postprocessing.
const contactCanvas=document.createElement('canvas');contactCanvas.width=contactCanvas.height=128;const cctx=contactCanvas.getContext('2d');const cg=cctx.createRadialGradient(64,64,2,64,64,64);cg.addColorStop(0,'rgba(31,25,18,.45)');cg.addColorStop(.58,'rgba(31,25,18,.19)');cg.addColorStop(1,'rgba(31,25,18,0)');cctx.fillStyle=cg;cctx.fillRect(0,0,128,128);const shadowTexture=new T.CanvasTexture(contactCanvas);function contactPatch(x,z,w,d,opacity=.85){const p=new T.Mesh(new T.PlaneGeometry(w,d),new T.MeshBasicMaterial({map:shadowTexture,transparent:true,opacity,depthWrite:false}));p.rotation.x=-Math.PI/2;p.position.set(x,.067,z);p.renderOrder=1;scene.add(p)}contactPatch(.25,.55,4.35,2.5,1);for(let x of [-.86,.25,1.36])contactPatch(x,2.01,.9,.85,.8);for(let x=-3.3;x<3.8;x+=1.25)contactPatch(x,-2.65,2,1.7,.8);
let visible=true;const observer=new IntersectionObserver(es=>{visible=es[0].isIntersecting;dirty=true},{rootMargin:'100px'});observer.observe(viewer);
function resize(){let w=viewer.clientWidth,h=viewer.clientHeight;if(!w||!h)return;renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix();dirty=true}new ResizeObserver(resize).observe(viewer);resize();
let dragging=false,lastX=0,lastY=0,touchMode=false;
canvas.addEventListener('pointerdown',e=>{if(e.pointerType==='touch'){touchMode=true;return}dragging=true;lastX=e.clientX;lastY=e.clientY;canvas.setPointerCapture(e.pointerId)});
canvas.addEventListener('pointermove',e=>{if(!dragging)return;goal.theta=Math.max(-.4,Math.min(1.18,goal.theta-(e.clientX-lastX)*.006));goal.phi=Math.max(.55,Math.min(1.32,goal.phi+(e.clientY-lastY)*.005));lastX=e.clientX;lastY=e.clientY;dirty=true});
for(const ev of ['pointerup','pointercancel'])canvas.addEventListener(ev,()=>dragging=false);
let tx=0,ty=0,tstart=false,activeTouch=false;
canvas.addEventListener('touchstart',e=>{if(e.touches.length===1){tx=e.touches[0].clientX;ty=e.touches[0].clientY;tstart=true;activeTouch=false}},{passive:true});
canvas.addEventListener('touchmove',e=>{if(!tstart||e.touches.length!==1)return;let x=e.touches[0].clientX,y=e.touches[0].clientY;if(!activeTouch&&Math.abs(x-tx)>10&&Math.abs(x-tx)>Math.abs(y-ty))activeTouch=true;if(activeTouch){goal.theta=Math.max(-.4,Math.min(1.18,goal.theta-(x-tx)*.009));dirty=true;tx=x;ty=y}},{passive:true});
canvas.addEventListener('touchend',()=>{tstart=false;activeTouch=false});
function zoom(d){goal.r=Math.max(7.7,Math.min(17,goal.r+d));dirty=true}
document.querySelector('#zoom-in').onclick=()=>zoom(-1.1);document.querySelector('#zoom-out').onclick=()=>zoom(1.1);
document.querySelector('#reset-view').onclick=()=>{Object.assign(goal,defaultView);dirty=true};
viewer.tabIndex=0;viewer.addEventListener('keydown',e=>{if(e.target!==viewer)return;if(['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','+','-'].includes(e.key)){e.preventDefault();if(e.key==='ArrowLeft')goal.theta=Math.min(1.18,goal.theta+.15);if(e.key==='ArrowRight')goal.theta=Math.max(-.4,goal.theta-.15);if(e.key==='ArrowUp')goal.phi=Math.max(.55,goal.phi-.08);if(e.key==='ArrowDown')goal.phi=Math.min(1.32,goal.phi+.08);if(e.key==='+')zoom(-1);if(e.key==='-')zoom(1);dirty=true}});
window.addEventListener('rocha-material',e=>{if(e.detail.type==='stone'){const v=stoneTextures[e.detail.value];stone.map=v.color;stone.normalMap=v.normal;stone.roughnessMap=v.rough;stone.roughness=e.detail.value==='compact'?.72:.55;stone.clearcoat=e.detail.value==='compact'?.10:.28;stone.needsUpdate=true}else{applyWood(e.detail.value)}dirty=true});
function draw(){requestAnimationFrame(draw);if(!visible)return;let delta=Math.abs(goal.theta-state.theta)+Math.abs(goal.phi-state.phi)+Math.abs(goal.r-state.r);if(!dirty&&delta<.001)return;for(let k in state)state[k]+=(goal[k]-state[k])*(reduce?1:.15);let r=state.r*(camera.aspect<1.1?1.23:1);camera.position.set(target.x+r*Math.sin(state.phi)*Math.sin(state.theta),target.y+r*Math.cos(state.phi),target.z+r*Math.sin(state.phi)*Math.cos(state.theta));camera.lookAt(target);renderer.render(scene,camera);renderer.shadowMap.autoUpdate=false;dirty=false;viewer.classList.add('ready')}
draw();
};
const loadScript=src=>new Promise((resolve,reject)=>{const script=document.createElement('script');script.src=src;script.onload=resolve;script.onerror=reject;document.head.append(script)});
async function bootStudio(){try{if(!window.THREE)await loadScript('assets/vendor/three.min.js');if(location.protocol==='file:'&&!window.ROCHA_TEXTURES)await loadScript('assets/js/texture-data.js');startStudio()}catch(e){console.warn('3D indisponível',e);document.querySelector('#viewer-hint').textContent='Visualização estática · 3D indisponível neste dispositivo';document.querySelector('.viewer-actions').hidden=true}}
if('IntersectionObserver' in window){const boot=new IntersectionObserver(entries=>{if(entries.some(e=>e.isIntersecting)){boot.disconnect();bootStudio()}},{rootMargin:'600px'});boot.observe(viewer)}else bootStudio();
})();
