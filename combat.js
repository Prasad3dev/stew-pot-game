const monsterSpeed=31
const breeds=[
  {name:'Imp',hp:2,color:'#bc54ad'},
  {name:'Swiftwing',hp:1,color:'#f35c32'},
  {name:'Shellback',hp:4,color:'#43889a'}
]
let aim=null,fireTouch=null,gunAngle=0
function stopShooting(){
  aim=null
  fireTouch=null
}
function monsterHealth(kind,guard){
  // Guardians have five, four and seven hearts respectively.
  return guard?[5,4,7][kind]:breeds[kind].hp
}
function populateWilds(){
  function place(x,y,kind,guard=false){
    if(blocked(x,y))return
    const hp=monsterHealth(kind,guard)
    const enemy={x,y,home:{x,y},hp,max:hp,kind,guard,flash:0}
    foes.push(enemy)
    return enemy
  }
  items.filter(it=>it.type!==3).forEach((it,i)=>{
    if(it.position===2)it.guard=place(it.x+32,it.y,it.type,true)
    else place(it.x+32,it.y,i%3)
  })
  for(const [i,path] of routes.entries()){
    for(let j=1;j<path.length;j++){
      const [x,y]=path[j-1],[u,v]=path[j]
      place((x+u)/2,(y+v)/2,(i+j)%3)
    }
  }
  place(300,925,0)
  place(660,1110,1)
  place(480,756,2)
}
function nearestThreat(){
  let closest=null,range=250
  for(const enemy of foes){
    const d=distance(hero,enemy)
    if(!enemy.asleep&&d<range){closest=enemy;range=d}
  }
  return closest
}
function shoot(){
  let target
  if(aim){
    const rect=canvas.getBoundingClientRect()
    target={x:cameraX+(aim.x-rect.left)*canvas.width/rect.width,
      y:cameraY+(aim.y-rect.top)*canvas.height/rect.height+12}
  }else target=nearestThreat()||{x:hero.x+hero.face*100,y:hero.y}
  gunAngle=Math.atan2(target.y-hero.y,target.x-hero.x)
  hero.face=Math.cos(gunAngle)<0?-1:1
  if(shotTimer>0)return
  shotTimer=.16
  bullets.push({...point(hero),vx:Math.cos(gunAngle)*385,vy:Math.sin(gunAngle)*385,life:.75})
  tone(190,.055)
}
function hitRobot(){
  if(shield>0)return
  shield=1.6
  health--
  tone(86,.25)
  if(health>0)return
  playLevel(level,true)
  announceMission('Level '+level+' restarted','Four fresh hearts. Collect the ingredients again.',3)
}
function fight(dt){
  shotTimer-=dt
  if(aim||fireTouch!==null||keys.has('KeyF'))shoot()
  else gunAngle=hero.face===1?0:Math.PI
  // Small steps keep fast shots from tunnelling through cover.
  bullets=bullets.filter(b=>{
    b.life-=dt
    if(b.life<=0)return false
    const steps=Math.ceil(dt*385/5)
    for(let i=0;i<steps;i++){
      b.x+=b.vx*dt/steps
      b.y+=b.vy*dt/steps
      if(blocked(b.x,b.y))return false
      const hit=foes.find(e=>e.hp>0&&!e.asleep&&distance(b,e)<16)
      if(!hit)continue
      hit.flash=.12
      hit.hp--
      if(!hit.hp){
        items.push({...point(hit),type:3})
        if(hit.guard)say('Guardian defeated! Pick up the ingredient.')
      }
      return false
    }
    return true
  })
  foes=foes.filter(e=>e.hp>0)
  for(const e of foes){
    if(e.asleep)continue
    e.flash-=dt
    const d=distance(hero,e)
    const pursue=d<214&&distance(hero,e.home)<260&&distance(hero,stove)>115
    const target=pursue?hero:e.home
    if(e.kind===1){
      // Wings can cross hedges and rivers.
      const scale=Math.min(1,dt*monsterSpeed/Math.max(1,distance(e,target)))
      e.x+=(target.x-e.x)*scale
      e.y+=(target.y-e.y)*scale
    }else{
      steer(e,target,dt*monsterSpeed)
    }
    if(distance(hero,e)<19){
      hitRobot()
      return
    }
  }
}
function drawBlaster(){
  g.save()
  g.translate(hero.x,hero.y-11)
  g.rotate(gunAngle)
  block(7,-3,14,6,'#38546a')
  box(9,-2,8,2,'#83ede7')
  block(19,-4,3,8,gold)
  if(shotTimer>.105)oval(26,0,4,3,cream)
  g.restore()
  for(const b of bullets){
    oval(b.x,b.y-11,4,3,'#dc7532')
    oval(b.x,b.y-11,3,2,cream)
  }
}
function drawSwiftwing(e){
  const beat=Math.sin(elapsed*15+e.home.x)
  g.save()
  g.translate(e.x,e.y-17+beat*2)
  for(const side of [-1,1]){
    g.save()
    g.scale(side,1)
    const tip=-7+beat*9
    polygon(ink,4,0,10,-9,19,tip-2,25,tip+2,20,tip+4,17,10,13,5,10,8,4,4)
    polygon('#a7393e',5,0,11,-7,19,tip,22,tip+1,17,tip+3,16,7,13,3,10,6)
    polygon('#ff9451',6,0,11,-7,19,tip,13,tip+3)
    polygon('#e25737',11,-5,16,5,12,2)
    polygon(ink,2,-5,9,-15,8,-2)
    polygon('#ff9566',4,-6,7,-11,6,-4)
    g.restore()
  }
  oval(0,0,8,8,ink)
  oval(0,-1,7,6,e.flash>0?cream:'#773348')
  oval(0,2,5,3,'#c05442')
  for(const side of [-1,1]){
    box(side*4-1,-3,3,3,'#ffdf54')
    box(side*2,3,1,3,cream)
  }
  box(-1,0,3,2,ink)
  g.restore()
}
function drawShellback(e){
  const stride=Math.round(Math.sin(elapsed*9)*2)
  g.save()
  g.translate(e.x,e.y)
  g.scale(hero.x<e.x?-1:1,1)
  for(const side of [-1,1]){
    block(side*9-3,-7+stride*side,5,7,'#593837')
    block(side*6-3,-8-stride*side,4,5,'#392934')
  }
  polygon(ink,-13,-11,-20,-14,-21,-18,-17,-15,-12,-16)
  oval(-2,-12,15,11,ink)
  oval(-2,-12,14,9,e.flash>0?cream:'#754332')
  polygon(ink,-16,-15,-11,-25,-8,-22,-4,-27,0,-23,5,-25,10,-17)
  for(let i=0;i<3;i++){
    const x=-13+i*6
    block(x,-19-(i===1?2:0),5,9,'#466879')
    box(x,-19-(i===1?2:0),5,2,'#a3ced0')
    box(x+1,-14,2,2,gold)
  }
  oval(10,-11,9,9,ink)
  oval(10,-11,8,8,e.flash>0?cream:'#9e5a39')
  polygon(ink,6,-14,1,-24,11,-20,12,-16)
  polygon('#dd8453',7,-17,5,-21,10,-19)
  block(14,-10,7,6,'#dd9067')
  box(18,-9,2,3,ink)
  block(10,-14,4,2,gold)
  polygon(ink,8,-7,16,-6,21,-12,19,-5,13,-2,9,-3)
  polygon(cream,9,-6,16,-5,19,-9,17,-5,13,-3)
  g.restore()
}
function drawEnemy(enemy){
  const {x,y,kind,hp}=enemy
  shadow(x,y,kind===2?17:10)
  if(kind===1)drawSwiftwing(enemy)
  else if(kind===2)drawShellback(enemy)
  else{
    for(const side of [-1,1])block(x+side*7-2,y-22,4,7,cream)
    oval(x,y-10,11,10,ink)
    oval(x,y-10,9,8,enemy.flash>0?cream:breeds[kind].color)
    for(const dx of [-6,2])block(x+dx,y-12,5,4,'#fff36d')
    box(x-2,y-6,5,1,ink)
  }
  const top=y-[26,39,33][kind]
  if(enemy.guard)tag(x,top-6,'GUARD',gold)
  block(x-9,top,18,3,'#56283b')
  box(x-9,top,Math.ceil(18*hp/enemy.max),3,'#ff6652')
}
