let token=sessionStorage.getItem('manorToken');
let pending=0;
const panel=()=>document.getElementById('accountPanel');
async function api(path,options={}) {
  pending++; document.getElementById('loading').hidden=false;
  try {
    const response=await fetch(path,{...options,headers:{'Content-Type':'application/json',...(token?{Authorization:`Bearer ${token}`}:{ }),...options.headers}});
    const data=response.status===204?null:await response.json().catch(()=>({error:'Invalid server response'}));
    if(response.status===401 && !path.startsWith('/api/auth/')) { sessionStorage.removeItem('manorToken');token=null;location.replace('/login');throw Error('Session expired'); }
    if(!response.ok) throw Error(data?.error||`HTTP ${response.status}`);
    return data;
  } finally {pending--;document.getElementById('loading').hidden=pending===0;}
}
const send=(path,method,body)=>api(path,{method,body:body===undefined?undefined:JSON.stringify(body)});
function button(label,fn,parent=panel()){const b=document.createElement('button');b.textContent=label;b.onclick=async()=>{b.disabled=true;document.getElementById('authError').textContent='';try{await fn()}catch(e){document.getElementById('authError').textContent=e.message}finally{b.disabled=false}};parent.append(b);return b;}
function line(value,parent=panel()){const p=document.createElement('p');p.textContent=value;parent.append(p);return p;}
function field(label,type='text'){const e=document.createElement('input');e.placeholder=label;e.type=type;e.setAttribute('aria-label',label);panel().append(e);return e;}
function logout(){sessionStorage.removeItem('manorToken');sessionStorage.removeItem('manorPlayerId');location.replace('/login')}
async function boot(){
 const route=location.pathname; const main=document.querySelector('main');main.hidden=true;main.style.display='none';document.getElementById('logout').onclick=logout;
 if(['/profile','/game','/guilds'].includes(route)&&!token){location.replace('/login');return;}
 try{
 if(route==='/login'||route==='/signup'){
  line(route==='/signup'?'Create account':'Enter the manor');const u=field('Username'),p=field('Password','password');
  button(route==='/signup'?'Sign up':'Login',async()=>{if(route==='/signup')await send('/api/auth/signup','POST',{username:u.value,password:p.value});const r=await send('/api/auth/login','POST',{username:u.value,password:p.value});sessionStorage.setItem('manorToken',r.accessToken);location.replace('/profile')});
  const a=document.createElement('a');a.href=route==='/signup'?'/login':'/signup';a.textContent=route==='/signup'?'Already registered? Login':'Create account';panel().append(a);return;
 }
 if(route==='/profile'){
  const me=await api('/api/me');line(`Account #${me.id} · ${me.username}`);const u=field('New username');u.value=me.username;button('Update username',async()=>{await send('/api/me','PATCH',{username:u.value});location.reload()});const bio=field('Biography');bio.value=me.bio;button('Save biography',async()=>{await send('/api/profile','PUT',{bio:bio.value});location.reload()});const old=field('Current password','password'),pw=field('New password','password');button('Change password',async()=>{await send('/api/me/password','POST',{currentPassword:old.value,newPassword:pw.value});logout()});return;
 }
 if(route==='/game'){
  await api('/api/me');main.hidden=false;main.style.display='';line('Your characters');const players=await api('/api/players');for(const p of players){const row=line(`${p.name} · ${p.characterClass} · #${p.id}`);button('Play',async()=>renderPlayer(await api(`/api/players/${p.id}`)),row);button('Rename / class',async()=>{const name=prompt('Name',p.name),characterClass=prompt('Artist, Explorer or Mage',p.characterClass);if(name&&characterClass){await send(`/api/players/${p.id}`,'PUT',{name,characterClass});location.reload()}},row);button('Delete',async()=>{if(confirm('Delete character?')){await send(`/api/players/${p.id}`,'DELETE');location.reload()}},row)}return;
 }
 if(route==='/guilds'){
  const me=await api('/api/me'),players=await api('/api/players');line('Guild hall');const n=field('Guild name'),d=field('Description');button('Create guild',async()=>{await send('/api/guilds','POST',{name:n.value,description:d.value});location.reload()});for(const g of await api('/api/guilds')){const row=line(`${g.name} — ${g.description}`);const members=await api(`/api/guilds/${g.id}/members`);line(`Members: ${members.length}`,row);for(const p of players){const joined=members.includes(p.id);button(`${joined?'Leave':'Join'} as ${p.name}`,async()=>{await send(`/api/guilds/${g.id}/members${joined?'/'+p.id:''}`,joined?'DELETE':'POST',joined?undefined:{playerId:p.id});location.reload()},row)}if(g.ownerId===me.id){button('Edit',async()=>{const name=prompt('Name',g.name),description=prompt('Description',g.description);if(name&&description!==null){await send(`/api/guilds/${g.id}`,'PUT',{name,description});location.reload()}},row);button('Delete',async()=>{if(confirm('Delete guild?')){await send(`/api/guilds/${g.id}`,'DELETE');location.reload()}},row)}}return;
 }
 line('Mystical Manor — public painting catalogue');if(!token)button('Login / Sign up',()=>location.assign('/login'));for(const p of await api('/api/paintings'))line(`${p.title} · ${p.description}`);
 }catch(e){document.getElementById('authError').textContent=e.message}
}
