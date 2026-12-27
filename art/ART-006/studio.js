(async()=>{
  if(studio.hidden)editHouse(selected);
  const a=JSON.stringify(partsState.House_01);
  for(const name of ['Cube_01','House_01']){
    controls.object.value=name;controls.object.onchange();render();
    if(settings.object!==name)throw Error('wrong object');
  }
  if(JSON.stringify(partsState.House_01)!==a)throw Error('material changed');
  let file;downloadFile=blob=>file=blob;
  setPlaying(false);scenePalette=true;
  await exportButton.onclick();
  const data=new Uint8Array(await file.arrayBuffer());
  if(file.type!=='image/gif'||data.at(-1)!==59||!data.slice(13,781).some((n,i)=>!(i%3)&&abs(n-data[i+14])>10))throw Error('GIF');
  console.log('House, Cube, House, color GIF',file.size);
})();
