const fs=require('fs'),vm=require('vm'),assert=require('node:assert/strict'),path=require('path');
const src=fs.readFileSync(path.join(__dirname,'../../kard-b/js/46-08-persistence.js'),'utf8');
function runtime({local,db,reject=false}={}){
 const map=new Map(),state={booted:true};if(local){map.set('ls',JSON.stringify(local.list));map.set('ls_time',String(local.savedAt));}
 let writes=0;
 const C={state,LS_SESSIONS:'ls',legacyNamespace:'',vault:{readSessions:()=>reject?Promise.reject(Error('blocked')):Promise.resolve(db),readLegacySessions:()=>Promise.resolve(null),writeSessions:()=>{writes++;return Promise.resolve(true)}},stackWrap:{querySelectorAll:()=>[]}};
 const w={IFSWCore:C}; const localStorage={getItem:k=>map.get(k)??null,setItem:(k,v)=>{writes++;map.set(k,v)}};
 vm.runInNewContext(src,{window:w,localStorage,console:{warn(){}},setTimeout,clearTimeout});
 return {C,state,writes:()=>writes};
}
(async()=>{
 const l={savedAt:10,list:[{id:'session-a'}]},db={savedAt:20,list:[{id:'session-b'}]};
 let r=runtime({local:l,db});assert.equal((await r.C.readSavedSessions())[0].id,'session-b');assert.equal(r.state.restoreUncertain,undefined);
 r=runtime({local:l,db:{savedAt:1,list:[]}});assert.equal((await r.C.readSavedSessions())[0].id,'session-a');
 r=runtime({local:l,reject:true});assert.equal((await r.C.readSavedSessions())[0].id,'session-a');assert.equal(r.state.restoreUncertain,true);assert.equal(await r.C.saveSessions(),false);assert.equal(r.writes(),0);
 const bridge=fs.readFileSync(path.join(__dirname,'../../kard-b/js/99-kblx-ponte-ligada.js'),'utf8');let opens=0;
 const w={IFSWCore:{state:{booted:true,d69Restored:true}},Delta41Universe:{catalog:[],open(){opens++}},addEventListener(){}};vm.runInNewContext(bridge,{window:w,document:{readyState:'complete'},queueMicrotask:f=>f()});assert.equal(opens,0);
 console.log('PASS newest snapshot, local fallback without overwrites, Mônada does not auto-open on refresh');
})().catch(e=>{console.error(e);process.exitCode=1});
