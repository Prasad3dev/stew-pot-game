let cameraX=0,cameraY=0
function resize(){
  const view=byId('view')
  const zoom=Math.max(1.45,view.clientWidth/720,view.clientHeight/560)
  canvas.width=Math.round(view.clientWidth/zoom)
  canvas.height=Math.round(view.clientHeight/zoom)
  g=canvas.getContext('2d')
  g.imageSmoothingEnabled=false
}
new ResizeObserver(resize).observe(byId('view'))
function drawPickup(it){
  const lift=Math.sin(elapsed*3+it.x)*2
  shadow(it.x,it.y,10)
  g.save()
  g.translate(it.x,it.y-14+lift)
  const scale=it.type===3?1.25:1.85
  g.scale(scale,scale)
  oval(0,0,10,10,'#fff2ae69')
  item(0,0,it.type)
  g.restore()
  for(let i=0;i<3;i++){
    const t=elapsed*1.7+i*2.1
    const x=it.x+Math.cos(t)*17,y=it.y-16+Math.sin(t)*15
    box(x-2,y,5,1,cream)
    box(x,y-2,1,5,cream)
  }
}
function draw(){
  const w=canvas.width,h=canvas.height
  cameraX=Math.round(clamp(hero.x-w/2,west,west+worldWidth-w))
  cameraY=Math.round(clamp(hero.y-h*.56,north,north+worldHeight-h))
  const cx=cameraX,cy=cameraY
  g.setTransform(1,0,0,1,-cx,-cy)
  g.drawImage(ground,cx-west,cy-north,w,h,cx,cy,w,h)
  animateVillage()
  const step=Math.round(Math.sin(elapsed*17)*2)
  for(const it of items){
    if(it.x>cx-25&&it.x<cx+w+25&&it.y>cy-20&&it.y<cy+h+40){
      if(it.type!==3)tag(it.x,it.y-45,names[it.type].toUpperCase())
      drawPickup(it)
    }
  }
  drawHomePot()
  for(const enemy of foes){
    if(enemy.x>cx-24&&enemy.x<cx+w+24&&enemy.y>cy-16&&enemy.y<cy+h+50)drawEnemy(enemy)
  }
  if(shield>0)g.globalAlpha=.64+.3*Math.sin(elapsed*19)
  robot(hero.x,hero.y,hero.walking?step:0,hero.face)
  g.globalAlpha=1
  drawBlaster()
  if(elapsed<4&&!hero.walking)tag(hero.x,hero.y-36,'YOU')
  if(stun>0)tag(hero.x,hero.y-34,'!')

  for(let i=0;i<28;i++){
    const x=(i*137+elapsed*9)%960
    const y=(i*219+Math.sin(elapsed+i)*7)%1280
    box(x,y,2,2,'#fff2a7b0')
  }
  let target
  if(bag.length===3||phase==='ready'||items.every(it=>it.type===3))target=stove
  else target=items.filter(it=>it.type!==3).sort((a,b)=>distance(hero,a)-distance(hero,b))[0]
  if(target&&(target.x<cx+9||target.x>cx+w-9||target.y<cy+45||target.y>cy+h-35)){
    const x=clamp(target.x,cx+32,cx+w-32),y=clamp(target.y,cy+62,cy+h-54)
    const arrow=target.x<cx?'← ':target.x>cx+w?'→ ':target.y<cy+45?'↑ ':'↓ '
    const name=target===stove?'HOME':names[target.type].toUpperCase()
    const belowMap=!byId('minimap').hidden&&x>cx+w-110&&y<cy+115
    tag(clamp(x,cx+41,cx+w-41),belowMap?cy+Math.min(122,h-10):y,arrow+name,gold)
  }
}
