function polygon(color,...points){
  g.fillStyle=color
  g.beginPath()
  for(let i=0;i<points.length;i+=2)g.lineTo(points[i],points[i+1])
  g.closePath()
  g.fill()
}
function mountainSky(w,h,horizon){
  const sky=g.createLinearGradient(0,0,0,horizon)
  sky.addColorStop(0,'#4298be')
  sky.addColorStop(.76,'#ffdeb0')
  sky.addColorStop(1,'#fff1be')
  g.fillStyle=sky
  g.fillRect(0,0,w,h)
  const sun=w*.69
  for(const r of [.105,.08,.057])oval(sun,h*.14,Math.round(h*r),Math.round(h*r),r<.06?'#fff9cb':'#fff2ae55')
  for(let i=0;i<8;i++){
    const x=(i*197)%(w+120)-60,y=h*(.07+i%3*.045)
    oval(x,y,31,3,'#fff4dbbb')
    oval(x+6,y-3,16,5,'#fff4dbbb')
  }
  g.save()
  g.globalAlpha=1-villageBlend(race.z)
  for(let layer=0;layer<3;layer++){
    const span=h*(.57-layer*.08)
    const shift=layer*span*.22
    for(let i=-3;i<w/span+4;i++){
      const x=i*span-shift
      const y=h*(.105+.085*layer+.066*Math.sin(i*37+layer))
      const base=horizon+h*.08
      polygon(['#839bb0','#537f91','#326966'][layer],x-span,y+h*.35,x,y,x+span,base,x-span,base)
      polygon(['#617f9d','#426b7d','#275455'][layer],x,y,x+span,base,x+.16*span,base,x+.23*span,y+h*.14)
      if(layer===0)polygon('#fff5db',x-span*.29,y+h*.102,x,y,x+span*.24,y+(base-y)*.24,
        x+span*.1,y+h*.055,x+span*.04,y+h*.088,x-span*.06,y+h*.044)
    }
  }
  g.restore()
}
function fir(x,y,size,variant){
  g.save()
  g.translate(x,y)
  g.scale(size,size)
  oval(9,0,29,6,'#203e335e')
  oval(0,0,10,3,'#162b31aa')
  box(-4,-26,8,27,'#523835')
  box(-3,-25,3,23,'#aa7041')
  const lit=variant?'#85bc4e':'#56aa73'
  for(let level=0;level<4;level++){
    const r=25-level*4, base=-10-level*13
    const top=base-33
    polygon('#154337',-r,base-4,0,top,r,base-4,r*.48,base,0,base+3,-r*.6,base)
    polygon('#246343',0,top,r,base-4,r*.55,base-6,r*.64,base-2,0,base)
    polygon('#358958',0,top,-r,base-4,-r*.55,base-5,-r*.68,base,0,base+1)
    polygon(lit,0,top,-r*.92,base-6,-r*.45,base-10,-r*.55,base-5,-r*.18,base-9)
    polygon('#488d50',0,top,r*.35,base-9,r*.1,base-11,0,base-5)
  }
  g.restore()
}
function chaseRobot(x,y,size){
  g.save()
  g.translate(x,y)
  g.scale(size,size)
  const stride=Math.sin(race.z*1.16)*(1-jumpHeight()*.75)
  oval(0,0,19,4,'#452f3888')
  g.translate(0,-jumpHeight()*58)
  if(race.slow>0&&Math.floor(elapsed*10)%2)g.globalAlpha=.58
  g.rotate(race.steer*.07)
  for(const dir of [-1,1]){
    const kick=dir*stride*5
    block(dir*7-3,-17,7,12,'#3a6273')
    block(dir*7-4,-7-Math.round(4+kick),9,7,'#294554')
    block(dir*7-3,-3-Math.round(4+kick),7,2,'#8fe7df')
    // Both arms reach up to the handles.
    block(dir*16-2,-43,5,20,'#2a6572')
    block(dir*17-2,-55,5,14,'#f2a735')
    block(dir*17-3,-46,7,6,'#3f8182')
  }
  g.translate(0,-stride*stride*1.6)
  block(-10,-34,21,19,'#239797')
  block(-14,-51,29,17,'#fbe7b8')
  box(-12,-50,25,4,'#fff9de')
  block(-8,-44,17,6,'#2b5864')
  for(let i=-5;i<=5;i+=5)box(i,-43,2,4,'#6bf6ef')
  block(-12,-33,25,4,'#ef4332')
  polygon('#d6342a',-10,-33,-26,-26+stride*3,-21,-25,-28,-20,-9,-28)
  block(-7,-25,15,8,'#26566a')
  box(-5,-23,10,3,'#71efe2')
  // A brass handi with a fitted lid and handles at the robot's grip.
  block(-9,-54,19,3,'#784339')
  for(const dir of [-1,1]){
    block(dir*13-3,-61,7,4,gold)
    block(dir*16-3,-59,7,6,'#36898c')
    box(dir*16-2,-58,4,2,'#9aedda')
  }
  oval(0,-60,12,7,ink)
  oval(0,-60,11,6,'#b75a25')
  oval(-1,-61,10,4,'#f4a536')
  box(-7,-62,3,4,cream)
  block(-11,-67,23,3,gold)
  block(-8,-70,17,3,'#d47b26')
  block(-2,-73,5,3,'#ec543b')
  box(-7,-69,8,1,cream)
  g.restore()
}
function drawHill(){
  const w=canvas.width,h=canvas.height
  g.setTransform(1,0,0,1,0,0)
  const horizon=h*.215
  const half=Math.min(w*.34,h*.59)
  const c=track.colors
  if(c)trackSky(w,h,horizon)
  else{
  mountainSky(w,h*.58,horizon)
  box(0,horizon,w,h,'#65883d')
  // A distant tree line softens the transition between road and mountains.
  for(let i=-2;i<w/9+3;i++){
    const x=i*9
    const height=7+4*Math.sin(i*8)
    polygon('#386955',x-10,horizon+4,x,horizon-height,x+10,horizon+4)
  }
  }
  if(c)box(0,horizon,w,h,c[2])
  const offset=roadAhead()
  function project(d){
    // Close to the runner, lane offset and ground depth share one perspective
    // factor. A fixed lane then travels on a straight ray through the frame.
    const behind=Math.max(0,-d)
    const depth=d>=0?15/(15+d):1+behind/15+behind*behind/400
    const y=horizon+(h*.84-horizon)*depth
    const r=half*depth*1.1
    const x=w/2+half*offset(d)
    // Limit foreground sprite growth independently so tall trees clear the bottom.
    const sprite=d>=0?half*depth:half*(1+behind/(15+behind))
    return {x,y,r,sprite}
  }
  function strip(a,b,l,r,color){
    polygon(color,a.x+a.r*l,a.y,a.x+a.r*r,a.y,b.x+b.r*r,b.y+2,b.x+b.r*l,b.y+2)
  }
  for(let z=Math.floor(race.z+92);z>=race.z-7;z--){
    const d=z-race.z
    const a=project(d+1),b=project(d)
    const band=Math.floor(z/4)%2===0
    const turf=c?c[band?2:3]:band?'#89b84a':'#8cbc4c'
    box(0,Math.floor(a.y),w,Math.ceil(b.y)-Math.floor(a.y)+1,turf)
    for(const side of [-1,1]){
      const offset=1.3+Math.abs(Math.sin(z*36))*1.9
      box(b.x+side*b.r*offset,b.y,b.r*.09,Math.max(1,b.r*.02),c?track.id==='coast'?'#9ae4db':c[3]:'#679e42')
    }
  }
  if(!c)valleySides(project,w,h,horizon)
  const village=villageBlend(race.z)
  villageCottages(project,village)
  // Paint the complete road above the landscape before drawing traffic.
  for(let z=Math.floor(race.z+92);z>=race.z-7;z--){
    const d=z-race.z
    const a=project(d+1),b=project(d)
    const band=Math.floor(z/4)%2===0
    strip(a,b,-1.14,1.14,'#81523d')
    strip(a,b,-1.09,1.09,band?'#ffe6a4':'#be5033')
    strip(a,b,-1,1,c?c[band?4:5]:band?'#ce894e':'#d89455')
    strip(a,b,-.93,.93,c?c[band?6:7]:band?'#e8b36b':'#e5ad65')
    if(track.id==='coast'&&z%2===0)strip(a,a,-1,1,'#845337')
    for(const side of [-1,1]){
      strip(a,b,side*.55,side*.67,c?c[8]:'#d69c59')
      if(z%3===0)strip(a,b,side*.81,side*.86,'#fff1bd')
    }
  }
  const mist=g.createLinearGradient(0,horizon,0,horizon+h*.2)
  mist.addColorStop(0,c?c[9]:'#638f79')
  mist.addColorStop(.4,c?c[9]+'be':'#729b7ce6')
  mist.addColorStop(1,c?c[9]+'00':'#82aa8000')
  g.globalAlpha=1-village*.84
  g.fillStyle=mist
  g.fillRect(0,horizon,w,h*.2)
  g.globalAlpha=1
  for(let z=Math.floor(race.z+85);z>race.z-rearDistance;z--){
    const d=z-race.z
    const p=project(d),size=p.sprite/112
    if(p.y-size*132>h)continue
    g.save()
    g.globalAlpha=clamp((85-d)/20,0,1)
    for(const side of [-1,1]){
      const x=p.x+side*p.r*(1.53+.07*Math.sin(z))
      if(c&&z<hillLength-76)trackScenery(z,side,x,p.y,size)
      else roadsideDetail(z,side,x,p.y,size)
      if(z%5===0&&z<hillLength-76){
        const post=p.x+side*p.r*1.1
        box(post,p.y-size*19,4*size,19*size,'#553d35')
        box(post,p.y-size*18,4*size,6*size,cream)
      }
    }
    if(z===hillLength||z===Math.round(hillLength/3)||z===Math.round(hillLength*2/3)){
      g.save()
      g.translate(p.x,p.y)
      g.scale(p.r/112,size)
      for(const x of [-122,116])block(x,-106,6,106,'#ae482b')
      block(-125,-111,250,18,'#1f5656')
      tag(0,-98,z===hillLength?track.name.toUpperCase():z+' m',gold)
      for(let j=-119;j<119;j+=14)polygon(j%4===1?gold:'#f15d35',j,-92,j+12,-92,j+6,-80)
      g.restore()
    }
    g.restore()
  }
  // A stationary paper layer keeps grain off the moving runner and hazards.
  if(paper){
    g.save()
    g.globalCompositeOperation='soft-light'
    g.globalAlpha=.48
    g.drawImage(paper,0,0,w,h,0,0,w,h)
    g.restore()
  }
  for(const pickup of race.pickups){
    const d=pickup.z-race.z
    if(pickup.taken||d < -rearDistance||d>90)continue
    const p=project(d)
    g.save()
    g.translate(p.x+pickup.lane*p.r,p.y)
    const size=p.sprite/112
    g.globalAlpha=clamp((90-d)/16,0,1)
    g.scale(size,size)
    oval(0,0,13,3,'#603e4266')
    g.translate(0,-20+Math.sin(elapsed*6)*2)
    oval(0,0,15,15,'#fff6ac')
    oval(0,0,13,13,'#137a86')
    polygon(gold,1,-11,-8,2,-1,2,-4,11,8,-2,2,-2,5,-11)
    g.restore()
  }
  if(race.boost>0){
    for(let i=0;i<28;i++){
      const t=(elapsed*2+i*.237)%1
      const x=(i%2?1:-1)*w*(.32+t*.2),y=(i*73%h)-h/2
      polygon('#fffaccaa',w/2+x,h/2+y,w/2+x*1.15,h/2+y*1.15,w/2+x,h/2+y+2)
    }
  }
  gateLights(project)
  if(race.hazard)drawHazard(project,race.hazard)
  // The robot uses the same lane coordinates as pickups and obstacles.
  const runner=project(0)
  const runnerX=runner.x+race.lane*runner.r
  const runnerSize=Math.min(h/285,w/330)
  chaseRobot(runnerX,runner.y,runnerSize)
  drawFlavour(runnerX,runner.y-jumpHeight()*58*runnerSize,runnerSize)
  // After crossing the robot, hazards are closer to the camera.
  for(const passed of race.passing)drawHazard(project,passed)
  if(!race.brief&&(race.countdown>0||race.clock<.55)){
    tag(w/2,h*.47,track.name.toUpperCase()+'  ·  '+hillLength+' m',gold)
    g.fillStyle=cream
    g.font='bold 30px monospace'
    g.textAlign='center'
    g.fillText(race.countdown>0?Math.ceil(race.countdown):"GO!",w/2,h*.47+33)
  }
}
