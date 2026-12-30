let effectGain=1
// All clips are local so opening index.html directly also works.
function gameClip(name,volume){
  const clip=new Audio('audio/'+name+'.mp3')
  clip.preload='auto'
  clip.baseVolume=volume
  clip.volume=volume
  return clip
}
const soundtrack=gameClip('market',.16)
soundtrack.loop=true
const cues={
  jump:gameClip('jump',.19),
  tick:gameClip('tick',.4),
  start:gameClip('start',.13),
  arrival:gameClip('arrival',.22)
}
function playCue(name){
  if(!sound)return
  const clip=cues[name]
  clip.currentTime=0
  clip.play().catch(()=>{})
}
function hush(){
  soundtrack.pause()
  for(const clip of Object.values(cues))clip.pause()
}
function enableAudio(){
  if(!sound||document.hidden)return
  if(!panel.open&&soundtrack.paused)soundtrack.play().catch(()=>{})
  if(!window.AudioContext)return
  audioContext??=new AudioContext()
  if(audioContext.state==='suspended')audioContext.resume()
}
// Browsers enable playback after the first input, including the race shortcut.
window.addEventListener('pointerdown',event=>{
  if(event.target!==byId('sound')&&event.target!==byId('master'))enableAudio()
},{capture:true})
document.addEventListener('visibilitychange',()=>{
  if(document.hidden)hush()
})
