import {api,session} from './api.js';
const root=document.querySelector('#app'), notice=document.querySelector('#notice');
const el=(tag,text='',cls='')=>{const e=document.createElement(tag);e.textContent=text;e.className=cls;return e};
const add=(parent,...children)=>{parent.append(...children);return parent};
const link=(text,href)=>{const a=el('a',text,'button');a.href=href;return a};
const button=(text,fn)=>{const b=el('button',text);b.onclick=()=>run(fn,b);return b};
async function run(fn,b){notice.textContent='';if(b)b.disabled=true;try{await fn()}catch(e){notice.textContent=e.message}finally{if(b)b.disabled=false}}
const section=(title,sub='')=>add(el('section','','panel'),el('h2',title),el('p',sub,'muted'));
const input=(name,value='',type='text')=>{const i=el('input');i.placeholder=name;i.setAttribute('aria-label',name);i.value=value;i.type=type;return i};
const select=(name,options,value)=>{const s=el('select');s.setAttribute('aria-label',name);for(const [v,t] of options){const o=el('option',t);o.value=v;s.append(o)}s.value=value;return s};
const classes=[['Artist','Artist · Magic Brush'],['Explorer','Explorer · Old Compass'],['Mage','Mage · Arcane Pendant']];
const params=new URLSearchParams(location.search), route=location.pathname;
function heading(k,t,d){root.append(add(el('div','','hero'),el('span',k,'eyebrow'),el('h1',t),el('p',d)))}
function nav(){const n=document.querySelector('#nav');n.append(link('Gallery','/gallery'));if(session.token)n.append(link('Characters','/game'),link('Guilds','/guilds'),link('Profile','/profile'),button('Sign out',async()=>{await api.logout();session.token=null;location.assign('/')}));else n.append(link('Sign in','/login'),link('Register','/signup'))}
async function gallery(){heading('01 / THE EXHIBITION','Every canvas has a secret.','Explore the collection. Enter the manor to discover its paintings and break their rune seals.');if(!session.token)root.append(link('Begin your adventure','/signup'));else root.append(link('Continue adventure','/game'));const f=el('form','','filters');const search=input('Search paintings',params.get('search')||'');const difficulty=select('Difficulty',[['all','All difficulties'],['easy','Easy · 1–3'],['hard','Advanced · 4–10']],params.get('difficulty')||'all');const ordering=select('Sort',[['title','Title A–Z'],['-title','Title Z–A'],['difficulty','Difficulty'],['-reward','Highest reward']],params.get('ordering')||'title');const submit=el('button','Apply filters');f.append(search,difficulty,ordering,submit);f.onsubmit=e=>{e.preventDefault();location.assign('/gallery?'+new URLSearchParams({search:search.value,difficulty:difficulty.value,ordering:ordering.value,page:'1',pageSize:'4'}))};root.append(f);const page=await api.gallery(params);const grid=el('div','','grid');for(const p of page.results){const card=el('article','','card');const art=artwork(p);card.append(art,el('span',`DIFFICULTY ${p.difficulty}/10`,'eyebrow'),el('h2',p.title),el('p',p.description),el('p',`◈ ${p.rewardGold} gold · ✦ ${p.rewardXp} XP`,'gold'));grid.append(card)}root.append(grid);if(!page.results.length)root.append(el('p','No paintings match your search.'));const controls=el('div','','filters');for(const [label,num] of [['Previous',page.page-1],['Next',page.page+1]])if(num>=1&&num<=Math.ceil(page.count/page.pageSize)){const q=new URLSearchParams(params);q.set('page',num);controls.append(link(label,'/gallery?'+q))}controls.append(el('span',`${page.count} paintings · Page ${page.page} of ${Math.max(1,Math.ceil(page.count/page.pageSize))}`));root.append(controls)}
async function auth(){const signup=route==='/signup';heading('THE THRESHOLD',signup?'Become a resident':'Welcome back','Your story belongs to you.');const f=el('form','','panel narrow'),u=input('Username'),p=input('Password','','password');u.required=p.required=true;u.autocomplete='username';p.autocomplete=signup?'new-password':'current-password';const b=el('button',signup?'Create account':'Enter manor');f.append(u,p,b,link(signup?'Already a resident?':'Create an account',signup?'/login':'/signup'));f.onsubmit=e=>{e.preventDefault();run(async()=>{const d={username:u.value,password:p.value};if(signup)await api.signup(d);session.token=(await api.login(d)).accessToken;const next=params.get('next');location.assign(next&&/^\/(game|profile|guilds)(\?|$)/.test(next)?next:'/game')},b)};root.append(f)}
async function profile(){const me=await api.me();heading('RESIDENT RECORD',me.username,'Manage your private account.');const p=section('Identity'),u=input('Username',me.username),bio=input('Biography',me.bio);p.append(u,button('Save username',async()=>{await api.username({username:u.value});location.reload()}),bio,button('Save biography',async()=>{await api.bio({bio:bio.value});notice.textContent='Biography saved.'}));const security=section('Security'),old=input('Current password','','password'),pw=input('New password','','password');security.append(old,pw,button('Change password',async()=>{await api.password({currentPassword:old.value,newPassword:pw.value});session.token=null;location.assign('/login')}));root.append(p,security)}
async function game(){heading('02 / YOUR STORY','The adventurer’s journal','Create a character, explore rooms, and restore cursed art.');const players=await api.players();const create=section('New character'),name=input('Character name'),kind=select('Class',classes,'Artist');create.append(name,kind,button('Create character',async()=>{const p=await api.create({name:name.value,characterClass:kind.value});location.assign('/game?player='+p.id)}));root.append(create);const grid=el('div','','grid');for(const p of players){const c=section(p.name,p.characterClass),n=input('Name',p.name),k=select('Class',classes,p.characterClass);c.append(el('p',`◈ ${p.gold} · ✦ ${p.experience} XP`),link('Play','/game?player='+p.id),n,k,button('Save changes',async()=>{await api.edit(p.id,{name:n.value,characterClass:k.value});location.reload()}),button('Delete',async()=>{if(confirm('Delete this character and all progress?')){await api.remove(p.id);location.assign('/game')}}));grid.append(c)}root.append(grid);if(params.has('player')){root.replaceChildren();await adventure(Number(params.get('player')))}}
// The manor is the hub; each discovered canvas is a playable portal.
const worlds={
 'The Starry Night':['Astral observatory','The stars have fallen out of alignment. Restore the constellation.','✦','stars'],
 'Hidden Portrait':['Hall of mirrors','A forgotten resident waits behind the glass. Break the mirror seal.','♙','portrait'],
 'Moonlit Orchard':['Silver orchard','The trees whisper a forgotten oath. Awaken their silver roots.','☾','orchard'],
 'The Clockmaker':['Clockwork chamber','Time has stopped. Align the runes to restart the clock.','◷','clock'],
 'The Ivory Tower':['Tower above the mist','A sealed lantern guards the summit. Restore its light.','♜','tower'],
 'Midnight Garden':['Violet conservatory','The flowers sleep beneath a curse. Restore the garden.','❋','garden'],
 'The Silent Sea':['Stillwater shore','The tide has vanished. Release the spell holding the sea.','≈','sea'],
 'The Gilded Door':['Golden threshold','An ancient doorway awaits its final combination.','◇','door']
};
const worldFor=title=>worlds[title]||[title,'Break the ancient seal.','✧','stars'];
function artwork(p){const w=worldFor(p.title);const art=el('div',w[2],'art world-'+w[3]);art.setAttribute('aria-hidden','true');return art}
async function adventure(id){
 let p=await api.player(id);const area=el('div','','adventure');root.prepend(area);
 const back=`/game?player=${id}`;
 async function render(){
  const [catalog,attempts]=await Promise.all([api.paintings(),api.attempts(id)]);
  area.replaceChildren();
  const restored=x=>attempts.some(a=>a.paintingId===x.id&&a.status==='WON');
  const stats=el('div',`${p.name} · ${p.characterClass}  |  ♥ ${p.health}/${p.maxHealth}  ·  ◈ ${p.gold}  ·  ✦ ${p.experience} XP`,'statusbar');
  area.append(stats);
  const active=attempts.find(x=>x.id===Number(params.get('attempt')));
  if(params.has('attempt')&&!active){area.append(section('Portal unavailable','This attempt does not belong to this character or was deleted.'),link('Return to manor',back));return}
  if(active){
   const w=worldFor(active.paintingTitle), canvas=catalog.find(x=>x.id===active.paintingId);
   const realm=el('section','','realm world-'+w[3]);
   realm.append(link('← Step out of the frame',back),el('span','BEYOND THE FRAME / '+active.paintingTitle,'eyebrow'),el('h1',w[0]),el('p',w[1]),el('div',w[2],'realm-symbol'));
   const seal=section(active.status==='WON'?'The curse is lifted':active.status==='LOST'?'The seal remains closed':'The ancient rune seal',`Turn ${active.moves}/${active.maxMoves} · Exact ${active.lastExact} · Present ${active.lastPresent}`);
   seal.classList.add('seal');
   if(active.status==='ACTIVE'){
    seal.append(el('p','Choose three runes. Exact means correct rune and position; Present means correct rune in another position. Repetitions are allowed.','muted'));
    const slots=el('div','','rune-slots'),values=['SUN','SUN','SUN'];
    const symbols=[['SUN','☀'],['MOON','☾'],['STAR','✦'],['KEY','⚿']];
    for(let i=0;i<3;i++){
     const slot=el('div','','rune-slot');slot.append(el('span',`RUNE ${i+1}`,'eyebrow'));
     const chosen=el('div','☀','chosen-rune');slot.append(chosen);
     const choices=el('div','','rune-choices');
     for(const [value,glyph] of symbols){const b=button(glyph,async()=>{values[i]=value;chosen.textContent=glyph;for(const x of choices.children)x.setAttribute('aria-pressed',String(x===b))});b.title=value;b.setAttribute('aria-label',`Rune ${i+1}: ${value}`);b.setAttribute('aria-pressed',String(value==='SUN'));choices.append(b)}
     slot.append(choices);slots.append(slot);
    }
    seal.append(slots,button('Cast the seal',async()=>{await api.guess(active.id,values);p=await api.player(id);await render()}));
   }else if(active.status==='WON'){
    realm.classList.add('restored');seal.append(el('p',`The canvas is restored. Your progress is saved in the manor. ${canvas?`Reward: ${canvas.rewardGold} gold / ${canvas.rewardXp} XP.`:''}`,'gold'),link('Return to the gallery',back));
   }else seal.append(button('Try the portal again',async()=>{if(p.room!=='Gallery')p=await api.action(id,'gallery');const next=await api.start(id,active.paintingId);location.assign(back+'&attempt='+next.id)}));
   const history=el('div','','seal-history');history.append(el('h3','Echoes of your attempts'));for(const g of active.guesses)history.append(el('p',g,'history'));seal.append(history);realm.append(seal);area.append(realm);return;
  }
  const room=section(p.room,p.message||'The manor awaits your next move.');room.classList.add('room','room-'+p.room.toLowerCase().replaceAll(' ','-'));
  const map=el('div','','room-map');for(const [action,label,desc] of [['hall','Grand Hall','The heart of the manor'],['gallery','Living Gallery','Doorways into painted worlds'],['library','Library','Secrets between the pages']]){const b=button(label,async()=>{p=await api.action(id,action);await render()});b.append(el('small',desc));b.classList.toggle('current',p.room===({hall:'Grand Hall',gallery:'Gallery',library:'Library'})[action]);map.append(b)}
  room.append(map,button(p.room==='Gallery'?'Inspect the next canvas':'Explore room',async()=>{p=await api.action(id,'explore');await render()}),button('Use '+p.characterClass+' ability',async()=>{p=await api.action(id,'ability');await render()}));area.append(room);
  const journal=section('Expedition journal',`${p.paintings.length}/${catalog.length} discovered · ${catalog.filter(restored).length}/${catalog.length} restored`);const progress=el('progress');progress.max=catalog.length||1;progress.value=catalog.filter(restored).length;journal.append(progress,el('p','Inventory: '+(p.inventory.join(' · ')||'Empty')));area.append(journal);
  if(p.room==='Gallery'){
   const wall=section('The living gallery','Inspect canvases to awaken portals. Enter a discovered painting to solve its seal.');const grid=el('div','','portal-grid');
   for(const canvas of catalog){const unlocked=p.paintings.includes(canvas.title),won=restored(canvas),pending=attempts.find(a=>a.paintingId===canvas.id&&a.status==='ACTIVE');const card=el('article','','card portal-card'+(!unlocked?' locked':''));card.append(artwork(canvas),el('span',won?'RESTORED':unlocked?'PORTAL AWAKENED':'UNDISCOVERED','eyebrow'),el('h3',canvas.title),el('p',canvas.description),el('p',`Difficulty ${canvas.difficulty}/10 · ◈ ${canvas.rewardGold} · ✦ ${canvas.rewardXp}`,'gold'));
    if(unlocked){if(pending)card.append(link('Continue inside',back+'&attempt='+pending.id));else card.append(button(won?'Revisit painting':'Step into painting',async()=>{const a=await api.start(id,canvas.id);location.assign(back+'&attempt='+a.id)}))}else card.append(el('p',canvas.title==='Hidden Portrait'?'An Artist can reveal this portrait.':'Inspect the gallery to discover this canvas.','muted'));grid.append(card)}
   wall.append(grid);area.append(wall);
  }else area.append(link('View public exhibition','/gallery'));
  const records=section('Expedition records','Your saved journeys through the frames.');for(const a of attempts){const row=el('div','','attempt');row.append(link(`${a.paintingTitle} · ${a.status} · ${a.moves}/${a.maxMoves}`,back+'&attempt='+a.id),button('Delete record',async()=>{if(confirm('Delete this attempt record?')){await api.erase(a.id);await render()}}));records.append(row)}area.append(records,link('← Character journal','/game'));
 }
 await render();
}
async function guilds(){const [me,players,gs]=await Promise.all([api.me(),api.players(),api.guilds()]);heading('03 / THE CIRCLE','Guild hall','Build a circle of adventurers.');const c=section('Found a guild'),n=input('Guild name'),d=input('Description');c.append(n,d,button('Create guild',async()=>{await api.guildCreate({name:n.value,description:d.value});location.reload()}));root.append(c);for(const g of gs){const card=section(g.name,g.description),members=await api.members(g.id);card.append(el('p',`${members.length} members`));for(const p of players)card.append(button(`${members.includes(p.id)?'Leave':'Join'} as ${p.name}`,async()=>{if(members.includes(p.id))await api.leave(g.id,p.id);else await api.join(g.id,p.id);location.reload()}));if(g.ownerId===me.id){const name=input('Name',g.name),desc=input('Description',g.description);card.append(name,desc,button('Save guild',async()=>{await api.guildEdit(g.id,{name:name.value,description:desc.value});location.reload()}),button('Delete guild',async()=>{if(confirm('Delete guild?')){await api.guildDelete(g.id);location.reload()}}))}root.append(card)}}
async function boot(){if(['/game','/profile','/guilds'].includes(route)&&!session.token){location.replace('/login?next='+encodeURIComponent(route+location.search));return}nav();const loading=el('p','Opening the archive…','muted');root.append(loading);try{if(route==='/login'||route==='/signup')await auth();else if(route==='/game')await game();else if(route==='/profile')await profile();else if(route==='/guilds')await guilds();else if(route==='/'||route==='/gallery')await gallery();else root.append(section('Room not found'),link('Return to gallery','/gallery'))}finally{loading.remove()}}
run(boot);
