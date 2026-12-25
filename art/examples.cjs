const fs=require('node:fs'),vm=require('node:vm');
const ctx=vm.createContext({structuredClone});
for(const f of ['studio/objects','studio/materials','studio/effects','studio/motion','world/landscape','world/transfer']){
 vm.runInContext(fs.readFileSync('D/src/'+f+'.js','utf8'),ctx)
}
vm.runInContext("const settings={object:'House_01',mode:'screen',density:100,resolution:100,characterSet:'mixed',seed:1,art:originArt()};const partsState=createMaterialState(objects);motion.time=2.2",ctx);
for(const [name,art,states] of [
 ['01-miller',{wealth:80,variant:1,lit:60,forest:40},{roof:'Corrupted'}],
 ['02-patina',{}, {roof:'Overgrown',walls:'Weathered',windows:'Consecrated'}],
 ['03-bakery',{role:'baker',trade:50,lit:30,abyss:20},{walls:'Weathered',windows:'Abandoned',roof:'Eclipse'}]
]){
 ctx.a=art;ctx.fx=states;
 const receipt=vm.runInContext("settings.art={...originArt(a.role),...a}; resetMaterials(Object.values(partsState.House_01));for(const [key,state] of Object.entries(fx))setCondition(partsState.House_01[key],state,0);validateRecipe(JSON.parse(JSON.stringify(snapshotHouse(0))),0)",ctx);
 fs.writeFileSync('examples/'+name+'.json',JSON.stringify(receipt,null,2))
}
