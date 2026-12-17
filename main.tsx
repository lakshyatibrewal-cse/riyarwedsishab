import {useState,useEffect,useRef,Suspense} from 'react'
import {createRoot} from 'react-dom/client'
import {Canvas} from '@react-three/fiber'
import gsap from 'gsap'
import {ScrollTrigger} from 'gsap/ScrollTrigger'
import {art,Venue,motion,at,stops,end,move} from './venue'
import logo from './logo.png'
import '@fontsource/cormorant-garamond/latin-500.css'
import '@fontsource/great-vibes/latin-400.css'
import './style.css'
gsap.registerPlugin(ScrollTrigger)
const names=['Royal entrance','Invitation','Carnival','Sangeet','Haldi','Wedding','Grand finale']
const titles=['Riya & Rishab','You’re invited','Jalsa Under the Sun','Lights, Camera, Dance!','Rang Rasiya','The Beginning of Forever','With love, Riya & Rishab']
const code=['17 – 18 January 2027','Join us for two days of music, colour and celebration.','Pastels, Florals, Fun Prints.','Sequins, Shimmery, Bollywood Glam.','Bandhej, Lehariya, Desi prints.','Go full traditional!','We can’t wait to celebrate with you.']
const date=(i:number)=>i<4?'17 January 2027':'18 January 2027'
const point=(s:number)=>{const a=at(s);return [74+a.x*1.4,14-a.z*.85+Math.min(7,s*.35)]}
const path=Array.from({length:201},(_,i)=>point(end*i/200).join(',')).join(' ')
let audio:AudioContext|undefined,timer:number
function Music(){
 const [on,set]=useState(false)
 useEffect(()=>()=>clearInterval(timer),[])
 return <button aria-label="Music" aria-pressed={on} className="circle" onClick={()=>{
 if(on){clearInterval(timer);audio?.close();audio=undefined}
 else{const ctx=audio=new AudioContext();let i=0
 function note(){const o=ctx.createOscillator(),v=ctx.createGain(),t=ctx.currentTime
 o.frequency.value=[294,440,587,659,740,659,440,370,330,440,494,587,494,440,370,330][i++%16]
 v.gain.setValueAtTime(0,t);v.gain.linearRampToValueAtTime(.055,t+.06);v.gain.exponentialRampToValueAtTime(.0001,t+2.6);o.connect(v).connect(ctx.destination);o.start();o.stop(t+2.7)}
 note();timer=window.setInterval(note,550)}
 set(!on)}}>{on?'Ⅱ':'♫'}</button>
}

