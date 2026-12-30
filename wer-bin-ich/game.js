// Wer bin ich: pass-and-play forehead guessing game. Saves names, categories and the running round.
(() => {
const KEY = "wer-bin-ich:save-v1";
const sets={
'Film und Serie':'Harry Potter|Darth Vader|James Bond|Indiana Jones|Gandalf|Yoda|Homer Simpson|Sherlock Holmes|Jack Sparrow|Hermine Granger|Frodo|Forrest Gump|Terminator|Rocky Balboa|Mary Poppins|Lara Croft|E.T.|King Kong|Walter White|Mr. Bean|Dracula|Katniss Everdeen|Chewbacca|Godzilla|Wednesday Addams|Luke Skywalker|Barbie|Gollum',
'Comic und Märchen':'Micky Maus|Donald Duck|Pippi Langstrumpf|Asterix|Obelix|SpongeBob|Batman|Superman|Spider-Man|Wonder Woman|Hulk|Pikachu|Super Mario|Schneewittchen|Rotkäppchen|Aschenputtel|Rapunzel|Pinocchio|Peter Pan|Pumuckl|Biene Maja|Garfield|Snoopy|Shrek|Elsa|Winnie Puuh|Benjamin Blümchen|Der Räuber Hotzenplotz|Tim und Struppi|Rumpelstilzchen',
'Geschichte':'Kleopatra|Julius Cäsar|Napoleon|Albert Einstein|Marie Curie|Leonardo da Vinci|Christoph Kolumbus|Mahatma Gandhi|Nelson Mandela|Queen Elizabeth II.|Kaiserin Sisi|Ludwig II.|Martin Luther|Johannes Gutenberg|Galileo Galilei|Isaac Newton|Charles Darwin|Jeanne d’Arc|Dschingis Khan|Neil Armstrong|Vincent van Gogh|Frida Kahlo|Pablo Picasso|William Shakespeare|Johann Wolfgang von Goethe|Sigmund Freud|Sokrates|Tutanchamun',
'Musik':'Elvis Presley|Michael Jackson|Madonna|Freddie Mercury|Taylor Swift|Beyoncé|Lady Gaga|Rihanna|Adele|Ed Sheeran|Bob Marley|John Lennon|David Bowie|Elton John|Mozart|Beethoven|Johann Sebastian Bach|Herbert Grönemeyer|Udo Lindenberg|Helene Fischer|Nena|Eminem|Shakira|ABBA|Mick Jagger|Tina Turner|Falco|Peter Fox',
'Sport':'Lionel Messi|Cristiano Ronaldo|Manuel Neuer|Thomas Müller|Franz Beckenbauer|Jürgen Klopp|Pelé|Diego Maradona|Michael Schumacher|Sebastian Vettel|Lewis Hamilton|Steffi Graf|Boris Becker|Roger Federer|Rafael Nadal|Serena Williams|Usain Bolt|Muhammad Ali|Michael Jordan|LeBron James|Dirk Nowitzki|Michael Phelps|Tiger Woods|Simone Biles|Magdalena Neuner|Mike Tyson|Bastian Schweinsteiger|Zinédine Zidane',
'Stars und Fernsehen':'Heidi Klum|Thomas Gottschalk|Günther Jauch|Stefan Raab|Barbara Schöneberger|Loriot|Otto Waalkes|Bully Herbig|Til Schweiger|Arnold Schwarzenegger|Leonardo DiCaprio|Brad Pitt|Angelina Jolie|Tom Cruise|Marilyn Monroe|Charlie Chaplin|Johnny Depp|Emma Watson|Will Smith|Dwayne Johnson|Oprah Winfrey|Steve Jobs|Bill Gates|Barack Obama|Angela Merkel|Jan Böhmermann|Anke Engelke|Hape Kerkeling'
};
const $=i=>document.getElementById(i);
const esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
let S={names:['','','',''],cats:Object.keys(sets),game:null,used:[]},view='setup',cur=0;

/* Köpfe */
const skin=['#ffd2ad','#8fd3c8','#b77a50','#ffb7c5','#f2b880','#a9c8f5','#7d4a30','#d9e58a'];
const hair=['#3b1a12','#17324d','#1c1210','#7a1530','#f3f0e6','#24407a','#0f0b0a','#2d5a34'];
const tops=[
'<path d="M38 100C30 30 70 8 104 10s70 26 58 90c-10-34-24-44-58-44s-56 12-66 44z"/>',
'<path d="M30 150C16 40 60 8 100 8s84 32 70 142l-20 6V80H50v76z"/>',
'<circle cx="52" cy="50" r="27"/><circle cx="84" cy="30" r="28"/><circle cx="120" cy="30" r="28"/><circle cx="150" cy="52" r="26"/>',
'<path d="M40 92 30 40l24 12L62 14l24 22 16-30 16 30 24-22 6 38 24-12-10 52z"/>'];
const mouths=['<path d="M80 156q20 18 40 0" fill="none"/>','<path d="M78 152h44q-4 24-22 24t-22-24z" fill="#fff"/>','<path d="M84 160h32" fill="none"/>','<ellipse cx="100" cy="160" rx="9" ry="11" fill="#7b1c1c"/>'];
const face=i=>{const a=skin[i%8],b=hair[(i*3+1)%8],m=mouths[(i+(i>>2))%4];return `<svg viewBox="0 0 200 215" aria-hidden="true">
<g fill="${b}">${tops[i%4]}</g>
<path d="M34 215c4-24 28-32 66-32s62 8 66 32z" fill="${hair[(i+5)%8]}"/>
<path d="M82 172h36v20q-18 14-36 0z" fill="${a}"/><path d="M82 180q20 12 36 0v8q-18 10-36 0z" fill="#0003"/>
<circle cx="42" cy="118" r="12" fill="${a}"/><circle cx="158" cy="118" r="12" fill="${a}"/>
<path d="M44 84c0-34 24-48 56-48s56 14 56 48v44c0 34-26 56-56 56s-56-22-56-56z" fill="${a}"/>
<path d="M136 44c14 8 20 22 20 40v44c0 34-26 56-56 56 26-14 40-40 40-76 0-28 0-48-4-64z" fill="#0000001c"/>
<g fill="#fff"><circle cx="77" cy="124" r="12"/><circle cx="123" cy="124" r="12"/></g>
<g fill="#22100c"><circle cx="${77+(i%3-1)*3}" cy="122" r="6"/><circle cx="${123+(i%3-1)*3}" cy="122" r="6"/></g>
<path d="M100 130q9 12-2 14" fill="none" stroke="#0005" stroke-width="4" stroke-linecap="round"/>
<g stroke="#4a1a14" stroke-width="4" stroke-linecap="round" stroke-linejoin="round">${m}</g>
${i%5==3?'<g fill="none" stroke="#22100c" stroke-width="4"><circle cx="77" cy="124" r="18"/><circle cx="123" cy="124" r="18"/><path d="M95 122h10"/></g>':''}
</svg>`};
const head=(i,t)=>{const n=Math.max(...t.split(/[\s-]/).map(w=>w.length));
return `<span class="head">${face(i)}<span class="note"><span style="--s:${t=='?'?60:Math.min(22,172/n).toFixed(1)}cqw">${esc(t)}</span></span></span>`};

/* Spiel */
const name=i=>S.names[i].trim()||'Spieler '+(i+1);
const draw=()=>{
  const all=[...new Set(S.cats.flatMap(c=>sets[c].split('|')))],inGame=S.game?S.game.map(g=>g.f):[];
  let pool=all.filter(f=>!S.used.includes(f)&&!inGame.includes(f));
  if(!pool.length){S.used=S.used.filter(f=>!all.includes(f));pool=all.filter(f=>!inGame.includes(f))}
  const f=pool[Math.floor(Math.random()*pool.length)];S.used.push(f);return f};
const deal=()=>{S.game=[];S.names.forEach(()=>S.game.push({f:draw(),r:0}));go('board')};
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}};
let onYes=null;
const ask=(t,y,f)=>{$('askText').textContent=t;$('yes').textContent=y;onYes=f;$('ask').showModal()};
$('no').onclick=()=>$('ask').close();
$('yes').onclick=()=>{$('ask').close();onYes()};

