/* @uses tree-kit.js */
/* Lesson 17: Math & Geometry. World: a pixel editor; matrices are pictures, numbers are digit strips. */
(function(){
var K=LAB.kit, el=K.el, svg=K.svg, wait=K.wait, T=TREE;
var scenes=[];
document.head.appendChild(el("style",{text:
".mg-g{display:grid;gap:4px;justify-content:center;margin:8px 0}"+
".mg-g b{width:40px;height:40px;border-radius:9px;display:flex;align-items:center;justify-content:center;font:900 14px ui-monospace,Menlo,monospace;background:#fff;border:2px solid #dfe2ea;color:#23252b;cursor:pointer;transition:background .15s}"+
".mg-g b.px{font-size:26px}.mg-g b.f{background:#e8efff;border-color:#9db6ff}.mg-g b.n{background:#fff3c4;border-color:#ffb800}.mg-g b.s{background:#e2f7ea;border-color:#22b866}.mg-g b.x{background:#ffe3e3;border-color:#ff6b6b}.mg-g b.z{background:#f6f7fb;color:#b4b9c8}"+
".mg-log{font:700 13px/1.5 ui-monospace,Menlo,monospace;background:#fff;border:2px solid #dfe2ea;border-radius:10px;padding:6px 10px;min-height:44px;margin-top:8px;white-space:pre-wrap}"}));
var PX=["🟥","🟨","🟦","🟩","⬜","🟪","🟧","⬛","🟫"];
function grid(M,o){o=o||{};var C=M[0].length,w=el("div",{cls:"mg-g","data-visual":"pixels",style:{gridTemplateColumns:"repeat("+C+",40px)"}});
  M.forEach(function(row,r){row.forEach(function(v,c){w.appendChild(el("b",{cls:(typeof v==="string"?"px ":"")+(o.cls?o.cls(r,c):""),text:String(v),onclick:function(){if(o.tap)o.tap(r,c);}}));});});return w;}
function pickScene(stage,api,opts,ans,draw,why){var pick=null;draw(false);
  var tl=K.tiles({items:opts,onChange:function(x){pick=x.length?x[0]:null;api.ready(pick!=null);}});stage.appendChild(tl.el);
  return {check:function(){draw(true,pick);if(pick===ans){tl.mark(function(v){return v===ans?"good":null;});return {ok:true};}tl.mark(function(v){return v===pick?"bad":null;});return {ok:false,why:why(pick)};},
    retry:function(){draw(false);tl.mark(function(){return null;});},reset:function(){draw(false);tl.set([]);tl.mark(function(){return null;});},
    solve:function(){tl.set([ans]);},wrong:function(){tl.set([opts.filter(function(o){return o.value!==ans;})[0].value]);},reveal:async function(){tl.set([ans]);draw(true,ans);}};}
function pic(){return [[PX[0],PX[1],PX[2]],[PX[3],PX[4],PX[5]],[PX[6],PX[7],PX[8]]];}
function rot(M){var n=M.length;return M.map(function(_,r){return M.map(function(__,c){return M[n-1-c][r];});});}

/* ---------- 1. hook: where does the corner go ---------- */
scenes.push({id:"hook",phase:"hook",kind:"check",
  say:"Welcome to the pixel editor! A picture is just a grid of numbers, and the **rotate** button turns it 90° clockwise.",
  prompt:"After one turn, where does the red top-left pixel end up? Pick one, then **Check**.",
  explain:"Top-right. Turning clockwise sends the top row to the right column, and the left column to the top row. Doing it in place is LeetCode 48, Rotate Image.",
  more:"In numbers: the pixel at row r, column c moves to row c, column n − 1 − r.",
  mount:function(stage,api){var box=el("div");stage.appendChild(box);
    return pickScene(stage,api,[{label:"bottom-left",value:"bl"},{label:"top-right",value:"tr"},{label:"bottom-right",value:"br"}],"tr",function(show){box.innerHTML="";box.appendChild(grid(show?rot(pic()):pic(),{cls:function(r,c){return show&&r===0&&c===2?"s":"";}}));},
      function(p){return p==="bl"?"That's a counterclockwise turn. Clockwise moves the top-left corner to the top-right.":"Bottom-right would be a half turn. One clockwise quarter turn lands it at top-right.";});}});

/* ---------- 2. explore: transpose + reverse ---------- */
scenes.push({id:"rotate",phase:"explore",kind:"auto",
  say:"Rotating in place takes two easy moves. First **transpose**: swap each pixel with its mirror across the diagonal. Then **reverse** each row.",
  prompt:"Tap the mirror of each yellow pixel. Then tap each yellow row's other end to flip it.",
  explain:"Transpose plus reverse rows is a clockwise turn, with O(1) extra space. Each pixel moves twice, so it's O(n²) total.",
  more:"Reverse the rows **first**, then transpose, and you get a counterclockwise turn instead.",
  mount:function(stage,api){
    var M,step,box=el("div"),nt=T.note();stage.appendChild(box);stage.appendChild(nt);
    var PAIRS=[[0,1],[0,2],[1,2]];
    function draw(){box.innerHTML="";var p=PAIRS[step],rr=step-3;
      box.appendChild(grid(M,{tap:tap,cls:function(r,c){if(step<3)return r===p[0]&&c===p[1]?"n":r===c?"z":"";if(step<6)return r===rr&&c===0?"n":r===rr?"f":r<rr?"s":"";return "s";}}));
      nt.textContent=step<3?"transpose: swap ("+p[0]+", "+p[1]+") with its mirror":step<6?"reverse row "+rr:"rotated 90° clockwise";}
    function init(){M=pic();step=0;draw();}
    init();
    function tap(r,c){if(step>=6)return;
      if(step<3){var p=PAIRS[step];if(r!==p[1]||c!==p[0]){api.miss("The mirror of ("+p[0]+", "+p[1]+") swaps row and column: ("+p[1]+", "+p[0]+").");return;}var t=M[p[0]][p[1]];M[p[0]][p[1]]=M[p[1]][p[0]];M[p[1]][p[0]]=t;}
      else{var rr=step-3;if(r!==rr||c!==2){api.miss("Flip row "+rr+": swap its first pixel with its last, the one at column 2.");return;}M[rr].reverse();}
      step++;K.beep("step");draw();if(step>=6)api.done(true);}
    async function auto(d){init();while(step<6){await wait(d);if(step<3)tap(PAIRS[step][1],PAIRS[step][0]);else tap(step-3,2);}}
    return {reset:init,solve:function(){return auto(0);},reveal:function(){return auto(380);},wrong:function(){init();tap(0,1);}};
  }});

/* ---------- 3. name: holes in rotate ---------- */
scenes.push({id:"code",phase:"name",kind:"check",
  say:"Here's Rotate Image in place, with the grid called `M` for short. The inner loop only visits pixels **above** the diagonal, so each pair swaps once.",
  prompt:"Fill each **?**, then **Check** on a 3 × 3 picture numbered 1 to 9.",
  explain:"Start the inner loop at `i + 1`, swap with `M[j][i], M[i][j]`, then `reverse()` each row. Starting at 0 swaps every pair twice, which undoes the transpose.",
  more:"`matrix[:] = [list(r) for r in zip(*matrix[::-1])]` does it in one line, but it builds a new grid behind the scenes.",
  mount:function(stage,api){
    var HO=["a","b","c"],fill={a:null,b:null,c:null},cur="a",out=el("div",{cls:"mg-log",text:"want [[7,4,1], [8,5,2], [9,6,3]]"});
    var BL=["i + 1","0","M[j][i], M[i][j]","M[i][j], M[j][i]","reverse","sort"].map(function(x){return {label:x,value:x};});
    var cv=K.code(["def rotate(M):","  n = len(M)","  for i in range(n):","    for j in range({{a}}, n):","      M[i][j], M[j][i] = {{b}}","  for row in M:","    row.{{c}}()"],{onHole:function(h){cur=h;paint();}});
    cv.el.style.fontSize="12px";
    var tl=K.tiles({items:BL,onChange:function(x){if(!x.length)return;fill[cur]=x[0];var nx=HO.filter(function(h){return !fill[h];})[0];if(nx)cur=nx;tl.set([]);paint();K.beep("tap");}});
    stage.appendChild(cv.el);stage.appendChild(tl.el);stage.appendChild(out);
    function paint(){HO.forEach(function(h){var e=cv.hole(h);e.textContent=fill[h]||"?";e.className="k-hole"+(fill[h]?" full":"")+(cur===h?" sel":"");});api.ready(!!(fill.a&&fill.b&&fill.c));}
    paint();
    var OK={a:["i + 1","0"],b:["M[j][i], M[i][j]","M[i][j], M[j][i]"],c:["reverse","sort"]};
    function run(){var M=[[1,2,3],[4,5,6],[7,8,9]],n=3;for(var i=0;i<n;i++)for(var j=fill.a==="0"?0:i+1;j<n;j++){if(fill.b==="M[j][i], M[i][j]"){var t=M[i][j];M[i][j]=M[j][i];M[j][i]=t;}}
      M.forEach(function(r){if(fill.c==="reverse")r.reverse();else r.sort(function(a,b){return a-b;});});return M;}
    async function check(){await wait(LAB.fast?0:250);
      if(HO.some(function(h){return OK[h].indexOf(fill[h])<0;})){out.textContent="💥 SyntaxError: a piece doesn't fit its slot";return {ok:false,why:"`range` needs a start, the swap needs two values, and the row needs a list method."};}
      var r=run();out.textContent="rotate → "+JSON.stringify(r).replace(/\],\[/g,"], [");
      if(fill.a==="i + 1"&&fill.b===OK.b[0]&&fill.c==="reverse")return {ok:true};
      if(fill.b!==OK.b[0])return {ok:false,why:"Writing back the same two values in the same order swaps nothing. Flip them: `M[j][i], M[i][j]`."};
      if(fill.a!=="i + 1")return {ok:false,why:"Starting at 0 visits every pair twice: once from each side. The second swap undoes the first. Start at `i + 1`."};
      return {ok:false,why:"`sort` orders the numbers instead of mirroring the row. Use `reverse`."};}
    return {check:check,retry:function(){paint();},reset:function(){fill={a:null,b:null,c:null};cur="a";out.textContent="want [[7,4,1], [8,5,2], [9,6,3]]";paint();},
      solve:function(){fill={a:"i + 1",b:OK.b[0],c:"reverse"};paint();},wrong:function(){fill={a:"0",b:OK.b[0],c:"reverse"};paint();},
      reveal:async function(){fill={a:"i + 1",b:OK.b[0],c:"reverse"};paint();await check();}};
  }});

/* ---------- 4. practice: spiral (54) ---------- */
var SP=[[1,2,3,4],[5,6,7,8],[9,10,11,12]];
function spiral(M){var o=[],t=0,b=M.length-1,l=0,r=M[0].length-1;
  while(t<=b&&l<=r){for(var c=l;c<=r;c++)o.push([t,c]);t++;for(var q=t;q<=b;q++)o.push([q,r]);r--;
    if(t<=b){for(c=r;c>=l;c--)o.push([b,c]);b--;}if(l<=r){for(q=b;q>=t;q--)o.push([q,l]);l++;}}return o;}
scenes.push({id:"spiral",phase:"practice",kind:"auto",
  say:"LeetCode 54, Spiral Matrix: read the picture clockwise from the outside in. Keep four walls: top, bottom, left and right.",
  prompt:"Tap the pixels in spiral order. After each side, that wall moves in by one.",
  explain:"1, 2, 3, 4, 8, 12, 11, 10, 9, 5, 6, 7. Right along the top, down the right, left along the bottom, up the left, then squeeze the walls and repeat.",
  more:"The bottom and left sides need a check that the walls haven't crossed. Without it, a single leftover row gets read twice. That's the boss.",
  mount:function(stage,api){
    var ORD=spiral(SP),i,box=el("div"),nt=T.note();stage.appendChild(box);stage.appendChild(nt);
    function draw(){box.innerHTML="";var seen={};ORD.slice(0,i).forEach(function(p){seen[p]=1;});
      box.appendChild(grid(SP,{tap:tap,cls:function(r,c){return seen[[r,c]]?"s":"";}}));
      nt.textContent=i<ORD.length?"read so far: "+(ORD.slice(0,i).map(function(p){return SP[p[0]][p[1]];}).join(", ")||"nothing yet"):"spiral: "+ORD.map(function(p){return SP[p[0]][p[1]];}).join(", ");}
    function init(){i=0;draw();}
    init();
    function tap(r,c){if(i>=ORD.length)return;var p=ORD[i];if(r!==p[0]||c!==p[1]){api.miss(i===0?"Start at the top-left corner.":"Keep going the same way until you hit a wall or a pixel you've already read, then turn right.");return;}
      i++;K.beep("tap");draw();if(i>=ORD.length)api.done(true);}
    async function auto(d){init();while(i<ORD.length){await wait(d);tap(ORD[i][0],ORD[i][1]);}}
    return {reset:init,solve:function(){return auto(0);},reveal:function(){return auto(220);},wrong:function(){init();tap(1,1);}};
  }});

/* ---------- 5. practice: set zeroes (73) ---------- */
scenes.push({id:"zeroes",phase:"practice",kind:"check",
  say:"LeetCode 73, Set Matrix Zeroes: any 0 pixel wipes its whole row and column. The catch: if you wipe while you scan, new zeros wipe even more.",
  prompt:"With the one 0 in the middle, how many pixels end up 0? Pick one, then **Check**.",
  explain:"5: the middle row and middle column. Scan first and remember which rows and columns had a 0, then wipe. For O(1) space, store those marks in the first row and column.",
  more:"Wiping while you scan would hit (1, 2), see its new 0 and wipe column 2 too, and soon the whole picture is black.",
  mount:function(stage,api){var box=el("div");stage.appendChild(box);var Z=[[1,2,3],[4,0,6],[7,8,9]];
    return pickScene(stage,api,[{label:"3",value:3},{label:"5",value:5},{label:"9",value:9}],5,function(show){box.innerHTML="";box.appendChild(grid(Z.map(function(row,r){return row.map(function(v,c){return show&&(r===1||c===1)?0:v;});}),{cls:function(r,c){return r===1&&c===1?"x":show&&(r===1||c===1)?"z":"";}}));},
      function(p){return p===3?"The row and the column both get wiped: 3 + 3, sharing the middle pixel, is 5.":"Only the original 0 counts. Wiping while scanning spreads zeros that were never there.";});}});

/* ---------- 6. practice: happy number (202) ---------- */
scenes.push({id:"happy",phase:"practice",kind:"auto",
  say:"LeetCode 202, Happy Number: replace a number with the sum of the squares of its digits, again and again. It's happy if it reaches 1.",
  prompt:"Starting from 19, tap the next number each time.",
  explain:"19 → 82 → 68 → 100 → 1, so 19 is happy. Unhappy numbers loop forever, so keep a set of numbers seen and stop on a repeat.",
  more:"2 isn't happy: it falls into the loop 4, 16, 37, 58, 89, 145, 42, 20, 4. Fast and slow pointers find the loop with O(1) space.",
  mount:function(stage,api){
    var CH=[[19,[82,10,100]],[82,[68,10,64]],[68,[100,14,48]],[100,[1,100,10]]],i,path,box=el("div",{cls:"mg-log"}),acts=el("div",{cls:"tk-acts"});stage.appendChild(box);stage.appendChild(acts);
    function sq(n){return String(n).split("").reduce(function(a,d){return a+d*d;},0);}
    function draw(){box.textContent=path.join(" → ")+(i<CH.length?" → ?":"   happy!");acts.innerHTML="";if(i>=CH.length)return;
      var n=CH[i][0];acts.appendChild(el("div",{cls:"tk-note",text:String(n).split("").map(function(d){return d+"²";}).join(" + ")+" = ?"}));
      CH[i][1].slice().sort(function(a,b){return a-b;}).forEach(function(v){acts.appendChild(el("button",{cls:"k-btn",text:String(v),onclick:function(){tap(v);}}));});}
    function init(){i=0;path=[19];draw();}
    init();
    function tap(v){if(i>=CH.length)return;var w=sq(CH[i][0]);if(v!==w){api.miss(String(CH[i][0]).split("").map(function(d){return d+"² = "+d*d;}).join(", ")+". Add those up.");return;}
      path.push(v);i++;K.beep("step");draw();if(i>=CH.length)api.done(true);}
    async function auto(d){init();while(i<CH.length){await wait(d);tap(sq(CH[i][0]));}}
    return {reset:init,solve:function(){return auto(0);},reveal:function(){return auto(450);},wrong:function(){init();tap(10);}};
  }});

/* ---------- 7. practice: plus one (66) ---------- */
scenes.push({id:"plus",phase:"practice",kind:"check",
  say:"LeetCode 66, Plus One: a number is stored one digit per slot, like `[9, 9]` for 99. Add one, carrying from the right.",
  prompt:"What does `[9, 9]` become? Pick one, then **Check**.",
  explain:"`[1, 0, 0]`. Walk from the right: a 9 becomes 0 and passes the carry left; any other digit just goes up by 1 and you're done. If every digit was 9, put a 1 in front.",
  more:"Most inputs stop at the very first digit, so the average case is O(1). Only all-9s touches every slot.",
  mount:function(stage,api){var box=el("div"),lg=el("div",{cls:"mg-log",text:"[9, 9] + 1"});stage.appendChild(box);stage.appendChild(lg);
    return pickScene(stage,api,[{label:"[9, 10]",value:"a"},{label:"[1, 0, 0]",value:"b"},{label:"[10, 0]",value:"c"}],"b",function(show){box.innerHTML="";box.appendChild(grid([show?[1,0,0]:[9,9]],{cls:function(r,c){return show?(c===0?"n":"s"):"f";}}));lg.textContent=show?"slot 1: 9 + 1 → 0, carry\nslot 0: 9 + 1 → 0, carry\nleft over carry → put 1 in front: [1, 0, 0]":"[9, 9] + 1";},
      function(p){return "Each slot holds one digit, 0 to 9. A 10 becomes 0 and carries 1 to the left, all the way out to a new front slot.";});}});

/* ---------- 8. practice: pow (50) ---------- */
scenes.push({id:"pow",phase:"practice",kind:"check",
  say:"LeetCode 50, Pow(x, n): multiplying x by itself n times is slow for big n. Instead, square: x, x², x⁴, x⁸ and so on.",
  prompt:"How many multiplications does squaring need for x¹⁶? Pick one, then **Check**.",
  explain:"4: x·x = x², x²·x² = x⁴, then x⁸, then x¹⁶. Halving n each time makes it O(log n). For odd n, multiply one extra x into the answer.",
  more:"For negative n, compute x to the positive n and return 1 divided by it.",
  mount:function(stage,api){var box=el("div"),lg=el("div",{cls:"mg-log",text:"x¹⁶ = ?"});stage.appendChild(box);stage.appendChild(lg);
    return pickScene(stage,api,[{label:"4",value:4},{label:"8",value:8},{label:"15",value:15}],4,function(show){box.innerHTML="";
      var r=svg("svg",{viewBox:"0 0 300 70",width:"100%","data-visual":"powers",style:"display:block;max-width:320px;margin:0 auto"});
      ["x","x²","x⁴","x⁸","x¹⁶"].forEach(function(t,k){var cx=30+k*60,on=show||k===0;r.appendChild(svg("circle",{cx:cx,cy:30,r:20,fill:on?"#e2f7ea":"#f6f7fb",stroke:on?"#22b866":"#dfe2ea","stroke-width":2}));
        r.appendChild(svg("text",{x:cx,y:36,"text-anchor":"middle","font-size":15,"font-weight":900,fill:on?"#23252b":"#b4b9c8",text:t}));
        if(k)r.appendChild(svg("text",{x:cx-30,y:62,"text-anchor":"middle","font-size":10,"font-weight":800,fill:show?"#ff8a00":"#c4c9d6",text:show?"×"+k:"×?"}));});box.appendChild(r);lg.textContent=show?"x · x     = x²\nx² · x²   = x⁴\nx⁴ · x⁴   = x⁸\nx⁸ · x⁸   = x¹⁶   (4 multiplications)":"x¹⁶ = ?";},
      function(p){return p===15?"15 is the slow way, one x at a time. Squaring doubles the power with each multiplication.":"Each squaring doubles the power: 2, 4, 8, 16. That's 4 steps, not 8.";});}});

/* ---------- 9. make: type 54 ---------- */
scenes.push(PYCODE.scene({id:"type54",phase:"make",
  say:"Your turn to type Spiral Matrix. Keep four walls and move one in after each side. Check the walls haven't crossed before the bottom and left sides.",
  prompt:"Write `spiralOrder(matrix)`, then press **Check** to run 4 tests.",
  explain:"LeetCode 54, written by you. Next, the boss: what happens when those wall checks go missing.",
  more:"There's also a direction-turning version: walk forward, and turn right whenever you'd leave the grid or hit a visited cell.",
  lc:"54 · Spiral Matrix",task:"Return all elements of `matrix` in clockwise spiral order, starting from the top-left.",
  example:"<code>[[1,2,3],[4,5,6],[7,8,9]]</code> → <code>[1,2,3,6,9,8,7,4,5]</code>",
  fn:"spiralOrder",starter:"def spiralOrder(matrix):\n    ",
  solution:"def spiralOrder(matrix):\n    out = []\n    top, bottom = 0, len(matrix) - 1\n    left, right = 0, len(matrix[0]) - 1\n    while top <= bottom and left <= right:\n        for c in range(left, right + 1):\n            out.append(matrix[top][c])\n        top += 1\n        for r in range(top, bottom + 1):\n            out.append(matrix[r][right])\n        right -= 1\n        if top <= bottom:\n            for c in range(right, left - 1, -1):\n                out.append(matrix[bottom][c])\n            bottom -= 1\n        if left <= right:\n            for r in range(bottom, top - 1, -1):\n                out.append(matrix[r][left])\n            left += 1\n    return out",
  wrongCode:"def spiralOrder(matrix):\n    return [x for row in matrix for x in row]",
  tests:[{args:[[[1,2,3],[4,5,6],[7,8,9]]],want:[1,2,3,6,9,8,7,4,5]},{args:[[[1,2,3,4],[5,6,7,8],[9,10,11,12]]],want:[1,2,3,4,8,12,11,10,9,5,6,7]},{args:[[[1,2,3]]],want:[1,2,3]},{args:[[[1],[2],[3]]],want:[1,2,3]}]}));

/* ---------- 10. boss: missing wall checks ---------- */
scenes.push({id:"trap",phase:"boss",kind:"check",
  say:"Boss time. Three classmates ran their spirals on a one-row picture: `[[1, 2, 3]]`. The answer is just `[1, 2, 3]`.",
  prompt:"Pick the version that returns `[1, 2, 3]`, then **Check** to run it.",
  explain:"After reading the top row, `top` passes `bottom`. Without the `if top <= bottom` check, the bottom side reads that same row backward. Square tests never catch it.",
  more:"A one-column picture breaks the other check: without `if left <= right`, the up side rereads the column.",
  mount:function(stage,api){
    var pick=null,lg=el("div",{cls:"mg-log"}),box=el("div");stage.appendChild(box);
    box.appendChild(grid([[1,2,3]]));
    var tl=K.tiles({items:[{label:"no wall checks",value:"none"},{label:"while top < bottom and left < right",value:"strict"},{label:"if top <= bottom / if left <= right",value:"ok"}],onChange:function(x){pick=x[0]||null;api.ready(!!pick);}});
    stage.appendChild(tl.el);stage.appendChild(lg);
    async function show(){var d=LAB.fast?0:380,L=[],o=[];
      if(pick==="strict"){L.push("while 0 < 0 → false, loop never runs");lg.textContent=L.join("\n");await wait(d);}
      else{L.push("right along top: 1, 2, 3   → top = 1");o.push(1,2,3);lg.textContent=L.join("\n");await wait(d);
        L.push("down the right: nothing left   → right = 1");lg.textContent=L.join("\n");await wait(d);
        if(pick==="none"){L.push("left along bottom (row 0): 2, 1   → bottom = -1");o.push(2,1);}else L.push("top 1 > bottom 0: skip the bottom side");
        lg.textContent=L.join("\n");await wait(d);}
      var s="["+o.join(", ")+"]";L.push("returns "+s);lg.textContent=L.join("\n");return s;}
    return {check:async function(){var r=await show();if(r==="[1, 2, 3]"){tl.mark(function(v){return v==="ok"?"good":null;});return {ok:true};}
        tl.mark(function(v){return v===pick?"bad":null;});
        return {ok:false,why:pick==="none"?"The bottom side reread row 0 backward, adding 2 and 1 again. Check `top <= bottom` before it.":"With one row, top and bottom start equal, so `<` skips the only row. The loop needs `<=`; the checks go inside."};},
      retry:function(){tl.mark(function(){return null;});lg.textContent="";},reset:function(){tl.set([]);tl.mark(function(){return null;});lg.textContent="";},
      solve:function(){tl.set(["ok"]);},wrong:function(){tl.set(["none"]);},reveal:async function(){tl.set(["ok"]);await show();}};
  }});

/* ---------- 11. boss: type 48 cold ---------- */
scenes.push(PYCODE.scene({id:"type48",phase:"boss",peek:false,
  say:"Final boss: Rotate Image from a blank page. Transpose above the diagonal, then reverse each row, all in place.",
  prompt:"Write `rotate(matrix)` so it changes `matrix` in place, then press **Check** to run 4 tests.",
  explain:"LeetCode 48, typed cold. Last screen: the trick behind each pixel problem.",
  more:"The four-way swap version rotates one ring at a time, moving four pixels per step. Same O(n²), fewer passes.",
  lc:"48 · Rotate Image",task:"Rotate the n × n `matrix` 90° clockwise in place. Don't return anything; the tests read `matrix` afterward.",
  example:"<code>[[1,2],[3,4]]</code> → <code>[[3,1],[4,2]]</code>",
  fn:"run",call:"rotate",hidden:"\ndef run(matrix):\n    rotate(matrix)\n    return matrix\n",starter:"def rotate(matrix):\n    ",
  solution:"def rotate(matrix):\n    n = len(matrix)\n    for i in range(n):\n        for j in range(i + 1, n):\n            matrix[i][j], matrix[j][i] = matrix[j][i], matrix[i][j]\n    for row in matrix:\n        row.reverse()",
  wrongCode:"def rotate(matrix):\n    n = len(matrix)\n    for i in range(n):\n        for j in range(n):\n            matrix[i][j], matrix[j][i] = matrix[j][i], matrix[i][j]\n    for row in matrix:\n        row.reverse()",
  tests:[{args:[[[1,2],[3,4]]],want:[[3,1],[4,2]]},{args:[[[1,2,3],[4,5,6],[7,8,9]]],want:[[7,4,1],[8,5,2],[9,6,3]]},{args:[[[1]]],want:[[1]]},{args:[[[5,1,9,11],[2,4,8,10],[13,3,6,7],[15,14,12,16]]],want:[[15,13,2,5],[14,3,4,1],[12,6,8,9],[16,7,10,11]]}]}));

/* ---------- 12. recap ---------- */
scenes.push({id:"recap",phase:"recap",kind:"check",
  say:"Today's problems each had one trick that turned fiddly index work into something simple.",
  prompt:"Tap a problem, then its trick.",
  explain:"Rotate is transpose then reverse, Spiral keeps four walls, Set Zeroes marks before wiping, Happy Number watches for a repeat, and Pow squares to halve n. Next lesson: bit manipulation.",
  more:"After your first pass, try 43 Multiply Strings (grade-school multiplication, digit by digit) and 2013 Detect Squares (count points by coordinates).",
  mount:function(stage,api){
    var probs=[["48 Rotate Image","rot"],["54 Spiral Matrix","walls"],["73 Set Matrix Zeroes","mark"],["202 Happy Number","cycle"],["50 Pow(x, n)","sq"]];
    var items=[{label:"transpose, then reverse rows",value:"rot"},{label:"four walls moving in",value:"walls"},{label:"mark first, wipe after",value:"mark"},{label:"set of seen numbers",value:"cycle"},{label:"square and halve n",value:"sq"}];
    var WHY={rot:"two easy in-place passes make a turn",walls:"each side read moves one wall in",mark:"wiping while scanning spreads fake zeros",cycle:"unhappy numbers loop forever",sq:"O(log n) multiplications"};
    return T.recap(stage,api,probs,items,WHY);
  }});

window.LESSON={id:"math-geometry",title:"Math & Geometry: The Pixel Editor",emoji:"🖼️",minutes:12,
  goal:"Turn, spiral and wipe pixel grids in place, then loop digits and square your way to big powers.",
  review_next:["Rotate Image (LC 48)","Spiral Matrix (LC 54)","Set Matrix Zeroes (LC 73)"],
  scenes:scenes};
})();
