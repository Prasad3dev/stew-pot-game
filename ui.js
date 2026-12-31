function icon(parent,type){
  const tile=document.createElement('canvas')
  tile.width=tile.height=18
  const previous=g
  g=tile.getContext('2d')
  item(9,9,type)
  g=previous
  tile.title=names[type]||'Empty'
  tile.setAttribute('aria-label',tile.title)
  parent.append(tile)
}
function updateHud(){
  const key=[level,phase,stored,bag,health].join('/')
  if(key!==hudKey){
    hudKey=key
    const needs=byId('needs'),slots=byId('slots')
    needs.replaceChildren()
    slots.replaceChildren()
    byId('recipe').textContent='In the pot'
    byId('load').textContent='Basket'
    byId('hearts').textContent='♥'.repeat(health)+'♡'.repeat(maxHearts-health)
    byId('hearts').setAttribute('aria-label',health+' robot hearts')
    needs.style.color=cream
    recipe.forEach((total,i)=>{
      icon(needs,i)
      needs.append(stored[i]+'/'+total)
      icon(slots,bag[i])
    })
    byId('action').textContent='How to play'
  }
  const percent=Math.ceil(fuel)
  byId('fuel').value=percent
  byId('tank').textContent='Fuel '+percent+'%'
  let goal='Level '+level+' · '+track.name+' · Hold F or Fire to shoot.'
  if(bag.length===3||bag.length+stored.reduce((a,b)=>a+b,0)===required)goal='Basket ready! Walk back to the stove.'
  else if(items.some(it=>it.type!==3))goal=missionHint()
  const message=noticeTime>0?notice:goal
  if(byId('goal').textContent!==message)byId('goal').textContent=message
}
function show(title,html,button){
  clearInput()
  byId('heading').textContent=title
  byId('info').innerHTML=html
  byId('resume').textContent=button
  byId('seasonAgain').hidden=phase!=='lost'||panel.classList.contains('atlas')
  byId('reset').hidden=phase==='won'
  byId('toLevels').hidden=byId('pauseSettings').hidden=panel.classList.contains('atlas')
  panel.showModal()
}
function pause(){
  if(menuOpen||panel.open||settings.open||byId("kitchen").open)return
  saveGame()
  hush()
  show('Dinner on Wheels',`<p>Use arrows or WASD on a keyboard, or drag on the map on a touchscreen.</p>
  <p>Hold the mouse button to aim and shoot, or hold F or Fire for nearest-target shooting while you move. Imps chase, Swiftwings fly over walls, and Shellbacks have thicker armour. Defeat each marked guardian to unlock its crop. Losing all four hearts restarts the level, including ingredients already in the pot.</p>
  <p>${orderClue(track,recipe)} A glowing bonus pickup also grants 25 fuel. ${finishing?'Your finish · '+finishing.name+' — '+finishing.benefit:''}</p>
  <p>Gather ${names[0]} to the west, ${names[1]} to the south and ${names[2]} to the east. Walk over food to fill three slots. Return to the stove to unload. Blue cans fill the fuel tank. Dodge carts and cross the south-east bridge to unlock the north gate.</p>
  <p>Follow the gold arrows to gather ingredients. Finish dinner at the stove. Choose a race power or wait eight seconds for the suggested one. Beat the timer for ${track.name}. ${phase==='race'?track.name+' · '+track.hint:''} Your robot runs automatically. Steer with A and D, left and right arrows, or drag sideways. Jump over rocks with ↑ or W for 10% boost, or steer around them. Each obstacle hit costs a heart and slows you down. Three hits break the robot. A winged monster ends the race on contact.</p>
  <p>Collect lightning and press Space or tap Boost to spend 25% charge for two seconds of speed.</p>`,'Resume')
}
function resume(){
  panel.close()
  enableAudio()
  if(phase==='won'){
    if(level===50)showTrail()
    else playLevel(level+1)
  }else if(phase==='lost')startHill()
  else canvas.focus({preventScroll:true})
}
byId('resume').onclick=resume
byId('reset').onclick=()=>{
  playLevel(level,true)
}
byId('pause').onclick=pause
byId('action').onclick=command
byId('jump').onclick=jumpHill
panel.oncancel=e=>{e.preventDefault();resume()}
window.addEventListener('keydown',e=>{
  if(panel.open||settings.open||byId("kitchen").open)return
  if(menuOpen){
    if(e.code==='Escape')homeScreen()
    return
  }
  if(e.code==='KeyF'&&phase!=='race'){
    e.preventDefault()
    if(!e.repeat){
      enableAudio()
      keys.add(e.code)
      shoot()
    }
    return
  }
  if(e.code==='Space'){
    e.preventDefault()
    if(!e.repeat&&phase==='race')boostHill()
    return
  }
  if(!['Enter','Escape','KeyW','KeyA','KeyS','KeyD','ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(e.code))return
  e.preventDefault()
  if(e.repeat)return
  enableAudio()
  if(phase==='race'&&['KeyW','ArrowUp'].includes(e.code))jumpHill()
  else if(e.code==='Escape')pause()
  else keys.add(e.code)
})
window.addEventListener('keyup',e=>keys.delete(e.code))
window.addEventListener('blur',pause)
document.addEventListener('visibilitychange',()=>{if(document.hidden)pause()})
const stick=byId('stick')
canvas.onpointerdown=e=>{
  enableAudio()
  if(phase!=='race'&&e.pointerType==='mouse'){
    if(e.button!==0)return
    aim={x:e.clientX,y:e.clientY,id:e.pointerId}
    canvas.setPointerCapture(e.pointerId)
    shoot()
    return
  }
  if(drag)return
  canvas.setPointerCapture(e.pointerId)
  drag={id:e.pointerId,x:e.clientX,y:e.clientY,dx:0,dy:0}
  stick.style.left=e.offsetX-35+'px'
  stick.style.top=e.offsetY-35+'px'
  stick.style.display='block'
}
canvas.onpointermove=e=>{
  if(aim?.id===e.pointerId){
    aim.x=e.clientX
    aim.y=e.clientY
    return
  }
  if(drag?.id!==e.pointerId)return
  const x=e.clientX-drag.x,y=e.clientY-drag.y
  const length=Math.max(24,Math.hypot(x,y))
  drag.dx=x/length
  drag.dy=y/length
  stick.firstElementChild.style.transform='translate('+drag.dx*23+'px,'+drag.dy*23+'px)'
}
canvas.onlostpointercapture=e=>{
  if(aim?.id===e.pointerId)aim=null
  if(drag?.id===e.pointerId){
    drag=null
    stick.style.display='none'
  }
}


const fireButton=byId('fire')
fireButton.onpointerdown=e=>{
  if(panel.open||phase==='race')return
  fireButton.setPointerCapture(e.pointerId)
  fireTouch=e.pointerId
  shoot()
}
fireButton.onlostpointercapture=e=>{
  if(fireTouch===e.pointerId)fireTouch=null
}
