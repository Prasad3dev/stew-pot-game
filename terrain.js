// Paint the static landscape once. Moving water, smoke and traffic use a separate layer.
const townRoads=[
  [[[480,1230],[480,820]],57],
  [[[96,870],[215,885],[321,885],[348,972],[480,1020],[610,980],[649,885],[814,885],[906,901],[899,1000],[807,1014],[790,1140],[624,1140],[551,1090],[480,1020],[349,1126],[285,1140],[225,1140],[90,1150],[70,1070],[188,1049],[189,882]],50],
  [[[300,825],[300,1198]],34],
  [[[660,825],[660,1198]],34],
  [[[265,121],[697,121]],30],
  [[[480,121],[480,449]],36]
]
function drawRoads(){
  const paths=[...routes.map(path=>[path,48]),...townRoads]
  g.lineJoin=g.lineCap='round'
  // Finish each layer across the entire network to merge junctions.
  for(const [extra,color] of [[8,'#7381433a'],[5,'#a28c4e7d'],[3,'#c59c67'],[1,'#d7ac75'],[-2,'#e9c18b']]){
    g.strokeStyle=color
    for(const [points,width] of paths){
      g.lineWidth=width+extra*2
      g.beginPath()
      for(const [x,y] of points)g.lineTo(x,y)
      g.stroke()
    }
  }
  for(const [points,w] of paths){
    for(let i=1;i<points.length;i++){
      const [x,y]=points[i-1],[u,v]=points[i]
      const len=Math.hypot(u-x,v-y)
      for(let j=0;j<len;j+=3){
        const offset=rnd(w-10)-w/2+5
        const a=x+((u-x)*j-(v-y)*offset)/len
        const b=y+((v-y)*j+(u-x)*offset)/len
        daub(a,b,1+rnd(4),.9,j%2?'#a0734c55':'#fff1c785',-.12)
        if(j%4===0)daub(a,b,5+rnd(10),3+rnd(5),'#fff3bf36')
      }
    }
  }
}
function pennants(x,y,length){
  for(const end of [x,x+length])block(end-1,y-31,3,32,'#995134')
  for(let i=0;i<length;i++){
    const top=y-31+Math.sin(i*Math.PI/length)*10
    box(x+i,top,1,1,ink)
    if(i%13===6){
      for(let k=0;k<9;k++)box(x+i-4+Math.floor(k/2),top+k,9-k,1,['#e95038',gold,'#168e91',cream][Math.floor(i/13)%4])
    }
  }
}
function terrain(){
  seed=73
  g.imageSmoothingEnabled=false
  paintDistricts()
  for(const x of rivers){
    paintedWater(x,750,60,530)
    for(const y of bridges)plankBridge(x,y)
  }
  for(const hedge of hedges)gardenHedge(...hedge)
  for(const [x,y] of crops)gardenBed(x,y)
  houses.forEach(([x,y],i)=>cottage(x,y,i%2))
  trees.forEach(([x,y],i)=>orchardTree(x,y,x<225?0:i%3===1?2:0,48+i%5))
  pennants(393,919,174)
  pennants(409,1180,142)

  villageDetails()
  drawCourtyard()
  paperGrain()
  tag(480,804,'NORTH COMMON')
  tag(90,822,'← MANGO RIDGE')
  tag(882,1240,'CHILLI TERRACES →')
  tag(480,1290,'↓ MUSHROOM WOODS')

}
function animateVillage(){
  for(const x of rivers){
    for(let i=0;i<36;i++){
      const y=750+(i*29+elapsed*20)%530
      if(bridges.every(mid=>Math.abs(mid-y)>36))box(x+4+i*19%42,y,9,1,'#9ce5d9')
    }
  }
  for(const [i,[x,y]] of houses.entries()){
    if(i%2)continue
    for(let j=0;j<3;j++){
      const rise=(elapsed*9+j*10)%30
      daub(x+14+rise*.25,y-55-rise,2+rise*.07,2+rise*.07,'#fff4de77')
    }
  }
  riverWheels()
  lightCourtyard()
  for(const bridge of crossings){
    if(!cartRuns(bridge))continue
    const x=bridge.x,y=cartY(bridge)
    for(const side of [-1,1]){
      box(x+side*15,bridge.y-24,2,49,'#784431')
      for(let j=-21;j<24;j+=8)box(x+side*15,bridge.y+j,2,4,gold)
    }
    shadow(x,y,15)
    for(const dx of [-12,10])block(x+dx,y-11,3,13,'#5b3642')
    block(x-10,y-17,20,17,'#99462e')
    for(let j=0;j<6;j++)oval(x-6+j%3*6,y-14+Math.floor(j/3)*7,3,4,'#ffc048')
    box(x-10,y-6,20,3,'#f4bb66')
  }
  if(!gateOpen){
    block(699,859,12,52,'#843f31')
    for(let j=0;j<5;j++)box(700,862+j*10,10,4,gold)
    tag(705,851,'LOCKED')
    const {x,y}=switchPad
    oval(x,y,19,13,ink)
    oval(x,y-1,17,11,'#147677')
    oval(x,y-2,14,9,gold)
    block(x-5,y-7,11,9,'#ab5428')
    box(x-1,y-6,3,7,cream)
    box(x-3,y-6,7,3,cream)
    tag(x,y-25,'OPEN GATE',gold)
  }
}
placeScenery()
