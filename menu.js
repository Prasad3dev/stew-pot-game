const settings=byId('preferences')
let selected=Math.min(cleared+1,50),page=Math.floor((selected-1)/10)
function showTrail(){
  saveGame()
  menuOpen=true
  clearInput()
  hush()
  if(panel.open)panel.close()
  document.querySelector('main').inert=true
  byId('menu').hidden=false
  byId('home').hidden=true
  byId('trail').hidden=false
  selected=Math.min(cleared+1,50)
  page=Math.floor((selected-1)/10)
  drawTrail()
}
function drawTrail(){
  const start=page*10+1
  byId('journey').textContent=cleared+' of 50 deliveries complete'
  byId('range').textContent='Levels '+start+' – '+(start+9)
  byId('prev').disabled=page===0
  byId('next').disabled=page===4
  const stones=byId('stones')
  stones.replaceChildren()
  for(let i=0;i<10;i++){
    const n=start+i,b=document.createElement('button')
    if(i>=5){b.style.gridRow='2';b.style.gridColumn=10-i}
    b.className='stone'+(n===selected?' active':'')+(n<=cleared?' cleared':'')
    b.textContent=n
    b.disabled=n>cleared+1
    b.setAttribute('aria-label','Level '+n+(b.disabled?' locked':n<=cleared?' complete':' unlocked'))
    b.onclick=()=>{selected=n;drawTrail();stones.children[i].focus()}
    stones.append(b)
  }
  const order=byId('order'),begin=byId('begin')
  if(selected<start||selected>start+9){
    order.textContent='Complete level '+(start-1)+' to reach this part of the trail.'
    begin.hidden=true
    return
  }
  begin.hidden=false
  const mission=deliveries[selected-1],t=mission.destination
  order.innerHTML='<strong>'+t.name+' · '+t.length+' m · '+hillLimit+' s</strong>'
  mission.food.forEach((id,i)=>{
    const c=document.createElement('canvas')
    c.width=c.height=20
    const prev=g
    g=c.getContext('2d')
    drawFood(10,10,id)
    g=prev
    const word=document.createElement('span')
    word.style.whiteSpace='nowrap'
    word.append(c,' '+mission.amounts[i]+' × '+pantry[id])
    order.append(word,' ')
  })
  order.append(document.createElement('br'),t.hint)
  begin.textContent=(readSave('stage-'+selected,null)?'Continue':selected<=cleared?'Replay':'Start')+' level '+selected
}
function turnPage(direction){
  page=clamp(page+direction,0,4)
  selected=Math.min(page*10+10,cleared+1,50)
  drawTrail()
}
function homeScreen(){
  byId('home').hidden=false
  byId('trail').hidden=true
  byId('play').focus({preventScroll:true})
}
byId('play').onclick=showTrail
byId('begin').onclick=()=>playLevel(selected)
byId('backHome').onclick=homeScreen
byId('prev').onclick=()=>turnPage(-1)
byId('next').onclick=()=>turnPage(1)
byId('preview').onclick=byId('toLevels').onclick=showTrail
byId('pauseSettings').onclick=byId('options').onclick=byId('trailSettings').onclick=()=>settings.showModal()
byId('done').onclick=()=>settings.close()
byId('master').checked=readSave('sound',true)
byId('music').value=readSave('music',50)
byId('effects').value=readSave('effects',50)
byId('life').value=maxHearts
function applySettings(){
  sound=byId('master').checked
  const music=Number(byId('music').value),effects=Number(byId('effects').value)
  soundtrack.volume=music*.0032
  effectGain=effects/50
  for(const cue of Object.values(cues))cue.volume=cue.baseVolume*effectGain
  const hearts=Number(byId('life').value)
  if(!menuOpen)health=clamp(health+hearts-maxHearts,1,hearts)
  maxHearts=hearts
  byId('lifeCount').textContent='♥'.repeat(hearts)+' '+hearts
  byId('sound').textContent=sound?'♫ On':'♫ Off'
  if(!sound)hush()
  if(!menuOpen&&phase!=='race'&&phase!=='won'&&phase!=='lost'){hudKey='';updateHud()}
}
function changeSettings(){
  applySettings()
  for(const key of ['music','effects'])writeSave(key,Number(byId(key).value))
  writeSave('sound',sound)
  writeSave('hearts',maxHearts)
  if(sound)enableAudio()
}
settings.oninput=changeSettings
byId('sound').onclick=()=>{byId('master').checked=!sound;changeSettings()}
applySettings()
function returnHome(){
  showTrail()
  homeScreen()
}
byId('returnHome').onclick=byId('pauseHome').onclick=returnHome
