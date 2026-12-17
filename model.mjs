import * as T from 'three'
import {GLTFExporter} from 'three/examples/jsm/exporters/GLTFExporter.js'
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import fs from 'node:fs'
globalThis.FileReader=class{async readAsArrayBuffer(b){this.result=await b.arrayBuffer();this.onloadend()}}
const scene=new T.Group()
function model(name,parts){
 const m=new T.Mesh(mergeGeometries(parts.map(g=>g.index?g.toNonIndexed():g)))
 m.name=name;scene.add(m)
}
function lathe(values,res=48){return new T.LatheGeometry(values.map(([x,y])=>new T.Vector2(x,y)),res)}
const pillars=[lathe([[0,0],[.57,0],[.57,.2],[.5,.22],[.5,.39],[.54,.44],[.5,.5],[.38,.55],[.35,.8],[.43,.94],[.39,1],[.35,1.05],[.28,4.8],[.39,4.9],[.4,5],[.31,5.1],[.49,5.26],[.58,5.38],[.58,5.55],[0,5.55]])]
for(let j=0;j<24;j++){
 let a=j*Math.PI/12
 for(let y of [.67,5.24])pillars.push(new T.SphereGeometry(.104,8,6).scale(.76,1.64,1.38).translate(0,y,y<1?.34:.388).rotateY(a))
 pillars.push(new T.CylinderGeometry(.032,.042,3.76,6).rotateX(-.018).translate(0,2.92,.31).rotateY(a))
}
model('Pillar',pillars)
model('Gilding',[.19,.44,.95,1.05,4.85,5,5.4].map((y,i)=>new T.TorusGeometry([.57,.53,.42,.36,.35,.396,.58][i],.025,8,48).rotateX(-Math.PI/2).translate(0,y,0)))
model('Bollard',[lathe([[0,0],[.21,0],[.21,.04],[.15,.065],[.12,.09],[.09,.1],[.06,.16],[.055,.24],[.032,.26],[.032,.86],[.055,.89],[.055,.94],[.04,.96],[0,.96]],24),new T.SphereGeometry(.082,24,16).translate(0,1,0)])
model('Lamp',[lathe([[0,0],[.27,0],[.29,.05],[.17,.1],[.13,.16],[.19,.22],[.26,.26],[.26,.32],[.2,.34],[.2,.81],[.29,.85],[.2,.91],[.17,.95],[.15,1.03],[.06,1.09],[.035,1.2],[0,1.25]],8)])
model('Glass',[new T.CylinderGeometry(.206,.206,.46,8,1,true).translate(0,.575,0)])
model('Basin',[lathe([[0,0],[1.45,0],[1.45,.18],[1.22,.25],[1.39,.38],[1.46,.39],[1.46,.46],[1.31,.46],[1.31,.28],[.23,.28],[.17,1],[.69,1.21],[.72,1.3],[.19,1.31],[.12,1.74],[.42,1.88],[.41,1.95],[.08,1.96],[0,2.2]],64)])
fs.writeFileSync('../work/raw.glb',Buffer.from(await new GLTFExporter().parseAsync(scene,{binary:true})))