const put=(t,i,v,f)=>{$('title').textContent=t;$('info').textContent=i;$('view').innerHTML=v;$('foot').innerHTML=f};
const screens={
setup(){put('Wer bin ich?','Gebt die Namen ein. Die App gibt jedem eine geheime Figur.',
  `<h2>Spieler</h2>${S.names.map((n,i)=>`<div class="row">${face(i)}<input id="n${i}" data-n="${i}" maxlength="16" autocomplete="off" aria-label="Name von Spieler ${i+1}" placeholder="Spieler ${i+1}" value="${esc(n)}"><button data-a="del" data-i="${i}" aria-label="${esc(name(i))} entfernen" ${S.names.length<3?'hidden':''}>×</button></div>`).join('')}
  ${S.names.length<12?'<button class="line" data-a="add">Spieler hinzufügen</button>':''}
  <h2>Figuren aus</h2><div class="chips">${Object.keys(sets).map((c,i)=>`<button data-a="cat" data-i="${i}" aria-pressed="${S.cats.includes(c)}">${c}</button>`).join('')}</div>`,
  '<button class="big" data-a="deal">Figuren verteilen</button>')},
board(){const left=S.game.filter(g=>!g.r).length;
  put(left?'Wer schaut?':'Alle erraten!',left?'Nimm das Handy. Tippe auf dein Gesicht.':'Startet eine neue Runde.',
  `<div class="grid">${S.game.map((g,i)=>`<button class="p ${g.r?'done':''}" data-a="pick" data-i="${i}">${head(i,g.r?g.f:'?')}<span class="who">${esc(name(i))}</span>${g.r?`<span class="sub">Platz ${g.r}</span>`:''}</button>`).join('')}</div>`,
  `<div class="two"><button class="line" data-a="edit">Spieler ändern</button><button class="${left?'line':'big'}" data-a="new">Neue Runde</button></div>`)},
cover(){const g=S.game[cur];put(name(cur),g.r?`Du bist auf Platz ${g.r}.`:'Nur du darfst jetzt auf den Bildschirm schauen.',
  `<div class="one">${head(cur,g.r?g.f:'?')}</div>`,
  `<button class="big" data-a="show">Figuren der anderen zeigen</button><div class="two"><button class="line" data-a="back">Zurück</button>${g.r?'':'<button class="line" data-a="got">Ich habe es erraten</button>'}</div>`)},
show(){put('Das sind die anderen','Verdecke die Figuren, bevor du das Handy weitergibst.',
  `<div class="grid">${S.game.map((g,i)=>i==cur?'':`<div class="p ${g.r?'done':''}">${head(i,g.f)}<span class="who">${esc(name(i))}</span>${g.r?'<span class="sub">Erraten</span>':`<button class="swap" data-a="swap" data-i="${i}" aria-label="Figur von ${esc(name(i))} tauschen">Figur tauschen</button>`}</div>`).join('')}</div>`,
  '<button class="big" data-a="back">Verdecken</button>')}
};
const go=(v,keep)=>{view=v;screens[v]();save();if(!keep){scrollTo(0,0);$('title').focus({preventScroll:true})}};
const acts={
  add(){S.names.push('');go('setup',1);$('n'+(S.names.length-1)).focus()},
  del(i){S.names.splice(i,1);go('setup',1)},
  cat(i){const c=Object.keys(sets)[i];if(S.cats.includes(c)){if(S.cats.length>1)S.cats=S.cats.filter(x=>x!=c)}else S.cats.push(c);go('setup',1);document.querySelector(`.chips [data-i="${i}"]`).focus()},
  deal,
  pick(i){cur=i;go('cover')},
  show(){go('show')},
  back(){go('board')},
  got(){ask(`Figur von ${name(cur)} aufdecken?`,'Aufdecken',()=>{S.game[cur].r=1+S.game.filter(g=>g.r).length;go('cover')})},
  swap(i){S.game[i].f=draw();go('show',1);document.querySelector(`.swap[data-i="${i}"]`).focus()},
  new(){S.game.every(g=>g.r)?deal():ask('Runde beenden und neue Figuren verteilen?','Neue Runde',deal)},
  edit(){const f=()=>{S.game=null;go('setup')};S.game.every(g=>g.r)?f():ask('Runde beenden und Spieler ändern?','Beenden',f)}
};
document.querySelector('main').addEventListener('click',e=>{const b=e.target.closest('[data-a]');if(b)acts[b.dataset.a](+b.dataset.i)});
$('view').addEventListener('input',e=>{if(e.target.dataset.n){S.names[e.target.dataset.n]=e.target.value;save()}});
document.addEventListener('visibilitychange',()=>{if(document.hidden&&view=='show')go('board')});

const start=()=>{let o=null;
  try{o=JSON.parse(localStorage.getItem(KEY))}catch(e){}
  if(o&&Array.isArray(o.names)){S={...S,...o};S.cats=S.cats.filter(c=>sets[c]);if(!S.cats.length)S.cats=Object.keys(sets)}
  go(S.game?'board':'setup')};
start();

// Second guard against zoom on iOS: a fast second tap outside of buttons and inputs.
document.addEventListener("dblclick",e=>e.preventDefault(),{passive:false});
let lastTouchEnd=0;
document.addEventListener("touchend",e=>{const now=Date.now();if(now-lastTouchEnd<350&&!e.target.closest("button, a, input, label"))e.preventDefault();lastTouchEnd=now},{passive:false});
if("serviceWorker"in navigator)navigator.serviceWorker.register("sw.js",{updateViaCache:"none"}).catch(()=>{});
})();
