// Three cottages on each side form a small crescent beyond the finish.
function villageCottages(project,amount){
  if(!amount)return
  for(const [distanceBeyond,offset] of [[29,1.62],[16,1.94],[6,1.57]]){
    const d=hillLength+distanceBeyond-race.z
    if(d>=90)continue
    const p=project(d)
    const size=p.sprite/112*.87
    for(const side of [-1,1]){
      g.save()
      g.globalAlpha=amount*clamp((90-d)/22,0,1)
      g.translate(p.x+side*p.r*offset,p.y)
      g.scale(size,size)
      if(track.id==='coast'||track.id==='night'){
        oval(0,2,49,11,track.id==='coast'?'#8dded1':'#766098')
        oval(0,0,45,9,track.id==='coast'?'#ffd88b':'#463951')
      }
      cottage(0,0,side<0?0:1)
      g.restore()
    }
  }
}

function roadsideDetail(z,side,x,y,size){
  g.save()
  g.translate(x,y)
  g.scale(size,size)
  if(z>=hillLength-76){
    if(z%8===0&&z<=hillLength){
      g.scale(.8,.8)
      block(-13,-12,27,3,'#b87c49')
      block(-13,-6,27,3,'#b87c49')
      for(const dx of [-12,0,12])block(dx-1,-16,3,16,'#ffe0a2')
      if(z%16===0){
        block(-2,-37,4,36,'#713c2a')
        block(-6,-43,12,12,gold)
        block(-8,-46,16,3,'#ad3c31')
        box(-3,-41,6,8,cream)
      }
    }
  }else if((z+side*3)%13===0){
    if(!painted(1,0,0,65,96))fir(0,0,1.18+.19*Math.cos(z),z%3===0)
  }else if((z+side)%11===0){
    if(painted(8,0,0,34,24)){g.restore();return}
    oval(0,0,14,3,'#28493466')
    polygon('#57494a',-12,0,-6,-10,4,-13,13,-2,9,1)
    polygon('#ba9c7b',-12,-1,-6,-10,4,-13,1,-5)
    polygon('#947767',1,-5,4,-13,13,-2)
  }
  if((z+side)%6===0){
    for(let i=-2;i<=2;i++){
      const top=-5-3*Math.cos(i*3+z)
      box(i*4,top,2,7,'#397341')
      box(i*4-1,top-2,4,3,i%2?cream:gold)
    }
  }
  g.restore()
}
