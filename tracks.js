const hillLimit=60
const tracks=[
  {id:'hill',name:'Hill Village',length:840,color:'#a3d96f',
    hint:'Jump rocks and dodge winged monsters.',gap:47,
    bends:[[22,93,1],[109,185,-1],[222,281,-1],[296,385,1],[411,481,-1],[507,577,1],[608,676,1],[689,756,-1],[760,817,1]]},
  {id:'grove',name:'Bamboo Grove',length:720,color:'#60dba0',
    hint:'Jump fallen logs across the whole trail.',gap:53,
    bends:[[48,126,-1],[145,207,1],[213,270,-1],[320,406,1],[427,493,1],[510,602,-1],[640,695,-1]],
    pattern:['log','rock','log','wing','rock','log'],
    colors:['#286971','#fbe497','#398359','#478f52','#975b40','#ac6846','#c38150','#ce8b59','#ae7148','#428363']},
  {id:'coast',name:'Coral Bay',length:900,color:'#65d9f4',
    hint:'Jump gaps or take the intact side of the pier.',gap:50,
    bends:[[28,145,1],[187,307,-1],[330,383,1],[413,475,-1],[502,630,-1],[655,766,1],[810,874,1]],
    pattern:['gap','gap','wing','gap','rock'],
    colors:['#388fd1','#fff3bd','#188da3','#2297a6','#804733','#9e603b','#ce8951','#e39959','#c08049','#50acb5']},
  {id:'sand',name:'Dune Fort',length:960,color:'#ffb563',
    hint:'Watch the dust devils drift. Steer clear.',gap:48,
    bends:[[36,108,-1],[114,230,1],[238,308,-1],[310,380,-1],[425,542,1],[564,652,-1],[691,749,1],[763,850,1],[855,938,-1]],
    pattern:['dust','rock','dust','wing','dust'],
    colors:['#e76b59','#ffe497','#e89a4a','#eea752','#a64434','#be5339','#f8bf6e','#f9c273','#ecab59','#eaa060']},
  {id:'night',name:'Lantern Lake',length:1020,color:'#e4a0ff',
    hint:'Steer through the glowing gaps. No jumping gates.',gap:46,
    bends:[[24,90,1],[96,160,-1],[174,246,1],[263,330,-1],[348,404,-1],[414,473,1],[490,558,1],[568,640,-1],[682,793,1],[810,906,-1],[918,985,-1]],
    pattern:['gate','gate','rock','gate','wing','gate'],
    colors:['#171639','#ae60a0','#29386c','#303e78','#582c60','#683962','#6d6385','#786b91','#64587c','#593e7d']}
]
let track=tracks[0],hillLength=track.length
function bestKey(t){return t.id==='hill'?'valley-rush-best':'delivery-best-'+t.id}
