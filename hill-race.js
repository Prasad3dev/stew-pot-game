function turnAt(z){
  for(const [start,end,dir] of track.bends){
    if(z<start)return 0
    if(z<end)return dir*Math.sin(Math.PI*(z-start)/(end-start))
  }
  return 0
}
let race
function startHill(destination=track,brief=false){
  dismissMission()
  track=destination
  hillLength=track.length
  clearInput()
  race={flavour:finishing?.id,crust:finishing?.id==='crust',freeBoost:finishing?.id==='chilli',
    lives:3,passing:[],air:0,next:0,slow:0,z:0,lane:0,steer:0,boost:0,charge:fuel,clock:0,countdown:3,stars:0,flash:0,
    pickups:Array.from({length:Math.floor((hillLength-46)/43)+1},(_,i)=>({
      z:36+i*43,lane:[0,-.56,.45,.65,-.42,-.68,.22][i%7],taken:false
    }))}
  phase='race'
  enableAudio()
  if(!brief)playCue('tick')
  byId('action').textContent='Boost'
  document.body.classList.add('racing')
  byId('preview').hidden=true
  byId('recipe').textContent='Time left'
  byId('load').textContent=track.name
  byId('needs').replaceChildren()
  byId('slots').replaceChildren()
  byId('minimap').setAttribute('aria-label','Upcoming bends and approaching hazards.')
  updateRaceHud()
}
function boostHill(){
  if(race.countdown>0||(!race.freeBoost&&race.charge<25)||race.boost>0)return
  if(race.freeBoost)race.freeBoost=false
  else race.charge-=25
  race.boost=2
  tone(680,.25)
}
function updateRaceHud(){
  byId('needs').textContent=(hillLimit-race.clock).toFixed(1)+'s'
  byId('slots').textContent=Math.ceil(hillLength-race.z)+' m'
  byId('fuel').value=race.charge
  byId('tank').textContent=race.freeBoost?'Free boost':'Boost '+race.charge+'%'
  byId('action').disabled=race.countdown>0||race.boost>0||(!race.freeBoost&&race.charge<25)
  byId('jump').disabled=race.air>0||race.countdown>0
  const hearts=byId('hearts')
  hearts.textContent='♥'.repeat(race.lives)+'♡'.repeat(3-race.lives)
  hearts.setAttribute('aria-label',race.lives+' of 3 hits remaining')
  const turn=turnAt(race.z+10)
  byId('goal').textContent=race.countdown>0?'W / ↑ to jump · Space to boost':race.protectedUntil>race.clock?'Mushroom crust absorbed the hit!':race.slow>0?'Hit! Slowed down.':
    race.hazard?.wing?'Dodge the monster! One hit ends the race.':
    race.hazard?.kind==='log'&&race.air===0&&race.hazard.z-race.z<(race.boost>0?18:11)?'Jump now!':
    race.hazard?hazardHint(race.hazard):
    Math.abs(turn)>.3?(turn>0?'Turn right →':'← Turn left'):
    race.flash>0?'Lightning collected  +25 boost':
    race.boost>0?'Boost active!':
    specialStatus()||'Steer left or right. Collect lightning for boost.'
}
function runHill(dt){
  if(race.brief>0){
    race.brief=Math.max(0,race.brief-dt)
    if(!race.brief){
      dismissMission()
      playCue('tick')
    }
    return
  }
  if(race.countdown>0){
    const before=Math.ceil(race.countdown)
    race.countdown=Math.max(0,race.countdown-dt)
    if(Math.ceil(race.countdown)!==before)playCue(race.countdown?'tick':'start')
    return
  }
  const left=keys.has('ArrowLeft')||keys.has('KeyA')
  const right=keys.has('ArrowRight')||keys.has('KeyD')
  const input=clamp(Number(right)-Number(left)+(drag?.dx||0),-1,1)
  race.steer+=(input-race.steer)*Math.min(1,dt*13)
  const turn=turnAt(race.z)
  const speed=race.slow>0?7:race.boost>0?30:17.5
  const step=Math.min(dt,hillLimit-race.clock,(hillLength-race.z)/speed)
  // Running straight through a bend carries the robot toward the outside rail.
  race.lane=clamp(race.lane+step*(race.steer*1.65-turn*speed*.034),-.76,.76)
  race.clock+=step
  race.z+=speed*step
  race.boost=Math.max(0,race.boost-dt)
  race.flash-=dt
  const failure=updateEncounters(step)
  if(failure){
    updateRaceHud()
    finishHill(failure)
    return
  }
  for(const pickup of race.pickups){
    if(pickup.taken)continue
    const ahead=pickup.z-race.z
    if(race.flavour==='mango'&&ahead>0&&ahead<14&&Math.abs(race.lane-pickup.lane)<.92){
      pickup.lane+=(race.lane-pickup.lane)*Math.min(1,step*6)
    }
    if(Math.abs(ahead)<1.7&&Math.abs(race.lane-pickup.lane)<.26){
      pickup.taken=true
      race.charge=Math.min(100,race.charge+25)
      race.stars++
      race.flash=.8
      tone(990)
    }
  }
  updateRaceHud()
  if(race.z>=hillLength-.001||race.clock>=hillLimit)finishHill()
}
function finishHill(failure){
  const won=!failure&&race.z>=hillLength-.001
  phase=won?'won':'lost'
  if(won)playCue('arrival')
  else tone(90,.35)
  let result='<p>You were '+Math.ceil(hillLength-race.z)+' m away. Stay on the road and use boost on straight stretches.</p>'
  if(won){
    const seconds=race.clock.toFixed(2)
    let best=seconds
    try{
      best=Math.min(Number(localStorage.getItem(bestKey(track)))||Infinity,seconds).toFixed(2)
      localStorage.setItem(bestKey(track),best)
    }catch{}
    result='<p>Dinner delivered in '+seconds+' s. Best time '+best+' s.</p><p>Lightning collected: '+race.stars+'</p>'
  }
  if(failure==='monster')result='<p>A winged monster caught you. Steer around it. Jumping cannot clear a flying monster.</p>'
  if(failure==='rocks')result='<p>Three hits broke the robot. '+track.hint+'</p>'
  const title=won?track.name+' reached!':failure==='monster'?'Caught by a monster':failure==='rocks'?'Robot broken':'Time ran out'
  const gift=won&&level<=5&&level>cleared
  if(won){
    completeDelivery()
    if(gift)result+='<div class="villageGift">'+villages[track.id].reward+' added to your square</div>'
    if(level===50)result+='<p>All 50 dinners delivered!</p>'
  }else saveGame()
  show(title,result,won?(level===50?'Delivery trail':'Next level'):'Race again')
  if(won&&level<50)previewDelivery(deliveries[level])
  byId('reset').hidden=won
}
