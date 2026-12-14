/* @uses tree-kit.js */
/* Lesson 11C: Union-Find. World: villages joined by bridges. Each group has a captain (the root). */
(function(){
var K=LAB.kit, el=K.el, svg=K.svg, wait=K.wait, T=TREE;
var scenes=[];
var PAL=["#5b8cff","#ff8a80","#22b866","#a77bff","#ffb84d","#ff6fb5","#4fc3d9"];
document.head.appendChild(el("style",{text:
".gc-row{display:flex;gap:5px;justify-content:center;flex-wrap:wrap;margin:6px 0}"+
".gc-chip{padding:3px 8px;border-radius:9px;background:#fff;border:2px solid #dfe2ea;font:800 12.5px ui-monospace,Menlo,monospace;color:#23252b}"+
".gc-log{font:700 13px/1.5 ui-monospace,Menlo,monospace;background:#fff;border:2px solid #dfe2ea;border-radius:10px;padding:6px 10px;min-height:44px;margin-top:8px;white-space:pre-wrap}"+
".gc-three{display:flex;gap:6px;justify-content:center}.gc-three>div{flex:1;max-width:112px;text-align:center;font:800 12px ui-monospace,Menlo,monospace;color:#7b8090}"}));
/* village map. N = [{id,x,y}], st = {bridges:[[a,b]], ghost:[[a,b]], hot:[a,b], par:{}, color:{id:c}, ring:{id:1}, onTap(id)} */
function vmap(N,o){o=o||{};var W=o.w||320,H=o.h||200,R=o.r||16,by={};N.forEach(function(n){by[n.id]=n;});
  return function(st){st=st||{};var r=svg("svg",{viewBox:"0 0 "+W+" "+H,width:"100%","data-visual":"map",style:"display:block;max-width:"+Math.round(W*1.15)+"px;margin:0 auto;overflow:visible"});
    (st.ghost||[]).forEach(function(e){var a=by[e[0]],b=by[e[1]];r.appendChild(svg("line",{x1:a.x,y1:a.y,x2:b.x,y2:b.y,stroke:"#d6dae6","stroke-width":3,"stroke-dasharray":"5 5"}));});
    (st.bridges||[]).forEach(function(e){var a=by[e[0]],b=by[e[1]];r.appendChild(svg("line",{x1:a.x,y1:a.y,x2:b.x,y2:b.y,stroke:"#b08a5a","stroke-width":5,"stroke-linecap":"round"}));});
    if(st.hot){var a=by[st.hot[0]],b=by[st.hot[1]];r.appendChild(svg("line",{x1:a.x,y1:a.y,x2:b.x,y2:b.y,stroke:st.hotc||"#ff8a00","stroke-width":6,"stroke-linecap":"round","stroke-dasharray":"8 5"}));}
    if(st.par)Object.keys(st.par).forEach(function(k){var p=st.par[k];if(String(p)===k)return;var a=by[k],b=by[p],mx=(a.x+b.x)/2,my=(a.y+b.y)/2,dx=b.x-a.x,dy=b.y-a.y,L=Math.hypot(dx,dy),cx=mx-dy/L*22,cy=my+dx/L*22;
      var ex=b.x-(b.x-cx)/Math.hypot(b.x-cx,b.y-cy)*(R+3),ey=b.y-(b.y-cy)/Math.hypot(b.x-cx,b.y-cy)*(R+3),sx=a.x+(cx-a.x)/Math.hypot(cx-a.x,cy-a.y)*(R+2),sy=a.y+(cy-a.y)/Math.hypot(cx-a.x,cy-a.y)*(R+2);
      r.appendChild(svg("path",{d:"M"+sx+" "+sy+" Q"+cx+" "+cy+" "+ex+" "+ey,fill:"none",stroke:"#ff8a00","stroke-width":2.5}));
      var ang=Math.atan2(ey-cy,ex-cx),s=8;r.appendChild(svg("polygon",{points:[ex,ey,ex-s*Math.cos(ang-0.45),ey-s*Math.sin(ang-0.45),ex-s*Math.cos(ang+0.45),ey-s*Math.sin(ang+0.45)].join(" "),fill:"#ff8a00"}));});
    N.forEach(function(n){var g=svg("g",{style:st.onTap?"cursor:pointer":""});
      if(st.ring&&st.ring[n.id])g.appendChild(svg("circle",{cx:n.x,cy:n.y,r:R+5,fill:"none",stroke:"#ffb800","stroke-width":3.5}));
      g.appendChild(svg("circle",{cx:n.x,cy:n.y,r:R,fill:(st.color&&st.color[n.id])||"#9aa0b2",stroke:"#fff","stroke-width":3}));
      g.appendChild(svg("text",{x:n.x,y:n.y+5,"text-anchor":"middle","font-size":14,"font-weight":900,fill:"#fff",style:"pointer-events:none",text:String(n.label||n.id)}));
      if(st.par&&st.par[n.id]===n.id)g.appendChild(svg("text",{x:n.x,y:n.y-R-4,"text-anchor":"middle","font-size":14,style:"pointer-events:none",text:"👑"}));
      if(st.onTap)g.addEventListener("click",function(){st.onTap(n.id);});r.appendChild(g);});
    return r;};}
function UF(ids){var p={};ids.forEach(function(i){p[i]=i;});return {p:p,find:function(x){while(p[x]!==x)x=p[x];return x;}};}
function colors(uf,ids){var c={},m={},k=0;ids.forEach(function(i){var r=uf.find(i);if(m[r]==null)m[r]=PAL[k++%PAL.length];c[i]=m[r];});return c;}

/* ---------- 1. hook: count the groups ---------- */
scenes.push({id:"hook",phase:"hook",kind:"check",
  say:"Welcome to the bridge office! Seven villages, and the brown lines are bridges. Villages you can walk between are one group.",
  prompt:"How many separate groups are there? Pick one, then **Check**.",
  explain:"3 groups: 1, 2 and 3; 4, 5 and 6; and village 7 on its own. Counting groups as bridges get built is LeetCode 323, Number of Connected Components.",
  more:"A village with no bridges still counts as a group of one. Start the count at n and lower it each time a bridge joins two groups.",
  mount:function(stage,api){
    var N=[{id:1,x:40,y:50},{id:2,x:120,y:40},{id:3,x:85,y:130},{id:4,x:210,y:45},{id:5,x:290,y:70},{id:6,x:230,y:140},{id:7,x:150,y:175}],B=[[1,2],[2,3],[4,5],[5,6],[4,6]];
    var mp=vmap(N),box=el("div"),pick=null,show=false;stage.appendChild(box);
    var uf=UF([1,2,3,4,5,6,7]);B.forEach(function(e){uf.p[uf.find(e[1])]=uf.find(e[0]);});var C=colors(uf,[1,2,3,4,5,6,7]);
    function draw(){box.innerHTML="";box.appendChild(mp({bridges:B,color:show?C:null}));}
    draw();
    var tl=K.tiles({items:[{label:"2",value:2},{label:"3",value:3},{label:"4",value:4}],onChange:function(x){pick=x.length?x[0]:null;api.ready(pick!=null);}});stage.appendChild(tl.el);
    return {check:function(){show=true;draw();if(pick===3){tl.mark(function(v){return v===3?"good":null;});return {ok:true};}
        tl.mark(function(v){return v===pick?"bad":null;});
        return {ok:false,why:pick===2?"Village 7 has no bridges, but it's still a group: a group of one.":"4, 5 and 6 are all joined; the extra bridge between 4 and 6 doesn't make a new group."};},
      retry:function(){show=false;draw();tl.mark(function(){return null;});},reset:function(){show=false;draw();tl.set([]);tl.mark(function(){return null;});},
      solve:function(){tl.set([3]);},wrong:function(){tl.set([2]);},reveal:async function(){tl.set([3]);show=true;draw();}};
  }});

/* ---------- 2. explore: find and union ---------- */
scenes.push({id:"union",phase:"explore",kind:"auto",
  say:"Union-Find gives each group a captain 👑. Every village points to a parent, and following the arrows always ends at the captain: that's `find`.",
  prompt:"For each new bridge, tap the captain of the first village's group, then the captain of the second's. Different captains merge.",
  explain:"`union` finds both captains and makes one report to the other. When both villages already share a captain, the bridge adds nothing: that's how 1–3 got caught.",
  more:"Joining the smaller group under the bigger one (union by size) keeps the arrow chains short.",
  mount:function(stage,api){
    var N=[{id:1,x:50,y:50},{id:2,x:160,y:30},{id:3,x:270,y:50},{id:4,x:270,y:150},{id:5,x:160,y:175},{id:6,x:50,y:150}],IDS=[1,2,3,4,5,6];
    var BR=[[1,2],[3,4],[2,4],[5,6],[1,3]],mp=vmap(N),box=el("div"),nt=T.note(),lg=el("div",{cls:"gc-log"}),uf,i,step,ra,L;
    stage.appendChild(box);stage.appendChild(nt);stage.appendChild(lg);
    function draw(){box.innerHTML="";var e=BR[i],ring={};if(ra!=null)ring[ra]=1;
      box.appendChild(mp({bridges:BR.slice(0,i),hot:e,par:uf.p,color:colors(uf,IDS),ring:ring,onTap:tap}));
      nt.textContent=i>=BR.length?"all bridges handled":"bridge "+e[0]+"–"+e[1]+": tap the captain of "+(step?e[1]:e[0])+"'s group";lg.textContent=L.slice(-3).join("\n");}
    function init(){uf=UF(IDS);i=0;step=0;ra=null;L=[];draw();}
    init();
    function tap(id){if(i>=BR.length)return;var e=BR[i],v=e[step],root=uf.find(v);
      if(uf.find(id)!==root){api.miss(id+" isn't in "+v+"'s group. Start at "+v+" and follow the arrows.");return;}
      if(id!==root){api.miss(id+" reports to "+uf.p[id]+". Keep following the arrows to the captain 👑.");return;}
      K.beep("step");if(!step){ra=id;step=1;draw();return;}
      if(id===ra)L.push(e.join("–")+": both have captain "+id+", skip it");else{uf.p[id]=ra;L.push(e.join("–")+": captain "+id+" now reports to "+ra);}
      i++;step=0;ra=null;draw();if(i>=BR.length)api.done(true);}
    async function auto(d){init();while(i<BR.length){await wait(d);tap(uf.find(BR[i][step]));}}
    return {reset:init,solve:function(){return auto(0);},reveal:function(){return auto(420);},wrong:function(){init();tap(2);}};
  }});

/* ---------- 3. explore: path compression ---------- */
scenes.push({id:"squash",phase:"explore",kind:"auto",
  say:"Unlucky unions can build a long chain, so `find` walks many arrows. Path compression fixes it: after a find, point everyone you passed straight at the captain.",
  prompt:"Run `find(E)` by tapping each village it walks through, then tap **compress**.",
  explain:"The first find took 4 hops; now E, D, C and B are all 1 hop from A. With compression plus union by size, each operation is almost O(1) on average.",
  more:"The short version, `par[x] = par[par[x]]`, makes each node skip one level as you walk. It halves the chain instead of flattening it at once, and works just as well.",
  mount:function(stage,api){
    var N=[{id:"A",label:"A",x:280,y:60},{id:"B",label:"B",x:215,y:130},{id:"C",label:"C",x:150,y:60},{id:"D",label:"D",x:85,y:130},{id:"E",label:"E",x:25,y:60}];
    var mp=vmap(N,{w:310,h:170}),box=el("div"),nt=T.note(),acts=el("div",{cls:"tk-acts"}),par,walk,flat;
    var bC=el("button",{cls:"k-btn ok",text:"compress",onclick:function(){squash();}});acts.appendChild(bC);
    stage.appendChild(box);stage.appendChild(nt);stage.appendChild(acts);
    function draw(){var ring={};walk.forEach(function(x){ring[x]=1;});box.innerHTML="";box.appendChild(mp({par:par,ring:ring,color:{A:"#5b8cff",B:"#9aa0b2",C:"#9aa0b2",D:"#9aa0b2",E:"#9aa0b2"},onTap:tap}));
      nt.textContent=flat?"find(E) now: E → A, 1 hop":walk[walk.length-1]==="A"?"reached captain A in "+(walk.length-1)+" hops":"find(E): at "+walk[walk.length-1]+", follow its arrow";bC.disabled=flat;}
    function init(){par={A:"A",B:"A",C:"B",D:"C",E:"D"};walk=["E"];flat=false;draw();}
    init();
    function tap(id){if(flat)return;var at=walk[walk.length-1];if(at==="A"){api.miss("You're at the captain. Tap **compress**.");return;}
      if(id!==par[at]){api.miss(at+" points to "+par[at]+". Follow one arrow at a time.");return;}walk.push(id);K.beep("step");draw();}
    function squash(){if(flat)return;if(walk[walk.length-1]!=="A"){api.miss("Finish the walk to the captain first.");return;}
      ["B","C","D","E"].forEach(function(x){par[x]="A";});flat=true;K.beep("step");draw();api.done(true);}
    async function auto(d){init();var s=["D","C","B","A"];for(var i=0;i<s.length;i++){await wait(d);tap(s[i]);}await wait(d);squash();}
    return {reset:init,solve:function(){return auto(0);},reveal:function(){return auto(420);},wrong:function(){init();tap("A");}};
  }});

/* ---------- 4. name: holes in find / union ---------- */
scenes.push({id:"code",phase:"name",kind:"check",
  say:"Here's Union-Find as code, used for LeetCode 684: return the first bridge that joins two villages already in the same group.",
  prompt:"Fill each **?**, then **Check** to run it on `[[1, 2], [1, 3], [2, 3]]`.",
  explain:"`find` climbs with `x = par[x]`, `union` refuses when `ra == rb`, and otherwise links captain `rb` under `ra`. Here 2–3 comes back as the redundant bridge.",
  more:"`union` returning False is the signal: that bridge closed a loop. 684 returns the first one; 261 says a tree has none.",
  mount:function(stage,api){
    var HO=["a","b","c"],fill={a:null,b:null,c:null},cur="a",out=el("div",{cls:"gc-log",text:"want [2, 3]"});
    var BL=["par[x]","x + 1","ra == rb","a == b","ra","rb"].map(function(x){return {label:x,value:x};});
    var cv=K.code(["par = list(range(n + 1))","","def find(x):","    while par[x] != x:","        par[x] = par[par[x]]","        x = {{a}}","    return x","","def union(a, b):","    ra, rb = find(a), find(b)","    if {{b}}:","        return False","    par[rb] = {{c}}","    return True"],{onHole:function(h){cur=h;paint();}});
    var tl=K.tiles({items:BL,onChange:function(x){if(!x.length)return;fill[cur]=x[0];var nx=HO.filter(function(h){return !fill[h];})[0];if(nx)cur=nx;tl.set([]);paint();K.beep("tap");}});
    stage.appendChild(cv.el);stage.appendChild(tl.el);stage.appendChild(out);
    function paint(){HO.forEach(function(h){var e=cv.hole(h);e.textContent=fill[h]||"?";e.className="k-hole"+(fill[h]?" full":"")+(cur===h?" sel":"");});api.ready(!!(fill.a&&fill.b&&fill.c));}
    paint();
    var OK={a:["par[x]","x + 1"],b:["ra == rb","a == b"],c:["ra","rb"]};
    function run(){var E=[[1,2],[1,3],[2,3]],par=[0,1,2,3];
      function find(x){for(var g=0;g<20;g++){if(par[x]===x)return x;par[x]=par[par[x]];x=fill.a==="par[x]"?par[x]:x+1;if(x>=par.length)throw "IndexError: list index out of range";}throw "stuck";}
      try{for(var i=0;i<E.length;i++){var a=E[i][0],b=E[i][1],ra=find(a),rb=find(b);if(fill.b==="ra == rb"?ra===rb:a===b)return {r:"["+a+", "+b+"]"};par[rb]=fill.c==="ra"?ra:rb;}return {r:"None"};}catch(e){return {err:String(e)};}}
    async function check(){await wait(LAB.fast?0:250);
      if(HO.some(function(h){return OK[h].indexOf(fill[h])<0;})){out.textContent="💥 SyntaxError: a piece doesn't fit its slot";return {ok:false,why:"`find` moves `x` up an arrow, `union` compares captains, then links a captain."};}
      var x=run();if(x.err){out.textContent="💥 "+x.err;return {ok:false,why:"`x + 1` jumps to the next village number, not up the arrow. Climb with `x = par[x]`."};}
      out.textContent="returns "+x.r+"   (want [2, 3])";if(x.r==="[2, 3]")return {ok:true};
      if(fill.b!=="ra == rb")return {ok:false,why:"`a == b` compares the two villages, which are never the same. Compare their captains: `ra == rb`."};
      return {ok:false,why:"`par[rb] = rb` points the captain at itself, so nothing ever merges. Link it under the other captain: `ra`."};}
    return {check:check,retry:function(){paint();},reset:function(){fill={a:null,b:null,c:null};cur="a";out.textContent="want [2, 3]";paint();},
      solve:function(){fill={a:"par[x]",b:"ra == rb",c:"ra"};paint();},wrong:function(){fill={a:"par[x]",b:"a == b",c:"ra"};paint();},
      reveal:async function(){fill={a:"par[x]",b:"ra == rb",c:"ra"};paint();await check();}};
  }});

/* ---------- 5. practice: redundant connection (684) ---------- */
scenes.push({id:"loop",phase:"practice",kind:"auto",
  say:"LeetCode 684, Redundant Connection: bridges get built in this order, and exactly one of them closes a loop. Union-Find spots it the moment it arrives.",
  prompt:"For each bridge, tap **connect** if the villages have different captains, or **already linked** if they share one.",
  explain:"1–4 was redundant: 1, 2, 3 and 4 were already one group. Each bridge costs one `find` per end, so the whole scan is about O(n).",
  more:"Union-Find only answers \"same group or not\". It can't tell you the path between two villages; that needs BFS or DFS.",
  mount:function(stage,api){
    var N=[{id:1,x:60,y:45},{id:2,x:170,y:30},{id:3,x:270,y:80},{id:4,x:170,y:150},{id:5,x:50,y:160}],IDS=[1,2,3,4,5],BR=[[1,2],[2,3],[3,4],[1,4],[1,5]];
    var mp=vmap(N),box=el("div"),nt=T.note(),uf,i,fin;
    var bY=el("button",{cls:"k-btn",text:"connect",onclick:function(){act(true);}}),bN=el("button",{cls:"k-btn alt",text:"already linked",onclick:function(){act(false);}});
    stage.appendChild(box);stage.appendChild(nt);stage.appendChild(el("div",{cls:"tk-acts"},bY,bN));
    function draw(){box.innerHTML="";box.appendChild(mp({bridges:BR.slice(0,i),ghost:BR.slice(i+1),hot:fin?null:BR[i],hotc:"#ff8a00",par:uf.p,color:colors(uf,IDS)}));
      if(fin){box.lastChild.appendChild(svg("line",{x1:60,y1:45,x2:170,y2:150,stroke:"#ff5c5c","stroke-width":6,"stroke-dasharray":"8 5"}));}
      nt.textContent=fin?"redundant bridge: 1–4":"bridge "+BR[i].join("–")+": captains "+uf.find(BR[i][0])+" and "+uf.find(BR[i][1])+"?";bY.disabled=bN.disabled=fin;}
    function init(){uf=UF(IDS);i=0;fin=false;draw();}
    init();
    function act(join){if(fin)return;var e=BR[i],a=uf.find(e[0]),b=uf.find(e[1]),same=a===b;
      if(join===same){api.miss(same?e[0]+" and "+e[1]+" both have captain "+a+" already. This bridge closes a loop.":e[0]+"'s captain is "+a+" and "+e[1]+"'s is "+b+". Different groups, so connect.");return;}
      K.beep("step");if(same){fin=true;draw();api.done(true);return;}uf.p[b]=a;i++;draw();}
    async function auto(d){init();while(!fin){await wait(d);act(uf.find(BR[i][0])!==uf.find(BR[i][1]));}}
    return {reset:init,solve:function(){return auto(0);},reveal:function(){return auto(450);},wrong:function(){init();act(false);}};
  }});

/* ---------- 6. practice: graph valid tree (261) ---------- */
scenes.push({id:"tree",phase:"practice",kind:"check",
  say:"LeetCode 261, Graph Valid Tree: a tree connects all n villages with no loop. That takes exactly n − 1 bridges, and no `union` may fail.",
  prompt:"Which 5-village map is a valid tree? Pick one, then **Check**.",
  explain:"Map B: 4 bridges, and every one joined two different groups. Map A also has 4, but one closes a loop, so a village is left out. Map C has only 3.",
  more:"Checking `len(edges) == n - 1` first is a fast filter. Then a single failed `union` means a loop.",
  mount:function(stage,api){
    var N=[{id:0,x:20,y:20},{id:1,x:80,y:20},{id:2,x:50,y:65},{id:3,x:20,y:110},{id:4,x:80,y:110}];
    var M={A:[[0,1],[1,2],[2,0],[3,4]],B:[[0,1],[0,2],[2,3],[2,4]],C:[[0,1],[1,2],[3,4]]},pick=null,show=false,wrap=el("div",{cls:"gc-three"});stage.appendChild(wrap);
    var mp=vmap(N,{w:100,h:130,r:10});
    function draw(){wrap.innerHTML="";["A","B","C"].forEach(function(k){var uf=UF([0,1,2,3,4]);M[k].forEach(function(e){var a=uf.find(e[0]),b=uf.find(e[1]);if(a!==b)uf.p[b]=a;});
      var d=el("div",{},"map "+k);d.appendChild(mp({bridges:M[k],color:show?colors(uf,[0,1,2,3,4]):null}));wrap.appendChild(d);});}
    draw();
    var tl=K.tiles({items:[{label:"map A",value:"A"},{label:"map B",value:"B"},{label:"map C",value:"C"}],onChange:function(x){pick=x[0]||null;api.ready(!!pick);}});stage.appendChild(tl.el);
    return {check:function(){show=true;draw();if(pick==="B"){tl.mark(function(v){return v==="B"?"good":null;});return {ok:true};}
        tl.mark(function(v){return v===pick?"bad":null;});
        return {ok:false,why:pick==="A"?"Map A has a loop through 0, 1 and 2, and villages 3 and 4 are cut off. The colors show two groups.":"Map C has only 3 bridges for 5 villages, so it can't connect them all."};},
      retry:function(){show=false;draw();tl.mark(function(){return null;});},reset:function(){show=false;draw();tl.set([]);tl.mark(function(){return null;});},
      solve:function(){tl.set(["B"]);},wrong:function(){tl.set(["A"]);},reveal:async function(){tl.set(["B"]);show=true;draw();}};
  }});

/* ---------- 7. make: type 323 ---------- */
var FIND="    def find(x):\n        while par[x] != x:\n            par[x] = par[par[x]]\n            x = par[x]\n        return x\n";
scenes.push(PYCODE.scene({id:"type323",phase:"make",
  say:"Your turn: count groups with Union-Find. Start with n groups and subtract 1 every time a bridge joins two different captains.",
  prompt:"Write `countComponents(n, edges)`, then press **Check** to run 4 tests.",
  explain:"LeetCode 323, written by you. Next, the boss: a `union` that links the wrong villages.",
  more:"DFS from every unvisited village also counts components. Union-Find shines when edges arrive one at a time.",
  lc:"323 · Number of Connected Components",task:"There are `n` villages, 0 to n − 1, and a list of bridges. Return the number of separate groups.",
  example:"<code>5, [[0,1],[1,2],[3,4]]</code> → <code>2</code>",
  fn:"countComponents",starter:"def countComponents(n, edges):\n    par = list(range(n))\n\n    ",
  solution:"def countComponents(n, edges):\n    par = list(range(n))\n\n"+FIND+"\n    count = n\n    for a, b in edges:\n        ra, rb = find(a), find(b)\n        if ra != rb:\n            par[rb] = ra\n            count -= 1\n    return count",
  wrongCode:"def countComponents(n, edges):\n    par = list(range(n))\n\n"+FIND+"\n    count = n\n    for a, b in edges:\n        ra, rb = find(a), find(b)\n        par[rb] = ra\n        count -= 1\n    return count",
  tests:[{args:[5,[[0,1],[1,2],[3,4]]],want:2},{args:[5,[[0,1],[1,2],[2,3],[3,4]]],want:1},{args:[3,[]],want:3},{args:[4,[[0,1],[1,0],[2,3]]],want:2}]}));

/* ---------- 8. boss: union the nodes, not the captains ---------- */
scenes.push({id:"trap",phase:"boss",kind:"check",
  say:"Boss time. Three classmates wrote the linking line of `union` for LeetCode 684. The bridges are 1–2, 3–4, 2–4, 1–3, and the answer is 1–3.",
  prompt:"Pick the line that works, then **Check** to run it.",
  explain:"Only captain-to-captain works. Re-pointing a village that isn't a captain pulls it out of its old group and strands the rest, so later checks give wrong answers.",
  more:"`par[b] = a` overwrites b's old arrow. If b was not a captain, everyone who reached the captain through b's old link is left behind.",
  mount:function(stage,api){
    var N=[{id:1,x:60,y:45},{id:2,x:250,y:45},{id:3,x:60,y:150},{id:4,x:250,y:150}],IDS=[1,2,3,4],BR=[[1,2],[3,4],[2,4],[1,3]];
    var mp=vmap(N,{h:190}),box=el("div"),lg=el("div",{cls:"gc-log"}),pick=null;stage.appendChild(box);
    var tl=K.tiles({items:[{label:"par[find(b)] = find(a)",value:"ok"},{label:"par[b] = a",value:"node"},{label:"par[b] = find(a)",value:"half"}],onChange:function(x){pick=x[0]||null;api.ready(!!pick);}});
    stage.appendChild(tl.el);stage.appendChild(lg);
    function draw(uf,k,c){box.innerHTML="";box.appendChild(mp({bridges:BR.slice(0,k||0),hot:BR[k],hotc:c,par:uf?uf.p:{1:1,2:2,3:3,4:4},color:uf?colors(uf,IDS):null}));}
    draw();
    async function show(){var uf=UF(IDS),d=LAB.fast?0:450,L=[],ans=null;lg.textContent="";
      for(var k=0;k<BR.length;k++){var a=BR[k][0],b=BR[k][1],ra=uf.find(a),rb=uf.find(b);draw(uf,k,"#ff8a00");await wait(d);
        if(ra===rb){ans=BR[k];L.push(a+"–"+b+": same captain → return ["+a+", "+b+"]");lg.textContent=L.join("\n");draw(uf,k,"#ff5c5c");break;}
        if(pick==="ok")uf.p[rb]=ra;else if(pick==="node")uf.p[b]=a;else uf.p[b]=ra;
        L.push(a+"–"+b+": link "+(pick==="ok"?rb+" → "+ra:pick==="node"?b+" → "+a:b+" → "+ra));lg.textContent=L.join("\n");draw(uf,k+1);await wait(d);}
      if(!ans){L.push("no loop found → returns None");lg.textContent=L.join("\n");}
      return ans&&ans.join()==="1,3";}
    return {check:async function(){var ok=await show();if(ok&&pick==="ok"){tl.mark(function(v){return v==="ok"?"good":null;});return {ok:true};}
        tl.mark(function(v){return v===pick?"bad":null;});
        return {ok:false,why:"At 2–4, village 4 already reported to captain 3. Re-pointing 4 itself left 3 behind as its own captain, so 1–3 looked like two groups and the loop was missed."};},
      retry:function(){tl.mark(function(){return null;});lg.textContent="";draw();},reset:function(){tl.set([]);tl.mark(function(){return null;});lg.textContent="";draw();},
      solve:function(){tl.set(["ok"]);},wrong:function(){tl.set(["node"]);},reveal:async function(){tl.set(["ok"]);await show();}};
  }});

/* ---------- 9. boss: type 684 cold ---------- */
scenes.push(PYCODE.scene({id:"type684",phase:"boss",peek:false,
  say:"Final boss: Redundant Connection from a blank page. Union each bridge, and return the first one whose ends already share a captain.",
  prompt:"Write `findRedundantConnection(edges)`, then press **Check** to run 4 tests.",
  explain:"LeetCode 684, typed cold. Last screen: what Union-Find answers in each problem.",
  more:"Villages are numbered 1 to n here, so make `par` one longer than the number of edges and ignore index 0.",
  lc:"684 · Redundant Connection",task:"A tree on villages 1..n got one extra bridge. Return the bridge, from the list, that closed a loop (the last such one in the input).",
  example:"<code>[[1,2],[1,3],[2,3]]</code> → <code>[2,3]</code>",
  fn:"findRedundantConnection",starter:"def findRedundantConnection(edges):\n    ",
  solution:"def findRedundantConnection(edges):\n    par = list(range(len(edges) + 1))\n\n"+FIND+"\n    for a, b in edges:\n        ra, rb = find(a), find(b)\n        if ra == rb:\n            return [a, b]\n        par[rb] = ra",
  wrongCode:"def findRedundantConnection(edges):\n    par = list(range(len(edges) + 1))\n\n"+FIND+"\n    for a, b in edges:\n        ra, rb = find(a), find(b)\n        if ra == rb:\n            return [a, b]\n        par[b] = a",
  tests:[{args:[[[1,2],[1,3],[2,3]]],want:[2,3]},{args:[[[1,2],[2,3],[3,4],[1,4],[1,5]]],want:[1,4]},{args:[[[1,2],[3,4],[2,4],[1,3]]],want:[1,3]},{args:[[[1,4],[3,4],[1,3],[1,2],[4,5]]],want:[1,3]}]}));

/* ---------- 10. recap ---------- */
scenes.push({id:"recap",phase:"recap",kind:"check",
  say:"Union-Find answers one question fast: are these two in the same group? Each problem used that answer differently.",
  prompt:"Tap a piece, then what it does.",
  explain:"`find` climbs to the captain, compression flattens the climb, 323 counts successful unions, 684 returns the first failed one, and 261 needs n − 1 bridges with no failures. Next lesson: advanced graphs.",
  more:"Union-Find also powers Kruskal's minimum spanning tree: sort edges by cost and keep each one whose union succeeds.",
  mount:function(stage,api){
    var probs=[["find","climb"],["path compression","flat"],["323 Components","count"],["684 Redundant","fail"],["261 Valid Tree","tree"]];
    var items=[{label:"follow arrows to the captain",value:"climb"},{label:"point the path at the captain",value:"flat"},{label:"n minus successful unions",value:"count"},{label:"first union that fails",value:"fail"},{label:"n − 1 edges, no union fails",value:"tree"}];
    var WHY={climb:"walks parent arrows until it reaches the captain",flat:"re-points visited villages so the next find is short",count:"starts at n groups and drops one per successful union",fail:"returns the bridge whose ends already share a captain",tree:"needs exactly n − 1 bridges and no loop"};
    return T.recap(stage,api,probs,items,WHY);
  }});

window.LESSON={id:"graphs-c",title:"Graphs C: Union-Find",emoji:"🌉",minutes:10,
  goal:"Group things with Union-Find: find the captain, union two groups, compress paths, and spot the bridge that closes a loop.",
  review_next:["Redundant Connection (LC 684)","Number of Connected Components (LC 323)","Graph Valid Tree (LC 261)"],
  scenes:scenes};
})();
