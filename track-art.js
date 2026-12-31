// Track obstacles use road units horizontally so their edges match collisions.
function drawTrackObstacle(p,h,d){
  g.save()
  g.translate(p.x,p.y)
  g.scale(p.r/100,p.sprite/100)
  const x=h.lane*100
  let label='JUMP'
  if(h.kind==='log'){
    oval(0,0,101,5,'#45293c99')
    block(-99,-17,198,16,'#773b2d')
    box(-98,-15,196,4,'#db8748')
    for(let j=-95;j<95;j+=23){
      box(j,-10,14,2,'#b05b36')
      box(j+6,-5,8,2,'#502a25')
    }
    for(const end of [-95,95]){
      oval(end,-9,6,8,'#ffcd79')
      oval(end,-9,3,5,'#a95d36')
    }
    for(const j of [-40,0,40])polygon(cream,j-8,-6,j,-15,j+8,-6,j,-10)
  }else if(h.kind==='gap'){
    g.scale(h.side,1)
    polygon('#352d43',-10,0,-6,-9,99,-9,100,4,-10,5)
    polygon('#0b6984',-5,0,1,-6,98,-6,98,3,-5,3)
    for(let i=0;i<4;i++)box(7+i*22,-4+i%2*4,13,2,'#6de5ec')
    for(let i=0;i<5;i++)polygon(gold,i*22,-8,9+i*22,-8,5+i*22,-14)
    label='JUMP / PASS'
  }else if(h.kind==='dust'){
    label='DODGE'
    g.translate(x,0)
    oval(0,0,25,5,'#8b3b3688')
    for(let i=0;i<10;i++){
      const a=i*.8+elapsed*9
      const cx=Math.sin(a)*5,cy=-4-i*5,r=5+i*2
      oval(cx,cy,r,6,'#963e30')
      oval(cx,cy-2,r-1,4,i%2?'#ec8950':'#ffc468')
      box(cx+Math.cos(a)*r,cy-3,6,2,cream)
    }
  }else{
    label='PASS'
    for(const [a,b] of [[-106,x-32],[x+32,106]]){
      block(a,-30,b-a,29,'#682a56')
      for(let j=a+2;j<b-4;j+=9)box(j,-29,4,28,'#ae4065')
      box(a,-26,b-a,3,gold)
      box(a,-6,b-a,3,gold)
    }
    for(const j of [x-32,x+32]){
      block(j-2,-55,4,55,'#332746')
      oval(j,-48,8,10,'#ff8153')
      oval(j,-48,5,8,'#ffe393')
      box(j-6,-59,12,3,ink)
    }
    polygon('#74ffdd',x,-12,x-12,-3,x,-8,x+12,-3)
  }
  g.restore()
  if(d>8)tag(p.x+h.lane*p.r,p.y-p.sprite*(h.kind==='dust'?.62:.26)-5,label,gold)
}
function trackSky(w,h,y,theme=track){
  const [top,low]=theme.colors
  const sky=g.createLinearGradient(0,0,0,y)
  sky.addColorStop(0,top)
  sky.addColorStop(1,low)
  g.fillStyle=sky
  g.fillRect(0,0,w,y+1)
  const night=theme.id==='night'
  if(night)for(let i=0;i<72;i++)box(i*89%w,i*29%y,2,1,cream)
  oval(w*.29,y*.54,14,14,night?'#fff4d9':'#ffdf8a')
  for(let i=-1;i<16;i++){
    const x=i*w/13,r=w/10,peak=y*(.5+.25*Math.sin(i*17))
    if(theme.id==='coast'){
      if(i%4===1){
        g.save()
        g.translate(0,3*Math.cos(i))
        box(x,y-23,2,23,ink)
        polygon(cream,x-2,y-22,x-2,y-5,x-15,y-5)
        polygon('#ab4a35',x-16,y-4,x+12,y-4,x+8,y+1,x-11,y+1)
        g.restore()
      }
    }else if(theme.id==='sand'){
      polygon(i%2?'#c65d40':'#ac4940',x-r,y+1,x,peak,x+r,y+1)
      polygon('#ed9555',x-r,y+1,x,peak,x-r*.25,y+1)
    }else{
      polygon(night?'#392857':'#246556',x-r,y+1,x,peak,x+r,y+1)
      if(night&&i%2)block(x-4,peak-6,8,12,'#ff9c55')
    }
  }
}
function trackScenery(z,side,x,y,size,theme=track){
  if((z+3*side)%10!==0)return
  g.save()
  g.translate(x,y)
  g.scale(size*side,size)
  oval(3,0,21,4,'#241c3e55')
  if(theme.id==='grove'){
    if(painted(6,0,0,69,98)){g.restore();return}
    for(let i=0;i<3;i++){
      const a=i*11-10,top=-67-(z+i*17)%36
      block(a,top,6,-top,'#57892a')
      box(a,top,2,-top,'#bbd550')
      for(let j=top+9;j<-5;j+=18){
        box(a-1,j,8,2,'#2a5924')
        const end=a+(j%4< -1?21:-18)
        polygon('#195935',a,j,end,j-17,a+5,j-11)
      }
    }
  }else if(theme.id==='coast'){
    oval(2,2,36,8,'#95e4dc')
    oval(1,0,32,7,'#e0a458')
    oval(0,-2,29,6,'#ffe3a1')
    oval(5,-2,13,3,'#c08c52')
    if(painted(7,0,0,72,98)){g.restore();return}
    block(-4,-56,8,56,'#784632')
    for(let i=-50;i<0;i+=10)box(-3,i,6,3,'#bd7640')
    for(const s of [-1,1]){
      polygon('#125750',0,-55,19*s,-73,34*s,-69,17*s,-66)
      polygon('#239252',0,-56,22*s,-60,39*s,-42,20*s,-51)
      polygon('#50b750',0,-56,14*s,-49,20*s,-32)
    }
    oval(0,-53,6,5,'#8c4929')
  }else if(theme.id==='sand'){
    castShade(0,0,29,51)
    for(const [a,b,r,h] of [[0,-25,7,27],[-10,-21,7,10],[10,-28,8,11],[3,-51,6,11],[-16,-32,5,9],[17,-40,6,9]]){
      daub(a,b,r,h,'#275642',a*.023)
      daub(a-1,b-1,r*.86,h*.94,'#43845a',a*.023)
      daub(a-2,b-2,r*.54,h*.74,'#97b456',a*.023)
      for(let j=-1;j<=1;j++)daub(a+j*2,b+j*3,.6,1,'#fff8ac')
    }
    for(const [a,b] of [[-16,-40],[17,-49],[3,-62]]){
      daub(a,b,4,3,'#bf3948')
      daub(a-1,b-2,3,2,'#ff7660')
      daub(a-2,b-3,1,1,cream)
    }
  }else{
    if(z%20<10)painted(8,9,0,42,28)
    block(-3,-77,6,77,'#392842')
    block(-21,-77,29,4,'#a25454')
    for(let j=0;j<5;j++)daub(-14,-55,37-j*5,39-j*5,'#ffaa4613')
    block(-16,-73,4,37,'#e65d43')
    oval(-14,-55,11,14,'#fa654a')
    daub(-14,-55,7,12,'#ffda76')
    for(let j=-8;j<=8;j+=4)daub(-14,-55+j,9,.6,'#ec7e47ac')
    box(-16,-64,4,18,cream)
    for(let i=0;i<5;i++)oval(i*7-15,-5-i%2*6,5,4,'#9260b9')
  }
  g.restore()
}
