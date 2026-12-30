const fields=[
  [-1080,-210,1010,1350,'#b1bf52','MANGO RIDGE'],
  [-1070,1370,2030,875,'#639d66','MUSHROOM WOODS'],
  [1020,-200,1000,1580,'#d3aa60','CHILLI TERRACES'],
  [1040,1360,960,840,'#80b67a','LAKE ROAD'],
  [-28,-195,1000,794,'#96be70','NORTH COMMON']
]
const routes=[
  [[96,870],[-155,858],[-418,800],[-534,490],[-788,490],[-945,355],[-890,50]],
  [[480,820],[480,449],[136,267],[-340,267],[-700,246],[-890,50]],
  [[480,449],[850,360],[1250,268],[1470,112],[1530,302],[1790,325],[1790,637]],
  [[906,901],[1110,1110],[1390,1052],[1512,680],[1790,637]],
  [[480,1230],[480,1450],[284,1650],[190,1940],[70,2130],[-248,2130],[-650,2040],[-610,1870]],
  [[90,1150],[-260,1230],[-492,1475],[-610,1870]],
  [[-418,800],[-680,1150],[-492,1475]],
  [[480,1450],[720,1510],[810,1770],[1270,1940],[1740,1800],[1690,1264],[1390,1052]],
  [[1110,1110],[1060,1470],[810,1770]],
  [[-492,1475],[-260,1490],[-86,1670],[284,1650]],
  [[1110,1110],[1190,760],[1250,268]]
]
// Each block is both visible cover and a collision surface.
const barriers=[
  [-747,598,182,70],[-358,344,84,380],[-1030,756,402,96],
  [-828,251,72,105],[-138,80,300,60],[48,360,73,290],
  [680,172,84,128],[693,533,320,77],[973,112,72,138],
  [1310,377,358,76],[1290,555,76,362],[1550,800,382,85],
  [1140,1280,354,70],[-285,1350,590,70],[-389,1540,72,370],
  [-976,1630,285,100],[-550,1950,210,70],[-40,1808,72,246],
  [574,1580,74,332],[764,1370,182,75],[862,2000,459,84]
]
const lakes=[[-1000,1280,311,267],[165,485,196,197],[1220,1420,390,322],[1640,22,317,215]]
const scenery=[]
const solids=[...barriers,...lakes]
function wildBlocked(x,y){
  return solids.some(([a,b,w,h])=>x>a-6&&x<a+w+6&&y>b-5&&y<b+h+5)
}
function nearTrail(x,y,paths){
  for(const route of paths){
    for(let i=1;i<route.length;i++){
      const [a,b]=route[i-1],[u,v]=route[i]
      const dx=u-a,dy=v-b
      const t=Math.max(0,Math.min(1,((x-a)*dx+(y-b)*dy)/(dx*dx+dy*dy)))
      if(Math.hypot(x-a-dx*t,y-b-dy*t)<57)return true
    }
  }
  return false
}
function paintDistricts(){
  meadow()
  drawRoads()
  for(const lake of lakes)paintedWater(...lake)
  for(const [x,y,w,h] of lakes){
    for(let i=0;i<w-26;i+=22){
      const a=x+i+12,b=i%44?y+16:y+h-18
      oval(a,b,7,4,'#216c70')
      oval(a,b-2,6,3,'#77b95d')
      if(i%3===0)oval(a-2,b-5,3,2,'#fff1c6')
    }
    for(let j=12;j<h-10;j+=17){
      for(const a of [x+2,x+w-2]){
        oval(a,y+j,5,3,'#435f57')
        oval(a-1,y+j-2,4,2,'#b9be92')
        box(a+2,y+j-9,2,7,'#9bb548')
      }
    }
  }
  for(const [x,y,w,h] of barriers){
    daub(x+w*.5+8,y+h,w*.52,12,'#25484252')
    box(x,y,w,h,'#706043')
    box(x,y,w,h-16,'#748f46')
    for(let j=0;j<h-19;j+=16){
      for(let i=5;i<w-8;i+=10)daub(x+i,y+j+5,8,6,j%3?'#bbcd6766':'#4c853a77')
    }
    for(let i=17;i<w;i+=33){
      if(!painted(8,x+Math.min(i,w-15),y+h,43,32))daub(x+i,y+h-10,15,10,'#6e7057')
    }
    for(let j=22;j<h-22;j+=48){
      for(let i=20;i<=w-16;i+=38){
        orchardTree(x+i,y+j,(i+j)%5===0?6:1,26+rnd(8))
      }
    }
  }
  for(const [x,y] of scenery){
    const kind=y>1330&&x<980?1:x>1000?(y>1330?6:2):x<0?0:1
    const variation=Math.abs(x+y)%9
    orchardTree(x,y,variation===0?8:variation===1?6:kind,43+variation*1.5)
  }
  for(const [x,y,w,h,,name] of fields)tag(x+w/2,y+52,name,gold)
}
function placeScenery(){
  const paths=routes.concat(townRoads.map(([points])=>points))
  for(let y=north+64;y<north+worldHeight-32;y+=72){
    for(let x=west+36;x<west+worldWidth-35;x+=76){
      const a=x+rnd(32),b=y+rnd(28)
      if(a>-15&&a<975&&b>735&&b<1350)continue
      if(rnd(100)>54||nearTrail(a,b,paths)||nearTrail(a,b-(a>1000||b>1330?45:20),paths))continue
      if(solids.some(([x,y,w,h])=>a>x-24&&a<x+w+24&&b>y-8&&b<y+h+58))continue
      if(fields.some(([x,y,w])=>Math.abs(a-x-w/2)<74&&b>y+28&&b<y+115))continue
      if([...trees,...houses].some(([hx,hy])=>Math.hypot(a-hx,b-hy)<60))continue
      scenery.push([a,b])
      solids.push([a-10,b-15,20,16])
    }
  }
}
