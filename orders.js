// A village's market changes the gathering trip. The regular crops stay available.
const villages={
  hill:{dish:'Orchard curry',reward:'Mango stand',hint:'Catch the fruit cart west of the bridge for an early pickup.'},
  grove:{dish:'Steamed dumplings',reward:'Dumpling stall',hint:'Pick the first crop in the south. Grab the glowing one before the guard wakes!'},
  coast:{dish:'Seaside stew',reward:'Shell fountain',hint:'At low tide, cross the stepping stones beside the locked bridge.'},
  sand:{dish:'Caravan stew',reward:'Spice stall',hint:'Follow the eastern caravan. Its bell rings faster as you get closer.'},
  night:{dish:'Moonlight hotpot',reward:'Festival lights',hint:'Follow the fireflies north to a hidden harvest. Watch for them at the gates.'}
}
const dressings=[
  {id:'mango',name:'Mango glaze',benefit:'Pull nearby lightning into your lane.',color:'#ffc44a',food:0},
  {id:'crust',name:'Mushroom crust',benefit:'Block one ground hit without slowing.',color:'#ff987b',food:1},
  {id:'chilli',name:'Chilli oil',benefit:'Get one free two-second boost.',color:'#ff7656',food:2}
]
const suggestion={hill:0,grove:1,coast:1,sand:2,night:0}
let market,finishing
function prepareOrder(saved){
  market=saved||{claimed:false,bell:0,bloom:null}
  finishing=dressings.find(d=>d.id===market.flavour)
  const type={hill:0,sand:2,night:1}[track.id]
  if(type!==undefined&&!market.claimed){
    // A substitute represents one existing unguarded ingredient, never an extra unit.
    const available=items.filter(it=>it.type===type&&!it.guard)
    const chosen=available.sort((a,b)=>distance(b,stove)-distance(a,stove))[0]
    if(chosen){
      market.source={type,x:chosen.x,y:chosen.y,bonus:true}
      market.original=chosen
    }
  }
  if(market.bloom){
    const sprout=items.find(it=>it.type===1&&it.position===market.bloom.position)
    if(sprout)market.sprout=sprout
    else market.bloom=null
  }
  updateMarket(0)
}
function gatherTargets(){
  return market?.source?[...items,market.source]:items
}
function marketSave(){
  const {claimed,bloom,flavour}=market
  return {claimed,bloom,flavour,woke:market.woke}
}
function lowWater(){return elapsed%12<7}
function crossingFord(){
  return hero.x>670&&hero.x<740&&Math.abs(hero.y-934)<14
}
function fordOpen(x,y){
  return track?.id==='coast'&&Math.abs(y-934)<14&&(lowWater()||crossingFord())
}
function updateMarket(dt){
  if(market.bloom&&elapsed>=market.bloom.ends){
    const {x,y}=market.bloom
    Object.assign(market.sprout,{x,y})
    market.bloom=market.sprout=null
    market.woke=true
    wakeSleeper()
    say('The bloom faded. Follow the arrow to the next patch.')
  }
  const it=market.source
  if(!it)return
  const t=elapsed*.75+level*.4
  if(track.id==='hill'){
    it.x=-20+94*Math.sin(t)
    it.y=870+it.x*.06
  }else if(track.id==='sand'){
    it.x=964+Math.sin(t*.56)*122
    it.y=901+Math.max(0,it.x-906)*1.02
    market.bell-=dt
    const d=distance(hero,it)
    if(dt&&d<510&&market.bell<=0){
      tone(780,.12)
      market.bell=.38+d/490
    }
  }else{
    it.x=480
    it.y=504
  }
}
function harvestBonus(it){
  if(it===market.original){
    market.source=market.original=null
    market.claimed=true
  }
  if(it===market.source||it===market.sprout){
    if(it===market.source)market.original.taken=true
    if(it===market.sprout)foes=foes.filter(e=>!e.asleep)
    market.claimed=true
    market.source=market.original=market.sprout=market.bloom=null
    const before=fuel
    fuel=Math.min(100,fuel+25)
    return before===fuel?'Bonus harvest! Tank full.':'Bonus harvest! +'+(fuel-before)+' fuel'
  }
  if(track.id!=='grove'||it.type!==1||market.claimed||market.bloom||market.woke)return
  const other=items.find(p=>!p.taken&&p!==it&&p.type===1&&!p.guard)
  if(!other)return
  const spot=[42,-42,68,-68].map(dx=>({x:it.x+dx,y:it.y})).find(p=>!blocked(p.x,p.y))
  if(!spot)return
  market.bloom={...point(other),position:other.position,ends:elapsed+6}
  market.sprout=other
  const sleeper=[55,-55,78,-78].map(dy=>({x:it.x,y:it.y+dy})).find(p=>!blocked(p.x,p.y))
  if(sleeper){
    const hp=monsterHealth(2,false)
    foes.push({...sleeper,kind:2,hp,max:hp,flash:0,guard:false,home:point(sleeper),asleep:true})
  }
  Object.assign(other,spot)
  return 'Bloom! Pick the glowing crop in 6 seconds.'
}
function wakeSleeper(){
  for(const e of foes)if(e.asleep)e.asleep=false
}
function orderClue(destination,amounts){
  if(destination.id==='grove'&&amounts[1]===1)return 'One southern crop today. Jump over the fallen bamboo on the road.'
  return villages[destination.id].hint
}
function missionHint(){
  if(!market)return ''
  if(market.source&&distance(hero,market.source)<190)return 'Walk over the glowing '+names[market.source.type]+' for +25 fuel.'
  if(market.bloom)return 'Bloom · '+Math.ceil(market.bloom.ends-elapsed)+' s to grab the glowing '+names[1]+'!'
  if(track.id==='coast'){
    if(crossingFord())return 'Keep crossing · The stones hold until you reach land.'
    const seconds=Math.ceil((lowWater()?7:12)-elapsed%12)
    return lowWater()?'Low tide · East shortcut open for '+seconds+'s':'East shortcut opens in '+seconds+'s'
  }
  if(market.source)return villages[track.id].hint
  if(track.id==='grove'&&!market.claimed&&!market.woke&&items.filter(it=>it.type===1).length>=2)return villages.grove.hint
  return 'Follow the arrows · Hold F or Fire to shoot.'
}
byId('seasonAgain').onclick=()=>{
  panel.close()
  showKitchen()
}
let cookingTimer
function showKitchen(){
  clearInterval(cookingTimer)
  clearInput()
  dismissMission()
  phase='ready'
  saveGame()
  const form=byId('kitchen')
  const counter=byId('cookSeconds')
  const list=byId('flavours')
  const preset=finishing||dressings[suggestion[track.id]]
  byId('dish').textContent=villages[track.id].dish
  byId('roadTip').textContent=track.name+' · '+track.hint
  list.replaceChildren()
  function choose(d){
    if(!form.open)return
    clearInterval(cookingTimer)
    form.close()
    finishing=d
    market.flavour=d.id
    beginDelivery()
    canvas.focus({preventScroll:true})
  }
  for(const d of dressings){
    const button=document.createElement('button')
    button.className='flavour'
    button.style.setProperty('--fruit',d.color)
    const name=document.createElement('strong')
    name.textContent=d.name
    const tile=document.createElement('canvas'),previous=g
    tile.width=tile.height=18
    g=tile.getContext('2d')
    g.clearRect(0,0,18,18)
    drawFood(9,9,d.food)
    g=previous
    tile.setAttribute('aria-hidden','true')
    button.append(tile,name,document.createTextNode(d.benefit))
    button.onclick=()=>choose(d)
    button.classList.toggle('suggested',d===preset)
    list.append(button)
  }
  let remaining=8
  function refresh(){counter.textContent=preset.name+' in '+remaining+'s'}
  refresh()
  delete form.dataset.manual
  byId("cookWait").hidden=false
  byId('cookWait').onclick=()=>{
    form.dataset.manual='true'
    byId('cookWait').hidden=true
    counter.textContent='Choose a finish to start delivery'
  }
  form.showModal()
  list.querySelector('.suggested').focus({preventScroll:true})
  // Pause as soon as someone starts navigating the options with a keyboard.
  form.onkeydown=e=>{
    if(e.code==='Tab'&&!form.dataset.manual)byId('cookWait').click()
  }
  cookingTimer=setInterval(()=>{
    if(!form.open||form.dataset.manual)return clearInterval(cookingTimer)
    if(document.hidden)return
    remaining--
    refresh()
    if(remaining===0)choose(preset)
  },1000)
  form.oncancel=e=>{e.preventDefault();choose(preset)}
}
function specialStatus(){
  if(race.freeBoost)return 'Free boost · Space or Boost'
  if(race.crust)return 'Mushroom shield ready'
  if(race.flavour==='mango')return 'Mango magnet active'
  return ''
}
