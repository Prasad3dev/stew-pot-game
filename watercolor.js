// The sheet has organic margins. Coordinates are in a 1254-square reference frame.
const watercolors=new Image(), paintings=[]
const frames=[
  [0,0,440,398],[449,0,350,398],[801,0,453,400],
  [0,400,422,396],[423,400,412,399],[836,401,418,400],
  [0,800,407,454],[412,802,390,452],[802,823,452,431]
]
function loadPaintings(){
  const scale=watercolors.naturalWidth/1254
  frames.forEach(([x,y,w,h],i)=>{
    const tile=document.createElement('canvas')
    tile.width=192
    tile.height=Math.round(192*h/w)
    const ctx=tile.getContext('2d')
    ctx.imageSmoothingQuality='high'
    ctx.drawImage(watercolors,x*scale,y*scale,w*scale,h*scale,0,0,192,tile.height)
    paintings[i]=tile
  })
  paintMap()
}
function daub(x,y,w,h,color,tilt=0){
  g.beginPath()
  g.ellipse(x,y,w,h,tilt,0,2*Math.PI)
  g.fillStyle=color
  g.fill()
}
function castShade(x,y,width,height){
  const w=width*.52
  daub(x+height*.21,y+height*.045,w*1.16,w*.34,'#183b4334',.17)
  daub(x+height*.17,y+height*.042,w,w*.29,'#20374039',.17)
  daub(x,y,w*.72,w*.22,'#152e3f57')
}
function painted(i,x,y,w,h){
  if(!paintings[i])return false
  g.save()
  g.imageSmoothingEnabled=true
  castShade(x,y,w,h)
  g.drawImage(paintings[i],x-w*(i===7?.27:.5),y-h*.94,w,h)
  g.restore()
  return true
}
function orchardTree(x,y,type,size){
  if(!painted(type,x,y,size,size*(type===1?1.37:type===6?1.15:.93)))tree(x,y)
}
function cottage(x,y,style){
  if(!painted(3+style,x,y,64,61))house(x,y)
}
// Build a repeatable paper texture once, using progressively finer washes.
let paper
function paperGrain(){
  const before=seed
  if(!paper){
    paper=document.createElement('canvas')
    paper.width=paper.height=512
    const ctx=paper.getContext('2d')
    const layer=document.createElement('canvas')
    const brush=layer.getContext('2d')
    for(const [size,alpha] of [[6,1],[14,.44],[36,.32],[95,.26],[512,.29]]){
      layer.width=layer.height=size
      const pixels=brush.createImageData(size,size)
      for(let i=0;i<pixels.data.length;i+=4){
        const p=rnd(256)
        pixels.data.set([p,p,p,255],i)
      }
      brush.putImageData(pixels,0,0)
      ctx.globalAlpha=alpha
      ctx.drawImage(layer,0,0,512,512)
    }
    // Reflect the grain across both axes so adjacent repeats meet cleanly.
    const tile=document.createElement('canvas')
    tile.width=tile.height=1024
    const repeat=tile.getContext('2d')
    for(const sx of [1,-1])for(const sy of [1,-1]){
      repeat.setTransform(sx,0,0,sy,sx<0?1024:0,sy<0?1024:0)
      repeat.drawImage(paper,0,0)
    }
    paper=tile
  }
  seed=before
  g.save()
  g.globalCompositeOperation='soft-light'
  g.globalAlpha=.78
  g.fillStyle=g.createPattern(paper,'repeat')
  g.fillRect(west,north,worldWidth,worldHeight)
  g.restore()
}
function meadow(){
  box(west,north,worldWidth,worldHeight,'#9eb96b')
  for(const [x,y,w,h,color] of fields){
    const wash=g.createRadialGradient(x+w/2,y+h/2,0,x+w/2,y+h/2,Math.max(w,h)*.59)
    wash.addColorStop(0,color)
    wash.addColorStop(.63,color+'cc')
    wash.addColorStop(1,color+'00')
    box(x-320,y-320,w+640,h+640,wash)
  }
  for(let i=0;i<4900;i++){
    const x=west+rnd(worldWidth),y=north+rnd(worldHeight)
    const shade=['#24676212','#fff1a922','#39734016','#d7d05e24'][i%4]
    for(let j=0;j<4;j++)daub(x+rnd(40)-20,y+rnd(20)-10,16+rnd(45),9+rnd(29),shade,.2)
    for(let j=0;j<6;j++){
      const a=x+rnd(23),b=y+rnd(9)
      daub(a,b,.9,2+rnd(3),j%2?'#2b633657':'#f6ec9e76',rnd(15)/10-.7)
      if(i%4===0)daub(a,b-3,1.6,1.3,[cream,'#ffd54b','#f38b62'][i%3])
    }
  }
}
function paintedWater(x,y,w,h){
  g.save()
  g.shadowColor='#20393366'
  g.shadowBlur=7
  box(x-4,y-4,w+8,h+8,'#577951')
  g.shadowBlur=0
  const depth=g.createLinearGradient(x,y,x+w,y)
  for(const [t,color] of [[0,'#92cd9e'],[.1,'#4ca89b'],[.4,'#33889a'],[.75,'#297887'],[1,'#79bba0']])depth.addColorStop(t,color)
  box(x,y,w,h,depth)
  for(let i=0;i<w*h/85;i++){
    const a=x+5+rnd(w-10),b=y+3+rnd(h-6)
    daub(a,b,2+rnd(10),.5+rnd(3)*.5,i%3?'#dafade49':'#16476044',-.07)
  }
  for(const edge of [x,x+w]){
    for(let j=2;j<h;j+=4){
      daub(edge+rnd(4)-2,y+j,2+rnd(3),4,'#304f49a8')
      if(j%3===0)daub(edge-1,y+j-2,3,2,'#dcd7a3')
    }
  }
  g.restore()
}
function gardenHedge(x,y,w,h){
  daub(x+w*.53,y+h*.79,w*.53,h*.59,'#24493666')
  for(let a=x+6;a<x+w;a+=7){
    daub(a,y+7,10,10,'#285546')
    daub(a-1,y+3,9,8,'#4f803b')
    for(let j=0;j<13;j++)daub(a+rnd(16)-9,y+rnd(10)-5,2,1.5,j%3?'#86a94c':'#b7c85b',j)
    if(a%3===0)daub(a,y-1,1.8,1.8,'#fff6ba')
  }
}
function plankBridge(x,y){
  box(x-6,y-23,82,61,'#18384969')
  for(let j=-6;j<=6;j++){
    const a=x+j*6+28
    const wood=g.createLinearGradient(a,y-26,a,y+26)
    wood.addColorStop(0,'#ab7346')
    wood.addColorStop(.42,j%2?'#f2c47c':'#dfae6f')
    wood.addColorStop(1,'#9b603f')
    box(a-1,y-27,6,54,'#663e2c')
    box(a,y-27,5,54,wood)
    for(let i=0;i<5;i++)box(a+rnd(5),y+rnd(38)-22,1,5+rnd(8),'#7b473943')
  }
  for(const side of [-1,1]){
    const b=y+side*27
    box(x-8,b,76,5,'#653628')
    box(x-8,b,76,2,'#deb877')
    for(let j=0;j<4;j++){
      const a=x-7+j*24
      box(a-3,b-6,7,11,'#6c422e')
      daub(a,b-6,4,3,'#ffc67c')
      daub(a,b-6,2,1.4,'#ad7046')
    }
  }
}
function gardenBed(x,y){
  castShade(x,y+12,44,16)
  g.save()
  g.translate(x,y)
  g.beginPath()
  g.roundRect(-23,-17,46,35,5)
  g.fillStyle='#855331'
  g.fill()
  for(let i=-2;i<=2;i++){
    daub(0,i*7,22,3.3,'#b07745')
    for(let a=-18;a<21;a+=9){
      daub(a+1,i*7,4,2,'#523b26')
      daub(a-1,i*7-2,1.7,3,'#365d28',-.8)
      daub(a+1,i*7-3,1.5,3,'#749a33',.75)
      daub(a-1,i*7-4,1,2,'#c2d462',-.5)
    }
  }
  g.restore()
}
