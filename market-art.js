// Small painted additions around the stove record the villages already served.
const gifts=[[335,1068],[633,1068],[540,832],[633,1170],[335,1170]]
function lightBug(x,y,t){
  const pulse=3+Math.sin(t)*1.3
  oval(x,y,6,6,'#ffdf5225')
  oval(x,y,Math.round(pulse),2,'#ffdb486e')
  oval(x,y,1,1,'#fffed2')
}
function lantern(x,y){
  oval(x,y,10,10,'#ffd86a30')
  oval(x,y,5,7,ink)
  oval(x,y,4,6,'#ee5e32')
  oval(x,y,2,5,'#ffe380')
  box(x-3,y-7,7,2,gold)
  box(x,y+7,1,5,gold)
}
function drawGifts(){
  for(let i=0;i<Math.min(5,cleared);i++){
    const [x,y]=gifts[i]
    const color=tracks[i].color
    shadow(x,y,18)
    if(i===2){
      oval(x,y,24,11,ink)
      oval(x,y-2,22,10,'#efcf95')
      oval(x,y-3,19,8,'#208d91')
      for(let j=0;j<8;j++)oval(x+13*Math.cos(j*Math.PI/4),y-6+Math.sin(elapsed*3+j)*3,2,1,cream)
      for(let j=-2;j<=2;j++)oval(x+j*3,y-12,2,7-Math.abs(j),j%2?'#fff3d0':'#ffb875')
    }else if(i===4){
      for(const [a,b] of [[-80,-80],[80,-80],[-80,80],[80,80]])lantern(stove.x+a,stove.y+b)
    }else{
      for(const dx of [-15,14])block(x+dx,y-25,2,24,'#753e29')
      block(x-18,y-11,36,11,'#935536')
      block(x-20,y-30,40,8,color)
      for(let j=-18;j<=18;j+=6)oval(x+j,y-22,3,3,j%12?cream:color)
      for(let j=-1;j<=1;j++)itemArt(x+j*11,y-12,i===3?2:i)
    }
  }
}
function itemArt(x,y,id){
  g.save()
  g.translate(x,y)
  g.scale(.8,.8)
  drawFood(0,0,id)
  g.restore()
}
function drawOrder(){
  drawGifts()
  if(track.id==='coast'){
    const open=lowWater()||crossingFord()
    for(let j=0;j<6;j++){
      const a=675+j*12
      oval(a,935,7,6,'#1a625f')
      oval(a,open?933:935,6,4,open?'#e7d7a5':'#5cbec1')
    }
    tag(705,919,open?'CROSS':'TIDE',gold)
  }
  if(track.id==='night'&&market.source){
    for(let i=0;i<43;i++){
      const t=elapsed*2+i*.74
      lightBug(480+Math.sin(t)*12,978-i*11+Math.cos(t)*4,t)
    }
  }
  const it=market.source||market.sprout
  if(!it||distance(it,hero)>650)return
  const x=it.x,y=it.y
  if(track.id==='hill'||track.id==='sand'){
    shadow(x,y,24)
    for(const dx of [-15,15]){
      oval(x+dx,y,6,6,ink)
      oval(x+dx,y,4,4,'#bf713d')
      oval(x+dx,y,2,2,cream)
      block(x+dx,y-31,2,25,'#713921')
    }
    block(x-21,y-10,42,8,'#a65431')
    box(x-20,y-9,40,2,'#e7a65e')
    block(x-22,y-35,44,7,'#ac3927')
    for(let i=-18;i<22;i+=7)oval(x+i,y-28,4,3,i%2?cream:gold)
    for(const side of [-1,1])itemArt(x+side*14,y-14,foodIds[it.type])
  }
  for(let j=0;j<8;j++){
    const a=j*Math.PI/4+elapsed
    lightBug(x+22*Math.cos(a),y-12+13*Math.sin(a),a)
  }
  tag(x,y-60,market.bloom?'BLOOM':track.id==='night'?'SECRET PATCH':'BONUS CART',gold)
}
function gateLights(project){
  const gate=race.hazard
  if(gate?.kind!=='gate')return
  for(let j=0;j<10;j++){
    const d=gate.z-race.z-j*1.6
    if(d<1)break
    const p=project(d)
    lightBug(p.x+gate.lane*p.r,p.y-6+3*Math.sin(j+elapsed*6),j+elapsed)
  }
}
function drawFlavour(x,y,size){
  if(!race.flavour)return
  g.save()
  g.translate(x,y)
  g.scale(size,size)
  if(race.crust){
    g.strokeStyle='#ffe8ae'
    g.lineWidth=2
    g.beginPath()
    g.ellipse(0,-36,32,43,0,0,Math.PI*2)
    g.fillStyle='#ffda8440'
    g.fill()
    g.stroke()
  }else if(race.flavour==='mango'){
    for(const dx of [-18,18])lightBug(dx,-52+Math.sin(elapsed*6)*3,elapsed)
  }else if(race.flavour==='chilli'&&race.boost>0){
    for(let i=0;i<5;i++)oval(-20-i*2,-24+Math.sin(i+elapsed*14)*3,4,3,i%2?gold:'#ff632e')
  }
  g.restore()
}
function previewDelivery(next){
  const route=next.destination
  const description=villages[route.id]
  const preview=document.createElement('div')
  preview.className='nextOrder'
  preview.innerHTML='<canvas width="360" height="94" aria-hidden="true"></canvas>'+
    '<strong>Next stop · '+route.name+'</strong><p>'+orderClue(route,next.amounts)+'</p>'+
    '<small>'+route.hint+'</small>'
  byId('info').append(preview)
  byId('resume').textContent='Start level '+(level+1)
  const previous=g
  g=preview.firstChild.getContext('2d')
  try{
    if(route.colors)trackSky(360,94,34,route)
    else mountainSky(360,70,34)
    box(0,34,360,63,route.colors?.[2]||'#7fba56')
    polygon('#6e4036',154,34,192,34,298,94,48,94)
    polygon(route.colors?.[6]||'#efb36b',156,34,190,34,286,94,60,94)
    for(let i=0;i<6;i++){
      const y=44+i*10
      const x=132-i*20
      for(const side of [-1,1]){
        const px=side<0?x:360-x
        if(route.colors)trackScenery(10*i-3*side,side,px,y,.24+i*.10,route)
        else fir(px,y,.2+i*.11,i%2)
      }
    }
    if(route.id==='grove'){
      block(104,72,139,10,'#9e5437')
      box(105,73,136,3,'#ffbb6d')
      oval(103,77,4,5,cream)
    }
    if(route.id==='coast')for(let i=0;i<7;i++)box(125-i*10,47+i*7,95+20*i,1,'#834832')
    if(route.id==='sand'){
      for(let j=0;j<7;j++)oval(222+Math.cos(j)*3,76-j*6,3+j*2,4,j%2?'#ef9652':'#bf5d3a')
    }
    if(route.id==='night'){
      for(const post of [125,201])block(post,31,6,49,'#ff9b59')
      for(const dx of [0,212])block(dx,47,dx?140:122,31,'#993f5a')
    }
    if(route.id==='hill')oval(191,61,11,9,'#847578')
    if(route.id==='night')for(let i=0;i<6;i++)lightBug(157+Math.sin(i)*10,40+i*9,i)
    chaseRobot(route.id==='night'?155:175,91,.55)
  }finally{g=previous}
}
