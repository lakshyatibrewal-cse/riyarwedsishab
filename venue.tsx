import * as T from 'three'
import {Suspense,useMemo,useRef,useState} from 'react'
import {useFrame} from '@react-three/fiber'
import {useGLTF,useTexture,AdaptiveDpr} from '@react-three/drei'
import portico from './atelier.glb?url'
const files=import.meta.glob<string>(['./*.webp','!./garden.webp','!./mandap.webp'],{eager:true,import:'default'})
export const art=(n:string)=>files['./'+n+'.webp']
const way=[[0,0],[0,20],[12,40],[25,65],[25,90],[8,120],[-20,150],[-30,180],[-12,210],[18,245],[30,275],[12,310],[0,345],[0,369],[0,379],[0,407]]
export const route=new T.CatmullRomCurve3(way.map(([x,z])=>new T.Vector3(x,1.7,-z)))
route.arcLengthDivisions=3000
const lengths=route.getLengths(3000),L=route.getLength()
export const stops=[0,1,4,7,10,13,14].map(i=>lengths[i*200])
export const end=stops[6]
export const at=(s:number)=>route.getPointAt(T.MathUtils.clamp(s/L,0,1))
const yaw=(s:number)=>{const t=route.getTangentAt(T.MathUtils.clamp(s/L,0,1));return Math.atan2(-t.x,-t.z)}
export const motion={goal:0,p:0,s:0,paused:false,update:()=>{}}
const smooth=(v:number,a:number,b:number)=>T.MathUtils.smoothstep(v,a,b)
export function move(dt:number){
 const m=motion
 if(m.paused)return
 const tick=Math.min(.075,dt)
 m.p+=T.MathUtils.clamp(T.MathUtils.damp(m.p,m.goal,6,tick)-m.p,-tick*.54,tick*.54)
 if(Math.abs(m.goal-m.p)<.00005)m.p=m.goal
 const i=Math.min(5,Math.floor(m.p)),f=m.p-i
 m.s=stops[i]+(stops[i+1]-stops[i])*(f-.78*Math.sin(f*2*Math.PI)/(2*Math.PI))
 m.update()
}

