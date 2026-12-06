const key='ARIA_ASSISTANT_PRO_V2';
export const db=JSON.parse(localStorage.getItem(key)||'{}');
const tables=['tasks','meetings','projects','notes','music'];
for(const name of [...tables,'archive']) db[name]??=[];
const fields={
 tasks:{title:'title',date:'due_date',time:'due_time',project:'project_id',area:'area',status:'status',priority:'priority',description:'description',repeat:'repeat_rule',meta:'meta'},
 projects:{name:'name',desc:'description',area:'area'},
 music:{title:'title',type:'type',date:'event_date',duration:'duration',note:'note'},
 notes:{title:'title',body:'body',project:'project_id',pinned:'pinned'},
 meetings:{title:'title',date:'meeting_date',time:'meeting_time',location:'location',notes:'notes'}
};
const client=window.supabase.createClient(ARIA_CLOUD.supabaseUrl,ARIA_CLOUD.supabaseAnonKey);
export const auth=client.auth;
let owner=null,ready=false;
export async function connect(){
 const {data}=await auth.getSession();owner=data.session?.user?.id;ready=!owner;
 if(!owner)return;
 const results=await Promise.all(tables.map(k=>client.from('aria_'+k).select('*').eq('owner_id',owner)));
 if(results.some(r=>r.error))throw Error('همگام‌سازی کامل نشد. دوباره تلاش کن.');
 tables.forEach((k,i)=>{db[k]=results[i].data.map(raw=>{
  const previous=db[k].find(r=>r.id===raw.id)||{};
  const row={...previous,id:raw.id};
  for(const [a,b] of Object.entries(fields[k]))row[a]=raw[b]??'';
  if(k==='tasks')Object.assign(row,{subtasks:raw.subtasks||[],attachments:raw.attachments||[],drawing:raw.drawing_url});
  if(k==='meetings')Object.assign(row,{people:raw.people,actions:raw.action_items});
  if(k==='projects')row.color=raw.color;
  return row;
 })});
 persist();ready=true;
}
function persist(){localStorage.setItem(key,JSON.stringify(db))}
export async function change(k,item,remove=false){
 if(!ready)throw Error('ابتدا همگام‌سازی حساب را تکمیل کن.');
 if(owner&&tables.includes(k)){
 const q=client.from('aria_'+k);
 const data={id:item.id,owner_id:owner};
 for(const [a,b] of Object.entries(fields[k]))if(a in item)data[b]=item[a]===''||a==='project'&&item[a]==='general'?null:item[a];
 const result=remove?await q.delete().eq('id',item.id).eq('owner_id',owner):await q.upsert(data);
 if(result.error)throw Error(result.error.message||'ذخیرهٔ ابری انجام نشد.');
 }
 const index=db[k].findIndex(x=>x.id===item.id);
 if(remove){if(index>=0)db[k].splice(index,1)}else if(index<0)db[k].push(item);else db[k][index]=item;
 persist();
}
