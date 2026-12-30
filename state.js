const byId=id=>document.getElementById(id)
const canvas=byId('map'), panel=byId('panel')
const ground=document.createElement('canvas')
ground.width=worldWidth
ground.height=worldHeight
function paintMap(){
  const previous=g
  g=ground.getContext('2d')
  g.setTransform(1,0,0,1,-west,-north)
  terrain()
  g=previous
}
paintMap()
watercolors.onload=loadPaintings
watercolors.src='watercolor.png'
g=byId('logo').getContext('2d')
pot(19,31)
let recipe=[3,3,3], names=['Mango','Mushroom','Chilli','Fuel']
const distance=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y)
const point=p=>({x:p.x,y:p.y})
const clamp=(n,min,max)=>Math.max(min,Math.min(max,n))
let hero,kettle,stored,bag,items,phase,fuel,health,shield,stun
let elapsed,shotTimer,foes,bullets,notice,noticeTime
let keys=new Set(), drag=null, sound=true, audioContext, hudKey=''
function tone(hz,length=.1){
  if(!sound || !audioContext || !effectGain)return
  const oscillator=audioContext.createOscillator(),gain=audioContext.createGain()
  oscillator.type='triangle'
  oscillator.frequency.value=hz
  gain.gain.setValueAtTime(.045*effectGain,audioContext.currentTime)
  gain.gain.exponentialRampToValueAtTime(.001,audioContext.currentTime+length)
  oscillator.connect(gain).connect(audioContext.destination)
  oscillator.start()
  oscillator.stop(audioContext.currentTime+length)
}
function say(message){
  notice=message
  noticeTime=2
}
function reset(retry=false){
  if(panel.open)panel.close()
  document.body.classList.remove('racing')
  byId('preview').hidden=false
  byId('action').disabled=false
  byId('minimap').setAttribute('aria-label','Open full village map. Cyan dot is you. Gold pot is dinner.')
  hudKey=''
  byId('fuel').value=0
  hero={x:440,y:1050,face:1,walking:false,bridgeGrace:0,bridgeEntry:0,recoil:null}
  gateOpen=retry

  kettle=point(stove)
  stored=retry?[...recipe]:[0,0,0]
  bag=[]
  items=(retry?[]:crops.flatMap(([x,y,type],i)=>{
    const position=i%3
    const offset=level<=5?0:(level+type)%3
    if((position+offset)%3>=recipe[type])return []
    return [{x,y,type,position}]
  })).concat(cans.map(([x,y])=>({x,y,type:3})))
  phase=retry?'ready':'gather'
  fuel=retry?100:40
  health=maxHearts
  elapsed=shield=stun=noticeTime=shotTimer=0
  bullets=[]
  foes=[]
  if(!retry)populateWilds()
  clearInput()
  updateHud()
}
function clearInput(){
  keys.clear()
  stopShooting()
  drag=null
  byId('stick').style.display='none'
}
function command(){
  if(panel.open)return
  if(phase==='gather')return pause()
  if(phase==='ready'){
    if(distance(hero,stove)>54)return say('Return to the stove to start.')
    startHill(track)
    saveGame()
  }else if(phase==='race'){
    boostHill()
  }
}