function Lite(){
 const ref=useRef<HTMLCanvasElement>(null!)
 useEffect(()=>{
 const images=['door','passage','jalsa','premiere','vrindavan','vows','sky','sky'].map(n=>{const img=new Image;img.src=art(n);return img})
 const gate=new Image;gate.src=art('royal')
 const c=ref.current!,ctx=c.getContext('2d')!
 let id=0,last=performance.now()
 function draw(t:number){
 move((t-last)*.001);last=t
 const w=c.width=innerWidth,h=c.height=innerHeight,s=motion.s,a=at(s),b=at(s+4),angle=Math.atan2(b.x-a.x,a.z-b.z)
 const i=Math.min(5,Math.floor(motion.p)),f=motion.p-i
 for(let j=i;j<=i+1;j++){
 const img=images[j]
 if(img.naturalWidth){
 const depth=Math.max(w/h,1.777)*h*(1+(motion.p-j)*.12)
 ctx.globalAlpha=j===i?1:f
 ctx.drawImage(img,(w-depth)*.5,(h-depth/1.777)*.5,depth,depth/1.777)
 }}
 ctx.globalAlpha=1
 if(motion.p<.8&&gate.naturalWidth){
 const size=h/(1-motion.p)
 ctx.drawImage(gate,(w-1.99*size)/2,(h-size)/2,1.99*size,size)}
 id=requestAnimationFrame(draw)}
 draw(last);return ()=>cancelAnimationFrame(id)
 },[])
 return <canvas ref={ref}/>
}
const guestForm='https://docs.google.com/forms/d/e/1FAIpQLSfi-VVlyd_LZt3CSEWe2WW5VYOldA0552UajIWRhNPjB9Y0kw/viewform'
function Reply(){
 return <div className="guestForm">
 <iframe title="Wedding RSVP" src={guestForm+'?embedded=true'} width="640" height="657"/>
 <a href={guestForm} target="_blank" rel="noopener noreferrer">Open form in a new tab ↗</a>
 </div>
}
function App(){
 const [lite,fallback]=useState(()=>location.hash==="#lite"||!document.createElement('canvas').getContext('webgl2'))
 const [index,set]=useState(0),[map,toggle]=useState(false),[reply,open]=useState(0)
 const marker=useRef<SVGCircleElement>(null!),bar=useRef<HTMLDivElement>(null!),text=useRef<HTMLDivElement>(null!)
 function go(i:number){toggle(false);scrollTo(0,(document.documentElement.scrollHeight-innerHeight)*i/6)}
 function showReply(i:number){
 motion.paused=!!i
 if(i){motion.goal=motion.p;scrollTo(0,motion.p*(document.documentElement.scrollHeight-innerHeight)/6)}
 document.body.style.overflow=i?'hidden':''
 open(i)
 }
 useEffect(()=>{
 const st=ScrollTrigger.create({start:0,end:'max',onUpdate:t=>{if(!motion.paused)motion.goal=t.progress*6}})
 motion.goal=st.progress*6
 motion.update=()=>{
 const p=motion.p,i=Math.round(p),f=p-i;set(i)
 const [x,y]=point(motion.s)
 marker.current.setAttribute('cx',String(x));marker.current.setAttribute('cy',String(y))
 bar.current.style.transform='scaleX('+motion.s/end+')'
 const a=Math.min(1,Math.max(0,(.42-Math.abs(f))*6))
 text.current.style.opacity=String(a)
 text.current.style.transform='scale('+(1+f*.39)+')'
 text.current.inert=a<.4
 }
 const key=(e:KeyboardEvent)=>{if(e.key==='Escape'){toggle(false);showReply(0)}}
 addEventListener('keydown',key)
 return ()=>{st.kill();removeEventListener('keydown',key)}
 },[])
 return <main className="fixed inset-0 overflow-hidden">
 {lite?<Lite/>:<Canvas shadows={innerWidth>760} performance={{min:.72}} camera={{fov:55,near:.08,far:108,position:[0,1.7,0]}} dpr={[1,innerWidth<780?1:1.35]} gl={{antialias:true}} onCreated={({gl})=>gl.domElement.addEventListener('webglcontextlost',()=>fallback(true))}><Suspense fallback={null}><Venue/></Suspense></Canvas>}
 <div className="shade absolute inset-0 pointer-events-none"/>
 <div className={'copy c'+index} ref={text} aria-live="polite">
 {index===0&&<img className="seal" alt="Riya and Rishab wedding logo" src={logo}/>}
 <small>{index===0?'The wedding of':index===1?'17 – 18 January 2027':index===6?'The Agarwal families':names[index]+'  ·  '+date(index)}</small>
 <h1>{titles[index]}</h1><p>{code[index]}</p>
 {index===1&&<div className="location">Rupasi Rupnarayan Kuthi<a className="pill" href={'https://www.bing.com/maps/directions?ty=0&v=2&sV=1&rtp=%7Epos.22.43507194519043_87.89797973632812__Rupasi%2520Rupnarayan%2520Kuthi_&cp=22.436601%7E87.897047&lvl=16.6&style=r'} target="_blank" rel="noopener noreferrer">Get directions ↗</a></div>}
 </div>
 <header><button className="logo" onClick={()=>go(0)}>R&amp;R</button>
 <div className="flex items-center gap-2"><Music/><button className="pill" onClick={()=>showReply(-1)}>RSVP</button><button className="pill" aria-expanded={map} onClick={()=>toggle(!map)}>{map?'Close':'Venue map'}</button></div></header>
 <footer><div><small>0{index+1} / 07</small><div>{names[index]}</div></div>
 <button className="advance" onClick={()=>go((index+1)%7)}>{index===6?'Begin again':index===0?'Scroll to enter':'Continue'}<b>{index===6?'↑':'↓'}</b></button>
 <div className="flex gap-2"><button className="circle" aria-label="Previous" disabled={!index} onClick={()=>go(index-1)}>↑</button><button className="circle" aria-label="Next" disabled={index===6} onClick={()=>go(index+1)}>↓</button></div></footer>
 <nav hidden={!map}><svg viewBox="0 0 248 356"><polyline points={path} fill="none" stroke="#dbb16f" strokeWidth="2"/>
 {stops.map((s,i)=>{const [x,y]=point(s);return <g key={i} onClick={()=>go(i)} role="button" tabIndex={0} onKeyDown={e=>{if(e.key==='Enter')go(i)}}><circle cx={x} cy={y} r="5" fill="#fed79c"/><text x={x+14} y={y+4}>{names[i]}</text></g>})}
 <circle ref={marker} r="9" fill="#fa6363" stroke="white" pointerEvents="none"/></svg></nav>
 <div ref={bar} className="absolute bottom-0 h-1 w-full origin-left bg-amber-200"/>
 {reply===-1&&<div className="modal" role="dialog" aria-label="RSVP"><aside className="response"><Reply/><button className="circle close" aria-label="Close RSVP" onClick={()=>showReply(0)}>×</button></aside></div>}
 </main>
}
createRoot(document.getElementById('root')!).render(<App/>)

