// One live bearing per ingredient, shared by the HUD and the local map.
const bearings=[]
function updateBearings(){
  const targets=[]
  if(bag.length<3){
    for(const it of gatherTargets()){
      if(it.type===3)continue
      const current=targets[it.type]
      if(!current||distance(hero,it)<distance(hero,current))targets[it.type]=it
    }
  }
  const waypoints=targets.length?targets.filter(Boolean):[stove]
  const strip=byId('bearings')
  if(waypoints.length!==bearings.length||waypoints.some((p,i)=>p.type!==bearings[i].target.type||names[p.type]!==bearings[i].name)){
    strip.replaceChildren()
    bearings.length=0
    for(const target of waypoints){
      const label=document.createElement('span')
      const arrow=document.createElement('i')
      arrow.setAttribute('aria-hidden','true')
      label.append(arrow,target===stove?'Stove':names[target.type])
      strip.append(label)
      bearings.push({target,arrow,name:names[target.type]})
    }
  }
  for(const [i,target] of waypoints.entries()){
    const bearing=bearings[i]
    bearing.target=target
    bearing.angle=Math.atan2(target.y-hero.y,target.x-hero.x)
    bearing.arrow.style.transform='rotate('+bearing.angle+'rad)'
  }
}
function announceMission(title,details,seconds){
  const note=byId('mission')
  note.firstElementChild.textContent=title
  note.lastElementChild.textContent=details
  note.hidden=false
  missionTime=seconds
}
let missionTime=0
function dismissMission(){
  byId('mission').hidden=true
  missionTime=0
}
function beginDelivery(){
  startHill(track,true)
  race.brief=3
  announceMission((finishing?.name||'Dinner')+' ready!','Deliver to '+track.name+' within '+hillLimit+' seconds.',race.brief)
  saveGame()
}
