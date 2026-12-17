import {NodeIO} from '@gltf-transform/core'
import {ALL_EXTENSIONS} from '@gltf-transform/extensions'
import {meshopt,weld} from '@gltf-transform/functions'
import {MeshoptEncoder} from 'meshoptimizer'
await MeshoptEncoder.ready
const io=new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({'meshopt.encoder':MeshoptEncoder})
let doc=await io.read('../work/raw.glb')
await doc.transform(weld(),meshopt({encoder:MeshoptEncoder,level:'medium'}))
await io.write('atelier.glb',doc)

