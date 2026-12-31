const jumpDuration=.86
function jumpHill(){
  if(phase!=='race'||race.countdown>0||race.air>0)return
  race.air=jumpDuration
  playCue('jump')
}
function jumpHeight(){
  const t=race.air/jumpDuration
  return 4*t*(1-t)
}
// Keep drawing passed objects until even their tops have left the camera.
const rearDistance=24
function rollDownhill(hazard,dt){
  hazard.z-=dt*(hazard.wing?2:hazard.kind==='rock'?6:0)
  if(hazard.kind==='dust'){
    // Finish the sweep 15 metres out, leaving a stable dodge window.
    const t=clamp((43-(hazard.z-race.z))/28,0,1)
    hazard.lane=hazard.side*(.72-1.08*t)
  }
}
// One encounter at a time. A flier commits to its lane well before impact.
function updateEncounters(dt){
  for(const passed of race.passing)rollDownhill(passed,dt)
  while(race.passing.length&&race.passing[0].z<race.z-rearDistance)race.passing.shift()
  race.air=Math.max(0,race.air-dt)
  race.slow=Math.max(0,race.slow-dt)
  const spawn=12+race.next*track.gap
  if(!race.hazard&&spawn+43<hillLength-16&&race.z>=spawn){
    const index=race.next++
    const kind=track.pattern?track.pattern[index%track.pattern.length]:
      (index%3===1||index%5===4?'wing':'rock')
    const side=index%2?1:-1
    const lane=kind==='log'?0:kind==='gap'?side*.49:kind==='gate'?side*.43:clamp(race.lane,-.68,.68)
    race.hazard={kind,side,wing:kind==='wing',z:race.z+43,lane}
  }
  const hazard=race.hazard
  if(!hazard)return
  rollDownhill(hazard,dt)
  if(hazard.z>race.z)return
  const delta=Math.abs(race.lane-hazard.lane)
  const hit=hazard.kind==='log'||(hazard.kind==='gate'?delta>.32:hazard.kind==='gap'?delta<.61:delta<.34)
  if(hit&&hazard.wing)return 'monster'
  if(hit&&(hazard.kind==='gate'||hazard.kind==='dust'||jumpHeight()<.45)){
    if(race.crust){
      race.crust=false
      race.protectedUntil=race.clock+1
      tone(760,.23)
    }else{
      race.lives--
      if(race.lives===0)return 'rocks'
      race.slow=1.35
      race.boost=0
      tone(95,.22)
    }
  }else if(hit){
    race.charge=Math.min(100,race.charge+10)
    tone(840)
  }
  race.passing.push(hazard)
  race.hazard=null
}
function hazardHint(h){
  switch(h.kind){
    case 'log':return 'Jump the log! It covers the trail.'
    case 'dust':return 'Dodge the dust devil. It moves sideways!'
    case 'gap':return h.side>0?'Jump or stay left ←':'Jump or stay right →'
    case 'gate':return h.side>0?'Right gate →  Steer through':'← Left gate  Steer through'
    default:return 'Jump or dodge the rock!'
  }
}
function drawHazard(project,hazard){
  const d=hazard.z-race.z
  const p=project(d)
  g.save()
  g.translate(p.x+p.r*hazard.lane,p.y)
  const scale=p.sprite/(hazard.wing?105:156)
  g.scale(scale,scale)
  oval(0,0,24,6,'#4b302c88')
  if(!hazard.wing&&hazard.kind!=='rock'){
    g.restore()
    drawTrackObstacle(p,hazard,d)
    return
  }
  if(hazard.wing){
    const flap=Math.sin(elapsed*15)*10
    g.translate(0,-40+flap*.25)
    for(const side of [-1,1]){
      g.save()
      g.scale(side,1)
      polygon('#452343',8,2,19,-12,36,-9+flap,29,5+flap,22,3,18,11)
      polygon('#ec798e',13,0,22,-8,32,-7+flap,22,0)
      polygon('#ffca67',6,-10,14,-23,15,-6)
      g.restore()
    }
    oval(0,0,17,15,ink)
    oval(0,0,15,13,'#843c8b')
    oval(-2,-6,11,6,'#bc58a0')
    for(const x of [-8,5])block(x,-4,4,6,'#fffba7')
    box(-3,6,7,2,ink)
  }else{
    drawRollingStone(-hazard.z*.64)
  }
  g.restore()
  if(d>9){
    g.save()
    g.globalAlpha=clamp((d-9)/5,0,1)
    tag(p.x+p.r*hazard.lane,p.y-p.r*(hazard.wing ? .61 : .32)-4,hazard.wing?'DODGE':'JUMP',gold)
    g.restore()
  }
}


function drawRollingStone(angle){
  g.translate(0,-18)
  g.rotate(angle)
  const outline=[-20,-5,-15,-14,-6,-19,5,-20,15,-14,20,-5,19,6,12,15,3,19,-8,18,-17,10]
  polygon('#928479',...outline)
  polygon('#d6c7b0',-19,-5,-14,-13,-6,-18,5,-19,12,-13,4,-7,-5,-6,-10,3)
  polygon('#b6a693',-10,3,-5,-6,4,-7,10,2,4,9,-6,10)
  polygon('#625766',4,-7,13,-13,19,-5,18,6,11,14,4,9,10,2)
  polygon('#504857',-16,9,-6,10,4,9,11,14,3,18,-8,17)
  g.strokeStyle='#3b3541'
  g.lineWidth=1.8
  g.beginPath()
  for(let i=0;i<outline.length;i+=2)g.lineTo(outline[i],outline[i+1])
  g.closePath()
  g.stroke()
  // Short hatch marks follow each facet as the stone turns.
  g.lineWidth=.85
  g.beginPath()
  for(let i=0;i<6;i++){
    g.moveTo(11+i, -6+i*2)
    g.lineTo(15+i*.5,-9+i*2)
    g.moveTo(-15+i*2,6)
    g.lineTo(-11+i*2,1+i%2)
  }
  g.moveTo(-13,-12)
  g.lineTo(-6,-10)
  g.lineTo(-3,-5)
  g.lineTo(4,-7)
  g.lineTo(9,-3)
  g.stroke()
  g.strokeStyle='#fff0cf'
  g.beginPath()
  g.moveTo(-14,-11)
  g.lineTo(-6,-16)
  g.lineTo(3,-17)
  g.stroke()
}
