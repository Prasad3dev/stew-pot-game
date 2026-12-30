// Decorations are painted into the cached village terrain, except for the flames.
const courtyardLamps=[[396,962],[564,962],[396,1094],[564,1094]]
function drawCourtyard(){
  const {x,y}=stove
  // A flush sandstone plaza with a two-tone brick border.
  oval(x,y,107,70,'#b27648')
  oval(x,y,104,67,'#f9da98')
  oval(x,y,95,61,'#ebaf68')
  oval(x,y,92,59,'#f6ce88')
  for(let i=0;i<56;i++){
    const angle=i*Math.PI/28
    const px=x+100*Math.cos(angle),py=y+64*Math.sin(angle)
    oval(px,py,4,2,i%2?'#da7941':'#fff1bd')
  }
  // Rangoli petals radiate out from the stove.
  for(let i=0;i<16;i++){
    const angle=i*Math.PI/8
    const color=i%2?'#dc5841':'#198884'
    for(let j=0;j<=18;j++){
      const radius=27+j*2.8
      const width=1+Math.sin(j*Math.PI/18)*6
      const px=x+Math.cos(angle)*radius,py=y+Math.sin(angle)*radius*.65
      oval(px,py,Math.round(width+2),Math.round(width*.7+1),cream)
    }
    for(let j=1;j<18;j++){
      const radius=27+j*2.8
      const width=Math.sin(j*Math.PI/18)*6
      oval(x+Math.cos(angle)*radius,y+Math.sin(angle)*radius*.65,Math.round(width),Math.round(width*.65),color)
    }
    oval(x+Math.cos(angle)*59,y+Math.sin(angle)*38,2,2,gold)
    oval(x+Math.cos(angle)*85,y+Math.sin(angle)*55,2,1,cream)
  }
  // Stepped turquoise hearth inset in the original flower mosaic.
  oval(x,y+7,44,26,'#63372f')
  oval(x,y+4,44,26,'#b66835')
  oval(x,y,44,26,'#ffe19a')
  oval(x,y,41,24,'#164b51')
  oval(x,y,35,19,'#369787')
  oval(x,y,31,16,'#f4b841')
  oval(x,y,28,14,'#4d2830')
  for(let i=0;i<22;i++){
    const a=i*Math.PI/11
    oval(x+39*Math.cos(a),y+21*Math.sin(a),2,1,'#fff2b0')
  }
  for(const [px,py] of courtyardLamps){
    castShade(px,py,21,52)
    block(px-6,py-4,13,5,'#864330')
    block(px-2,py-25,5,21,'#ad5c30')
    box(px-1,py-24,1,19,gold)
    block(px-7,py-29,15,5,'#dc7530')
    block(px-5,py-40,11,12,gold)
    block(px-7,py-43,15,3,'#14817a')
    block(px-4,py-46,9,3,'#33afa1')
    block(px-1,py-49,3,3,gold)
    for(const side of [-1,1]){
      const fx=px+side*10
      oval(fx,py-2,6,4,'#388046')
      oval(fx,py-5,4,3,'#ef7027')
      oval(fx-1,py-6,2,2,gold)
    }
  }
}
function lightCourtyard(){
  for(const [x,y] of courtyardLamps){
    const flicker=Math.round(Math.sin(elapsed*5+x+y))
    const glow=g.createRadialGradient(x,y-34,1,x,y-34,21+flicker)
    glow.addColorStop(0,'#ffffb88a')
    glow.addColorStop(1,'#ffb52f00')
    daub(x,y-34,25,25,glow)
    box(x-2,y-38+flicker,5,8,cream)
  }
  if(phase==='ready'){
    for(let i=0;i<12;i++){
      const angle=i*Math.PI/6+elapsed*.8
      const x=stove.x+Math.cos(angle)*32,y=stove.y-8+Math.sin(angle)*19
      box(x-2,y,5,1,cream)
      box(x,y-2,1,5,gold)
    }
  }
}


function drawHomePot(){
  const {x,y}=stove
  const filled=stored.reduce((total,n)=>total+n,0)
  g.save()
  g.translate(x,y)
  // A row of nine brass settings lights up as ingredients are deposited.
  for(let i=0;i<9;i++){
    const a=Math.PI*(.88-i*.095)
    const px=38*Math.cos(a),py=23*Math.sin(a)
    oval(px,py,5,4,ink)
    oval(px,py,4,3,i<filled*9/required?gold:'#28726d')
    if(i<filled)box(px-1,py-2,2,2,cream)
  }
  for(let i=-2;i<=2;i++){
    const flicker=3*Math.sin(elapsed*8+i*2)
    const fx=i*7
    polygon('#f35825',fx-6,6,fx-2,-9+flicker,fx+5,6)
    oval(fx,5,3,3,gold)
  }
  for(const side of [-1,1]){
    oval(side*24,-22,9,7,ink)
    oval(side*24,-22,8,6,gold)
    oval(side*24,-22,5,3,'#6e352c')
    block(side*14-3,-6,6,10,'#80422d')
  }
  const copper=g.createRadialGradient(-11,-24,1,-4,-20,28)
  for(const [t,tone] of [[0,'#ffeda2'],[.38,'#ffbd48'],[.72,'#d56b26'],[.9,'#913b28'],[1,'#ffb63a']])copper.addColorStop(t,tone)
  daub(0,-16,25,17,ink)
  daub(0,-16,23.5,15.5,copper)
  daub(-16,-21,1.7,4,'#fff6af',.38)
  for(const dx of [-8,6]){
    block(dx,-19,3,5,'#233442')
    box(dx,-19,1,2,cream)
  }
  box(-3,-12,6,1,ink)
  box(-2,-11,4,1,ink)
  block(-22,-30,45,4,gold)
  box(-19,-29,27,1,cream)
  oval(0,-31,21,6,ink)
  oval(0,-31,19,5,'#8f4024')
  oval(0,-31,17,4,filled?'#ffb131':'#522934')
  if(filled){
    for(let i=0;i<filled;i++){
      oval(-13+i*3,-31+Math.sin(elapsed*3+i),2,1,['#fa532c','#71ae3c',cream][i%3])
    }
  }
  const lift=phase==='ready'?5+Math.sin(elapsed*6)*2:0
  g.translate(0,-lift)
  oval(0,-34,23,6,ink)
  const enamel=g.createLinearGradient(-22,0,22,0)
  enamel.addColorStop(0,'#21818a')
  enamel.addColorStop(.3,'#72d6b4')
  enamel.addColorStop(.8,'#126161')
  enamel.addColorStop(1,'#0d454d')
  daub(0,-35,22,6,enamel)
  box(-17,-35,34,2,gold)
  block(-5,-43,10,4,'#c7482a')
  box(-3,-43,6,1,cream)
  g.restore()
  for(let i=0;i<3;i++){
    const rise=(elapsed*12+i*8)%24
    oval(x+14+Math.sin(rise*.3)*3,y-36-rise,2,2,'#fff9dca0')
  }
  tag(x,y-62,phase==='ready'?'DINNER READY':'HOME STOVE  '+filled+'/'+required,gold)
}
