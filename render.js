let cameraX=0,cameraY=0
function resize(){
  const view=byId('view')
  const zoom=Math.max(1.45,view.clientWidth/720,view.clientHeight/560)
  const width=Math.round(view.clientWidth/zoom),height=Math.round(view.clientHeight/zoom)
  if(g&&g.canvas===canvas&&canvas.width===width&&canvas.height===height)return
  canvas.width=width
  canvas.height=height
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
  drawOrder()
  for(const it of gatherTargets()){
    if(it.x>cx-25&&it.x<cx+w+25&&it.y>cy-20&&it.y<cy+h+40){
      if(it.type!==3&&!it.bonus&&it!==market.sprout)tag(it.x,it.y-45,names[it.type].toUpperCase())
      drawPickup(it)
    }
  }
  drawHomePot()
  for(const enemy of foes){
    if(enemy.x>cx-24&&enemy.x<cx+w+24&&enemy.y>cy-16&&enemy.y<cy+h+50){
      drawEnemy(enemy)
      if(enemy.asleep)tag(enemy.x,enemy.y-45,'Z Z Z',gold)
    }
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
  updateBearings()
}
