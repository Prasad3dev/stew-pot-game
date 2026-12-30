// Pixel artwork is drawn in world coordinates, then scaled by the browser.
let g
const ink='#302839', cream='#fff0bb', gold='#ffc549'
function box(x,y,w,h,color){
  g.fillStyle=color
  g.fillRect(Math.round(x),Math.round(y),w,h)
}
function oval(x,y,w,h,color){
  for(let i=-h;i<=h;i++){
    const half=Math.round(w*Math.sqrt(1-i*i/(h*h)))
    box(x-half,y+i,half*2+1,1,color)
  }
}
function block(x,y,w,h,color,edge=ink){
  box(x-1,y,w+2,h,edge)
  box(x,y-1,w,h+2,edge)
  box(x,y,w,h,color)
}
function shadow(x,y,w){oval(x,y,w,3,'#38284050')}
function tag(x,y,words,color=cream){
  g.font='bold 9px monospace'
  g.textAlign='center'
  const w=Math.ceil(g.measureText(words).width/2)+4
  block(x-w,y-10,w*2,12,'#243337')
  g.fillStyle=color
  g.fillText(words,x,y)
}
function item(x,y,type){
  if(type===undefined)return
  drawFood(x,y,type===3?-1:foodIds[type])
}
function drawFood(x,y,type){
  if(type>=3)return fruit(x,y,type)
  if(type===0){
    oval(x,y+1,5,6,ink)
    oval(x,y+1,4,5,'#ff8e25')
    oval(x-1,y,3,4,gold)
    box(x-2,y-2,2,2,cream)
    block(x,y-6,5,2,'#71bc46')
  }else if(type===1){
    block(x-2,y,5,6,cream)
    oval(x,y-2,7,5,ink)
    oval(x,y-2,6,4,'#ed493e')
    box(x-4,y-3,2,2,cream)
    box(x,y-5,3,2,cream)
    box(x+3,y-1,2,2,cream)
  }else if(type===2){
    const slices=[[0,5],[0,6],[0,6],[-1,6],[-2,6],[-3,6],[-5,6],[-6,5],[-7,3]]
    for(let i=0;i<slices.length;i++){
      const [offset,width]=slices[i]
      box(x+offset-1,y+i-5,width+2,3,ink)
    }
    slices.forEach(([offset,width],i)=>box(x+offset,y+i-4,width,1,'#f83528'))
    box(x+1,y-3,2,4,'#ff9a45')
    block(x+2,y-7,3,3,'#70c044')
    box(x+4,y-8,3,2,'#47903a')
  }else if(type===-1){
    block(x-5,y-5,11,11,'#238387')
    box(x-3,y-7,6,2,ink)
    box(x-1,y-4,4,4,gold)
    box(x-3,y,6,2,gold)
    box(x-2,y+2,3,3,gold)
  }
}
function pot(x,y,step=0){
  shadow(x,y,16)
  for(const side of [-1,1]){
    block(x+side*7-2,y-7,5,7+side*step,'#694554')
    block(x+side*8-3,y-2+side*step,7,3,'#e98d39')
    block(x+side*15-3,y-17,7,5,gold)
  }
  oval(x,y-13,15,11,ink)
  oval(x,y-13,13,10,'#b85929')
  oval(x,y-15,13,8,'#f89d35')
  box(x-10,y-17,3,6,gold)
  for(const dx of [-5,5])box(x+dx,y-15,2,4,ink)
  box(x-1,y-11,3,1,ink)
  block(x-14,y-22,29,3,gold)
  block(x-10,y-25,21,3,'#e78731')
  block(x-3,y-28,7,3,'#c44d32')
  box(x-12,y-22,10,1,cream)
}
function robot(x,y,step,face){
  shadow(x,y,10)
  for(const side of [-1,1]){
    block(x+side*4-2,y-6+side*step,5,6,'#46647a')
    block(x+side*8-2,y-12-side*step,4,6,'#ffb441')
  }
  block(x-5,y-13,11,9,'#2b989a')
  box(x-3,y-8,7,2,'#82eadd')
  block(x-8,y-23,17,11,'#ffebbd')
  box(x-7,y-23,14,2,'#fffef0')
  block(x-6+face,y-20,13,6,'#173441')
  for(const dx of [-3,3])box(x+dx+face,y-19,2,4,'#7afffa')
  box(x,y-28,1,5,ink)
  block(x-1,y-29,3,3,'#ff6241')
  box(x-6,y-12,13,2,'#ec4631')
  box(x-10*face-2,y-11,5,3,'#ef5234')
}
function rock(x,y,t){
  shadow(x,y,13)
  oval(x,y-10,12,12,ink)
  oval(x,y-10,11,11,'#645566')
  oval(x-2,y-13,9,7,'#a3938b')
  box(x-6,y-18,7,2,'#d7c8aa')
  for(let i=0;i<3;i++)box(x+7*Math.cos(t+i*2)-2,y-11+7*Math.sin(t+i*2),4,4,'#53495a')
}
let seed=73
function rnd(n){
  seed=seed*16807%2147483647
  return Math.floor(seed/2147483647*n)
}
function tree(x,y){
  shadow(x,y,17)
  block(x-3,y-20,7,20,'#89502f')
  box(x-2,y-13,2,10,'#ce8845')
  for(const [dx,dy,w] of [[0,-22,18],[-10,-21,11],[11,-23,11],[0,-33,14]]){
    oval(x+dx,y+dy,w,w-2,'#254b3c')
    oval(x+dx,y+dy-2,w-1,w-4,'#398341')
    oval(x+dx-2,y+dy-5,w-4,w-7,'#7bbd3a')
    for(let i=0;i<4;i++)box(x+dx+rnd(13)-8,y+dy-6-rnd(4),3,2,'#b6d944')
  }
}
function house(x,y){
  shadow(x,y,28)
  block(x-21,y-30,43,30,'#f9cc81')
  box(x-20,y-27,41,7,'#bd7349')
  block(x-5,y-16,11,16,'#744234')
  for(const dx of [-16,10])block(x+dx,y-15,7,8,'#457984')
  block(x+10,y-53,7,20,'#97503a')
  for(let i=0;i<24;i++){
    const w=12+Math.floor(i*.7)
    box(x-w-1,y-51+i,2*w+3,3,ink)
    box(x-w,y-51+i,2*w+1,1,i%6===5?'#9e4336':'#dc5938')
    for(let j=-w+3;j<w;j+=8)box(x+j,y-51+i,2,1,'#ff9250')
  }
  block(x-14,y-53,29,3,'#ffac54')
  box(x-9,y,19,3,'#ab794e')
  box(x+2,y-8,2,2,gold)
  for(const side of [-1,1]){
    block(x+side*15-5,y-6,10,3,'#985433')
    for(let j=-1;j<=1;j++)box(x+side*15+j*3-1,y-9,3,3,j===0?cream:gold)
  }
}
