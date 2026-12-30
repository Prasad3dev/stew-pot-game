// Small produce stalls around the square, with the counter facing the road.
const stalls=[[393,922,0],[567,922,2],[398,1176,1],[562,1176,3]]
function marketStall(x,y,type){
  if(painted(5,x,y,51,46))return
  const shade=['#d34a30','#83518a','#127777','#34509b'][type]
  oval(x+4,y,31,7,'#41304244')
  for(const dx of [-20,18])block(x+dx,y-34,3,34,'#875236')
  block(x-22,y-13,45,13,'#995432')
  for(let i=0;i<7;i++)box(x-20+i*6,y-8,4,8,'#d78945')
  for(let i=0;i<3;i++){
    block(x-21+i*14,y-16,13,8,'#edb660')
    for(let j=0;j<3;j++)oval(x-18+i*14+j*4,y-15+(j%2)*2,2,3,[gold,'#ffecd0','#ee4835','#75af46'][type])
  }
  block(x-24,y-41,49,16,ink)
  for(let i=0;i<7;i++){
    const color=i%2?cream:shade
    box(x-24+i*7,y-41,7,16,color)
    oval(x-21+i*7,y-25,3,4,ink)
    oval(x-21+i*7,y-26,3,3,color)
  }
  box(x-24,y-40,49,3,'#ffffff55')
  block(x-22,y-45,45,3,'#935236')
  if(type<3)drawFood(x,y-34,type)
}
function villageDetails(){
  for(const stall of stalls)marketStall(...stall)
  for(const left of rivers){
    for(let y=762;y<1270;y+=19){
      if(bridges.some(mid=>Math.abs(y-mid)<48))continue
      for(const edge of [left,left+60]){
        oval(edge,y,5,3,'#546458')
        oval(edge-1,y-2,4,2,'#babe8e')
        box(edge+2,y-8,2,7,'#558245')
        box(edge+4,y-5,2,5,'#b6d955')
      }
      if(y%3===0){
        const x=left+12+y%36
        oval(x,y,6,4,'#216e65')
        oval(x,y-2,6,3,'#87c457')
        oval(x-2,y-4,3,2,'#fff2dc')
        box(x-2,y-5,2,2,'#ff7086')
      }
    }
  }
  // Recessed waterwheel foundations on the two river banks.
  for(const x of [232,728]){
    for(let j=-2;j<=2;j++)block(x-14,1006+j*6,29,5,'#a06236')
    block(x-2,984,5,42,'#59342b')
  }
}
function riverWheels(){
  for(const x of [232,728]){
    const y=1000
    daub(x+5,y+7,23,21,'#17373360')
    daub(x,y,21,21,'#532e23')
    daub(x,y-1,19,19,'#ba7748')
    daub(x,y,16,16,'#ffe09a')
    daub(x,y,15,15,'#215661')
    for(let j=0;j<10;j++){
      const angle=elapsed*.85+j*Math.PI/5
      g.save()
      g.translate(x,y)
      g.rotate(angle)
      box(-2,0,4,18,'#804e30')
      box(-1,0,2,18,'#e8aa5e')
      block(-4,17,9,4,'#d68e4e','#673822')
      box(-4,17,9,1,'#ffe1a3')
      g.restore()
    }
    oval(x,y,5,5,ink)
    oval(x,y,3,3,gold)
    for(let i=0;i<6;i++){
      const t=(elapsed*23+i*11)%24
      box(x-12+i*4,1020+t,3,2,'#b2eee9')
    }
  }
}
