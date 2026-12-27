{
const ok=(b,l)=>{if(!b)throw Error(l)};
const button=(id,text)=>$(id).children.find(x=>x.textContent===text).click();
const m=choices.find(x=>x.id==='mill'),b=choices.find(x=>x.id==='baker');
const stock=JSON.stringify(stockHouse(homeForms.mill).settings.art);
const ground=layers.get(scene)[0];
switchLaw(2,100);editHouse(m);draw();
ok(m.form===displaySettings(settings).form&&m.form.endsWith('/2')&&m.baseY>deck,'derived');
const machinery=JSON.stringify(scene.mills),plate=plateFor(2);
const other=slotAsset(b),snapshot=JSON.stringify(partsState.House_01);

button('parts','Крыша');partsState.House_01.roof.characterSet='linear';render();$('apply').click();
const h=map.buildings.mill;
ok(h.asset&&h.asset.partsState.House_01.roof.characterSet==='linear','linear');
ok(!h.asset.settings.art.world&&JSON.stringify(h.asset.settings.art)===stock,'authored');
for(const k of Object.keys(JSON.parse(snapshot)))if(k!=="roof")ok(JSON.stringify(h.asset.partsState.House_01[k])===JSON.stringify(JSON.parse(snapshot)[k]),k);
const edited=structuredClone(h.asset.partsState.House_01);
$('undo').click();ok(!h.asset,'undo');
partsState.House_01.roof.characterSet='linear';$('apply').click();
ok(slotAsset(b)===other,'neighbor');
ok(scene.mills===plate.sites.mills&&JSON.stringify(scene.mills)===machinery&&plate===plateFor(2),'farm unchanged');
switchLaw(3,100);switchLaw(0);draw();
ok(m.baseY===deck&&m.form===homeForms.mill&&JSON.stringify(h.asset.partsState.House_01)===JSON.stringify(edited),'base');
ok(ground===layers.get(scene)[0],'same landscape');
console.log('mill forest OK')
}
