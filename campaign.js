const pantry=['Mango','Mushroom','Chilli','Apple','Grapes','Pear','Orange','Plum','Melon']
const deliveries=Array.from({length:50},(_,i)=>{
  const group=Math.floor(i/5)
  const food=[i%9,(i+1+group*3)%9,(i+2+group*6)%9]
  const amounts=[1,1,1]
  for(let j=0;j<Math.min(6,Math.floor(i/7)+i%3);j++)amounts[(j+i+group)%3]++
  return {food,amounts,destination:tracks[(i+group*2)%5]}
})
const readSave=(key,fallback)=>{
  try{return JSON.parse(localStorage.getItem('wheels-'+key))??fallback}catch{return fallback}
}
function writeSave(key,value){
  try{localStorage.setItem('wheels-'+key,JSON.stringify(value))}
  catch{byId('journey').textContent='Saving unavailable in this browser'}
}
let cleared=clamp(Number(readSave('cleared',0))||0,0,50)
let level=1,foodIds=[0,1,2],required=9,saveClock=0
const maxHearts=4
let menuOpen=true
function saveGame(){
  if(menuOpen||phase==='won')return
  const savedItems=items.map(({guard,...it})=>({...it,guardIndex:foes.indexOf(guard)}))
  writeSave('stage-'+level,{hero,health,maxHearts,bag,stored,fuel,gateOpen,elapsed,foes,items:savedItems,phase,
    market:marketSave(),race:phase==='race'?race:null})
}
function playLevel(n,fresh=false){
  if(!Number.isInteger(n)||n<1||n>50||n>cleared+1)return
  level=n
  const mission=deliveries[n-1]
  recipe=mission.amounts
  required=recipe.reduce((a,b)=>a+b,0)
  foodIds=mission.food
  names=foodIds.map(id=>pantry[id]).concat('Fuel')
  track=mission.destination
  menuOpen=false
  byId('menu').hidden=true
  document.querySelector('main').inert=false
  market=null
  reset()
  const slot=fresh?null:readSave('stage-'+n,null)
  if(!slot)prepareOrder()
  if(slot){
    hero=slot.hero
    health=clamp(slot.health+maxHearts-slot.maxHearts,1,maxHearts)
    bag=slot.bag
    stored=slot.stored
    fuel=slot.fuel
    gateOpen=slot.gateOpen
    elapsed=slot.elapsed
    foes=slot.foes
    // Carry damage forward when a saved monster still has the old maximum.
    for(const foe of foes){
      const maximum=monsterHealth(foe.kind,foe.guard)
      foe.hp=clamp(foe.hp+maximum-foe.max,1,maximum)
      foe.max=maximum
    }
    items=slot.items.map(({guardIndex,...it})=>({...it,guard:foes[guardIndex]}))
    prepareOrder(slot.market)
    shield=1.6
    phase=slot.phase
    if(phase==='race'||phase==='lost'){
      startHill(track)
      if(slot.race){race=slot.race;race.countdown=3;race.brief=0;updateRaceHud()}
    }
  }
  if(phase==='ready')return showKitchen()
  if(phase!=='race'){
    announceMission(track.name+' · '+villages[track.id].dish,'Collect '+names.slice(0,3).map((name,i)=>recipe[i]+' × '+name).join('  ·  '),4)
    hudKey=''
    updateHud()
    draw()
  }
  canvas.focus({preventScroll:true})
  enableAudio()
  saveGame()
}
function completeDelivery(){
  cleared=Math.max(cleared,level)
  writeSave('cleared',cleared)
  writeSave('stage-'+level,null)
}
window.addEventListener('pagehide',saveGame)
document.addEventListener('visibilitychange',()=>{if(document.hidden)saveGame()})
// Keep the three recipe slots separate from their fruit illustrations.
function fruit(x,y,id){
  if(id===4){
    for(const [a,b] of [[-4,-2],[1,-2],[5,-1],[-2,2],[3,3],[0,6]]){
      oval(x+a,y+b,3,3,ink)
      oval(x+a,y+b,2,2,'#9563da')
      box(x+a-1,y+b-1,1,1,cream)
    }
  }else if(id===8){
    oval(x,y,8,6,ink)
    oval(x,y,7,5,'#50ad54')
    for(const a of [-4,0,4])oval(x+a,y,1,4,'#205542')
    return
  }else{
    const color=['#e83c36','','#b0d84b','#ff9620','#9e49ac'][id-3]
    oval(x,y+1,7,6,ink)
    oval(x,y+1,6,5,color)
    if(id===5)oval(x,y-2,4,5,color)
    if(id===3)oval(x-3,y-2,3,3,color)
    box(x-4,y-2,2,3,cream)
  }
  box(x,y-7,2,4,'#582e1e')
  oval(x+3,y-6,3,2,'#67ae36')
}
