function tick(dt){
  elapsed+=dt
  if(phase==='race'){
    runHill(dt)
    return
  }
  if(missionTime>0){
    missionTime-=dt
    if(missionTime<=0)dismissMission()
  }
  shield-=dt
  stun-=dt
  noticeTime-=dt
  walk(dt)
  updateMarket(dt)
  villageHazards()
  fight(dt)
  collect()
  if(phase!=='race')updateHud()
}
let lastFrame=performance.now()
function frame(now){
  const dt=Math.min(.05,(now-lastFrame)/1000)
  lastFrame=now
  if(!menuOpen&&phase!=='ready'&&!panel.open&&!settings.open){
    tick(dt)
    if(document.body.classList.contains('racing'))drawHill()
    else draw()
    drawMinimap()
    saveClock+=dt
    if(saveClock>=2){saveClock=0;saveGame()}
  }
  requestAnimationFrame(frame)
}
resize()
requestAnimationFrame(frame)
