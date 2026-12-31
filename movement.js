function move(p,dx,dy){
  if(!blocked(p.x+dx,p.y))p.x+=dx
  if(!blocked(p.x,p.y+dy))p.y+=dy
}
function steer(p,target,speed){
  const d=distance(p,target)
  if(d<.01)return
  const scale=Math.min(1,speed/d)
  move(p,(target.x-p.x)*scale,(target.y-p.y)*scale)
}
function walk(dt){
  if(hero.recoil){
    const slide=hero.recoil
    slide.time+=dt
    const progress=Math.min(1,slide.time/.24)
    const next=slide.end+(slide.start-slide.end)*(1-progress)**2
    move(hero,next-hero.x,0)
    hero.walking=false
    if(progress===1)hero.recoil=null
    return
  }
  // Remember which bank the robot came from even after it passes the midpoint.
  for(const left of rivers){
    const offset=hero.x-(left+30)
    if(Math.abs(offset)>=35&&Math.abs(offset)<50)hero.bridgeEntry=Math.sign(offset)
  }
  let dx=drag?.dx||0,dy=drag?.dy||0
  const down=(a,b)=>Number(keys.has(a)||keys.has(b))
  dx+=down('ArrowRight','KeyD')-down('ArrowLeft','KeyA')
  dy+=down('ArrowDown','KeyS')-down('ArrowUp','KeyW')
  const length=Math.hypot(dx,dy)
  hero.walking=length>.13&&stun<=0
  if(!hero.walking)return
  if(dx)hero.face=Math.sign(dx)
  move(hero,dx*dt*135/length,dy*dt*135/length)
}
function collect(){
  for(const it of gatherTargets()){
    if(it.taken)continue
    if(distance(hero,it)>15)continue
    if(it.guard?.hp>0){
      say('Defeat the marked guardian to harvest!')
      continue
    }
    if(it.type===3){
      if(fuel>=99)continue
      fuel=Math.min(100,fuel+32)
    }else{
      if(bag.length===3)continue
      bag.push(it.type)
    }
    const reward=harvestBonus(it)
    it.taken=true
    tone(570+bag.length*90)
    say(reward||'+ '+names[it.type])
  }
  items=items.filter(it=>!it.taken)
  if(bag.length&&distance(hero,stove)<31){
    for(const type of bag)stored[type]++
    bag=[]
    tone(930,.2)
    say('Ingredients added!')
    if(stored.every((n,i)=>n===recipe[i])){
      showKitchen()
    }
  }
}
