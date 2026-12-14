/* @uses tree-kit.js */
/* Lesson 12: Advanced graphs, Dijkstra and MST. World: jeepney routes with travel times. */
(function(){
var K=LAB.kit, el=K.el, svg=K.svg, wait=K.wait, T=TREE;
var scenes=[];
document.head.appendChild(el("style",{text:
".ag-row{display:flex;gap:5px;justify-content:center;flex-wrap:wrap;margin:6px 0;min-height:32px}"+
".ag-chip{padding:5px 9px;border-radius:9px;background:#fff;border:2px solid #dfe2ea;border-bottom-width:4px;font:800 13px ui-monospace,Menlo,monospace;color:#23252b;animation:rise .2s ease}"+
".ag-chip.dash{border-style:dashed;border-bottom-width:2px;color:#9aa0b2}"+
".ag-log{font:700 13px/1.5 ui-monospace,Menlo,monospace;background:#fff;border:2px solid #dfe2ea;border-radius:10px;padding:6px 10px;min-height:44px;margin-top:8px;white-space:pre-wrap}"+
".ag-g{display:grid;gap:3px;justify-content:center;margin:6px 0}"+
".ag-c{width:44px;height:44px;border-radius:9px;border:0;padding:0;font:900 15px ui-monospace,Menlo,monospace;color:#fff}"}));
/* weighted graph view. N=[{id,label,x,y}], E=[[a,b,w]]. st={done:{id:1}, cur:id, badge:{id:t}, edge:{"a>b":color}, onTap} */
function wview(N,E,o){o=o||{};var W=o.w||330,H=o.h||200,by={};N.forEach(function(n){by[n.id]=n;});
  return function(st){st=st||{};var r=svg("svg",{viewBox:"0 0 "+W+" "+H,width:"100%","data-visual":"graph",style:"display:block;max-width:"+Math.round(W*1.15)+"px;margin:0 auto;overflow:visible"});
    E.forEach(function(e){var a=by[e[0]],b=by[e[1]],k=e[0]+">"+e[1],col=(st.edge&&(st.edge[k]||st.edge[e[1]+">"+e[0]]))||"#c4c9d6",hot=col!=="#c4c9d6";
      var dx=b.x-a.x,dy=b.y-a.y,L=Math.hypot(dx,dy);function cut(n){var hw=Math.max(36,n.label.length*8.5+16)/2+3,hh=17;return Math.min(dx?hw/Math.abs(dx/L):1e9,dy?hh/Math.abs(dy/L):1e9);}
      var Ra=cut(a),Rb=cut(b)+(o.dir?2:0),x1=a.x+dx/L*Ra,y1=a.y+dy/L*Ra,x2=b.x-dx/L*Rb,y2=b.y-dy/L*Rb;
      r.appendChild(svg("line",{x1:x1,y1:y1,x2:x2,y2:y2,stroke:col,"stroke-width":hot?4.5:3,"stroke-linecap":"round"}));
      if(o.dir){var ang=Math.atan2(dy,dx),s=9;r.appendChild(svg("polygon",{points:[x2,y2,x2-s*Math.cos(ang-0.45),y2-s*Math.sin(ang-0.45),x2-s*Math.cos(ang+0.45),y2-s*Math.sin(ang+0.45)].join(" "),fill:col}));}
      var mx=(a.x+b.x)/2,my=(a.y+b.y)/2,t=String(e[2]),w=t.length*8+10;
      r.appendChild(svg("rect",{x:mx-w/2,y:my-10,width:w,height:20,rx:7,fill:"#fff",stroke:col,"stroke-width":1.5}));
      r.appendChild(svg("text",{x:mx,y:my+4.5,"text-anchor":"middle","font-size":12,"font-weight":900,fill:"#23252b","font-family":"ui-monospace,Menlo,monospace",text:t}));});
    N.forEach(function(n){var g=svg("g",{style:st.onTap?"cursor:pointer":""}),dn=st.done&&st.done[n.id];
      var nw=Math.max(36,n.label.length*8.5+16);
      if(st.cur===n.id)g.appendChild(svg("rect",{x:n.x-nw/2-5,y:n.y-19,width:nw+10,height:38,rx:16,fill:"none",stroke:"#ff8a00","stroke-width":3.5}));
      g.appendChild(svg("rect",{x:n.x-nw/2,y:n.y-14,width:nw,height:28,rx:12,fill:dn?"#22b866":"#5b8cff",stroke:"#fff","stroke-width":3}));
      g.appendChild(svg("text",{x:n.x,y:n.y+5,"text-anchor":"middle","font-size":13,"font-weight":900,fill:"#fff",style:"pointer-events:none",text:n.label}));
      var b=st.badge&&st.badge[n.id];if(b!=null){var tt=String(b),bw=tt.length*7.5+12;g.appendChild(svg("rect",{x:n.x-bw/2,y:n.y-40,width:bw,height:18,rx:6,fill:"#fff7e0",stroke:"#f0c64a","stroke-width":1.5}));
        g.appendChild(svg("text",{x:n.x,y:n.y-26.5,"text-anchor":"middle","font-size":12,"font-weight":900,fill:"#5a4300","font-family":"ui-monospace,Menlo,monospace",text:tt}));}
      if(st.onTap)g.addEventListener("click",function(){st.onTap(n.id);});r.appendChild(g);});
    return r;};}
/* the jeepney map */
var JN=[{id:"I",label:"Imus",x:45,y:105},{id:"K",label:"Kawit",x:150,y:45},{id:"B",label:"Bacoor",x:275,y:50},{id:"D",label:"Dasma",x:160,y:170},{id:"S",label:"Silang",x:285,y:160}];
var JE=[["I","K",3],["I","D",6],["K","B",4],["K","D",2],["D","S",3],["B","S",7]];
var FULL={I:"Imus",K:"Kawit",B:"Bacoor",D:"Dasma",S:"Silang"};
function nbrs(E,u){var out=[];E.forEach(function(e){if(e[0]===u)out.push([e[1],e[2]]);else if(e[1]===u)out.push([e[0],e[2]]);});return out;}
function dij(E,src){var d={},h=[[0,src]];while(h.length){h.sort(function(a,b){return a[0]-b[0];});var p=h.shift();if(d[p[1]]!=null)continue;d[p[1]]=p[0];nbrs(E,p[1]).forEach(function(x){if(d[x[0]]==null)h.push([p[0]+x[1],x[0]]);});}return d;}

/* ---------- 1. hook: shortest time by eye ---------- */
scenes.push({id:"hook",phase:"hook",kind:"check",
  say:"Welcome to the jeepney terminal in Imus! Each route shows its travel time in minutes, and you can ride any route either way.",
  prompt:"What's the fastest time from Imus to Silang? Pick one, then **Check**.",
  explain:"8 minutes: Imus, Kawit, Dasma, Silang is 3 + 2 + 3. The direct-looking Imus to Dasma ride alone costs 6. Finding every fastest time from one stop is LeetCode 743, Network Delay Time.",
  more:"Fewest rides and fastest time are different questions. Plain BFS answers the first; times need Dijkstra.",
  mount:function(stage,api){
    var v=wview(JN,JE),box=el("div"),pick=null,show=false;stage.appendChild(box);
    function draw(){var e={};if(show){e["I>K"]=e["K>D"]=e["D>S"]="#22b866";}box.innerHTML="";box.appendChild(v({edge:e,badge:show?dij(JE,"I"):null}));}
    draw();
    var tl=K.tiles({items:[{label:"8",value:8},{label:"9",value:9},{label:"10",value:10}],onChange:function(x){pick=x.length?x[0]:null;api.ready(pick!=null);}});stage.appendChild(tl.el);
    return {check:function(){show=true;draw();if(pick===8){tl.mark(function(v){return v===8?"good":null;});return {ok:true};}
        tl.mark(function(v){return v===pick?"bad":null;});
        return {ok:false,why:pick===9?"Imus, Dasma, Silang is 6 + 3 = 9, but reaching Dasma through Kawit is only 3 + 2 = 5.":"Try going through Kawit, then Dasma: 3 + 2 + 3."};},
      retry:function(){show=false;draw();tl.mark(function(){return null;});},reset:function(){show=false;draw();tl.set([]);tl.mark(function(){return null;});},
      solve:function(){tl.set([8]);},wrong:function(){tl.set([9]);},reveal:async function(){tl.set([8]);show=true;draw();}};
  }});

/* ---------- 2. explore: Dijkstra with a heap ---------- */
scenes.push({id:"dijkstra",phase:"explore",kind:"auto",
  say:"Dijkstra's algorithm keeps a heap of `(time, stop)` tickets. Pop the smallest time: that stop is now final, and its routes push new tickets.",
  prompt:"Tap the ticket the heap pops each time, always the **smallest** time. Keep going until the heap is empty.",
  explain:"The first time a stop pops, its time is final, since every other ticket is at least as big. Later tickets for that stop are stale, so you skip them. With a heap that's O(E log V).",
  more:"Negative times break this: a final stop could later get cheaper. Bellman-Ford handles negatives by relaxing every edge again and again.",
  mount:function(stage,api){
    var v=wview(JN,JE),box=el("div"),row=el("div",{cls:"ag-row","data-visual":"heap"}),lg=el("div",{cls:"ag-log"}),heap,dist,cur,L;
    stage.appendChild(box);stage.appendChild(row);stage.appendChild(lg);
    function draw(){var d={};Object.keys(dist).forEach(function(k){d[k]=1;});box.innerHTML="";box.appendChild(v({done:d,cur:cur,badge:dist}));
      row.innerHTML="";if(!heap.length)row.appendChild(el("span",{cls:"ag-chip dash",text:"heap empty"}));
      heap.forEach(function(t,i){row.appendChild(el("button",{cls:"ag-chip",text:"("+t[0]+", "+FULL[t[1]]+")",onclick:function(){pop(i);}}));});lg.textContent=L.slice(-3).join("\n");}
    function init(){heap=[[0,"I"]];dist={};cur=null;L=[];draw();}
    init();
    function min(){var m=0;heap.forEach(function(t,i){if(t[0]<heap[m][0])m=i;});return m;}
    function pop(i){if(!heap.length)return;var m=min();if(heap[i][0]>heap[m][0]){api.miss("("+heap[i][0]+", "+FULL[heap[i][1]]+") isn't the smallest. The heap pops the lowest time: "+heap[m][0]+".");return;}
      var t=heap.splice(i,1)[0];K.beep("step");
      if(dist[t[1]]!=null)L.push("("+t[0]+", "+FULL[t[1]]+") is stale: "+FULL[t[1]]+" is final at "+dist[t[1]]+". Skip.");
      else{dist[t[1]]=t[0];cur=t[1];var pushed=[];nbrs(JE,t[1]).forEach(function(x){if(dist[x[0]]==null){heap.push([t[0]+x[1],x[0]]);pushed.push(FULL[x[0]]+" "+(t[0]+x[1]));}});
        L.push(FULL[t[1]]+" final at "+t[0]+(pushed.length?". Push "+pushed.join(", "):""));}
      draw();if(!heap.length)api.done(true);}
    async function auto(d){init();while(heap.length){await wait(d);pop(min());}}
    return {reset:init,solve:function(){return auto(0);},reveal:function(){return auto(450);},wrong:function(){init();pop(0);pop(1);}};
  }});

/* ---------- 3. explore: at most k stops (787) ---------- */
scenes.push({id:"kstops",phase:"explore",kind:"check",
  say:"LeetCode 787 adds a limit: fly from city 0 to city 3 with **at most 1 stop** in between. The cheapest route overall uses 2 stops, so it doesn't count.",
  prompt:"What's the cheapest price with at most 1 stop? Pick one, then **Check**.",
  explain:"700: 0, 1, 3 with one stop. The 400 route 0, 1, 2, 3 needs two. Bellman-Ford fits: run k + 1 rounds, each relaxing every flight from a **copy** of last round's prices, so a route grows by one flight per round.",
  more:"Relaxing from the live prices could chain two flights inside one round and sneak past the stop limit. The copy stops that.",
  mount:function(stage,api){
    var N=[{id:0,label:"0",x:40,y:100},{id:1,label:"1",x:150,y:40},{id:2,label:"2",x:150,y:165},{id:3,label:"3",x:285,y:100}];
    var E=[[0,1,100],[1,2,100],[2,0,100],[1,3,600],[2,3,200]],v=wview(N,E,{dir:true}),box=el("div"),lg=el("div",{cls:"ag-log"}),pick=null;stage.appendChild(box);
    function draw(e,b){box.innerHTML="";box.appendChild(v({edge:e||{},badge:b||null}));}
    draw();
    var tl=K.tiles({items:[{label:"400",value:400},{label:"600",value:600},{label:"700",value:700}],onChange:function(x){pick=x.length?x[0]:null;api.ready(pick!=null);}});stage.appendChild(tl.el);stage.appendChild(lg);
    async function show(){var p={0:0,1:"∞",2:"∞",3:"∞"},INF=1e9,P=[0,INF,INF,INF],d=LAB.fast?0:500,L=[];draw({},p);
      for(var r=1;r<=2;r++){var Q=P.slice();E.forEach(function(e){if(P[e[0]]<INF&&P[e[0]]+e[2]<Q[e[1]])Q[e[1]]=P[e[0]]+e[2];});P=Q;
        var b={};P.forEach(function(x,i){b[i]=x>=INF?"∞":x;});L.push("round "+r+" (≤ "+r+" flight"+(r>1?"s":"")+"): city 3 = "+b[3]);lg.textContent=L.join("\n");draw(r===2?{"0>1":"#22b866","1>3":"#22b866"}:{},b);await wait(d);}
      L.push("stop limit reached: answer 700");lg.textContent=L.join("\n");}
    return {check:async function(){await show();if(pick===700){tl.mark(function(v){return v===700?"good":null;});return {ok:true};}
        tl.mark(function(v){return v===pick?"bad":null;});
        return {ok:false,why:pick===400?"0, 1, 2, 3 costs 400 but stops at both 1 and 2. That's 2 stops.":"There's no 600 route from 0. The flight 1 to 3 costs 600, but you have to reach 1 first for 100."};},
      retry:function(){tl.mark(function(){return null;});lg.textContent="";draw();},reset:function(){tl.set([]);tl.mark(function(){return null;});lg.textContent="";draw();},
      solve:function(){tl.set([700]);},wrong:function(){tl.set([400]);},reveal:async function(){tl.set([700]);await show();}};
  }});

/* ---------- 4. name: holes in networkDelayTime ---------- */
scenes.push({id:"code",phase:"name",kind:"check",
  say:"Here's Dijkstra for LeetCode 743: a signal leaves node k, and you want the time until every node hears it.",
  prompt:"Fill each **?**, then **Check** on `[[2, 1, 1], [2, 3, 1], [3, 4, 1]]`, n = 4, k = 2.",
  explain:"Skip a node already in `dist`, push `(t + w, v)` with time first so the heap sorts by time, and return the **max** time: the last node to hear it.",
  more:"Putting the time first in the tuple matters: Python compares tuples left to right, so `(v, t)` would pop the smallest node number instead.",
  mount:function(stage,api){
    var HO=["a","b","c"],fill={a:null,b:null,c:null},cur="a",out=el("div",{cls:"ag-log",text:"want 2"});
    var BL=["u in dist","u not in dist","(t + w, v)","(w, v)","max(dist.values())","sum(dist.values())"].map(function(x){return {label:x,value:x};});
    var cv=K.code(["def networkDelayTime(times, n, k):","    adj = defaultdict(list)","    for u, v, w in times:","        adj[u].append((v, w))","    dist, heap = {}, [(0, k)]","    while heap:","        t, u = heappop(heap)","        if {{a}}:","            continue","        dist[u] = t","        for v, w in adj[u]:","            heappush(heap, {{b}})","    if len(dist) < n:","        return -1","    return {{c}}"],{onHole:function(h){cur=h;paint();}});
    cv.el.style.fontSize="12px";
    var tl=K.tiles({items:BL,onChange:function(x){if(!x.length)return;fill[cur]=x[0];var nx=HO.filter(function(h){return !fill[h];})[0];if(nx)cur=nx;tl.set([]);paint();K.beep("tap");}});
    stage.appendChild(cv.el);stage.appendChild(tl.el);stage.appendChild(out);
    function paint(){HO.forEach(function(h){var e=cv.hole(h);e.textContent=fill[h]||"?";e.className="k-hole"+(fill[h]?" full":"")+(cur===h?" sel":"");});api.ready(!!(fill.a&&fill.b&&fill.c));}
    paint();
    var OK={a:["u in dist","u not in dist"],b:["(t + w, v)","(w, v)"],c:["max(dist.values())","sum(dist.values())"]};
    function run(){var adj={2:[[1,1],[3,1]],3:[[4,1]]},dist={},h=[[0,2]];
      while(h.length){h.sort(function(a,b){return a[0]-b[0]||a[1]-b[1];});var p=h.shift(),t=p[0],u=p[1],inD=dist[u]!=null;
        if(fill.a==="u in dist"?inD:!inD)continue;dist[u]=t;(adj[u]||[]).forEach(function(x){h.push(fill.b==="(t + w, v)"?[t+x[1],x[0]]:[x[1],x[0]]);});}
      var ks=Object.keys(dist);if(ks.length<4)return -1;var vals=ks.map(function(k){return dist[k];});
      return fill.c==="max(dist.values())"?Math.max.apply(null,vals):vals.reduce(function(a,b){return a+b;},0);}
    async function check(){await wait(LAB.fast?0:250);
      if(HO.some(function(h){return OK[h].indexOf(fill[h])<0;})){out.textContent="💥 SyntaxError: a piece doesn't fit its slot";return {ok:false,why:"The `if` tests membership, the push needs a tuple, and the return reads the times."};}
      var r=run();out.textContent="returns "+r+"   (want 2)";if(r===2)return {ok:true};
      if(fill.a!=="u in dist")return {ok:false,why:"`u not in dist` skips every brand-new node, starting with k itself, so nothing is ever reached. Skip the ones already final: `u in dist`."};
      if(fill.b!=="(t + w, v)")return {ok:false,why:"Pushing just `w` forgets the time it took to get to u. The arrival time is `t + w`."};
      return {ok:false,why:"The signal reaches nodes in parallel, so the answer is when the **last** one hears it: the max, not the sum."};}
    return {check:check,retry:function(){paint();},reset:function(){fill={a:null,b:null,c:null};cur="a";out.textContent="want 2";paint();},
      solve:function(){fill={a:"u in dist",b:"(t + w, v)",c:"max(dist.values())"};paint();},wrong:function(){fill={a:"u in dist",b:"(w, v)",c:"max(dist.values())"};paint();},
      reveal:async function(){fill={a:"u in dist",b:"(t + w, v)",c:"max(dist.values())"};paint();await check();}};
  }});

/* ---------- 5. practice: swim in rising water (778) ---------- */
scenes.push({id:"swim",phase:"practice",kind:"auto",
  say:"LeetCode 778, Swim in Rising Water: each square has a height, and at time t you can swim through squares of height t or less. A path needs time equal to its **highest** square.",
  prompt:"Tap neighbors to swim from top-left to bottom-right, tapping the last square to step back. Find the path that needs the least time.",
  explain:"6 is the best: every route to the corner passes a 6 or an 8. It's Dijkstra where a path's cost is its max height, so the heap holds `(max so far, square)`.",
  more:"Binary search on t plus a flood fill also works: is the corner reachable using only squares ≤ t?",
  mount:function(stage,api){
    var H=[[0,2,1,9],[7,8,3,6],[9,4,5,8],[3,2,6,4]],BEST=6,path,g=el("div",{cls:"ag-g","data-visual":"grid",style:{gridTemplateColumns:"repeat(4,44px)"}}),nt=T.note(),cells=[];
    for(var r=0;r<4;r++)for(var c=0;c<4;c++)(function(r,c){var b=el("button",{cls:"ag-c",text:String(H[r][c]),onclick:function(){tap(r,c);}});cells.push(b);g.appendChild(b);})(r,c);
    stage.appendChild(g);stage.appendChild(nt);
    function mx(){return Math.max.apply(null,path.map(function(p){return H[p[0]][p[1]];}));}
    function draw(){cells.forEach(function(b,i){var r=Math.floor(i/4),c=i%4,on=path.some(function(p){return p[0]===r&&p[1]===c;}),h=H[r][c];
      b.style.background=on?"#ff8a00":"hsl(205,"+(70)+"%,"+(82-h*6)+"%)";b.style.color=on||h>4?"#fff":"#23252b";});
      nt.textContent="time needed: "+mx();}
    function init(){path=[[0,0]];draw();}
    init();
    function tap(r,c){var last=path[path.length-1];if(r===last[0]&&c===last[1]){if(path.length>1){path.pop();K.beep("tap");draw();}return;}
      if(path.some(function(p){return p[0]===r&&p[1]===c;})){api.miss("You already swam through that square.");return;}
      if(Math.abs(last[0]-r)+Math.abs(last[1]-c)!==1){api.miss("Swim up, down, left or right from the orange end of your path.");return;}
      path.push([r,c]);K.beep("step");draw();
      if(r===3&&c===3){if(mx()>BEST){api.miss("This path needs time "+mx()+". There's one that needs only "+BEST+". Step back and try another way.");return;}api.done(true);}}
    var SEQ=[[0,1],[0,2],[1,2],[2,2],[3,2],[3,3]];
    async function auto(d){init();for(var i=0;i<SEQ.length;i++){await wait(d);tap(SEQ[i][0],SEQ[i][1]);}}
    return {reset:init,solve:function(){return auto(0);},reveal:function(){return auto(330);},wrong:function(){init();tap(2,2);}};
  }});

/* ---------- 6. practice: Prim's MST (1584) ---------- */
scenes.push({id:"prim",phase:"practice",kind:"auto",
  say:"LeetCode 1584: connect all points with roads at the lowest total cost, where a road costs |x1 − x2| + |y1 − y2|. Prim's grows one tree, always adding the cheapest road out of it.",
  prompt:"Starting from (0, 0), tap the point that's **cheapest** to connect to the tree each time.",
  explain:"Total 20. Each step took the cheapest road from the tree to a new point, which a heap of `(cost, point)` serves. That greedy choice always gives the minimum spanning tree.",
  more:"Kruskal's is the other classic: sort every road by cost and keep it if Union-Find says it joins two different groups.",
  mount:function(stage,api){
    var P=[[0,0],[2,2],[3,10],[5,2],[7,0]],S=22,OX=24,OY=250,inT,edges,total,box=el("div"),nt=T.note();stage.appendChild(box);stage.appendChild(nt);
    function X(x){return OX+x*S*1.6;}function Y(y){return OY-y*S;}
    function cost(i,j){return Math.abs(P[i][0]-P[j][0])+Math.abs(P[i][1]-P[j][1]);}
    function best(){var b=null;P.forEach(function(_,j){if(inT[j])return;var c=Math.min.apply(null,P.map(function(_,i){return inT[i]?cost(i,j):1e9;}));if(!b||c<b.c)b={j:j,c:c};});return b;}
    function draw(){var r=svg("svg",{viewBox:"0 0 300 285",width:"100%","data-visual":"points",style:"display:block;max-width:320px;margin:0 auto"});
      for(var x=0;x<=7;x++)r.appendChild(svg("line",{x1:X(x),y1:Y(0),x2:X(x),y2:Y(10),stroke:"#eef0f6","stroke-width":1}));
      for(var y=0;y<=10;y++)r.appendChild(svg("line",{x1:X(0),y1:Y(y),x2:X(7),y2:Y(y),stroke:"#eef0f6","stroke-width":1}));
      edges.forEach(function(e){var a=P[e[0]],b=P[e[1]];r.appendChild(svg("polyline",{points:[X(a[0]),Y(a[1]),X(b[0]),Y(a[1]),X(b[0]),Y(b[1])].join(" "),fill:"none",stroke:"#22b866","stroke-width":4,"stroke-linejoin":"round"}));
        var vert=a[1]!==b[1];r.appendChild(svg("text",{x:vert?X(b[0])+9:(X(a[0])+X(b[0]))/2,y:vert?(Y(a[1])+Y(b[1]))/2+4:Y(a[1])+16,"text-anchor":vert?"start":"middle","font-size":12,"font-weight":900,fill:"#178a4b",text:String(e[2])}));});
      P.forEach(function(p,i){var g=svg("g",{style:"cursor:pointer"});g.appendChild(svg("circle",{cx:X(p[0]),cy:Y(p[1]),r:11,fill:inT[i]?"#22b866":"#5b8cff",stroke:"#fff","stroke-width":3}));
        g.appendChild(svg("text",{x:X(p[0])+(p[0]>5?-14:14),y:Y(p[1])+(p[1]>8?16:p[1]<1?24:-12),"text-anchor":p[0]>5?"end":"start","font-size":11,"font-weight":800,fill:"#555b6e",text:"("+p.join(", ")+")"}));
        g.addEventListener("click",function(){tap(i);});r.appendChild(g);});
      box.innerHTML="";box.appendChild(r);nt.textContent="total cost: "+total+(edges.length===4?"  ·  all connected":"");}
    function init(){inT={0:1};edges=[];total=0;draw();}
    init();
    function tap(j){if(edges.length===4)return;if(inT[j]){api.miss("That point is already in the tree.");return;}
      var b=best(),c=Math.min.apply(null,P.map(function(_,i){return inT[i]?cost(i,j):1e9;}));
      if(c>b.c){api.miss("("+P[j].join(", ")+") costs "+c+" to connect, but ("+P[b.j].join(", ")+") costs only "+b.c+".");return;}
      var from=+Object.keys(inT).filter(function(i){return cost(+i,j)===c;})[0];inT[j]=1;edges.push([from,j,c]);total+=c;K.beep("step");draw();if(edges.length===4)api.done(true);}
    async function auto(d){init();while(edges.length<4){await wait(d);tap(best().j);}}
    return {reset:init,solve:function(){return auto(0);},reveal:function(){return auto(450);},wrong:function(){init();tap(2);}};
  }});

/* ---------- 7. make: type 743 ---------- */
scenes.push(PYCODE.scene({id:"type743",phase:"make",
  say:"Your turn to type Dijkstra. Build the adjacency list, keep a heap of `(time, node)`, and skip nodes that are already final.",
  prompt:"Write `networkDelayTime(times, n, k)`, then press **Check** to run 4 tests.",
  explain:"LeetCode 743, written by you. Next, the boss: when exactly should a node count as visited?",
  more:"`dist` doubles as the visited set here: a node is in it only once its time is final.",
  lc:"743 · Network Delay Time",task:"`times[i] = [u, v, w]` is a one-way link from u to v taking w. A signal starts at node `k`. Return the time for all `n` nodes to get it, or -1 if some never do.",
  example:"<code>[[2,1,1],[2,3,1],[3,4,1]], 4, 2</code> → <code>2</code>",
  fn:"networkDelayTime",starter:"import heapq\nfrom collections import defaultdict\n\ndef networkDelayTime(times, n, k):\n    ",
  solution:"import heapq\nfrom collections import defaultdict\n\ndef networkDelayTime(times, n, k):\n    adj = defaultdict(list)\n    for u, v, w in times:\n        adj[u].append((v, w))\n    dist, heap = {}, [(0, k)]\n    while heap:\n        t, u = heapq.heappop(heap)\n        if u in dist:\n            continue\n        dist[u] = t\n        for v, w in adj[u]:\n            heapq.heappush(heap, (t + w, v))\n    if len(dist) < n:\n        return -1\n    return max(dist.values())",
  wrongCode:"import heapq\nfrom collections import defaultdict\n\ndef networkDelayTime(times, n, k):\n    adj = defaultdict(list)\n    for u, v, w in times:\n        adj[u].append((v, w))\n    dist, heap = {}, [(0, k)]\n    while heap:\n        t, u = heapq.heappop(heap)\n        dist[u] = t\n        for v, w in adj[u]:\n            if v not in dist:\n                heapq.heappush(heap, (t + w, v))\n    if len(dist) < n:\n        return -1\n    return max(dist.values())",
  tests:[{args:[[[2,1,1],[2,3,1],[3,4,1]],4,2],want:2},{args:[[[1,2,1]],2,1],want:1},{args:[[[1,2,1]],2,2],want:-1},{args:[[[1,2,10],[1,3,1],[3,2,1]],3,1],want:2}]}));

/* ---------- 8. boss: visited on push vs on pop ---------- */
scenes.push({id:"trap",phase:"boss",kind:"check",
  say:"Boss time. Three classmates wrote Dijkstra for this map: A to B directly takes 10, but A, C, B takes 1 + 1. The fastest time to B is 2.",
  prompt:"Pick the version that gets 2, then **Check** to run it.",
  explain:"Mark a node final when it's **popped**. Marking on push locks in the first ticket you happen to write, and overwriting on every pop lets a stale ticket replace the right answer.",
  more:"BFS marks on push because every edge costs 1, so the first ticket is always the best. With weights, only the pop order guarantees that.",
  mount:function(stage,api){
    var N=[{id:"A",label:"A",x:45,y:100},{id:"C",label:"C",x:165,y:170},{id:"B",label:"B",x:285,y:100}],E=[["A","B",10],["A","C",1],["C","B",1]];
    var v=wview(N,E,{dir:true,h:205}),box=el("div"),lg=el("div",{cls:"ag-log"}),pick=null;stage.appendChild(box);
    var tl=K.tiles({items:[{label:"final when popped",value:"pop"},{label:"visited when pushed",value:"push"},{label:"no skip: dist[u] = t every pop",value:"none"}],onChange:function(x){pick=x[0]||null;api.ready(!!pick);}});
    stage.appendChild(tl.el);stage.appendChild(lg);
    function draw(b){box.innerHTML="";box.appendChild(v({badge:b||null}));}
    draw();
    async function show(){var d=LAB.fast?0:450,L=[],dist={},seen={A:1},h=[[0,"A"]],adj={A:[["B",10],["C",1]],C:[["B",1]],B:[]};lg.textContent="";draw();
      while(h.length){h.sort(function(a,b){return a[0]-b[0];});var p=h.shift(),t=p[0],u=p[1];
        if(pick==="pop"&&dist[u]!=null){L.push("pop ("+t+", "+u+"): stale, skip");lg.textContent=L.slice(-4).join("\n");await wait(d);continue;}
        dist[u]=t;L.push("pop ("+t+", "+u+"): dist["+u+"] = "+t);
        adj[u].forEach(function(x){if(pick==="push"){if(!seen[x[0]]){seen[x[0]]=1;h.push([t+x[1],x[0]]);L.push("  push ("+(t+x[1])+", "+x[0]+"), mark "+x[0]);}else L.push("  "+x[0]+" already marked, no push");}
          else if(pick==="pop"){if(dist[x[0]]==null){h.push([t+x[1],x[0]]);L.push("  push ("+(t+x[1])+", "+x[0]+")");}}
          else{h.push([t+x[1],x[0]]);L.push("  push ("+(t+x[1])+", "+x[0]+")");}});
        lg.textContent=L.slice(-4).join("\n");draw(Object.assign({},dist));await wait(d);}
      L.push("time to B: "+dist.B);lg.textContent=L.slice(-4).join("\n");return dist.B;}
    return {check:async function(){var b=await show();if(b===2){tl.mark(function(v){return v==="pop"?"good":null;});return {ok:true};}
        tl.mark(function(v){return v===pick?"bad":null;});
        return {ok:false,why:pick==="push"?"B got marked when the 10-minute ticket was pushed, so the 2-minute route through C was never allowed in.":"B was right at 2 first, then the stale 10 ticket popped and overwrote it. Skip nodes that are already final."};},
      retry:function(){tl.mark(function(){return null;});lg.textContent="";draw();},reset:function(){tl.set([]);tl.mark(function(){return null;});lg.textContent="";draw();},
      solve:function(){tl.set(["pop"]);},wrong:function(){tl.set(["push"]);},reveal:async function(){tl.set(["pop"]);await show();}};
  }});

/* ---------- 9. boss: type 1584 cold ---------- */
scenes.push(PYCODE.scene({id:"type1584",phase:"boss",peek:false,
  say:"Final boss: Prim's algorithm from a blank page. Heap of `(cost, point)`, skip points already in the tree, and add each new point's cost to the total.",
  prompt:"Write `minCostConnectPoints(points)`, then press **Check** to run 4 tests.",
  explain:"LeetCode 1584, typed cold. Last screen: which tool each weighted-graph problem needs.",
  more:"With every pair of points connected, an O(n²) Prim's without a heap is just as fast: keep a `best` cost per point and scan for the minimum.",
  lc:"1584 · Min Cost to Connect All Points",task:"Connect every point. A road between two points costs `|x1 - x2| + |y1 - y2|`. Return the minimum total cost.",
  example:"<code>[[0,0],[2,2],[3,10],[5,2],[7,0]]</code> → <code>20</code>",
  fn:"minCostConnectPoints",starter:"import heapq\n\ndef minCostConnectPoints(points):\n    ",
  solution:"import heapq\n\ndef minCostConnectPoints(points):\n    n = len(points)\n    seen, heap, total = set(), [(0, 0)], 0\n    while len(seen) < n:\n        d, i = heapq.heappop(heap)\n        if i in seen:\n            continue\n        seen.add(i)\n        total += d\n        xi, yi = points[i]\n        for j in range(n):\n            if j not in seen:\n                xj, yj = points[j]\n                heapq.heappush(heap, (abs(xi - xj) + abs(yi - yj), j))\n    return total",
  wrongCode:"import heapq\n\ndef minCostConnectPoints(points):\n    n = len(points)\n    total = 0\n    for i in range(1, n):\n        xi, yi = points[i]\n        xj, yj = points[i - 1]\n        total += abs(xi - xj) + abs(yi - yj)\n    return total",
  tests:[{args:[[[0,0],[2,2],[3,10],[5,2],[7,0]]],want:20},{args:[[[3,12],[-2,5],[-4,1]]],want:18},{args:[[[0,0]]],want:0},{args:[[[0,0],[1,1],[1,0],[-1,1]]],want:4}]}));

/* ---------- 10. recap ---------- */
scenes.push({id:"recap",phase:"recap",kind:"check",
  say:"Weighted graphs need more than BFS. Each problem today picked the tool that matched its rule.",
  prompt:"Tap a problem, then the tool it uses.",
  explain:"743 is plain Dijkstra, 778 is Dijkstra on the max, 787 is Bellman-Ford for k + 1 rounds, and 1584 is Prim's. 332 uses each ticket once with Hierholzer's walk, and 269 is a topological sort. Next lesson: dynamic programming.",
  more:"332, Reconstruct Itinerary: sort each airport's tickets, DFS using each ticket once, and add an airport to the route only when it has no tickets left; reverse at the end. 269, Alien Dictionary: compare neighboring words for letter arrows, then run Kahn's queue.",
  mount:function(stage,api){
    var probs=[["743 Network Delay","dij"],["778 Swim in Water","max"],["787 K Stops","bf"],["1584 Connect Points","prim"],["332 Itinerary","euler"],["269 Alien Dictionary","topo"]];
    var items=[{label:"heap of (time, node)",value:"dij"},{label:"heap of (max so far, square)",value:"max"},{label:"k + 1 rounds of relaxing",value:"bf"},{label:"cheapest road out of the tree",value:"prim"},{label:"use each ticket once (Hierholzer)",value:"euler"},{label:"topological sort on letters",value:"topo"}];
    var WHY={dij:"sums travel times, so it pops the smallest total",max:"cares about the highest square on a path",bf:"limits how many flights a route may use",prim:"builds one tree by its cheapest outgoing road",euler:"must use every ticket exactly once",topo:"orders letters by the arrows between them"};
    return T.recap(stage,api,probs,items,WHY);
  }});

window.LESSON={id:"graphs-adv",title:"Advanced Graphs",emoji:"🚌",minutes:12,
  goal:"Find fastest routes with Dijkstra, limit stops with Bellman-Ford, and connect everything cheaply with Prim's.",
  review_next:["Network Delay Time (LC 743)","Min Cost to Connect All Points (LC 1584)","Cheapest Flights Within K Stops (LC 787)"],
  scenes:scenes};
})();
