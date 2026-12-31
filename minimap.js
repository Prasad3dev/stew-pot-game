// A local chart follows the robot. The race chart looks 125 metres ahead.
const drawMinimap=(()=>{
  const chart=byId('minimap')
  chart.width=chart.height=192
  const ctx=chart.getContext('2d')
  const toggle=byId('mapToggle')
  toggle.onclick=()=>{
    chart.hidden=!chart.hidden
    toggle.setAttribute('aria-expanded',String(!chart.hidden))
    toggle.textContent=chart.hidden?'Map +':'Map −'
  }
  chart.onclick=openFullMap
  chart.onkeydown=event=>{
    if(event.code!=='Enter')return
    event.preventDefault()
    event.stopPropagation()
    openFullMap()
  }
  function mark(x,y,r,color){
    ctx.beginPath()
    ctx.arc(x,y,r,0,2*Math.PI)
    ctx.fillStyle=color
    ctx.fill()
    ctx.lineWidth=3
    ctx.strokeStyle='#142b35'
    ctx.stroke()
  }
  function raceChart(){
    const reach=125
    const scale=156/reach
    box(0,0,192,192,'#254e43')
    const remaining=hillLength-race.z
    ctx.beginPath()
    ctx.moveTo(96,192)
    const center=[96]
    for(let i=1;i<=reach;i++)center.push(center[i-1]+turnAt(race.z+i)*.78)
    for(let d=0;d<=Math.min(remaining,reach);d++)ctx.lineTo(center[d],156-d*scale)
    ctx.lineWidth=43
    ctx.strokeStyle='#163831'
    ctx.stroke()
    ctx.lineWidth=36
    ctx.strokeStyle='#ecbf79'
    ctx.stroke()
    if(remaining<reach-6)block(center[Math.floor(remaining)]-7,150-remaining*scale,14,8,'#ff563d')
    if(race.hazard){
      const d=race.hazard.z-race.z
      const x=center[Math.max(0,Math.round(d))],y=156-d*scale
      const hazard=race.hazard
      if(hazard.kind==='log')box(x-19,y-3,38,6,'#ff754a')
      else if(hazard.kind==='gate'){
        box(x-19,y-3,38,6,'#eb83ff')
        box(x+hazard.lane*18-6,y-4,12,8,'#7fffd1')
      }else mark(x+hazard.lane*18,y,7,hazard.wing?'#eb83ff':'#f65c38')
    }
    mark(96+race.lane*18,156,9,'#49ffff')
  }
  function villageChart(){
    const span=1080
    const scale=192/span
    const x=p=>96+(p.x-hero.x)*scale
    const y=p=>96+(p.y-hero.y)*scale
    box(0,0,192,192,'#244637')
    ctx.drawImage(ground,hero.x-west-span/2,hero.y-north-span/2,span,span,0,0,192,192)
    box(0,0,192,192,'#10263050')
    if(track.id==='coast'&&lowWater())mark(x({x:705}),y({y:934}),6,'#60ffaf')
    for(const enemy of foes){
      if(Math.abs(enemy.x-hero.x)<span/2&&Math.abs(enemy.y-hero.y)<span/2)mark(x(enemy),y(enemy),enemy.guard?6:4,'#ff6958')
    }
    if(!gateOpen)mark(x(switchPad),y(switchPad),6,gold)
    ctx.save()
    ctx.translate(x(stove),y(stove))
    ctx.scale(.7,.7)
    pot(0,12)
    ctx.restore()
    // Clamp distant icons along the ray from the player to the target.
    for(const it of gatherTargets()){
      if(it.type===3||Math.max(Math.abs(x(it)-96),Math.abs(y(it)-96))>81)continue
      mark(x(it),y(it),11,cream)
      item(x(it),y(it),it.type)
    }
    const occupied=[]
    for(const {target,angle} of bearings){
      const dx=x(target)-96,dy=y(target)-96
      const extent=Math.max(Math.abs(dx),Math.abs(dy))
      if(extent<=81)continue
      let reach=79
      while(reach>32&&occupied.some(([a,b])=>Math.hypot(a-dx*reach/extent,b-dy*reach/extent)<26))reach-=25
      const u=dx*reach/extent,v=dy*reach/extent
      occupied.push([u,v])
      ctx.save()
      ctx.translate(96+u,96+v)
      ctx.rotate(angle)
      ctx.beginPath()
      ctx.moveTo(17,0)
      ctx.lineTo(7,-10)
      ctx.lineTo(7,10)
      ctx.closePath()
      ctx.strokeStyle=ink
      ctx.lineWidth=3
      ctx.stroke()
      ctx.fillStyle=gold
      ctx.fill()
      ctx.restore()
      mark(96+u,96+v,11,gold)
      if(target===stove)pot(96+u,105+v)
      else item(96+u,96+v,target.type)
    }
    mark(96,96,8,'#42faff')
    box(94,94,4,4,cream)
  }
  return ()=>{
    if(chart.hidden)return
    const previous=g
    g=ctx
    try{
      if(document.body.classList.contains('racing'))raceChart()
      else villageChart()
    }finally{g=previous}
  }
})()
