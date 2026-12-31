const worldWidth=3200,worldHeight=2560
const west=-1120,north=-260
const stove={x:480,y:1020}
const crops=[[-155,858,0],[-788,490,0],[-890,50,0],
  [284,1650,1],[-610,1870,1],[-248,2130,1],
  [1110,1110,2],[1790,637,2],[1470,112,2]]
const cans=[[310,970],[605,1120],[480,690],[-421,800],[-700,246],
  [1512,680],[1690,1264],[190,1940],[1250,268],[810,1770]]
const houses=[[365,855],[595,855],[375,1247],[585,1247],[56,984],
  [894,1188],[370,86],[592,86],[697,93],[265,93]]
const trees=[[39,818],[132,799],[184,814],[28,933],[119,963],[19,1112],[140,1212],
  [205,1271],[308,786],[651,784],[349,1040],
  [608,1040],[322,1242],[424,1278],[536,1278],[638,1242],[766,828],[920,831],
  [772,990],[972,1018],[783,1226],[44,48],[835,101],[922,80]]
const hedges=[[0,1000,157,19],[118,1090,100,17],[749,955,105,18],
  [832,1040,128,18]]
const rivers=[225,675]
const bridges=[885,1140]
const switchPad={x:788,y:1140}
let gateOpen=false
function blocked(x,y){
  if(x<west+12||x>west+worldWidth-12||y<north+20||y>north+worldHeight-12)return true
  if(wildBlocked(x,y))return true
  if(y>745&&y<1285){
    if(stalls.some(([a,b])=>Math.abs(x-a)<25&&y>b-26&&y<b+4))return true
    if(rivers.some(left=>x>left-5&&x<left+65)&&!fordOpen(x,y)&&!bridges.some(mid=>Math.abs(y-mid)<24))return true
    if(!gateOpen&&Math.abs(x-705)<12&&Math.abs(y-885)<35)return true
    if(hedges.some(([a,b,w,h])=>x>a-6&&x<a+w+6&&y>b-5&&y<b+h+5))return true
  }
  return houses.some(([a,b])=>Math.abs(x-a)<25&&y>b-32&&y<b+5)||
    trees.some(([a,b])=>Math.abs(x-a)<11&&y>b-19&&y<b+4)
}
const crossings=rivers.flatMap((left,i)=>bridges.map((y,j)=>({
  x:left+30,y,offset:i*2+j*3
})))
function cartY(bridge){
  return bridge.y+Math.sin(elapsed*2.3+bridge.offset)*22
}
function cartRuns(bridge){
  return gateOpen||bridge.x!==705||bridge.y!==885
}
function villageHazards(){
  if(!gateOpen&&distance(hero,switchPad)<19){
    gateOpen=true
    tone(1040,.3)
    say('East bridge unlocked! Return through the orchard gate.')
  }
  if(!gateOpen&&Math.abs(hero.x-705)<48&&Math.abs(hero.y-885)<33)say('Use the south bridge. Step on the gold switch.')
  if(stun>0||elapsed<hero.bridgeGrace)return
  for(const bridge of crossings){
    if(!cartRuns(bridge)||Math.abs(hero.y-bridge.y)>=24)continue
    const dx=hero.x-bridge.x
    if(Math.abs(dx)>=17||Math.abs(hero.y-cartY(bridge))>=14)continue
    // Slide back to the approach, with enough recovery time to leave the deck.
    const side=hero.bridgeEntry||Math.sign(dx)||1
    hero.recoil={start:hero.x,end:bridge.x+side*47,time:0}
    hero.bridgeGrace=elapsed+.9
    stun=.28
    tone(110)
    say('Dodge the cart on the other side of the deck.')
    break
  }
}
