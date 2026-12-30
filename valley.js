// Integrate the signed turns ahead. Steering moves only the runner.
function roadAhead(){
  const offsets=[0]
  let direction=0
  for(let d=1;d<=96;d++){
    direction+=turnAt(race.z+d)*.0021
    offsets.push(offsets[d-1]+direction)
  }
  return d=>{
    if(d<=0)return 0
    const i=Math.floor(d)
    return (offsets[i]+(offsets[i+1]-offsets[i])*(d-i))/(1+d/15)
  }
}
// The pass opens into farmland before the first cottages.
function villageBlend(z){
  const t=clamp((z-hillLength+165)/90,0,1)
  return t*t*(3-2*t)
}
function valleySides(project,w,h,horizon){
  const open=villageBlend(race.z)
  if(open===1)return
  g.save()
  g.globalAlpha=1-open
  for(const side of [-1,1]){
    // Static ridges frame the road without following player input.
    g.save()
    if(side>0){
      g.translate(w,0)
      g.scale(-1,1)
    }
    const ridge=w*(side<0 ? .39 : .36)
    polygon('#305956',0,0,ridge*.28,h*.055,ridge*.63,h*.19,ridge,h*.32,0,h*.5)
    polygon('#46765b',0,0,ridge*.28,h*.055,ridge*.13,h*.11,0,h*.26)
    polygon('#629453',ridge*.28,h*.055,ridge*.64,h*.19,ridge*.32,h*.15,0,h*.3)
    polygon('#244e47',0,h*.12,ridge*.42,h*.23,ridge*.78,h*.29,0,h*.55)
    for(let i=0;i<15;i++){
      const x=i*ridge/22
      const base=h*.15+x/ridge*h*.22
      const height=h*(.036+.018*Math.cos(i*7))
      polygon('#234d42',x-6,base,x,base-height,x+6,base)
    }
    g.restore()

    // Keep every rock face on its own bank. No off-screen vertices are
    // connected back across the viewport when a ledge passes the camera.
    function ledge(z){
      const p=project(z-race.z)
      const x=p.x+side*p.r*(1.59+.08*Math.sin(z*.14))
      const height=Math.min(p.y-h*.18,p.sprite*(.88+.12*Math.cos(z*.17+side)))*(1-villageBlend(z))
      return {x,y:p.y,top:p.y-height,lip:x+side*height*.26}
    }
    for(let z=Math.floor((race.z+88)/4)*4;z>race.z-rearDistance;z-=4){
      const a=ledge(z+4),b=ledge(z)
      if(Math.min(a.top,b.top)>h)continue
      if(side<0?Math.max(a.x,b.x)<0:Math.min(a.x,b.x)>w)continue
      // Ease distant ledges in under the mist as they enter the draw range.
      g.globalAlpha=(1-open)*clamp((88-(z-race.z))/16,0,1)
      const outer=side<0?Math.min(a.lip,b.lip,0):Math.max(a.lip,b.lip,w)
      polygon('#527c42',a.lip,a.top,outer,a.top,outer,b.top,b.lip,b.top)
      polygon(z%8===0?'#835f50':'#976f55',a.x,a.y,a.lip,a.top,b.lip,b.top,b.x,b.y)
      polygon('#bb8b61',a.lip,a.top,b.lip,b.top,b.x,b.y)
      polygon('#794e40',a.x,a.y,b.x,b.y,b.x,b.y-4,a.x,a.y-3)
      polygon('#a5c756',a.lip,a.top,b.lip,b.top,b.lip,b.top+5,a.lip,a.top+4)
    }
  }
  g.restore()
}
