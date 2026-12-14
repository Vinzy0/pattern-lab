/* @uses tree-kit.js */
/* Lesson 11B: Graphs as prerequisites (topological sort). World: a curriculum flowchart. */
(function(){
var K=LAB.kit, el=K.el, svg=K.svg, wait=K.wait, T=TREE;
var scenes=[];
document.head.appendChild(el("style",{text:
".gb-row{display:flex;gap:6px;justify-content:center;flex-wrap:wrap;margin:6px 0;min-height:32px}"+
".gb-chip{padding:4px 10px;border-radius:9px;background:#fff;border:2px solid #dfe2ea;font:800 13px ui-monospace,Menlo,monospace;color:#23252b;animation:rise .2s ease}"+
".gb-chip.dash{border-style:dashed;color:#9aa0b2}"+
".gb-log{font:700 13px/1.5 ui-monospace,Menlo,monospace;background:#fff;border:2px solid #dfe2ea;border-radius:10px;padding:6px 10px;min-height:44px;margin-top:8px;white-space:pre-wrap}"}));
var ST={done:["#e2f7ea","#22b866"],ready:["#fff3c4","#ffb800"],stuck:["#ffe1e1","#ff5c5c"],cur:["#e8efff","#5b8cff"],dim:["#f2f3f7","#dfe2ea"]};
/* graph view. N = [{id,label,x,y}], E = [[from,to]]. st = {state:{id:key of ST}, badge:{id:text}, edge:{"a>b":color}, onTap(id)} */
function gview(N,E,o){o=o||{};var W=o.w||330,H=o.h||190,NW=o.nw||64,NH=28,by={};N.forEach(function(n){by[n.id]=n;});
  function cut(a,b){var dx=b.x-a.x,dy=b.y-a.y,t=Math.min(dx?(NW/2+3)/Math.abs(dx):1e9,dy?(NH/2+3)/Math.abs(dy):1e9);return [a.x+dx*t,a.y+dy*t];}
  return function(st){st=st||{};var r=svg("svg",{viewBox:"0 0 "+W+" "+H,width:"100%","data-visual":"graph",style:"display:block;max-width:"+Math.round(W*1.15)+"px;margin:0 auto"});
    E.forEach(function(e){var a=by[e[0]],b=by[e[1]],twin=!o.und&&E.some(function(f){return f[0]===e[1]&&f[1]===e[0];}),ox=0,oy=0;
      if(twin){var L=Math.hypot(b.x-a.x,b.y-a.y);ox=-(b.y-a.y)/L*7;oy=(b.x-a.x)/L*7;}
      var A={x:a.x+ox,y:a.y+oy},B={x:b.x+ox,y:b.y+oy},p=cut(A,B),q=cut(B,A),col=(st.edge&&st.edge[e[0]+">"+e[1]])||"#b4bccf",w=st.edge&&st.edge[e[0]+">"+e[1]]?3.5:2.5;
      r.appendChild(svg("line",{x1:p[0],y1:p[1],x2:q[0],y2:q[1],stroke:col,"stroke-width":w,"stroke-linecap":"round"}));
      if(!o.und){var ang=Math.atan2(q[1]-p[1],q[0]-p[0]),s=8;r.appendChild(svg("polygon",{points:[q[0],q[1],q[0]-s*Math.cos(ang-0.45),q[1]-s*Math.sin(ang-0.45),q[0]-s*Math.cos(ang+0.45),q[1]-s*Math.sin(ang+0.45)].join(" "),fill:col}));}});
    N.forEach(function(n){var s=ST[st.state&&st.state[n.id]]||["#fff","#b4bccf"],g=svg("g",{style:st.onTap?"cursor:pointer":""});
      g.appendChild(svg("rect",{x:n.x-NW/2,y:n.y-NH/2,width:NW,height:NH,rx:9,fill:s[0],stroke:s[1],"stroke-width":2.5}));
      g.appendChild(svg("text",{x:n.x,y:n.y+4.5,"text-anchor":"middle","font-size":12.5,"font-weight":900,fill:"#23252b",style:"pointer-events:none",text:n.label}));
      var b=st.badge&&st.badge[n.id];if(b!=null){g.appendChild(svg("circle",{cx:n.x+NW/2-2,cy:n.y-NH/2,r:9,fill:b==="0"||b===0?"#22b866":"#ff8a00",stroke:"#fff","stroke-width":2}));
        g.appendChild(svg("text",{x:n.x+NW/2-2,y:n.y-NH/2+4,"text-anchor":"middle","font-size":11,"font-weight":900,fill:"#fff",style:"pointer-events:none",text:String(b)}));}
      if(st.onTap)g.addEventListener("click",function(){st.onTap(n.id);});r.appendChild(g);});
    return r;};}
/* the curriculum: id = index */
var CN=[{id:0,label:"Math",x:50,y:40},{id:1,label:"Prog 1",x:50,y:130},{id:2,label:"Discrete",x:165,y:40},{id:3,label:"Prog 2",x:165,y:130},{id:4,label:"DSA",x:280,y:60},{id:5,label:"Algo",x:280,y:165}];
var CE=[[0,2],[1,3],[2,4],[3,4],[4,5],[1,5]];
function pre(E,id){return E.filter(function(e){return e[1]===id;}).map(function(e){return e[0];});}
function post(E,id){return E.filter(function(e){return e[0]===id;}).map(function(e){return e[1];});}
function name(N,id){return N.filter(function(n){return n.id===id;})[0].label;}
/* cycle example */
var YN=[{id:0,label:"Intro",x:55,y:45},{id:1,label:"Ethics",x:55,y:135},{id:2,label:"Algo",x:175,y:45},{id:3,label:"Lab",x:285,y:95}];
var YE=[[0,2],[2,3],[3,2]];

/* ---------- 1. hook: order the courses ---------- */
scenes.push({id:"hook",phase:"hook",kind:"auto",
  say:"Here's a curriculum flowchart. An arrow from Math to Discrete means you need Math before Discrete.",
  prompt:"Tap the courses in an order you could actually take them, one at a time, until all 6 are done.",
  explain:"You only ever took a course once every arrow into it came from a finished course. An order like that is a topological sort, the idea behind LeetCode 207 and 210.",
  more:"There's usually more than one valid order. Math and Prog 1 could swap places, for example.",
  mount:function(stage,api){
    var draw0=gview(CN,CE),box=el("div"),row=el("div",{cls:"gb-row"}),taken;stage.appendChild(box);stage.appendChild(row);
    function draw(){var s={};taken.forEach(function(i){s[i]="done";});box.innerHTML="";box.appendChild(draw0({state:s,onTap:tap}));
      row.innerHTML="";if(!taken.length)row.appendChild(el("span",{cls:"gb-chip dash",text:"your order shows here"}));taken.forEach(function(i,k){row.appendChild(el("span",{cls:"gb-chip",text:(k+1)+". "+name(CN,i)}));});}
    function init(){taken=[];draw();}
    init();
    function tap(id){if(taken.indexOf(id)>=0){api.miss(name(CN,id)+" is already done.");return;}
      var miss=pre(CE,id).filter(function(p){return taken.indexOf(p)<0;});
      if(miss.length){api.miss(name(CN,id)+" needs "+miss.map(function(p){return name(CN,p);}).join(" and ")+" first.");return;}
      taken.push(id);K.beep("step");draw();if(taken.length===6)api.done(true);}
    async function auto(d){init();var o=[0,1,2,3,4,5];for(var i=0;i<o.length;i++){await wait(d);tap(o[i]);}}
    return {reset:init,solve:function(){return auto(0);},reveal:function(){return auto(350);},wrong:function(){init();tap(4);}};
  }});

/* ---------- 2. explore: in-degree and Kahn's algorithm ---------- */
scenes.push({id:"kahn",phase:"explore",kind:"auto",
  say:"Code does the same thing by counting. Each badge shows how many prerequisites a course still needs, called its in-degree. Courses at 0 are ready.",
  prompt:"Take a ready course, then tap each course its arrows point to, to cross off one prerequisite. Repeat until all are taken.",
  explain:"That's Kahn's algorithm: a queue of courses at 0, and each course you take lowers its dependents by 1. Every course and arrow is handled once, so it's O(V + E).",
  more:"V is the number of courses (vertices) and E the number of arrows (edges). Building the arrow lists up front is what makes the decrement step fast.",
  mount:function(stage,api){
    var draw0=gview(CN,CE),box=el("div"),nt=T.note(),row=el("div",{cls:"gb-row"}),need,taken,cur,left;
    stage.appendChild(box);stage.appendChild(nt);stage.appendChild(row);
    function ready(){return CN.map(function(n){return n.id;}).filter(function(i){return need[i]===0&&taken.indexOf(i)<0;});}
    function draw(){var s={},b={},e={};CN.forEach(function(n){var i=n.id;s[i]=taken.indexOf(i)>=0?(i===cur?"cur":"done"):need[i]===0?"ready":null;if(taken.indexOf(i)<0)b[i]=need[i];});
      if(cur!=null)left.forEach(function(d){e[cur+">"+d]="#ff8a00";});
      box.innerHTML="";box.appendChild(draw0({state:s,badge:b,edge:e,onTap:tap}));
      nt.textContent=cur!=null&&left.length?"cross off "+name(CN,cur)+"'s arrows":taken.length===6?"all 6 taken":"take a ready course";
      row.innerHTML="";row.appendChild(el("span",{cls:"gb-chip dash",text:"ready queue"}));ready().forEach(function(i){row.appendChild(el("span",{cls:"gb-chip",text:name(CN,i)}));});}
    function init(){need=CN.map(function(n){return pre(CE,n.id).length;});taken=[];cur=null;left=[];draw();}
    init();
    function tap(id){if(taken.length===6)return;
      if(cur!=null&&left.length){if(left.indexOf(id)<0){api.miss(post(CE,cur).indexOf(id)>=0?"Already crossed off.":name(CN,id)+" doesn't need "+name(CN,cur)+". Follow the orange arrows.");return;}
        need[id]--;left.splice(left.indexOf(id),1);K.beep("tap");draw();return;}
      if(taken.indexOf(id)>=0){api.miss(name(CN,id)+" is already taken.");return;}
      if(need[id]>0){api.miss(name(CN,id)+" still needs "+need[id]+" more. Take a course whose badge is 0.");return;}
      taken.push(id);cur=id;left=post(CE,id);K.beep("step");draw();if(taken.length===6)api.done(true);}
    async function auto(d){init();while(taken.length<6){await wait(d);if(cur!=null&&left.length)tap(left[0]);else tap(ready()[0]);}}
    return {reset:init,solve:function(){return auto(0);},reveal:function(){return auto(300);},wrong:function(){init();tap(2);}};
  }});

/* ---------- 3. explore: a cycle ---------- */
scenes.push({id:"cycle",phase:"explore",kind:"check",
  say:"This flowchart has a mistake: Algo needs Lab, and Lab needs Algo. Kahn's algorithm keeps running until the ready queue is empty.",
  prompt:"How many of the 4 courses does it manage to take? Pick one, then **Check** to run it.",
  explain:"Only 2. Algo and Lab wait on each other, so neither badge ever reaches 0. That's the test for LeetCode 207: you can finish only if the count taken equals the number of courses.",
  more:"A topological order exists exactly when the graph has no cycle. Kahn's algorithm finds the order and detects the cycle in one pass.",
  mount:function(stage,api){
    var draw0=gview(YN,YE),box=el("div"),lg=el("div",{cls:"gb-log"}),pick=null;stage.appendChild(box);
    var tl=K.tiles({items:[{label:"all 4",value:4},{label:"2",value:2},{label:"none",value:0}],onChange:function(x){pick=x.length?x[0]:null;api.ready(pick!=null);}});stage.appendChild(tl.el);stage.appendChild(lg);
    function draw(s,b){box.innerHTML="";box.appendChild(draw0({state:s||{},badge:b||{0:0,1:0,2:2,3:1}}));}
    draw();
    async function show(){var need=[0,0,2,1],taken=[],s={},q=[0,1],d=LAB.fast?0:420,L=[];
      draw(s,need.slice());await wait(d);
      while(q.length){var c=q.shift();taken.push(c);s[c]="done";post(YE,c).forEach(function(x){need[x]--;if(!need[x])q.push(x);});L.push("take "+name(YN,c));lg.textContent=L.join("\n");var b={};[2,3].forEach(function(i){if(taken.indexOf(i)<0)b[i]=need[i];});draw(s,b);await wait(d);}
      s[2]=s[3]="stuck";draw(s,{2:need[2],3:need[3]});L.push("queue empty: took 2 of 4");lg.textContent=L.join("\n");}
    return {check:async function(){await show();if(pick===2){tl.mark(function(v){return v===2?"good":null;});return {ok:true};}
        tl.mark(function(v){return v===pick?"bad":null;});
        return {ok:false,why:pick===4?"Algo waits for Lab and Lab waits for Algo, so their badges never hit 0.":"Intro and Ethics have no prerequisites, so they're ready from the start."};},
      retry:function(){tl.mark(function(){return null;});lg.textContent="";draw();},reset:function(){tl.set([]);tl.mark(function(){return null;});lg.textContent="";draw();},
      solve:function(){tl.set([2]);},wrong:function(){tl.set([4]);},reveal:async function(){tl.set([2]);await show();}};
  }});

/* ---------- 4. name: holes in canFinish ---------- */
function kahn(n,P,o){var nxt=[],need=[],q=[],taken=0,guard=0;for(var i=0;i<n;i++){nxt.push([]);need.push(0);}
  P.forEach(function(p){nxt[p[1]].push(p[0]);need[p[0]]++;});
  for(i=0;i<n;i++)if(o.a==="need[i] == 0"?need[i]===0:need[i]>0)q.push(i);
  while(q.length&&guard++<200){var c=q.shift();taken++;nxt[c].forEach(function(d){if(o.b==="need[d] -= 1")need[d]--;else need[c]--;if(need[d]===0)q.push(d);});}
  return o.c==="taken == n"?taken===n:taken>0;}
scenes.push({id:"code",phase:"name",kind:"check",
  say:"Here's Kahn's algorithm for LeetCode 207. A pair `[a, b]` means take b before a, so the arrow goes from b to a.",
  prompt:"Fill each **?**, then **Check** to run two tests: one fine, one with a cycle.",
  explain:"Start the queue with in-degree 0, decrement each dependent `need[d]`, and finish only if `taken == n`. Anything stuck in a cycle is never taken.",
  more:"`nxt[b]` lists who depends on b, and `need[a]` counts what a still waits for. Both are built in one pass over the pairs.",
  mount:function(stage,api){
    var HO=["a","b","c"],fill={a:null,b:null,c:null},cur="a",WANT="True, False",out=el("div",{cls:"gb-log",text:"want "+WANT});
    var BL=["need[i] == 0","need[i] > 0","need[d] -= 1","need[c] -= 1","taken == n","taken > 0"].map(function(x){return {label:x,value:x};});
    var cv=K.code(["def canFinish(n, prereqs):","    nxt = [[] for _ in range(n)]","    need = [0] * n","    for a, b in prereqs:","        nxt[b].append(a)","        need[a] += 1","    q = deque()","    for i in range(n):","        if {{a}}:","            q.append(i)","    taken = 0","    while q:","        c = q.popleft()","        taken += 1","        for d in nxt[c]:","            {{b}}","            if need[d] == 0:","                q.append(d)","    return {{c}}"],{onHole:function(h){cur=h;paint();}});
    cv.el.style.fontSize="12px";
    var tl=K.tiles({items:BL,onChange:function(x){if(!x.length)return;fill[cur]=x[0];var nx=HO.filter(function(h){return !fill[h];})[0];if(nx)cur=nx;tl.set([]);paint();K.beep("tap");}});
    stage.appendChild(cv.el);stage.appendChild(tl.el);stage.appendChild(out);
    function paint(){HO.forEach(function(h){var e=cv.hole(h);e.textContent=fill[h]||"?";e.className="k-hole"+(fill[h]?" full":"")+(cur===h?" sel":"");});api.ready(!!(fill.a&&fill.b&&fill.c));}
    paint();
    var OK={a:["need[i] == 0","need[i] > 0"],b:["need[d] -= 1","need[c] -= 1"],c:["taken == n","taken > 0"]};
    async function check(){await wait(LAB.fast?0:250);
      if(HO.some(function(h){return OK[h].indexOf(fill[h])<0;})){out.textContent="💥 SyntaxError: a piece doesn't fit its slot";return {ok:false,why:"The `if` checks a count, the loop body decrements, and the return compares `taken`."};}
      var r1=kahn(2,[[1,0]],fill),r2=kahn(3,[[1,0],[1,2],[2,1]],fill),got=(r1?"True":"False")+", "+(r2?"True":"False");
      out.textContent="canFinish(2, [[1, 0]]) → "+(r1?"True":"False")+"\ncanFinish(3, cycle 1 ↔ 2) → "+(r2?"True":"False")+"\nwant "+WANT;
      if(got===WANT)return {ok:true};
      if(fill.a!=="need[i] == 0")return {ok:false,why:"The queue should start with courses that are ready, the ones with **0** prerequisites left."};
      if(fill.b!=="need[d] -= 1")return {ok:false,why:"Taking c should lower its dependent's count, `need[d]`. Lowering `need[c]` changes a course you already took."};
      return {ok:false,why:"`taken > 0` says yes as soon as one course is taken, even when a cycle traps the rest. Compare with all of them: `taken == n`."};}
    return {check:check,retry:function(){paint();},reset:function(){fill={a:null,b:null,c:null};cur="a";out.textContent="want "+WANT;paint();},
      solve:function(){fill={a:"need[i] == 0",b:"need[d] -= 1",c:"taken == n"};paint();},wrong:function(){fill={a:"need[i] == 0",b:"need[d] -= 1",c:"taken > 0"};paint();},
      reveal:async function(){fill={a:"need[i] == 0",b:"need[d] -= 1",c:"taken == n"};paint();await check();}};
  }});

/* ---------- 5. practice: course schedule II (210) ---------- */
scenes.push({id:"order",phase:"practice",kind:"check",
  say:"LeetCode 210, Course Schedule II, asks for the order itself: append each course as you take it. Any order that respects every arrow is accepted.",
  prompt:"Two of these orders are valid for the flowchart. Pick the one that **breaks** an arrow, then **Check**.",
  explain:"Prog 2 before Prog 1 breaks the arrow from Prog 1. The other two both respect every arrow, which is why 210 accepts any valid order.",
  more:"If a cycle stops Kahn early, the order is shorter than n. 210 wants an empty list in that case.",
  mount:function(stage,api){
    var draw0=gview(CN,CE),box=el("div"),pick=null,bad=null;stage.appendChild(box);
    var O={a:[0,1,2,3,4,5],b:[1,0,3,2,4,5],c:[0,3,1,2,4,5]};
    function lab(k){return O[k].map(function(i){return name(CN,i);}).join(", ");}
    function draw(){var e={};if(bad)e[bad[0]+">"+bad[1]]="#ff5c5c";box.innerHTML="";box.appendChild(draw0({edge:e}));}
    draw();
    var tl=K.tiles({items:["a","b","c"].map(function(k){return {label:lab(k),value:k};}),onChange:function(x){pick=x[0]||null;bad=null;draw();api.ready(!!pick);}});stage.appendChild(tl.el);
    function broken(k){var pos={};O[k].forEach(function(c,i){pos[c]=i;});return CE.filter(function(e){return pos[e[0]]>pos[e[1]];})[0]||null;}
    return {check:function(){var b=broken(pick);bad=b||broken("c");draw();if(pick==="c"){tl.mark(function(v){return v==="c"?"good":null;});return {ok:true};}
        tl.mark(function(v){return v===pick?"bad":null;});return {ok:false,why:"That order respects every arrow. Look for a course listed before one of its prerequisites: the red arrow shows it."};},
      retry:function(){bad=null;draw();tl.mark(function(){return null;});},reset:function(){bad=null;draw();tl.set([]);tl.mark(function(){return null;});},
      solve:function(){tl.set(["c"]);},wrong:function(){tl.set(["b"]);},reveal:async function(){tl.set(["c"]);bad=broken("c");draw();}};
  }});

/* ---------- 6. practice: clone graph (133) ---------- */
scenes.push({id:"clone",phase:"practice",kind:"auto",
  say:"LeetCode 133, Clone Graph: copy every node and every link. Keep a dict from each old node to its copy, so you never copy a node twice.",
  prompt:"Tap **pop next**, then tap each neighbor of the popped node to clone it or just link to its copy.",
  explain:"Each node was copied once, the first time you saw it, and every later visit only linked to the copy from the dict. That's BFS with an `old → new` map.",
  more:"Without the dict, the cycle 1, 2, 3, 4 would make you copy forever. The dict is the visited set and the lookup table in one.",
  mount:function(stage,api){
    var GN=[{id:1,label:"1",x:60,y:40},{id:2,label:"2",x:160,y:40},{id:3,label:"3",x:160,y:130},{id:4,label:"4",x:60,y:130}],GE=[[1,2],[2,3],[3,4],[4,1]],ADJ={1:[2,4],2:[1,3],3:[2,4],4:[1,3]};
    var dOld=gview(GN,GE,{und:true,w:220,h:170,nw:40}),box=el("div"),nt=T.note(),lg=el("div",{cls:"gb-log"}),q,copy,links,cur,left;
    var bP=el("button",{cls:"k-btn",text:"pop next",onclick:function(){pop();}});
    stage.appendChild(box);stage.appendChild(nt);stage.appendChild(el("div",{cls:"tk-acts"},bP));stage.appendChild(lg);
    function draw(){var s={},e={};GN.forEach(function(n){s[n.id]=n.id===cur?"cur":copy[n.id]?"done":null;});if(cur!=null)left.forEach(function(d){e[cur+">"+d]=e[d+">"+cur]="#ff8a00";});
      box.innerHTML="";box.appendChild(dOld({state:s,edge:e,onTap:tap}));
      nt.textContent="queue: "+(q.length?q.join(", "):"empty")+(cur!=null&&left.length?"  ·  handle "+cur+"'s neighbors":"");
      lg.textContent=Object.keys(copy).map(function(k){return k+"' → ["+links[k].map(function(x){return x+"'";}).join(", ")+"]";}).join("\n");
      bP.disabled=!q.length&&!left.length;}
    function init(){q=[1];copy={1:1};links={1:[]};cur=null;left=[];draw();}
    init();
    function pop(){if(left.length){api.miss("Finish node "+cur+" first: "+left.join(" and ")+" still need handling.");return;}if(!q.length)return;cur=q.shift();left=ADJ[cur].slice();K.beep("step");draw();}
    function tap(id){if(cur==null||!left.length){api.miss("Tap **pop next** to take a node from the queue.");return;}
      if(left.indexOf(id)<0){api.miss(ADJ[cur].indexOf(id)>=0?"Already linked.":id===cur?"That's the popped node itself. Tap its neighbors.":id+" isn't a neighbor of "+cur+".");return;}
      if(!copy[id]){copy[id]=1;links[id]=[];q.push(id);}links[cur].push(id);left.splice(left.indexOf(id),1);K.beep("tap");draw();
      if(!q.length&&!left.length&&Object.keys(copy).length===4&&GN.every(function(n){return links[n.id]&&links[n.id].length===2;}))api.done(true);}
    async function auto(d){init();while(q.length||left.length){await wait(d);if(left.length)tap(left[0]);else pop();}}
    return {reset:init,solve:function(){return auto(0);},reveal:function(){return auto(300);},wrong:function(){init();pop();tap(3);}};
  }});

/* ---------- 7. practice: word ladder (127) ---------- */
scenes.push({id:"ladder",phase:"practice",kind:"auto",
  say:"LeetCode 127, Word Ladder: change hit into cog one letter at a time, and every step must be a word in the list. Each word is a node, and one-letter changes are the edges.",
  prompt:"Grow the BFS one layer at a time: tap every unseen word one letter away from this layer, then **next layer**.",
  explain:"cog showed up in layer 5, so the ladder is hit, hot, dot, dog, cog: 5 words. BFS finds the shortest path because it finishes every nearer layer first.",
  more:"For each word, try all 26 letters in each position and keep the ones in a set of the word list. That's faster than comparing every pair of words.",
  mount:function(stage,api){
    var WN=[{id:"hit",label:"hit",x:32,y:85},{id:"hot",label:"hot",x:100,y:85},{id:"dot",label:"dot",x:170,y:40},{id:"lot",label:"lot",x:170,y:130},{id:"dog",label:"dog",x:240,y:40},{id:"log",label:"log",x:240,y:130},{id:"cog",label:"cog",x:305,y:85}];
    var WE=[["hit","hot"],["hot","dot"],["hot","lot"],["dot","lot"],["dot","dog"],["lot","log"],["dog","log"],["dog","cog"],["log","cog"]];
    var dv=gview(WN,WE,{und:true,w:340,h:170,nw:46}),box=el("div"),nt=T.note(),seen,layer,next,L,fin;
    var bN=el("button",{cls:"k-btn ok",text:"next layer",onclick:function(){go();}});
    stage.appendChild(box);stage.appendChild(nt);stage.appendChild(el("div",{cls:"tk-acts"},bN));
    function one(a,b){var d=0;for(var i=0;i<3;i++)d+=a[i]!==b[i];return d===1;}
    function due(){return WN.map(function(n){return n.id;}).filter(function(w){return !seen[w]&&layer.some(function(x){return one(x,w);});});}
    function draw(){var s={},b={};Object.keys(seen).forEach(function(w){s[w]=layer.indexOf(w)>=0?"cur":next.indexOf(w)>=0?"ready":"done";b[w]=seen[w];});if(fin)s.cog="done";
      box.innerHTML="";box.appendChild(dv({state:s,badge:b,onTap:tap}));nt.textContent=fin?"cog reached in layer "+seen.cog:"layer "+L+": "+layer.join(", ");bN.disabled=fin;}
    function init(){seen={hit:1};layer=["hit"];next=[];L=1;fin=false;draw();}
    init();
    function tap(w){if(fin)return;if(seen[w]){api.miss(w+" is already seen.");return;}
      if(!layer.some(function(x){return one(x,w);})){api.miss(w+" isn't one letter away from any word in this layer.");return;}
      seen[w]=L+1;next.push(w);K.beep("step");if(w==="cog"){fin=true;draw();api.done(true);return;}draw();}
    function go(){if(fin)return;var d=due();if(d.length){api.miss(d[0]+" is one letter from this layer. Add it first.");return;}layer=next;next=[];L++;K.beep("tap");draw();}
    async function auto(d){init();while(!fin){var x=due();for(var i=0;i<x.length&&!fin;i++){await wait(d);tap(x[i]);}if(!fin){await wait(d);go();}}}
    return {reset:init,solve:function(){return auto(0);},reveal:function(){return auto(320);},wrong:function(){init();tap("dot");}};
  }});

/* ---------- 8. make: type 207 ---------- */
var HOOKP=[[2,0],[3,1],[4,2],[4,3],[5,4],[5,1]];
scenes.push(PYCODE.scene({id:"type207",phase:"make",
  say:"Your turn to type Course Schedule. Build the arrow lists and in-degrees, run Kahn's queue, and count what you take.",
  prompt:"Write `canFinish(n, prereqs)`, then press **Check** to run 4 tests.",
  explain:"LeetCode 207, written by you. Next, the boss: three ways to handle a taken course's dependents.",
  more:"A DFS version also works: color nodes white, gray (on the current path) and black. Meeting a gray node means a cycle.",
  lc:"207 · Course Schedule",task:"There are `n` courses. Each pair `[a, b]` means take b before a. Return True if you can finish all of them.",
  example:"<code>2, [[1,0]]</code> → <code>True</code>, <code>2, [[1,0],[0,1]]</code> → <code>False</code>",
  fn:"canFinish",starter:"from collections import deque\n\ndef canFinish(n, prereqs):\n    ",
  solution:"from collections import deque\n\ndef canFinish(n, prereqs):\n    nxt = [[] for _ in range(n)]\n    need = [0] * n\n    for a, b in prereqs:\n        nxt[b].append(a)\n        need[a] += 1\n    q = deque(i for i in range(n) if need[i] == 0)\n    taken = 0\n    while q:\n        c = q.popleft()\n        taken += 1\n        for d in nxt[c]:\n            need[d] -= 1\n            if need[d] == 0:\n                q.append(d)\n    return taken == n",
  wrongCode:"from collections import deque\n\ndef canFinish(n, prereqs):\n    nxt = [[] for _ in range(n)]\n    need = [0] * n\n    for a, b in prereqs:\n        nxt[b].append(a)\n        need[a] += 1\n    q = deque(i for i in range(n) if need[i] == 0)\n    taken = 0\n    while q:\n        c = q.popleft()\n        taken += 1\n        for d in nxt[c]:\n            if need[d] == 0:\n                q.append(d)\n    return taken == n",
  tests:[{args:[2,[[1,0]]],want:true},{args:[2,[[1,0],[0,1]]],want:false},{args:[3,[[1,0],[1,2],[2,1]]],want:false},{args:[6,HOOKP],want:true}]}));

/* ---------- 9. boss: forgetting the decrement ---------- */
scenes.push({id:"trap",phase:"boss",kind:"check",
  say:"Boss time. Three classmates wrote the inner loop of `canFinish` differently. They run it on the 6-course flowchart, which should be True.",
  prompt:"Pick the loop that works, then **Check** to run it.",
  explain:"Only decrement-then-test works. Skipping the decrement means no dependent ever reaches 0, and queueing every dependent takes Algo before DSA is done.",
  more:"Queueing without the count also breaks on cycles: Algo and Lab would keep queueing each other forever.",
  mount:function(stage,api){
    var draw0=gview(CN,CE),box=el("div"),lg=el("div",{cls:"gb-log"}),pick=null;stage.appendChild(box);
    var tl=K.tiles({items:[{label:"need[d] -= 1, queue d at 0",value:"ok"},{label:"queue d if need[d] == 0",value:"nodec"},{label:"queue every d right away",value:"all"}],onChange:function(x){pick=x[0]||null;api.ready(!!pick);}});
    stage.appendChild(tl.el);stage.appendChild(lg);
    function draw(s,b){box.innerHTML="";box.appendChild(draw0({state:s||{},badge:b||null}));}
    draw();
    async function show(){var need=CN.map(function(n){return pre(CE,n.id).length;}),q=[0,1],taken=[],s={},d=LAB.fast?0:300,L=[],err=null;
      function badges(){var b={};CN.forEach(function(n){if(taken.indexOf(n.id)<0)b[n.id]=need[n.id];});return b;}
      draw(s,badges());await wait(d);
      while(q.length){var c=q.shift();
        if(pick==="all"&&pre(CE,c).some(function(p){return taken.indexOf(p)<0;})){err=name(CN,c)+" taken before "+pre(CE,c).filter(function(p){return taken.indexOf(p)<0;}).map(function(p){return name(CN,p);}).join(", ");s[c]="stuck";draw(s,badges());break;}
        if(taken.indexOf(c)>=0)continue;taken.push(c);s[c]="done";L.push("take "+name(CN,c));
        post(CE,c).forEach(function(x){if(pick==="ok"){need[x]--;if(!need[x])q.push(x);}else if(pick==="nodec"){if(!need[x])q.push(x);}else q.push(x);});
        lg.textContent=L.slice(-4).join("\n");draw(s,badges());await wait(d);}
      var res=err?"✗ "+err:"taken "+taken.length+" of 6 → "+(taken.length===6?"True":"False");L.push(res);lg.textContent=L.slice(-4).join("\n");return taken.length===6&&!err;}
    return {check:async function(){var ok=await show();if(ok&&pick==="ok"){tl.mark(function(v){return v==="ok"?"good":null;});return {ok:true};}
        tl.mark(function(v){return v===pick?"bad":null;});
        return {ok:false,why:pick==="nodec"?"Nothing lowers the counts, so only Math and Prog 1 are ever ready. It answers False for a flowchart you can finish.":"Algo went into the queue the moment Prog 1 was taken, while DSA was still waiting. Count down first; queue at 0."};},
      retry:function(){tl.mark(function(){return null;});lg.textContent="";draw();},reset:function(){tl.set([]);tl.mark(function(){return null;});lg.textContent="";draw();},
      solve:function(){tl.set(["ok"]);},wrong:function(){tl.set(["nodec"]);},reveal:async function(){tl.set(["ok"]);await show();}};
  }});

/* ---------- 10. boss: type 210 cold ---------- */
scenes.push(PYCODE.scene({id:"type210",phase:"boss",peek:false,
  say:"Final boss: Course Schedule II from a blank page. Same Kahn's queue, but record each course as you take it.",
  prompt:"Write `findOrder(n, prereqs)`, then press **Check** to run 4 tests. Any valid order passes.",
  explain:"LeetCode 210, typed cold. Last screen: how each graph problem today walks its graph.",
  more:"The tests check your order against every arrow instead of one fixed answer, because many orders are correct.",
  lc:"210 · Course Schedule II",task:"Return any order to take all `n` courses, where `[a, b]` means b before a. If a cycle makes it impossible, return `[]`.",
  example:"<code>4, [[1,0],[2,0],[3,1],[3,2]]</code> → <code>[0,1,2,3]</code> or <code>[0,2,1,3]</code>",
  fn:"run",call:"findOrder",hidden:"\ndef run(n, prereqs):\n    order = findOrder(n, [p[:] for p in prereqs])\n    if not order:\n        return []\n    pos = {c: i for i, c in enumerate(order)}\n    ok = sorted(order) == list(range(n)) and all(pos[b] < pos[a] for a, b in prereqs)\n    return \"valid order\" if ok else order\n",
  starter:"from collections import deque\n\ndef findOrder(n, prereqs):\n    ",
  solution:"from collections import deque\n\ndef findOrder(n, prereqs):\n    nxt = [[] for _ in range(n)]\n    need = [0] * n\n    for a, b in prereqs:\n        nxt[b].append(a)\n        need[a] += 1\n    q = deque(i for i in range(n) if need[i] == 0)\n    order = []\n    while q:\n        c = q.popleft()\n        order.append(c)\n        for d in nxt[c]:\n            need[d] -= 1\n            if need[d] == 0:\n                q.append(d)\n    return order if len(order) == n else []",
  wrongCode:"from collections import deque\n\ndef findOrder(n, prereqs):\n    nxt = [[] for _ in range(n)]\n    need = [0] * n\n    for a, b in prereqs:\n        nxt[b].append(a)\n        need[a] += 1\n    q = deque(i for i in range(n) if need[i] == 0)\n    order = []\n    while q:\n        c = q.popleft()\n        order.append(c)\n        for d in nxt[c]:\n            need[d] -= 1\n            if need[d] == 0:\n                q.append(d)\n    return order",
  tests:[{args:[2,[[1,0]]],want:"valid order"},{args:[4,[[1,0],[2,0],[3,1],[3,2]]],want:"valid order"},{args:[1,[]],want:"valid order"},{args:[3,[[1,0],[1,2],[2,1]]],want:[]}]}));

/* ---------- 11. recap ---------- */
scenes.push({id:"recap",phase:"recap",kind:"check",
  say:"Every problem today walked a graph with a queue. What changed was what the queue held and what you wrote down.",
  prompt:"Tap a problem, then how it walks its graph.",
  explain:"207 counts what Kahn takes, 210 records the order, 133 maps each old node to its copy, and 127 counts BFS layers. Next lesson: union-find.",
  more:"Alien Dictionary (LeetCode 269) is 210 on letters: compare neighboring words to find each arrow, then topologically sort the letters.",
  mount:function(stage,api){
    var probs=[["207 Course Schedule","count"],["210 Schedule II","order"],["133 Clone Graph","map"],["127 Word Ladder","layers"]];
    var items=[{label:"Kahn's queue, compare taken with n",value:"count"},{label:"Kahn's queue, record each pop",value:"order"},{label:"BFS with an old → new dict",value:"map"},{label:"BFS, count layers to the target",value:"layers"}];
    var WHY={count:"only needs to know whether every course got taken",order:"returns the order courses come out of the queue",map:"copies each node once and links through a dict",layers:"wants the shortest path, so it counts BFS layers"};
    return T.recap(stage,api,probs,items,WHY);
  }});

window.LESSON={id:"graphs-b",title:"Graphs B: Prerequisites",emoji:"🗺️",minutes:12,
  goal:"Order tasks with prerequisites using in-degrees and Kahn's queue, detect cycles, and use BFS to clone graphs and find shortest ladders.",
  review_next:["Course Schedule (LC 207)","Course Schedule II (LC 210)","Clone Graph (LC 133)"],
  scenes:scenes};
})();
