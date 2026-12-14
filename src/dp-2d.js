/* @uses tree-kit.js */
/* Lesson 14: 2-D DP, fill the grid. World: a city grid of streets; each cell = ways to get here. */
(function(){
var K=LAB.kit, el=K.el, svg=K.svg, wait=K.wait, T=TREE;
var scenes=[];
document.head.appendChild(el("style",{text:
".d2-g{display:grid;gap:4px;justify-content:center;margin:8px 0}"+
".d2-g b,.d2-g i{width:38px;height:38px;border-radius:9px;display:flex;align-items:center;justify-content:center;font:900 14px ui-monospace,Menlo,monospace;font-style:normal}"+
".d2-g b{background:#fff;border:2px solid #dfe2ea;color:#23252b;cursor:pointer}.d2-g i{color:#7b8090;font-size:15px}"+
".d2-g b.f{background:#e8efff;border-color:#9db6ff}.d2-g b.n{background:#fff3c4;border-color:#ffb800}.d2-g b.s{background:#e2f7ea;border-color:#22b866}.d2-g b.z{background:#f6f7fb;color:#9aa0b2}.d2-g b.m{background:#ffe9c7;border-color:#ff8a00}"+
".d2-log{font:700 13px/1.5 ui-monospace,Menlo,monospace;background:#fff;border:2px solid #dfe2ea;border-radius:10px;padding:6px 10px;min-height:44px;margin-top:8px;white-space:pre-wrap}"+
".d2-row{display:flex;gap:4px;justify-content:center;margin:6px 0}.d2-row>div{display:flex;flex-direction:column;align-items:center;gap:2px;font:800 10.5px ui-monospace,Menlo,monospace;color:#9aa0b2}"+
".d2-row b{min-width:36px;height:36px;border-radius:9px;background:#fff;border:2px solid #dfe2ea;font:900 14px ui-monospace,Menlo,monospace;color:#23252b;display:flex;align-items:center;justify-content:center;cursor:pointer}"+
".d2-row b.f{background:#e8efff;border-color:#9db6ff}.d2-row b.n{background:#fff3c4;border-color:#ffb800}.d2-row b.s{background:#e2f7ea;border-color:#22b866}"}));
/* grid of cells with optional header row/col. M[r][c] = {v, cls}; hr / hc header labels */
function grid(M,o){o=o||{};var R=M.length,C=M[0].length,hd=!!o.hc,w=el("div",{cls:"d2-g","data-visual":"grid",style:{gridTemplateColumns:"repeat("+(C+(hd?1:0))+",38px)"}});
  if(o.hr){if(hd)w.appendChild(el("i",{text:""}));o.hr.forEach(function(h){w.appendChild(el("i",{text:h}));});}
  for(var r=0;r<R;r++){if(hd)w.appendChild(el("i",{text:o.hc[r]}));for(var c=0;c<C;c++)(function(r,c){var x=M[r][c];w.appendChild(el("b",{cls:x.cls||"",text:x.v==null?"":String(x.v),onclick:function(){if(o.tap)o.tap(r,c);}}));})(r,c);}
  return w;}
function drow(vals,o){o=o||{};var w=el("div",{cls:"d2-row","data-visual":"dp"});vals.forEach(function(v,i){var c=o.cls?o.cls(i):"";w.appendChild(el("div",{},el("span",{text:(o.pre||"")+i}),el("b",{cls:c,text:v==null?"":String(v),onclick:function(){if(o.tap)o.tap(i);}})));});return w;}

/* ---------- 1. hook: count the routes ---------- */
scenes.push({id:"hook",phase:"hook",kind:"check",
  say:"Welcome to the city grid! A courier starts at the top-left corner and must reach the bottom-right, moving only **right** or **down** along the streets.",
  prompt:"How many different routes are there across a 3 × 3 block of corners? Pick one, then **Check**.",
  explain:"6 routes. Every route is 2 rights and 2 downs in some order. Counting them corner by corner is LeetCode 62, Unique Paths.",
  more:"It's also 4 choose 2: pick which 2 of the 4 moves are downs. DP gets there without the formula, and works when streets are blocked.",
  mount:function(stage,api){
    var pick=null,box=el("div");stage.appendChild(box);
    var R=[["RRDD"],["RDRD"],["RDDR"],["DRRD"],["DRDR"],["DDRR"]];
    function draw(show){box.innerHTML="";var r=svg("svg",{viewBox:"0 0 220 170",width:"100%","data-visual":"streets",style:"display:block;max-width:240px;margin:0 auto"});
      for(var i=0;i<3;i++){r.appendChild(svg("line",{x1:40,y1:25+i*60,x2:180,y2:25+i*60,stroke:"#c4c9d6","stroke-width":5,"stroke-linecap":"round"}));r.appendChild(svg("line",{x1:40+i*70,y1:25,x2:40+i*70,y2:145,stroke:"#c4c9d6","stroke-width":5,"stroke-linecap":"round"}));}
      if(show)R.forEach(function(p,k){var x=40,y=25,pts=[x+k-2.5,y+k-2.5];p[0].split("").forEach(function(m){if(m==="R")x+=70;else y+=60;pts.push(x+k-2.5,y+k-2.5);});
        r.appendChild(svg("polyline",{points:pts.join(" "),fill:"none",stroke:["#5b8cff","#22b866","#ff8a00","#a77bff","#ff6fb5","#4fc3d9"][k],"stroke-width":2.5,opacity:.9}));});
      r.appendChild(svg("circle",{cx:40,cy:25,r:9,fill:"#5b8cff"}));r.appendChild(svg("text",{x:180,y:150,"text-anchor":"middle","font-size":18,text:"📦"}));box.appendChild(r);}
    draw(false);
    var tl=K.tiles({items:[{label:"4",value:4},{label:"6",value:6},{label:"9",value:9}],onChange:function(x){pick=x.length?x[0]:null;api.ready(pick!=null);}});stage.appendChild(tl.el);
    return {check:function(){draw(true);if(pick===6){tl.mark(function(v){return v===6?"good":null;});return {ok:true};}
        tl.mark(function(v){return v===pick?"bad":null;});return {ok:false,why:"Every route is 4 moves: 2 rights and 2 downs. There are 6 ways to order them; the colored lines show all 6."};},
      retry:function(){draw(false);tl.mark(function(){return null;});},reset:function(){draw(false);tl.set([]);tl.mark(function(){return null;});},
      solve:function(){tl.set([6]);},wrong:function(){tl.set([4]);},reveal:async function(){tl.set([6]);draw(true);}};
  }});

/* ---------- 2. explore: top + left ---------- */
scenes.push({id:"fill",phase:"explore",kind:"auto",
  say:"Each corner can only be reached from the corner above it or the corner to its left. So its route count is just top + left.",
  prompt:"For each yellow cell, tap the **two** cells it adds up. Fill the whole grid.",
  explain:"10 routes to the far corner of a 3 × 4 grid. Each cell is one addition, so it's O(m × n), and the first row and column are all 1s because there's only one straight way along an edge.",
  more:"You only ever read the row above, so one row of length n is enough memory: `row[c] += row[c - 1]`.",
  mount:function(stage,api){
    var R=3,C=4,G,at,picks,box=el("div"),nt=T.note();stage.appendChild(box);stage.appendChild(nt);
    function draw(){box.innerHTML="";box.appendChild(grid(G.map(function(row,r){return row.map(function(v,c){var k=r*C+c;return {v:v,cls:at&&at[0]===r&&at[1]===c?"n":picks.some(function(p){return p[0]===r&&p[1]===c;})?"s":v!=null?"f":""};});}),{tap:tap}));
      nt.textContent=at?"cell ("+at[0]+", "+at[1]+") = top + left":"routes to the far corner: "+G[R-1][C-1];}
    function next(){for(var r=1;r<R;r++)for(var c=1;c<C;c++)if(G[r][c]==null)return [r,c];return null;}
    function init(){G=[];for(var r=0;r<R;r++){G.push([]);for(var c=0;c<C;c++)G[r].push(r===0||c===0?1:null);}at=next();picks=[];draw();}
    init();
    function tap(r,c){if(!at)return;var top=r===at[0]-1&&c===at[1],left=r===at[0]&&c===at[1]-1;
      if(!top&&!left){api.miss("Only the cell above and the cell to the left lead into ("+at[0]+", "+at[1]+").");return;}
      if(picks.some(function(p){return p[0]===r&&p[1]===c;}))return;picks.push([r,c]);K.beep("tap");
      if(picks.length===2){G[at[0]][at[1]]=G[at[0]-1][at[1]]+G[at[0]][at[1]-1];picks=[];at=next();K.beep("step");}draw();if(!at)api.done(true);}
    async function auto(d){init();while(at){await wait(d);tap(at[0]-1,at[1]);await wait(d/2);tap(at[0],at[1]-1);}}
    return {reset:init,solve:function(){return auto(0);},reveal:function(){return auto(300);},wrong:function(){init();tap(0,0);}};
  }});

/* ---------- 3. explore: LCS table ---------- */
scenes.push({id:"lcs",phase:"explore",kind:"auto",
  say:"LeetCode 1143, Longest Common Subsequence: the longest set of letters both words share in the same order. Put one word across the top and one down the side.",
  prompt:"For each yellow cell: if its row and column letters match, tap **match**. Otherwise tap **no match**.",
  explain:"LCS of abcd and acd is 3: a, c, d. A match extends the diagonal by 1; a mismatch keeps the better of dropping one letter from either word, `max(top, left)`.",
  more:"The extra row and column of zeros stand for an empty prefix, so the first real cells have something to look back at.",
  mount:function(stage,api){
    var A="abcd",B="acd",G,at,box=el("div"),nt=T.note(),acts=el("div",{cls:"tk-acts"});
    acts.appendChild(el("button",{cls:"k-btn ok",text:"match: ↖ + 1",onclick:function(){act(true);}}));acts.appendChild(el("button",{cls:"k-btn dim",text:"no match: max(↑, ←)",onclick:function(){act(false);}}));
    stage.appendChild(box);stage.appendChild(nt);stage.appendChild(acts);
    function next(){for(var r=1;r<=B.length;r++)for(var c=1;c<=A.length;c++)if(G[r][c]==null)return [r,c];return null;}
    function draw(){box.innerHTML="";var src={};if(at){src[(at[0]-1)+","+(at[1]-1)]=1;src[(at[0]-1)+","+at[1]]=1;src[at[0]+","+(at[1]-1)]=1;}
      box.appendChild(grid(G.map(function(row,r){return row.map(function(v,c){return {v:v,cls:at&&at[0]===r&&at[1]===c?"n":src[r+","+c]?"m":r===0||c===0?"z":v!=null?"f":""};});}),{hr:[""].concat(A.split("")),hc:[""].concat(B.split(""))}));
      nt.textContent=at?"row "+B[at[0]-1]+", column "+A[at[1]-1]:"LCS length: "+G[B.length][A.length];}
    function init(){G=[];for(var r=0;r<=B.length;r++){G.push([]);for(var c=0;c<=A.length;c++)G[r].push(r===0||c===0?0:null);}at=next();draw();}
    init();
    function act(m){if(!at)return;var r=at[0],c=at[1],same=B[r-1]===A[c-1];
      if(m!==same){api.miss(same?B[r-1]+" and "+A[c-1]+" are the same letter: take the diagonal plus 1.":B[r-1]+" and "+A[c-1]+" differ, so keep the bigger of the cell above and the cell to the left.");return;}
      G[r][c]=same?G[r-1][c-1]+1:Math.max(G[r-1][c],G[r][c-1]);at=next();K.beep("step");draw();if(!at)api.done(true);}
    async function auto(d){init();while(at){await wait(d);act(B[at[0]-1]===A[at[1]-1]);}}
    return {reset:init,solve:function(){return auto(0);},reveal:function(){return auto(280);},wrong:function(){init();act(false);}};
  }});

/* ---------- 4. name: holes in uniquePaths ---------- */
scenes.push({id:"code",phase:"name",kind:"check",
  say:"Here's Unique Paths with one row of memory. Before the update, `row[c]` still holds the cell above; `row[c - 1]` already holds the cell to the left.",
  prompt:"Fill each **?**, then **Check** with m = 3, n = 7.",
  explain:"Repeat for the `m - 1` rows below the first, set `row[c] = row[c] + row[c - 1]` (top + left), and return `row[-1]`, the far corner.",
  more:"The same one-row trick works for LCS, but you have to save the old diagonal in a variable before overwriting it.",
  mount:function(stage,api){
    var HO=["a","b","c"],fill={a:null,b:null,c:null},cur="a",out=el("div",{cls:"d2-log",text:"want 28"});
    var BL=["m - 1","m","row[c] + row[c - 1]","row[c - 1]","row[-1]","row[0]"].map(function(x){return {label:x,value:x};});
    var cv=K.code(["def uniquePaths(m, n):","    row = [1] * n","    for _ in range({{a}}):","        for c in range(1, n):","            row[c] = {{b}}","    return {{c}}"],{onHole:function(h){cur=h;paint();}});
    cv.el.style.fontSize="12.5px";
    var tl=K.tiles({items:BL,onChange:function(x){if(!x.length)return;fill[cur]=x[0];var nx=HO.filter(function(h){return !fill[h];})[0];if(nx)cur=nx;tl.set([]);paint();K.beep("tap");}});
    stage.appendChild(cv.el);stage.appendChild(tl.el);stage.appendChild(out);
    function paint(){HO.forEach(function(h){var e=cv.hole(h);e.textContent=fill[h]||"?";e.className="k-hole"+(fill[h]?" full":"")+(cur===h?" sel":"");});api.ready(!!(fill.a&&fill.b&&fill.c));}
    paint();
    var OK={a:["m - 1","m"],b:["row[c] + row[c - 1]","row[c - 1]"],c:["row[-1]","row[0]"]};
    async function check(){await wait(LAB.fast?0:250);
      if(HO.some(function(h){return OK[h].indexOf(fill[h])<0;})){out.textContent="💥 SyntaxError: a piece doesn't fit its slot";return {ok:false,why:"The range needs a count, the update needs a sum, and the return needs one cell."};}
      var m=3,n=7,row=[];for(var k=0;k<n;k++)row.push(1);var L=fill.a==="m"?m:m-1;for(var t=0;t<L;t++)for(var c=1;c<n;c++)row[c]=fill.b==="row[c - 1]"?row[c-1]:row[c]+row[c-1];
      var r=fill.c==="row[-1]"?row[n-1]:row[0];out.textContent="uniquePaths(3, 7) → "+r+"   (want 28)";if(r===28)return {ok:true};
      if(fill.b!=="row[c] + row[c - 1]")return {ok:false,why:"`row[c - 1]` only copies the left cell and drops the routes from above. Add both: `row[c] + row[c - 1]`."};
      if(fill.a!=="m - 1")return {ok:false,why:"The first row is already all 1s, so only `m - 1` rows are left to fill. `m` adds a row that isn't there."};
      return {ok:false,why:"`row[0]` is the left edge, always 1. The far corner is the last cell: `row[-1]`."};}
    return {check:check,retry:function(){paint();},reset:function(){fill={a:null,b:null,c:null};cur="a";out.textContent="want 28";paint();},
      solve:function(){fill={a:"m - 1",b:"row[c] + row[c - 1]",c:"row[-1]"};paint();},wrong:function(){fill={a:"m - 1",b:"row[c - 1]",c:"row[-1]"};paint();},
      reveal:async function(){fill={a:"m - 1",b:"row[c] + row[c - 1]",c:"row[-1]"};paint();await check();}};
  }});

/* ---------- 5. practice: coin change II (518) ---------- */
scenes.push({id:"ways",phase:"practice",kind:"auto",
  say:"LeetCode 518, Coin Change II: count the **combinations** of coins `[1, 2, 5]` that make 5. Go coin by coin: each pass lets one more coin type join every amount.",
  prompt:"In each pass, every amount a adds the count at `a − coin`. Tap that cell for each yellow amount.",
  explain:"4 combinations: 5, 2 + 2 + 1, 2 + 1 + 1 + 1 and 1 + 1 + 1 + 1 + 1. Coins on the outside means each combination is built in one fixed coin order, so it's never counted twice.",
  more:"This is a 2-D table (coins × amounts) squashed into one row, because each pass only reads its own row.",
  mount:function(stage,api){
    var C=[1,2,5],N=5,dp,ci,a,box=el("div"),nt=T.note();stage.appendChild(box);stage.appendChild(nt);
    function draw(){box.innerHTML="";box.appendChild(drow(dp,{pre:"$",tap:tap,cls:function(i){return ci<C.length&&i===a?"n":ci<C.length&&i===a-C[ci]?"s":"f";}}));
      nt.textContent=ci>=C.length?"combinations for 5: "+dp[N]:"pass with coin "+C[ci]+": ways["+a+"] += ways[?]";}
    function init(){dp=[1,0,0,0,0,0];ci=0;a=C[0];draw();}
    init();
    function tap(i){if(ci>=C.length)return;if(i!==a-C[ci]){api.miss("Amount "+a+" with a "+C[ci]+" coin on top leaves "+(a-C[ci])+". Tap that cell.");return;}
      dp[a]+=dp[i];a++;if(a>N){ci++;a=ci<C.length?C[ci]:0;}K.beep("step");draw();if(ci>=C.length)api.done(true);}
    async function auto(d){init();while(ci<C.length){await wait(d);tap(a-C[ci]);}}
    return {reset:init,solve:function(){return auto(0);},reveal:function(){return auto(260);},wrong:function(){init();tap(1);}};
  }});

/* ---------- 6. practice: target sum (494) ---------- */
scenes.push({id:"signs",phase:"practice",kind:"check",
  say:"LeetCode 494, Target Sum: put a + or − in front of each number in `[1, 1, 1]`. Keep a dict from each running total to how many sign choices reach it.",
  prompt:"How many sign choices make the total come out to **1**? Pick one, then **Check**.",
  explain:"3: −1 + 1 + 1, +1 − 1 + 1 and +1 + 1 − 1. Each step, every total s sends its count to s + x and s − x, so the dict after the last number holds every answer.",
  more:"With the original `[1, 1, 1, 1, 1]` and target 3, the same dict gives 5.",
  mount:function(stage,api){
    var pick=null,box=el("div");stage.appendChild(box);
    var L=[{0:1},{"-1":1,1:1},{"-2":1,0:2,2:1},{"-3":1,"-1":3,1:3,3:1}];
    function draw(show){box.innerHTML="";var r=svg("svg",{viewBox:"0 0 330 190",width:"100%","data-visual":"layers",style:"display:block;max-width:340px;margin:0 auto"});
      L.forEach(function(d,k){r.appendChild(svg("text",{x:6,y:28+k*48,"font-size":11,"font-weight":800,fill:"#9aa0b2",text:k?"after "+k:"start"}));
        if(k>1&&!show)return;Object.keys(d).forEach(function(s){var x=195+(+s)*34,hot=show&&k===3&&+s===1;
          r.appendChild(svg("rect",{x:x-20,y:12+k*48,width:40,height:26,rx:8,fill:hot?"#e2f7ea":"#fff",stroke:hot?"#22b866":"#9db6ff","stroke-width":2}));
          r.appendChild(svg("text",{x:x,y:30+k*48,"text-anchor":"middle","font-size":12,"font-weight":900,fill:"#23252b","font-family":"ui-monospace,Menlo,monospace",text:s+":"+d[s]}));});});
      if(!show)r.appendChild(svg("text",{x:195,y:130,"text-anchor":"middle","font-size":20,"font-weight":900,fill:"#c4c9d6",text:"? ?"}));
      box.appendChild(r);}
    draw(false);
    var tl=K.tiles({items:[{label:"1",value:1},{label:"2",value:2},{label:"3",value:3}],onChange:function(x){pick=x.length?x[0]:null;api.ready(pick!=null);}});stage.appendChild(tl.el);
    return {check:function(){draw(true);if(pick===3){tl.mark(function(v){return v===3?"good":null;});return {ok:true};}
        tl.mark(function(v){return v===pick?"bad":null;});return {ok:false,why:"The minus can go on any one of the three 1s, and each placement is a different choice: 3 ways. The bottom row shows 1:3."};},
      retry:function(){draw(false);tl.mark(function(){return null;});},reset:function(){draw(false);tl.set([]);tl.mark(function(){return null;});},
      solve:function(){tl.set([3]);},wrong:function(){tl.set([1]);},reveal:async function(){tl.set([3]);draw(true);}};
  }});

/* ---------- 7. practice: edit distance (72) ---------- */
scenes.push({id:"edit",phase:"practice",kind:"check",
  say:"LeetCode 72, Edit Distance: the fewest single-letter inserts, deletes or replaces that turn one word into another. In the table, those are the three neighbors: left, top and diagonal.",
  prompt:"What's the edit distance from `horse` to `ros`? Pick one, then **Check**.",
  explain:"3: replace h with r, delete r, delete e. Each cell is 1 + the min of its three neighbors, or the diagonal for free when the letters already match.",
  more:"Delete moves up a row, insert moves left a column, and replace moves diagonally. Matching letters cost nothing.",
  mount:function(stage,api){
    var pick=null,lg=el("div",{cls:"d2-log",text:"horse → ros"});stage.appendChild(lg);
    var tl=K.tiles({items:[{label:"2",value:2},{label:"3",value:3},{label:"4",value:4}],onChange:function(x){pick=x.length?x[0]:null;api.ready(pick!=null);}});stage.appendChild(tl.el);
    var A="horse",B="ros",D=[];for(var i=0;i<=A.length;i++){D.push([]);for(var j=0;j<=B.length;j++)D[i].push(i===0?j:j===0?i:A[i-1]===B[j-1]?D[i-1][j-1]:1+Math.min(D[i-1][j],D[i][j-1],D[i-1][j-1]));}
    var box=el("div");stage.insertBefore(box,lg);
    function draw(show){box.innerHTML="";box.appendChild(grid(D.map(function(row,i){return row.map(function(v,j){return {v:show||i===0||j===0?v:"",cls:show&&i===A.length&&j===B.length?"s":i===0||j===0?"z":show?"f":""};});}),{hr:["·"].concat(B.split("")),hc:["·"].concat(A.split(""))}));}
    draw(false);
    return {check:function(){draw(true);lg.textContent="horse → rorse (replace h)\nrorse → rose  (delete r)\nrose  → ros   (delete e)";
        if(pick===3){tl.mark(function(v){return v===3?"good":null;});return {ok:true};}
        tl.mark(function(v){return v===pick?"bad":null;});return {ok:false,why:pick===2?"Two changes can't do it: horse has 5 letters and ros has 3, so you need 2 deletes plus fixing the h.":"There's a 3-step path: replace h, then delete r and e."};},
      retry:function(){draw(false);lg.textContent="horse → ros";tl.mark(function(){return null;});},reset:function(){draw(false);lg.textContent="horse → ros";tl.set([]);tl.mark(function(){return null;});},
      solve:function(){tl.set([3]);},wrong:function(){tl.set([2]);},reveal:async function(){tl.set([3]);draw(true);}};
  }});

/* ---------- 8. make: type 1143 ---------- */
scenes.push(PYCODE.scene({id:"type1143",phase:"make",
  say:"Your turn to type LCS. Make a table one bigger than each word, then fill it: diagonal + 1 on a match, max of top and left otherwise.",
  prompt:"Write `longestCommonSubsequence(text1, text2)`, then press **Check** to run 4 tests.",
  explain:"LeetCode 1143, written by you. Next, the boss: a loop order that quietly counts the same coins twice.",
  more:"Filling from the bottom-right with `dp[i + 1][j + 1]` is the other common indexing. Pick one and stick with it.",
  lc:"1143 · Longest Common Subsequence",task:"Return the length of the longest sequence of letters that appears, in order, in both `text1` and `text2`.",
  example:"<code>\"abcde\", \"ace\"</code> → <code>3</code>",
  fn:"longestCommonSubsequence",starter:"def longestCommonSubsequence(text1, text2):\n    ",
  solution:"def longestCommonSubsequence(text1, text2):\n    m, n = len(text1), len(text2)\n    dp = [[0] * (n + 1) for _ in range(m + 1)]\n    for i in range(1, m + 1):\n        for j in range(1, n + 1):\n            if text1[i - 1] == text2[j - 1]:\n                dp[i][j] = dp[i - 1][j - 1] + 1\n            else:\n                dp[i][j] = max(dp[i - 1][j], dp[i][j - 1])\n    return dp[m][n]",
  wrongCode:"def longestCommonSubsequence(text1, text2):\n    return len(set(text1) & set(text2))",
  tests:[{args:["abcde","ace"],want:3},{args:["abc","abc"],want:3},{args:["abc","def"],want:0},{args:["abcba","abcbcba"],want:5}]}));

/* ---------- 9. boss: 518 with the loops swapped ---------- */
scenes.push({id:"trap",phase:"boss",kind:"check",
  say:"Boss time. Three classmates wrote Coin Change II and ran it on coins `[1, 2]`, amount 3. The answer is 2: 1 + 1 + 1 and 1 + 2.",
  prompt:"Pick the version that gets 2, then **Check** to run it.",
  explain:"Coins on the outside counts combinations. Amounts on the outside lets every coin be last at every amount, so 1 + 2 and 2 + 1 both count: that's orderings, a different problem.",
  more:"Amounts-outside is exactly LeetCode 377, Combination Sum IV, which wants orderings. Same code, loops swapped, different question.",
  mount:function(stage,api){
    var pick=null,box=el("div"),lg=el("div",{cls:"d2-log"});stage.appendChild(box);
    var tl=K.tiles({items:[{label:"for coin: for amount: +=",value:"ok"},{label:"for amount: for coin: +=",value:"swap"},{label:"for coin: for amount: =",value:"set"}],onChange:function(x){pick=x[0]||null;api.ready(!!pick);}});
    stage.appendChild(tl.el);stage.appendChild(lg);
    function draw(dp,hot){box.innerHTML="";box.appendChild(drow(dp,{pre:"$",cls:function(i){return i===hot?"n":"f";}}));}
    draw([1,0,0,0]);
    async function show(){var dp=[1,0,0,0],C=[1,2],d=LAB.fast?0:350,L=[];lg.textContent="";
      if(pick==="swap"){for(var a=1;a<=3;a++){C.forEach(function(c){if(c<=a)dp[a]+=dp[a-c];});L.push("amount "+a+": "+dp[a]);lg.textContent=L.join("\n");draw(dp.slice(),a);await wait(d);}}
      else{for(var k=0;k<C.length;k++){var c=C[k];for(var b=c;b<=3;b++){if(pick==="ok")dp[b]+=dp[b-c];else dp[b]=dp[b-c];}L.push("after coin "+c+": "+dp.join(", "));lg.textContent=L.join("\n");draw(dp.slice(),3);await wait(d);}}
      L.push("returns "+dp[3]+(pick==="swap"?"  (1+1+1, 1+2, 2+1)":""));lg.textContent=L.join("\n");return dp[3];}
    return {check:async function(){var r=await show();if(r===2){tl.mark(function(v){return v==="ok"?"good":null;});return {ok:true};}
        tl.mark(function(v){return v===pick?"bad":null;});
        return {ok:false,why:pick==="swap"?"That returns 3: it counts 1 + 2 and 2 + 1 as different. Put the coin loop outside so each combination is built in one order.":"`=` throws away the ways found with earlier coins. Each pass must **add** to what's there."};},
      retry:function(){tl.mark(function(){return null;});lg.textContent="";draw([1,0,0,0]);},reset:function(){tl.set([]);tl.mark(function(){return null;});lg.textContent="";draw([1,0,0,0]);},
      solve:function(){tl.set(["ok"]);},wrong:function(){tl.set(["swap"]);},reveal:async function(){tl.set(["ok"]);await show();}};
  }});

/* ---------- 10. boss: type 62 cold ---------- */
scenes.push(PYCODE.scene({id:"type62",phase:"boss",peek:false,
  say:"Final boss: Unique Paths from a blank page. One row of 1s, then add the left neighbor into each cell, once per remaining row.",
  prompt:"Write `uniquePaths(m, n)`, then press **Check** to run 4 tests.",
  explain:"LeetCode 62, typed cold. Last screen: what each 2-D table's cells mean.",
  more:"`math.comb(m + n - 2, m - 1)` is the one-line formula. The DP version survives obstacles (LeetCode 63); the formula doesn't.",
  lc:"62 · Unique Paths",task:"A robot on an `m × n` grid moves only right or down from the top-left to the bottom-right. Count the routes.",
  example:"<code>3, 7</code> → <code>28</code>",
  fn:"uniquePaths",starter:"def uniquePaths(m, n):\n    ",
  solution:"def uniquePaths(m, n):\n    row = [1] * n\n    for _ in range(m - 1):\n        for c in range(1, n):\n            row[c] += row[c - 1]\n    return row[-1]",
  wrongCode:"def uniquePaths(m, n):\n    return m * n - 1",
  tests:[{args:[3,7],want:28},{args:[3,2],want:3},{args:[1,1],want:1},{args:[3,3],want:6}]}));

/* ---------- 11. recap ---------- */
scenes.push({id:"recap",phase:"recap",kind:"check",
  say:"Every table today had one cell per pair of choices. What changed was the rule for filling a cell.",
  prompt:"Tap a problem, then its cell rule.",
  explain:"Paths add top and left, LCS takes the diagonal on a match, Coin Change II adds `a − coin` with coins outside, Target Sum spreads counts to ±x, and Edit Distance takes 1 + the best of three neighbors. Next lesson: greedy.",
  more:"After your first pass, try the Hard ones: 309 Buy/Sell with Cooldown (states per day), 97 Interleaving String, 115 Distinct Subsequences, 329 Longest Increasing Path (memo DFS), 312 Burst Balloons (last balloon popped) and 10 Regular Expression Matching.",
  mount:function(stage,api){
    var probs=[["62 Unique Paths","tl"],["1143 LCS","diag"],["518 Coin Change II","coin"],["494 Target Sum","pm"],["72 Edit Distance","three"]];
    var items=[{label:"top + left",value:"tl"},{label:"↖ + 1 on match, else max(↑, ←)",value:"diag"},{label:"coins outside, += ways[a − c]",value:"coin"},{label:"dict of totals, spread ± x",value:"pm"},{label:"1 + min of three neighbors",value:"three"}];
    var WHY={tl:"counts routes from above and from the left",diag:"grows a shared subsequence on matching letters",coin:"counts combinations, so coins go in the outer loop",pm:"tracks how many sign choices reach each total",three:"picks the cheapest of insert, delete or replace"};
    return T.recap(stage,api,probs,items,WHY);
  }});

window.LESSON={id:"dp-2d",title:"2-D DP: Fill the Grid",emoji:"🏙️",minutes:12,
  goal:"Fill a table cell by cell: route counts, common subsequences, coin combinations, sign choices and edit distance.",
  review_next:["Unique Paths (LC 62)","Longest Common Subsequence (LC 1143)","Coin Change II (LC 518)"],
  scenes:scenes};
})();
