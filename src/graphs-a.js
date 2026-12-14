/* @uses tree-kit.js */
/* Lesson 11A: Graphs on grids (flood fill). World: a top-down map of islands. */
(function(){
var K=LAB.kit, el=K.el, svg=K.svg, wait=K.wait, T=TREE;
var scenes=[];
var PAL=["#ff8a80","#ffb84d","#a77bff","#5b8cff","#ff6fb5","#22b866"];
document.head.appendChild(el("style",{text:
".ga-g{display:grid;gap:3px;justify-content:center;margin:6px 0}"+
".ga-c{width:34px;height:34px;border-radius:8px;border:0;padding:0;font:900 13px ui-monospace,Menlo,monospace;color:#fff;display:flex;align-items:center;justify-content:center;transition:background .15s}"+
".ga-c.w{background:#a8dcff}.ga-c.l{background:#5fc47f;box-shadow:inset 0 -4px 0 #3e9e5d}.ga-c.s{background:#d6ecfb;color:#7aa6c4}"+
".ga-c.f{background:#ffa94d;box-shadow:inset 0 -4px 0 #e07b00}.ga-c.r{background:#8d6e63;box-shadow:inset 0 -4px 0 #5d4037}.ga-c.e{background:#eef0f6}"+
".ga-c.x{background:#555b6e;box-shadow:inset 0 -4px 0 #383c4a}.ga-c.o{background:#fff;color:#23252b;border:2px solid #b4bccf}.ga-c.ok{background:#22b866;color:#fff}"+
".ga-c.sel{outline:3px solid #ff8a00;outline-offset:1px}"+
".ga-two{display:flex;gap:14px;justify-content:center}.ga-two>div{text-align:center;font:800 13px ui-monospace,Menlo,monospace;color:#7b8090}"+
".ga-log{font:700 13px/1.5 ui-monospace,Menlo,monospace;background:#fff;border:2px solid #dfe2ea;border-radius:10px;padding:6px 10px;min-height:44px;margin-top:8px;white-space:pre-wrap;word-break:break-word}"}));
function grid(R,C,tap,s){s=s||34;var w=el("div",{cls:"ga-g","data-visual":"grid",style:{gridTemplateColumns:"repeat("+C+","+s+"px)"}}),cells=[];
  for(var r=0;r<R;r++){cells.push([]);for(var c=0;c<C;c++)(function(r,c){var b=el("button",{cls:"ga-c",style:{width:s+"px",height:s+"px"},onclick:function(){if(tap)tap(r,c);}});cells[r].push(b);w.appendChild(b);})(r,c);}
  return {el:w,paint:function(fn){for(var r=0;r<R;r++)for(var c=0;c<C;c++){var b=cells[r][c];b.className="ga-c";b.textContent="";b.style.background="";fn(r,c,b);}}};}
function nb(r,c,R,C){return [[r+1,c],[r-1,c],[r,c+1],[r,c-1]].filter(function(p){return p[0]>=0&&p[0]<R&&p[1]>=0&&p[1]<C;});}
function islands(M){var R=M.length,C=M[0].length,id=M.map(function(row){return row.map(function(){return -1;});}),sizes=[],cells=[];
  for(var r=0;r<R;r++)for(var c=0;c<C;c++)if(M[r][c]===1&&id[r][c]<0){var k=sizes.length,q=[[r,c]],lst=[];id[r][c]=k;
    while(q.length){var p=q.shift();lst.push(p);nb(p[0],p[1],R,C).forEach(function(n){if(M[n[0]][n[1]]===1&&id[n[0]][n[1]]<0){id[n[0]][n[1]]=k;q.push(n);}});}
    sizes.push(lst.length);cells.push(lst);}
  return {id:id,sizes:sizes,cells:cells};}
function parse(rows){return rows.map(function(s){return s.split("").map(Number);});}

/* ---------- 1. hook: count islands by eye ---------- */
scenes.push({id:"hook",phase:"hook",kind:"check",
  say:"Welcome to the island map! Green is land and blue is sea. Land squares that touch on a side, up, down, left or right, belong to the same island.",
  prompt:"How many islands are there? Pick one, then **Check**.",
  explain:"5 islands. The lone square on the right touches its neighbor only corner to corner, and corners don't count. That's LeetCode 200, Number of Islands.",
  more:"Some problems count 8 directions. Read the statement: LeetCode 200 says only horizontal and vertical neighbors connect.",
  mount:function(stage,api){
    var M=parse(["110001","100101","001100","000010","110000"]),I=islands(M),pick=null,show=false;
    var g=grid(5,6);stage.appendChild(g.el);
    function draw(){g.paint(function(r,c,b){if(!M[r][c]){b.classList.add("w");return;}b.classList.add("l");if(show){b.style.background=PAL[I.id[r][c]];b.style.boxShadow="none";}});}
    draw();
    var tl=K.tiles({items:[{label:"4",value:4},{label:"5",value:5},{label:"6",value:6}],onChange:function(x){pick=x.length?x[0]:null;api.ready(pick!=null);}});stage.appendChild(tl.el);
    return {check:function(){show=true;draw();if(pick===5){tl.mark(function(v){return v===5?"good":null;});return {ok:true};}
        tl.mark(function(v){return v===pick?"bad":null;});
        return {ok:false,why:pick===4?"The lone square at the lower right touches its neighbor only at a corner. Corners don't connect, so it's its own island.":"Count again with the colors: each color is one island, and there are 5."};},
      retry:function(){show=false;draw();tl.mark(function(){return null;});},reset:function(){show=false;draw();tl.set([]);tl.mark(function(){return null;});},
      solve:function(){tl.set([5]);},wrong:function(){tl.set([4]);},reveal:async function(){tl.set([5]);show=true;draw();}};
  }});

/* ---------- 2. explore: flood fill ---------- */
scenes.push({id:"flood",phase:"explore",kind:"auto",
  say:"Here's how code counts them. Touch any land square and sink everything connected to it, then add 1 to the count. Sunk land can never be counted twice.",
  prompt:"Tap land to sink a whole island. Sink them all.",
  explain:"6 islands, 6 floods. Each flood spreads to the 4 neighbors of every square it sinks, and that spreading is a graph search on a grid.",
  more:"Each square is a node and each shared side is an edge. Sinking the square marks it visited, so no extra visited set is needed.",
  mount:function(stage,api){
    var M0=parse(["1100111","1000010","0010000","0111011","0010010","1000100"]),M,count,busy,g=grid(6,7,function(r,c){tap(r,c);}),nt=T.note();
    stage.appendChild(g.el);stage.appendChild(nt);
    function land(){var n=0;M.forEach(function(row){row.forEach(function(v){n+=v===1;});});return n;}
    function draw(){g.paint(function(r,c,b){b.classList.add(M[r][c]===1?"l":M[r][c]===2?"s":"w");});nt.textContent="islands counted: "+count;}
    function init(){M=M0.map(function(r){return r.slice();});count=0;busy=false;draw();}
    init();
    async function tap(r,c){if(busy)return;if(M[r][c]!==1){api.miss(M[r][c]===2?"That square is already sunk. Pick land that's still green.":"That's sea. Tap a green square.");return;}
      busy=true;count++;var ring=[[r,c]];M[r][c]=2;K.beep("step");draw();
      while(ring.length){await wait(LAB.fast?0:110);var nx=[];ring.forEach(function(p){nb(p[0],p[1],6,7).forEach(function(n){if(M[n[0]][n[1]]===1){M[n[0]][n[1]]=2;nx.push(n);}});});ring=nx;draw();}
      busy=false;if(!land())api.done(true);}
    async function auto(d){init();for(var r=0;r<6;r++)for(var c=0;c<7;c++)if(M[r][c]===1){await wait(d);await tap(r,c);}}
    return {reset:init,solve:function(){return auto(0);},reveal:function(){return auto(250);},wrong:function(){init();tap(0,2);}};
  }});

/* ---------- 3. explore: DFS vs BFS order ---------- */
scenes.push({id:"order",phase:"explore",kind:"check",
  say:"A flood can spread two ways. DFS uses recursion and dives one way as far as it can. BFS uses a queue and spreads in rings, nearest squares first.",
  prompt:"Both maps were flooded from the ★ corner, with numbers showing the visit order. Which one is BFS?",
  explain:"Map B grows in rings: 2 and 3 are next to the start, then the squares two steps away. Map A snakes along one path. Either way each square is visited once, so both are O(rows × cols).",
  more:"Deep recursion on a huge grid can hit Python's recursion limit. BFS with `collections.deque` avoids that.",
  mount:function(stage,api){
    var N=4,pick=null;
    function bfs(){var o={},k=1,q=[[0,0]];o["0,0"]=k++;while(q.length){var p=q.shift();nb(p[0],p[1],N,N).forEach(function(n){var key=n.join();if(!o[key]){o[key]=k++;q.push(n);}});}return o;}
    function dfs(){var o={},k=1;(function go(r,c){var key=r+","+c;if(r<0||c<0||r>=N||c>=N||o[key])return;o[key]=k++;go(r+1,c);go(r-1,c);go(r,c+1);go(r,c-1);})(0,0);return o;}
    var A=dfs(),B=bfs(),ga=grid(N,N,null,30),gb=grid(N,N,null,30);
    [[ga,A],[gb,B]].forEach(function(x){x[0].paint(function(r,c,b){b.classList.add("l");b.textContent=r+c===0?"★":String(x[1][r+","+c]);});});
    stage.appendChild(el("div",{cls:"ga-two"},el("div",{},"map A",ga.el),el("div",{},"map B",gb.el)));
    var tl=K.tiles({items:[{label:"map A",value:"A"},{label:"map B",value:"B"}],onChange:function(x){pick=x[0]||null;api.ready(!!pick);}});stage.appendChild(tl.el);
    return {check:function(){if(pick==="B"){tl.mark(function(v){return v==="B"?"good":null;});return {ok:true};}tl.mark(function(v){return v===pick?"bad":null;});
        return {ok:false,why:"In map A, square 5 is far from the start while squares right next to it come much later. That's a DFS diving down one path."};},
      retry:function(){tl.mark(function(){return null;});},reset:function(){tl.set([]);tl.mark(function(){return null;});},
      solve:function(){tl.set(["B"]);},wrong:function(){tl.set(["A"]);},reveal:async function(){tl.set(["B"]);}};
  }});

/* ---------- 4. name: holes in numIslands ---------- */
scenes.push({id:"code",phase:"name",kind:"check",
  say:"Here's the flood as code for LeetCode 200. `sink` stops at the map edge or at sea, sinks the square, then spreads to 4 neighbors.",
  prompt:"Fill each **?**, then **Check** to run it on the map from the hook.",
  explain:"Sink to `\"0\"` before spreading, then call `sink` and add 1 for every land square the scan still finds. O(rows × cols) time.",
  more:"The order of the two lines under the `if` doesn't matter: count first or sink first, the island is counted once.",
  mount:function(stage,api){
    var HO=["a","b","c"],fill={a:null,b:null,c:null},cur="a",out=el("div",{cls:"ga-log",text:"want 5"});
    var BL=["\"0\"","\"1\"","sink(grid, r, c)","count += 1","return count"].map(function(x){return {label:x,value:x};});
    var cv=K.code(["def sink(grid, r, c):","    R, C = len(grid), len(grid[0])","    if not (0 <= r < R and 0 <= c < C):","        return","    if grid[r][c] != \"1\":","        return","    grid[r][c] = {{a}}","    sink(grid, r + 1, c)","    sink(grid, r - 1, c)","    sink(grid, r, c + 1)","    sink(grid, r, c - 1)","","def numIslands(grid):","    count = 0","    for r in range(len(grid)):","        for c in range(len(grid[0])):","            if grid[r][c] == \"1\":","                {{b}}","                {{c}}","    return count"],{onHole:function(h){cur=h;paint();}});
    cv.el.style.fontSize="12px";
    var tl=K.tiles({items:BL,onChange:function(x){if(!x.length)return;fill[cur]=x[0];var nx=HO.filter(function(h){return !fill[h];})[0];if(nx)cur=nx;tl.set([]);paint();K.beep("tap");}});
    stage.appendChild(cv.el);stage.appendChild(tl.el);stage.appendChild(out);
    function paint(){HO.forEach(function(h){var e=cv.hole(h);e.textContent=fill[h]||"?";e.className="k-hole"+(fill[h]?" full":"")+(cur===h?" sel":"");});api.ready(!!(fill.a&&fill.b&&fill.c));}
    paint();
    function run(){var pair=[fill.b,fill.c].sort().join("|");
      if(["\"0\"","\"1\""].indexOf(fill.a)<0||pair.indexOf("\"")>=0)return {err:"SyntaxError: a piece doesn't fit its slot"};
      if(fill.a==="\"1\"")return {err:"RecursionError: maximum recursion depth exceeded"};
      if(pair==="count += 1|sink(grid, r, c)")return {r:5};
      if(pair.indexOf("return count")>=0)return {r:fill.b==="count += 1"?1:0,early:true};
      if(pair==="count += 1|count += 1")return {r:11};
      return {r:0};}
    async function check(){var x=run();await wait(LAB.fast?0:250);
      if(x.err){out.textContent="💥 "+x.err;return {ok:false,why:fill.a==="\"1\""?"Writing \"1\" leaves the square as land, so two neighbors keep sinking each other forever. Sink it to \"0\".":"`sink` writes a string; the loop calls `sink` and counts."};}
      out.textContent="returns "+x.r+"   (want 5)";if(x.r===5)return {ok:true};
      if(x.early)return {ok:false,why:"`return count` inside the loop quits at the very first island. The loop needs to sink it and count it, then keep scanning."};
      if(x.r===13)return {ok:false,why:"Without `sink`, every land square gets counted on its own: 11 squares, not 5 islands."};
      return {ok:false,why:"Nothing is counted. Add 1 for each island you sink: `count += 1`."};}
    return {check:check,retry:function(){paint();},reset:function(){fill={a:null,b:null,c:null};cur="a";out.textContent="want 5";paint();},
      solve:function(){fill={a:"\"0\"",b:"sink(grid, r, c)",c:"count += 1"};paint();},wrong:function(){fill={a:"\"0\"",b:"count += 1",c:"count += 1"};paint();},
      reveal:async function(){fill={a:"\"0\"",b:"sink(grid, r, c)",c:"count += 1"};paint();await check();}};
  }});

/* ---------- 5. practice: max area (695) ---------- */
scenes.push({id:"area",phase:"practice",kind:"check",
  say:"LeetCode 695, Max Area of Island: same flood, but each one reports its size. `sink` returns 1 for its own square plus whatever its 4 neighbors return.",
  prompt:"Tap any square of the island you think is **biggest**, then **Check**.",
  explain:"The bottom-left island has 6 squares; the snake at the top right has 5. In code, `sink` returns `1 + sink(down) + sink(up) + sink(right) + sink(left)`, and you keep the max.",
  more:"Sea and out-of-bounds squares return 0, so they add nothing to the sum.",
  mount:function(stage,api){
    var M=parse(["110111","100010","001010","111000","011011"]),I=islands(M),sel=null,show=false,g=grid(5,6,function(r,c){if(!M[r][c])return;sel=[r,c];show=false;K.beep("tap");draw();api.ready(true);});
    stage.appendChild(g.el);var nt=T.note("tap an island");stage.appendChild(nt);
    var best=I.sizes.indexOf(Math.max.apply(null,I.sizes));
    function draw(){g.paint(function(r,c,b){if(!M[r][c]){b.classList.add("w");return;}b.classList.add("l");var k=I.id[r][c];
      if(show){b.style.background=PAL[k];b.style.boxShadow="none";var f=I.cells[k][0];if(f[0]===r&&f[1]===c)b.textContent=String(I.sizes[k]);}
      else if(sel&&I.id[sel[0]][sel[1]]===k)b.classList.add("sel");});
      nt.textContent=sel?"picked an island":"tap an island";}
    draw();
    return {check:function(){show=true;draw();var k=I.id[sel[0]][sel[1]];if(k===best)return {ok:true};
        return {ok:false,why:"That island has "+I.sizes[k]+" squares. The badges show each size now: the biggest has "+I.sizes[best]+"."};},
      retry:function(){show=false;draw();},reset:function(){sel=null;show=false;draw();api.ready(false);},
      solve:function(){sel=I.cells[best][0];draw();api.ready(true);},wrong:function(){sel=[0,3];draw();api.ready(true);},
      reveal:async function(){sel=I.cells[best][0];show=true;draw();}};
  }});

/* ---------- 6. practice: rotting oranges (994) ---------- */
scenes.push({id:"rot",phase:"practice",kind:"auto",
  say:"LeetCode 994, Rotting Oranges: each minute, every rotten orange rots its fresh neighbors. Both rotten ones start spreading at the same time.",
  prompt:"Each minute, tap every fresh orange that touches one rotten **before** this minute, then tap **end minute**.",
  explain:"Done in 2 minutes. That's BFS with many starts: every rotten orange goes in the queue first, and each ring of the queue is one minute.",
  more:"If a fresh orange is walled off by empty squares, it never rots and the answer is -1. Count fresh oranges up front and check it reaches 0.",
  mount:function(stage,api){
    var M0=[[2,1,1,1],[1,1,0,1],[0,1,1,2]],M,at,m,fin,g=grid(3,4,function(r,c){tap(r,c);},40),nt=T.note();
    var bE=el("button",{cls:"k-btn ok",text:"end minute",onclick:function(){end();}});
    stage.appendChild(g.el);stage.appendChild(nt);stage.appendChild(el("div",{cls:"tk-acts"},bE));
    function due(){var out=[];for(var r=0;r<3;r++)for(var c=0;c<4;c++)if(M[r][c]===1&&nb(r,c,3,4).some(function(n){return M[n[0]][n[1]]===2&&at[n.join()]<m;}))out.push([r,c]);return out;}
    function fresh(){var n=0;M.forEach(function(row){row.forEach(function(v){n+=v===1;});});return n;}
    function draw(){g.paint(function(r,c,b){var v=M[r][c];b.classList.add(v===1?"f":v===2?"r":"e");if(v===2)b.textContent=String(at[r+","+c]);});
      nt.textContent=fin?"all rotten after "+(m-1)+" minutes":"minute "+m+"  ·  fresh left: "+fresh();bE.disabled=fin;}
    function init(){M=M0.map(function(r){return r.slice();});at={"0,0":0,"2,3":0};m=1;fin=false;draw();}
    init();
    function tap(r,c){if(fin)return;if(M[r][c]!==1){api.miss(M[r][c]===2?"That one is already rotten.":"That square is empty.");return;}
      var d=due();if(!d.some(function(p){return p[0]===r&&p[1]===c;})){
        var late=nb(r,c,3,4).some(function(n){return M[n[0]][n[1]]===2;});
        api.miss(late?"Its rotten neighbor only rotted this minute. That spreads next minute.":"No rotten orange touches this one yet.");return;}
      M[r][c]=2;at[r+","+c]=m;K.beep("step");draw();}
    function end(){if(fin)return;var d=due();if(d.length){api.miss("The orange at row "+(d[0][0]+1)+", column "+(d[0][1]+1)+" touches a rotten one, so it rots this minute too.");return;}
      m++;K.beep("tap");if(!fresh()){fin=true;draw();api.done(true);return;}draw();}
    async function auto(d){init();while(!fin){var q=due();for(var i=0;i<q.length;i++){await wait(d);tap(q[i][0],q[i][1]);}await wait(d);end();}}
    return {reset:init,solve:function(){return auto(0);},reveal:function(){return auto(320);},wrong:function(){init();tap(0,2);}};
  }});

/* ---------- 7. practice: pacific atlantic (417) ---------- */
scenes.push({id:"ocean",phase:"practice",kind:"check",
  say:"LeetCode 417: rain flows to equal or lower neighbors. The Pacific touches the top and left edges, the Atlantic the bottom and right. Instead of testing every square, flood **uphill** from each ocean.",
  prompt:"Flood from both oceans, then tap every square that reaches **both** and **Check**.",
  explain:"5 squares reach both oceans. Two uphill floods, one per ocean, cost O(rows × cols) in total, while testing each square on its own would repeat the work.",
  more:"Flooding uphill from the ocean is the same as rain flowing downhill to it, just walked backwards.",
  mount:function(stage,api){
    var H=[[1,2,2,3],[3,2,3,4],[2,4,5,3],[6,7,1,4]],N=4,P={},A={},flooded={P:0,A:0},sel={},marks=null,busy=false;
    function fl(starts){var s={},q=starts.slice();q.forEach(function(p){s[p.join()]=1;});var order=[q.slice()];
      while(q.length){var nx=[];q.forEach(function(p){nb(p[0],p[1],N,N).forEach(function(n){var k=n.join();if(!s[k]&&H[n[0]][n[1]]>=H[p[0]][p[1]]){s[k]=1;nx.push(n);}});});if(nx.length)order.push(nx);q=nx;}return {set:s,order:order};}
    var sp=[],sa=[];for(var i=0;i<N;i++){sp.push([0,i]);if(i)sp.push([i,0]);sa.push([N-1,i]);if(i<N-1)sa.push([i,N-1]);}
    var FP=fl(sp),FA=fl(sa),ANS=Object.keys(FP.set).filter(function(k){return FA.set[k];}).sort();
    var g=grid(N,N,function(r,c){if(busy||!flooded.P||!flooded.A)return;var k=r+","+c;if(sel[k])delete sel[k];else sel[k]=1;marks=null;K.beep("tap");draw();},44),nt=T.note();
    var bP=el("button",{cls:"k-btn",text:"flood Pacific",onclick:function(){go("P");}}),bA=el("button",{cls:"k-btn alt",text:"flood Atlantic",onclick:function(){go("A");}});
    stage.appendChild(g.el);stage.appendChild(nt);stage.appendChild(el("div",{cls:"tk-acts"},bP,bA));
    function draw(){g.paint(function(r,c,b){var k=r+","+c,p=P[k],a=A[k];b.classList.add("o");b.textContent=String(H[r][c]);
      if(p&&a)b.style.background="linear-gradient(135deg,#bcd3ff 50%,#ffc9c4 50%)";else if(p)b.style.background="#bcd3ff";else if(a)b.style.background="#ffc9c4";
      if(sel[k]){b.classList.add("sel");if(marks)b.style.outlineColor=marks[k]?"#22b866":"#ff5c5c";}});
      bP.disabled=!!flooded.P||busy;bA.disabled=!!flooded.A||busy;
      nt.textContent=!flooded.P||!flooded.A?"blue = reaches Pacific, red = reaches Atlantic":Object.keys(sel).length+" picked";api.ready(!!(flooded.P&&flooded.A&&Object.keys(sel).length));}
    draw();
    async function go(w){if(busy||flooded[w])return;busy=true;var F=w==="P"?FP:FA,S=w==="P"?P:A;for(var i=0;i<F.order.length;i++){F.order[i].forEach(function(p){S[p.join()]=1;});K.beep("step");draw();await wait(LAB.fast?0:220);}flooded[w]=1;busy=false;draw();}
    async function both(){await go("P");await go("A");}
    function setSel(ks){sel={};ks.forEach(function(k){sel[k]=1;});marks=null;draw();}
    return {check:function(){var ks=Object.keys(sel).sort();marks={};ks.forEach(function(k){marks[k]=ANS.indexOf(k)>=0;});draw();
        if(ks.join("|")===ANS.join("|"))return {ok:true};
        var bad=ks.filter(function(k){return ANS.indexOf(k)<0;})[0];
        if(bad)return {ok:false,why:"The square at row "+(+bad.split(",")[0]+1)+", column "+(+bad.split(",")[1]+1)+" is only reached by "+(P[bad]?"the Pacific":A[bad]?"the Atlantic":"neither ocean")+". It needs both colors."};
        return {ok:false,why:"You missed some: every square with both blue and red reaches both oceans. There are "+ANS.length+"."};},
      retry:function(){marks=null;draw();},reset:function(){sel={};marks=null;draw();},
      solve:async function(){await both();setSel(ANS);},wrong:async function(){await both();setSel(["0,0"]);},reveal:async function(){await both();setSel(ANS);}};
  }});

/* ---------- 8. practice: surrounded regions (130) ---------- */
scenes.push({id:"capture",phase:"practice",kind:"auto",
  say:"LeetCode 130, Surrounded Regions: every O region fully boxed in by X gets flipped to X. An O region that touches the border is safe.",
  prompt:"First tap O's **on the border** to save their whole region. Then tap **flip the rest**.",
  explain:"Saving border regions first makes the rest easy: any O not saved is surrounded. Flood from the edges, flip what's left, then turn the saved squares back to O.",
  more:"Checking each region for a border square also works, but flooding from the border is one clean pass with no bookkeeping.",
  mount:function(stage,api){
    var B0=["XXXXX","XOOXX","XXOXX","XOXOO","XXXOX"],B,safe,fin,g=grid(5,5,function(r,c){tap(r,c);},40),nt=T.note();
    var bF=el("button",{cls:"k-btn ok",text:"flip the rest",onclick:function(){flip();}});
    stage.appendChild(g.el);stage.appendChild(nt);stage.appendChild(el("div",{cls:"tk-acts"},bF));
    function edge(r,c){return r===0||c===0||r===4||c===4;}
    function draw(){g.paint(function(r,c,b){var k=r+","+c;if(B[r][c]==="X"){b.classList.add("x");b.textContent="X";}else{b.classList.add(safe[k]?"ok":"o");b.textContent="O";}});
      nt.textContent=fin?"surrounded regions flipped":Object.keys(safe).length+" safe O's";bF.disabled=fin;}
    function init(){B=B0.map(function(s){return s.split("");});safe={};fin=false;draw();}
    init();
    function tap(r,c){if(fin)return;if(B[r][c]==="X"){api.miss("That's an X. Tap an O on the border.");return;}
      if(safe[r+","+c]){api.miss("That O is already saved.");return;}
      if(!edge(r,c)){api.miss("That O isn't on the border. Start from the edge: only regions touching it are safe.");return;}
      var q=[[r,c]];safe[r+","+c]=1;while(q.length){var p=q.shift();nb(p[0],p[1],5,5).forEach(function(n){var k=n.join();if(B[n[0]][n[1]]==="O"&&!safe[k]){safe[k]=1;q.push(n);}});}
      K.beep("step");draw();}
    function flip(){if(fin)return;for(var r=0;r<5;r++)for(var c=0;c<5;c++)if(edge(r,c)&&B[r][c]==="O"&&!safe[r+","+c]){api.miss("The O at row "+(r+1)+", column "+(c+1)+" is on the border but not saved yet.");return;}
      for(r=0;r<5;r++)for(c=0;c<5;c++)if(B[r][c]==="O"&&!safe[r+","+c])B[r][c]="X";fin=true;K.beep("step");draw();api.done(true);}
    async function auto(d){init();await wait(d);tap(3,4);await wait(d);flip();}
    return {reset:init,solve:function(){return auto(0);},reveal:function(){return auto(500);},wrong:function(){init();tap(1,1);}};
  }});

/* ---------- 9. make: type 200 ---------- */
scenes.push(PYCODE.scene({id:"type200",phase:"make",
  say:"Your turn to type Number of Islands. Write a `sink` helper that floods one island, then scan the grid and count.",
  prompt:"Write `numIslands(grid)`, then press **Check** to run 4 tests.",
  explain:"LeetCode 200, written by you. Next, the boss: three ways to write `sink`, and two of them blow up.",
  more:"A BFS version swaps the recursion for a `deque`: push the first square, pop, sink, push its land neighbors.",
  lc:"200 · Number of Islands",task:"`grid` holds \"1\" for land and \"0\" for water. Count the islands (land joined up, down, left or right).",
  example:"<code>[[\"1\",\"1\",\"0\"],[\"0\",\"0\",\"1\"]]</code> → <code>2</code>",
  fn:"numIslands",starter:"def numIslands(grid):\n    ",
  solution:"def sink(grid, r, c):\n    R, C = len(grid), len(grid[0])\n    if not (0 <= r < R and 0 <= c < C):\n        return\n    if grid[r][c] != \"1\":\n        return\n    grid[r][c] = \"0\"\n    sink(grid, r + 1, c)\n    sink(grid, r - 1, c)\n    sink(grid, r, c + 1)\n    sink(grid, r, c - 1)\n\ndef numIslands(grid):\n    count = 0\n    for r in range(len(grid)):\n        for c in range(len(grid[0])):\n            if grid[r][c] == \"1\":\n                sink(grid, r, c)\n                count += 1\n    return count",
  wrongCode:"def numIslands(grid):\n    count = 0\n    for r in range(len(grid)):\n        for c in range(len(grid[0])):\n            if grid[r][c] == \"1\":\n                count += 1\n    return count",
  tests:[{args:[[["1","1","1","1","0"],["1","1","0","1","0"],["1","1","0","0","0"],["0","0","0","0","0"]]],want:1},
    {args:[[["1","1","0","0","0"],["1","1","0","0","0"],["0","0","1","0","0"],["0","0","0","1","1"]]],want:3},
    {args:[[["1","0","1"],["0","1","0"]]],want:3},{args:[[["0"]]],want:0}]}));

/* ---------- 10. boss: where sink goes wrong ---------- */
scenes.push({id:"trap",phase:"boss",kind:"check",
  say:"Boss time. Three classmates wrote `sink` for the 3 × 2 map below. All three check for sea; only one survives.",
  prompt:"Pick the version that works, then **Check** to run it.",
  explain:"Mark first, then spread. If you spread before marking, two land squares keep calling each other forever. Skip the bounds check and the flood walks off the map.",
  more:"In Python, `grid[-1]` quietly means the last row, so a missing `r >= 0` check can even merge islands on opposite edges before crashing.",
  mount:function(stage,api){
    var M=parse(["11","10","01"]),pick=null,g=grid(3,2,null,40),lg=el("div",{cls:"ga-log"});stage.appendChild(g.el);
    var tl=K.tiles({items:[{label:"bounds, mark \"0\", then spread",value:"ok"},{label:"bounds, spread, then mark \"0\"",value:"late"},{label:"no bounds, mark \"0\", spread",value:"nob"}],onChange:function(x){pick=x[0]||null;api.ready(!!pick);}});
    stage.appendChild(tl.el);stage.appendChild(lg);
    function draw(sunk,hot){g.paint(function(r,c,b){var k=r+","+c;b.classList.add(!M[r][c]?"w":sunk&&sunk[k]?"s":"l");if(hot===k)b.classList.add("sel");});}
    draw();
    async function show(){var L=[],sunk={},d=LAB.fast?0:300;lg.textContent="";
      async function log(t,hot){L.push(t);lg.textContent=L.slice(-5).join("\n");draw(sunk,hot);await wait(d);}
      if(pick==="late"){var seq=["sink(0,0)","sink(1,0)","sink(0,0)","sink(1,0)","sink(0,0)"];for(var i=0;i<seq.length;i++)await log(seq[i]+(i?"  again":""),seq[i].slice(5,8));
        await log("💥 RecursionError: maximum recursion depth exceeded");return false;}
      if(pick==="nob"){sunk["0,0"]=1;await log("sink(0,0) → mark","0,0");sunk["1,0"]=1;await log("sink(1,0) → mark","1,0");await log("sink(-1,0) → grid[-1] is the last row: sea","2,0");sunk["0,1"]=1;await log("sink(0,1) → mark","0,1");sunk["2,1"]=1;await log("sink(-1,1) → wraps to (2,1): land, mark!","2,1");await log("sink(3,1) → 💥 IndexError: list index out of range");return false;}
      var o=[["0,0","sink(0,0) → mark"],["1,0","sink(1,0) → mark"],["0,1","sink(0,1) → mark"]];for(var j=0;j<o.length;j++){sunk[o[j][0]]=1;await log(o[j][1],o[j][0]);}
      await log("island 1 sunk; (2,1) becomes island 2");sunk["2,1"]=1;await log("returns 2");return true;}
    return {check:async function(){var ok=await show();if(ok){tl.mark(function(v){return v==="ok"?"good":null;});return {ok:true};}
        tl.mark(function(v){return v===pick?"bad":null;});
        return {ok:false,why:pick==="late"?"(0,0) calls (1,0) before marking itself, and (1,0) calls (0,0) back. Neither is marked yet, so it never stops. Mark first.":"Without a bounds check, the call below the last row reads `grid[3]`, which doesn't exist."};},
      retry:function(){tl.mark(function(){return null;});lg.textContent="";draw();},reset:function(){tl.set([]);tl.mark(function(){return null;});lg.textContent="";draw();},
      solve:function(){tl.set(["ok"]);},wrong:function(){tl.set(["late"]);},reveal:async function(){tl.set(["ok"]);await show();}};
  }});

/* ---------- 11. boss: type 994 cold ---------- */
scenes.push(PYCODE.scene({id:"type994",phase:"boss",peek:false,
  say:"Final boss: Rotting Oranges from a blank page. Put every rotten orange in a queue, count fresh ones, and spread one ring per minute.",
  prompt:"Write `orangesRotting(grid)`, then press **Check** to run 4 tests.",
  explain:"LeetCode 994, typed cold. Last screen: what each grid problem floods from.",
  more:"`for _ in range(len(q))` freezes the ring size before the loop starts, so oranges added during this minute wait for the next one.",
  lc:"994 · Rotting Oranges",task:"0 is empty, 1 is fresh, 2 is rotten. Each minute, rotten oranges rot their fresh neighbors. Return the minutes until none are fresh, or -1 if that never happens.",
  example:"<code>[[2,1,1],[1,1,0],[0,1,1]]</code> → <code>4</code>",
  fn:"orangesRotting",starter:"from collections import deque\n\ndef orangesRotting(grid):\n    ",
  solution:"from collections import deque\n\ndef orangesRotting(grid):\n    R, C = len(grid), len(grid[0])\n    q, fresh = deque(), 0\n    for r in range(R):\n        for c in range(C):\n            if grid[r][c] == 2:\n                q.append((r, c))\n            elif grid[r][c] == 1:\n                fresh += 1\n    minutes = 0\n    while q and fresh:\n        for _ in range(len(q)):\n            r, c = q.popleft()\n            for nr, nc in ((r+1, c), (r-1, c), (r, c+1), (r, c-1)):\n                if 0 <= nr < R and 0 <= nc < C and grid[nr][nc] == 1:\n                    grid[nr][nc] = 2\n                    fresh -= 1\n                    q.append((nr, nc))\n        minutes += 1\n    return minutes if fresh == 0 else -1",
  wrongCode:"from collections import deque\n\ndef orangesRotting(grid):\n    R, C = len(grid), len(grid[0])\n    q, fresh = deque(), 0\n    for r in range(R):\n        for c in range(C):\n            if grid[r][c] == 2:\n                q.append((r, c))\n            elif grid[r][c] == 1:\n                fresh += 1\n    minutes = 0\n    while q and fresh:\n        for _ in range(len(q)):\n            r, c = q.popleft()\n            for nr, nc in ((r+1, c), (r-1, c), (r, c+1), (r, c-1)):\n                if 0 <= nr < R and 0 <= nc < C and grid[nr][nc] == 1:\n                    grid[nr][nc] = 2\n                    fresh -= 1\n                    q.append((nr, nc))\n        minutes += 1\n    return minutes",
  tests:[{args:[[[2,1,1],[1,1,0],[0,1,1]]],want:4},{args:[[[2,1,1],[0,1,1],[1,0,1]]],want:-1},{args:[[[0,2]]],want:0},{args:[[[2,1,1,1],[1,1,0,1],[0,1,1,2]]],want:2}]}));

/* ---------- 12. recap ---------- */
scenes.push({id:"recap",phase:"recap",kind:"check",
  say:"Every grid problem today was a flood. What changed was where it starts and what it carries.",
  prompt:"Tap a problem, then how its flood works.",
  explain:"Islands count floods, Max Area sums them, Rotting Oranges starts from every rotten one at once, and 417 and 130 flood inward from the edges. Next lesson: graphs of prerequisites.",
  more:"LeetCode 286, Walls and Gates, is Rotting Oranges again: every gate starts in the queue, and each ring writes its distance.",
  mount:function(stage,api){
    var probs=[["200 Islands","count"],["695 Max Area","sum"],["994 Rotting Oranges","multi"],["417 Pacific Atlantic","ocean"],["130 Surrounded","border"]];
    var items=[{label:"one flood per island, count them",value:"count"},{label:"return 1 + the 4 neighbors",value:"sum"},{label:"all sources in the queue at once",value:"multi"},{label:"flood uphill from each ocean",value:"ocean"},{label:"save border regions first",value:"border"}];
    var WHY={count:"counts one flood per island",sum:"adds up the squares each flood sinks",multi:"starts every rotten orange in the queue together",ocean:"floods uphill from both coasts and keeps the overlap",border:"saves the O's that touch the edge, then flips the rest"};
    return T.recap(stage,api,probs,items,WHY);
  }});

window.LESSON={id:"graphs-a",title:"Graphs A: Grids",emoji:"🏝️",minutes:12,
  goal:"Treat a grid as a graph and flood it: count islands, measure them, spread from many sources, and flood from the edges.",
  review_next:["Number of Islands (LC 200)","Rotting Oranges (LC 994)","Pacific Atlantic Water Flow (LC 417)"],
  scenes:scenes};
})();