useGLTF.preload(portico)
const [,,C,S,H,W]=stops
const stages=[C,S,H,W]
const angle=[-1.19,1.19,-1.19,0]
const photos=['jalsa','premiere','vrindavan','vows']
const gold=new T.MeshStandardMaterial({color:'#daa45d',metalness:.58,roughness:.29})
const light=new T.MeshBasicMaterial({color:new T.Color(4,2.3,.64),toneMapped:false})
const silk=new T.MeshStandardMaterial({color:'#711424',roughness:.89})
const floor=(s:number)=>at(s).setY(0)
const axis=(s:number)=>new T.Vector3(Math.cos(yaw(s)),0,-Math.sin(yaw(s)))
const pos=(s:number,x:number,y=0)=>floor(s).addScaledVector(axis(s),x).setY(y)
const near=(s:number,n:number)=>Math.abs(s-n)
function tex(t:T.Texture){t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;return t}
function useSurface(name:string,repeat=1){
 const maps=useTexture(['','normal','rough','ao'].map(k=>art(name+k)))
 return useMemo(()=>{
 const [map,normalMap,roughnessMap,aoMap]=maps.map(m=>m.clone())
 tex(map)
 for(const t of [map,normalMap,roughnessMap,aoMap]){
 t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(repeat,repeat);t.needsUpdate=true}
 return new T.MeshStandardMaterial({map,normalMap,roughnessMap,aoMap,aoMapIntensity:.62,normalScale:new T.Vector2(.48,.48),roughness:.88,metalness:.08})
 },[name,repeat])
}
function pathGeometry(a:number,b:number,width:number,y:number,carpet=false){
 const p:number[]=[],uv:number[]=[],indices:number[]=[],colors:number[]=[]
 const count=Math.ceil((b-a)*2)
 for(let j=0;j<=count;j++){
 const s=a+j*(b-a)/count
 const w=width*(carpet ? .91+.09*smooth(s,a,a+9)*(b>L-2?1:1-smooth(s,b-9,b)):1)
 for(const k of [-1,1]){
 p.push(...pos(s,w*k,y).toArray());uv.push((k+1)/2,(s-a)/(width*2))
 const t=smooth(s,30,50)-smooth(s,S-55,S-31)+smooth(s,S+30,H-28)-smooth(s,H+15,W-42)
 colors.push(1,1-t*.18,1-t*.37)}
 let i=j*2;if(j)indices.push(i-2,i-1,i,i,i-1,i+1)}
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(p,3));geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));geo.setIndex(indices);geo.computeVertexNormals();return geo
}
function glowMap(){
 const c=document.createElement('canvas');c.width=c.height=128
 const ctx=c.getContext('2d')!,g=ctx.createRadialGradient(64,64,0,64,64,64)
 g.addColorStop(0,'#fff');g.addColorStop(.24,'#ffffff60');g.addColorStop(1,'#ffffff00')
 ctx.fillStyle=g;ctx.fillRect(0,0,128,128);return new T.CanvasTexture(c)
}
const halo=glowMap()
function world(nodes:Record<string,T.Object3D>,stone:T.Material,marble:T.MeshStandardMaterial,rug:T.Material,trees:T.Texture,wall:T.Texture){
 const root=new T.Group(),batches=new Map<string,{s:number,g:T.BufferGeometry,m:T.Material,items:T.Matrix4[]}>()
 marble.vertexColors=true
 function put(s:number,n:string,g:T.BufferGeometry,m:T.Material,p:T.Vector3,r=0,x=1,y=x,z=x){
 const key=n+Math.floor(s/28)
 if(!batches.has(key))batches.set(key,{s,g,m,items:[]})
 const a=new T.Object3D();a.position.copy(p);a.rotation.y=r;a.scale.set(x,y,z);a.updateMatrix()
 batches.get(key)!.items.push(nodes[n]?a.matrix.multiply(nodes[n].matrix):a.matrix)
 }
 const plane=new T.PlaneGeometry(),flat=new T.PlaneGeometry().rotateX(-Math.PI/2)
 const shadow=new T.MeshBasicMaterial({map:halo,color:'#331809',transparent:true,opacity:.87,depthWrite:false})
 const glow=new T.MeshBasicMaterial({map:halo,color:'#ffb650',transparent:true,opacity:.58,depthWrite:false,blending:T.AdditiveBlending})
 const beam=new T.BoxGeometry(1,1,1)
 const foliage=new T.MeshStandardMaterial({map:tex(trees),alphaTest:.32,side:T.DoubleSide,roughness:1})
 const gradient=document.createElement('canvas');gradient.width=2;gradient.height=128
 const ctx=gradient.getContext('2d')!,wash=ctx.createLinearGradient(0,0,0,128)
 wash.addColorStop(0,'black');wash.addColorStop(.25,'white');wash.addColorStop(1,'white')
 ctx.fillStyle=wash;ctx.fillRect(0,0,2,128)
 const facade=new T.MeshStandardMaterial({map:tex(wall),alphaMap:new T.CanvasTexture(gradient),transparent:true,side:T.DoubleSide})
 wall.wrapS=T.MirroredRepeatWrapping
 for(const k of [-1,1]){
 const vertices:number[]=[],indices:number[]=[],uv:number[]=[]
 for(let i=0;i<=Math.floor(L);i++){
 const n=i*3
 for(let j=0;j<3;j++){
 vertices.push(...pos(i,k*[15,15,15][j],[-.2,10,16][j]).toArray())
 uv.push(i/28,[0,.71,1][j])
 if(i&&j){let a=n+j;indices.push(a-4,a-3,a,a-4,a,a-1)}}
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(vertices,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(indices);g.computeVertexNormals()
 const perimeter=new T.Mesh(g,facade);perimeter.renderOrder=-5;root.add(perimeter)
 }
 function inst(s:number,n:string,m:T.Material,x:number,scale=1){
 put(s,n,(nodes[n] as T.Mesh).geometry,m,pos(s,x),yaw(s),scale)
 }
 for(const [a,b,w,y] of [[0,L,7,0],[S-45,S+32,1.72,.022],[W-51,L,1.65,.022]]){
 const mesh=new T.Mesh(pathGeometry(a,b,w,y,!!y),y?rug:marble)
 mesh.receiveShadow=true;root.add(mesh)}
 for(let s=0;s<L;s+=2.5){
 const cinema=near(s,S)<33,ceremony=s>W-40
 for(const k of [-1,1]){
 const facing=stages.findIndex((n,i)=>i<3&&near(n,s)<15&&k===(i===1?-1:1))
 if(facing>=0)continue
 if(s<10)continue
 if(s%5===0&&!cinema&&!ceremony){
 const h=6+1.15*Math.sin(s*1.31+k)
 put(s,'tree',plane,foliage,pos(s,k*(6.8+.55*Math.cos(s)),h/2-.13),yaw(s)-k*1.22,h*1.62,h,1)
 put(s,'low',plane,foliage,pos(s,k*4.5,.72),yaw(s)-k*1.41,5.7,1.83,1)
 }
 if(s<W-1&&s%5===0&&(cinema||ceremony||s<31||s>S+28&&s<H-43||s>H+32)){
 for(const n of ['Pillar','Gilding'])inst(s,n,n==='Pillar'?stone:gold,k*4.465,1.22)
 const first=pos(s,k*4.25,6.78),last=pos(s+5,k*4.25,6.78)
 if(s+5<W-1&&((s<26)||(s>S+28&&s<H-48)||(s>H+32)||(cinema&&s+5<S+33))){
 const mid=first.clone().lerp(last,.5)
 put(s,'lintel',beam,stone,mid,Math.atan2(first.x-last.x,first.z-last.z),1.04,.48,first.distanceTo(last)+.88)
 put(s,'trim',beam,gold,mid.clone().setY(6.54),Math.atan2(first.x-last.x,first.z-last.z),1.13,.09,first.distanceTo(last)+.89)}
 put(s,'contact',flat,shadow,pos(s,k*4.25,.04),yaw(s),3.2,1,3.2)}
 if((cinema||ceremony)&&s<W+7){
 inst(s,'Bollard',gold,k*1.96)
 if(s+2.5<W+7){
 const curve=new T.CatmullRomCurve3([pos(s,k*1.96,.89),pos(s+1.25,k*1.96,.55),pos(s+2.5,k*1.96,.89)])
 const rope=new T.Mesh(new T.TubeGeometry(curve,12,.034,6),silk)
 rope.userData.s=s;root.add(rope)}
 }
 if((s%5===0||ceremony)&&s<W+10){
 const x=k*(cinema?3.2:2.83),size=.52+.18*Math.sin(s)
 inst(s,'Lamp',gold,x,size);inst(s,'Glass',light,x,size)
 put(s,'aura',plane,glow,pos(s,x,size*.57),yaw(s),size*2)
 put(s,'contact',flat,shadow,pos(s,x,.03),yaw(s),1.2,1,1.2)}
 }}
 const bead=new T.SphereGeometry(.043,6,4)
 for(const n of [18,25,C-36,C-27,C+25,C+32,S-32,S-28,S+32,S+40,H-32,H-24,H+31,W-34,W-28,W-24]){
 const points:T.Vector3[]=[]
 for(let j=-18;j<=18;j++){
 const p=pos(n,j*.32,4.65+.0042*j*j)
 points.push(p)
 put(n,'bead',bead,light,p)
 put(n,'light',plane,glow,p,yaw(n),.49)}
 const cord=new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(points),42,.009,4),gold)
 cord.userData.s=n;root.add(cord)
 }
 for(const {s,g,m,items} of batches.values()){
 const mesh=new T.InstancedMesh(g,m,items.length)
 items.forEach((a,i)=>mesh.setMatrixAt(i,a));mesh.userData.s=s
 mesh.castShadow=m===stone||m===gold;mesh.receiveShadow=true;root.add(mesh)}
 return root
}
function Panel({name,w,h,y=0}:{name:string,w:number,h:number,y?:number}){
 const sheet=useTexture(art(name==='flowers'?'events':name))
 const map=useMemo(()=>{const t=tex(sheet.clone());if(name==='flowers'){t.offset.y=.67;t.repeat.y=.326}t.needsUpdate=true;return t},[sheet])
 return <mesh position-y={y+h/2}><planeGeometry args={[w,h]}/><meshBasicMaterial map={map} alphaTest={.39} toneMapped={false}/></mesh>
}
function Destination({i}:{i:number}){
 const n=stages[i],a=yaw(n)+angle[i],dist=i===3?23:11
 const p=floor(n).add(new T.Vector3(-Math.sin(a),0,-Math.cos(a)).multiplyScalar(dist))
 const map=tex(useTexture(art(photos[i])))
 const geo=useMemo(()=>{
 const w=i===3?49:24,h=w/1.777
 const g=new T.PlaneGeometry(w,h,64,32),v=g.attributes.position,rgba=[]
 for(let j=0;j<v.count;j++){
 const x=v.getX(j),y=v.getY(j)+h/2-(i===3?3.5:1.7)
 rgba.push(1,1,1,smooth(w/2-Math.abs(x),0,w*.065)*smooth(h/2-v.getY(j),0,.96))
 v.setXYZ(j,x,Math.max(y,.045),x*x*.009+Math.max(0,-y)*2.6)}
 g.setAttribute("color",new T.Float32BufferAttribute(rgba,4));g.computeVertexNormals();return g
 },[i])
 const layer=useRef<T.MeshBasicMaterial>(null!)
 useFrame(()=>{layer.current.opacity=i===3?1:1-smooth(Math.abs(n-motion.s),19,34)})
 return <mesh position={p} rotation-y={a} geometry={geo}><meshBasicMaterial ref={layer} transparent vertexColors alphaTest={.01} map={map} toneMapped={false}/></mesh>
}
function Portal({s,name,w,h}:{s:number,name:string,w:number,h:number}){
 return <group position={floor(s)} rotation-y={yaw(s)}><Panel name={name} w={w} h={h}/></group>
}
function Doors(){
 const wood=useSurface('door')
 const pair=useRef<T.Group>(null!)
 useFrame(()=>{pair.current.children.forEach((g,i)=>g.rotation.y=(1-2*i)*1.53*smooth(motion.s,0,5))})
 return <group position-z={-8.25} ref={pair}>{[-1,1].map((k,i)=>{
 const g=new T.PlaneGeometry(4.5,8.6),uv=g.attributes.uv
 for(let j=0;j<uv.count;j++)uv.setX(j,uv.getX(j)*.5+i*.5)
 return <group key={k} position-x={k*4.2}><mesh geometry={g} material={wood} position={[-k*2.24,4.3,0]}/></group>})}</group>
}
const portals:[number,string,number,number][]=[
 [8,'royal',19.4,9.1],[C-32,'flowers',18,8.4],
 [C+25,'flowers',19,9],[S-24,'cinema',16,8.5],[S+18,'cinema',14,7.2],
 [S+38,'arch',18,9.6],[H-27,'royal',15,8],
 [H+22,'flowers',18,8.5],[W-39,'arch',16,8.2],[W-20,'royal',19,9.3]]
