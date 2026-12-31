// The existing modal pauses both movement and the race clock.
function openFullMap(){
  if(panel.open)return
  const racing=phase==='race'
  hush()
  // The dialog restores focus here so Space returns to gameplay.
  canvas.focus({preventScroll:true})
  panel.classList.add('atlas')
  panel.addEventListener('close',()=>panel.classList.remove('atlas'),{once:true})
  const legend=racing?'Cyan marks your position. Gold marks the finish.':
    'Cyan · You     /     Gold · Stove     /     Red · Monsters     /     Star · Guardian'
  show(racing?track.name+' route':'Village map',
    '<canvas id="atlasView" aria-label="Full map"></canvas><p>'+legend+'</p>','Back to game')
  byId('reset').hidden=true
  const map=byId('atlasView')
  map.width=racing?460:1000
  map.height=800
  const previous=g
  g=map.getContext('2d')
  try{
    if(racing)drawFullRoute()
    else drawFullTown()
  }finally{g=previous}
  map.onclick=resume
}
function mapLabel(x,y,text,color=cream){
  g.font='bold 20px monospace'
  g.textAlign='center'
  const width=Math.ceil(g.measureText(text).width/2)+9
  block(x-width,y-18,width*2,27,'#172d32')
  g.fillStyle=color
  g.fillText(text,x,y+2)
}
function drawFullTown(){
  const scale=1000/worldWidth
  const px=x=>(x-west)*scale,py=y=>(y-north)*scale
  g.imageSmoothingQuality='high'
  g.drawImage(ground,0,0,1000,800)
  box(0,0,1000,800,'#13232d32')
  for(const [x,y,w,h,color,name] of fields)mapLabel(px(x+w/2),py(y+52),name)
  for(const e of foes){
    const x=px(e.x),y=py(e.y)
    oval(x,y,6,6,ink)
    oval(x,y,4,4,'#ff6650')
    if(e.guard)mapLabel(x+14,y-24,'★',gold)
  }
  for(const it of gatherTargets()){
    if(it.type===3)continue
    g.save()
    g.translate(px(it.x),py(it.y))
    g.scale(2,2)
    oval(0,0,10,10,ink)
    oval(0,0,9,9,cream)
    item(0,0,it.type)
    g.restore()
  }
  if(track.id==='coast')mapLabel(px(705),py(934),lowWater()?'LOW TIDE':'HIGH TIDE',gold)
  if(market.source)mapLabel(px(market.source.x),py(market.source.y)-28,track.id==='night'?'FIREFLIES':'BONUS CART',gold)
  mapLabel(px(stove.x),py(stove.y)-25,'HOME STOVE',gold)
  pot(px(stove.x),py(stove.y)+14)
  if(!gateOpen)mapLabel(px(switchPad.x),py(switchPad.y),'GATE SWITCH',gold)
  drawPlayerMark(px(hero.x),py(hero.y))
}
function drawPlayerMark(x,y){
  oval(x,y,12,12,ink)
  oval(x,y,9,9,'#36faff')
  oval(x,y,4,4,'#fff')
}
function drawFullRoute(){
  box(0,0,460,800,'#244d42')
  let x=230
  const locations=[]
  const y=z=>748-z*694/hillLength
  g.beginPath()
  for(let z=0;z<=hillLength;z++){
    x+=turnAt(z)*1.8
    locations.push(x)
    g.lineTo(x,y(z))
  }
  g.lineCap='round'
  for(const [width,color] of [[38,ink],[30,'#edb966']]){
    g.lineWidth=width
    g.strokeStyle=color
    g.stroke()
  }
  for(const p of race.pickups){
    if(!p.taken&&p.z>race.z)oval(locations[p.z],y(p.z),5,5,'#16878b')
  }
  mapLabel(locations[hillLength],30,track.name.toUpperCase(),gold)
  mapLabel(230,783,'HOME STOVE')
  drawPlayerMark(locations[Math.round(race.z)],y(race.z))
}