const day=new T.Color('#ffeacd'),night=new T.Color('#311b26'),sky=new T.Color(),lamp=new T.Color('#ffae6c')
const q=new T.Quaternion(),e=new T.Euler(0,0,0,'YXZ')
function Water({s,x,r}:{s:number,x:number,r:number}){
 const image=useTexture(art(s>W-40?'vows':s>H-65?'vrindavan':'passage'));const t=useMemo(()=>{const map=tex(image.clone());map.repeat.y=-1;map.offset.y=1;map.needsUpdate=true;return map},[image])
 const m=useRef<T.MeshPhysicalMaterial>(null!)
 useFrame(()=>{m.current.opacity=.68+.07*Math.sin(motion.s*2)})
 return <mesh position={pos(s,x,r>2?.065:.41)} rotation-x={-Math.PI/2}>
 <circleGeometry args={[r,64]}/><meshPhysicalMaterial ref={m} map={t} color="#9cbab4" roughness={.1} metalness={.12} clearcoat={1} transparent envMapIntensity={.9}/></mesh>
}
function Reveal({s}:{s:number}){
 const ref=useRef<T.Group>(null!)
 const fabric=useMemo(()=>{
 const g=new T.PlaneGeometry(5,7,128,16),v=g.attributes.position
 for(let i=0;i<v.count;i++){const x=v.getX(i);v.setZ(i,.14*Math.sin(14*x)+.045*Math.sin(x*32)+.1*Math.cos(v.getY(i)))}
 g.computeVertexNormals();return g},[])
 useFrame(()=>{ref.current.children.forEach((m,j)=>{m.position.x=(j*2-1)*(2.46+3.4*smooth(motion.s,s-15,s-4))})})
 return <group ref={ref} position={floor(s)} rotation-y={yaw(s)}>{[1,2].map(i=><mesh key={i} position-y={3.45} geometry={fabric}><meshPhysicalMaterial color="#770e22" sheen={1} sheenColor="#e9987b" roughness={.6} side={T.DoubleSide}/></mesh>)}</group>
}
export function Venue(){
 const {nodes,scene:pack}=useGLTF(portico);pack.updateMatrixWorld(true)
 const stone=useSurface('stone'),marble=useSurface('marble',3),rug=useSurface('rug')
 const [trees,facade,env]=useTexture(['flora','passage','sky'].map(art))
 const hall=useMemo(()=>world(nodes,stone,marble,rug,trees,facade),[nodes])
 const [zone,setZone]=useState(0)
 const sun=useRef<T.DirectionalLight>(null!),hemi=useRef<T.HemisphereLight>(null!)
 const small=innerWidth<760||navigator.hardwareConcurrency<5
 useFrame(({camera,scene,gl,performance},dt)=>{
 if(motion.paused)return
 move(dt)
 const s=motion.s
 if(Math.abs(motion.p-motion.goal)>.04)performance.regress()
 const z=Math.floor(s/22);if(z!==zone)setZone(z)
 const a=at(s),b=at(s+3)
 if(camera instanceof T.PerspectiveCamera){
 const fov=55+Math.max(0,Math.min(1,1.35-camera.aspect))*14
 if(camera.fov!==fov){camera.fov=fov;camera.updateProjectionMatrix()}}
 a.y+=.1*Math.sin(s*.12)
 let theta=Math.atan2(a.x-b.x,a.z-b.z),pitch=.044+.18*(1-smooth(s,0,6))
 for(let i=0;i<4;i++){
 const delta=s-stages[i]
 const f=smooth(delta,i===3?-23:-21,-1.5)*(1-smooth(delta,1.5,19))
 theta+=(yaw(stages[i])+angle[i]-theta)*f
 pitch+=(i===3?.21:.14)*f
 }
 camera.position.copy(a)
 q.setFromEuler(e.set(pitch,theta,0))
 camera.quaternion.slerp(q,1-Math.exp(-15*dt))
 const dark=smooth(s,C+10,S-28)-smooth(s,S+17,H-38)+.94*smooth(s,H+19,W-25)
 sky.copy(day).lerp(night,dark)
 scene.background=sky;scene.fog!.color.copy(sky)
 sun.current.intensity=2.12-1.15*dark;hemi.current.intensity=1.65-.86*dark
 sun.current.color.set('#fff1dc').lerp(lamp,dark)
 sun.current.position.copy(a).add(new T.Vector3(-8,11,7));sun.current.target.position.copy(a);sun.current.target.updateMatrixWorld()
 hall.children.forEach(m=>{if(m.userData.s!==undefined)m.visible=m.userData.s>s-39&&m.userData.s<s+(small?58:82)})
 gl.toneMapping=T.ACESFilmicToneMapping;gl.toneMappingExposure=1.05
 })
 const local=(s:number)=>Math.abs(zone*22-s)<(small?81:99)
 tex(env);env.mapping=T.EquirectangularReflectionMapping
 return <>
 <AdaptiveDpr/><primitive object={env} attach="environment"/>
 <fog attach="fog" args={['#ffdfb4',25,61]}/>
 <hemisphereLight ref={hemi} args={['#fff1df','#dcb498',1.7]}/>
 <directionalLight ref={sun} castShadow={!small} shadow-mapSize={[1024,1024]} shadow-normalBias={.04} shadow-camera-left={-13} shadow-camera-right={13} shadow-camera-top={13} shadow-camera-bottom={-13}/>
 <mesh rotation-x={-Math.PI/2} position={[0,-.03,-220]}><planeGeometry args={[400,600]}/><meshStandardMaterial map={trees} color="#5d5934"/></mesh>
 <primitive object={hall}/>
 <Doors/>
 {portals.map(([s,name,w,h])=>local(s)&&<Suspense key={s}><Portal {...{s,name,w,h}}/></Suspense>)}
 {stages.map((s,i)=>local(s)&&<Suspense key={s}><Destination i={i}/></Suspense>)}
 {[S-19,W-18].map(s=><Reveal key={s} s={s}/>)}
 {[-1,1].map(k=><group key={k}>
 {[4.8,46,C-21,W-10].map(s=>local(s)&&<group key={s}><mesh position={pos(s,k*(s<8?4.45:3.9),1.1)} scale={1.46} geometry={(nodes.Basin as T.Mesh).geometry} material={stone} castShadow/><Suspense><Water s={s} x={k*(s<8?4.45:3.9)} r={1.3}/></Suspense></group>)}
 {[H-19,H-9,W-9,W+3].map(s=>local(s)&&<Suspense key={s}><Water s={s} x={k*5.6} r={3}/></Suspense>)}
 </group>)}
 </>
}

