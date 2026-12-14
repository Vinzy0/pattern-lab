/* @uses tree-kit.js */
/* Lesson 7A: Trees, part A. Recursion (DFS). World: an org chart where every node asks its kids and combines their answers. */
(function(){
var K=LAB.kit, el=K.el, wait=K.wait, T=TREE;
var scenes=[];
var DEEP=[1,2,3,4,5,null,6,null,null,7];

/* ---------- 1. hook ---------- */
scenes.push({id:"hook",phase:"hook",kind:"check",
  say:"Welcome to the org chart! Every box is a person, and lines go down to the people they manage. This is LeetCode 104, Maximum Depth of Binary Tree.",
  prompt:"Count the boxes on the longest line from the top person down. How deep is this tree?",
  explain:"4: 1, 2, 5, 7. Easy by eye, but code can't see the whole chart. It can only ask one person at a time.",
  more:"Depth counts the boxes on the path, not the lines between them. LeetCode 104 counts boxes, so a single person has depth 1.",
  mount:function(stage,api){
    var t=T.mk(DEEP),v=T.view(t),pick=null;stage.appendChild(v.el);v.draw({});
    var tl=K.tiles({items:[{label:"3",value:3},{label:"4",value:4},{label:"5",value:5}],onChange:function(x){pick=x.length?x[0]:null;api.ready(pick!==null);}});
    stage.appendChild(tl.el);
    function path(){var e={},m={};[0,1,4,6].forEach(function(id){m[id]="#22b866";});[1,4,6].forEach(function(id){e[id]="#22b866";});v.draw({mark:m,edge:e});}
    return {check:function(){path();if(pick===4){tl.mark(function(x){return x===4?"good":null;});return {ok:true};}tl.mark(function(x){return x===pick?"bad":null;});
        return {ok:false,why:pick===3?"Follow 1, 2, 5, 7 to the bottom. That's 4 boxes.":"Count the boxes, not the lines plus one. 1, 2, 5, 7 is 4 boxes."};},
      retry:function(){tl.mark(function(){return null;});v.draw({});},reset:function(){tl.set([]);tl.mark(function(){return null;});v.draw({});},
      solve:function(){tl.set([4]);},wrong:function(){tl.set([3]);},reveal:async function(){tl.set([4]);path();}};
  }});

/* ---------- 2. explore: ask your kids, bottom-up ---------- */
scenes.push({id:"ask",phase:"explore",kind:"auto",
  say:"Here's how code does it: each person asks their two direct reports \"how deep is your part?\" and answers 1 + the bigger reply. Nobody needs to see the whole chart.",
  prompt:"Tap people to give their answer. Someone can only answer once their reports have.",
  explain:"The answers bubble up from the bottom, and the top person says 4. Each person did one tiny job: 1 + max(left, right).",
  more:"Code reaches the bottom first by asking downward, then the answers come back up. That's depth-first search, DFS, done with recursion.",
  mount:function(stage,api){
    var t=T.mk(DEEP),v=T.view(t),ans,nt=T.note();stage.appendChild(v.el);stage.appendChild(nt);
    function h(n){return n?ans[n.id]:0;}
    function ready(n){return (!n.l||ans[n.l.id]!=null)&&(!n.r||ans[n.r.id]!=null);}
    function draw(){var m={};t.nodes.forEach(function(n){if(ans[n.id]!=null)m[n.id]="#22b866";});v.draw({badge:ans,mark:m,onTap:tap});
      nt.textContent=ans[0]!=null?"maxDepth = "+ans[0]:"answered: "+Object.keys(ans).length+" of "+t.nodes.length;}
    function init(){ans={};draw();}
    init();
    function tap(id){var n=t.nodes[id];if(ans[id]!=null)return;
      if(!ready(n)){var w=[n.l,n.r].filter(function(c){return c&&ans[c.id]==null;}).map(function(c){return c.v;});api.miss(n.v+" is still waiting on "+w.join(" and ")+". Answer from the bottom up.");return;}
      ans[id]=1+Math.max(h(n.l),h(n.r));K.beep("step");draw();if(id===0)api.done(true);}
    function order(){var o=[];(function w(n){if(!n)return;w(n.l);w(n.r);o.push(n.id);})(t.root);return o;}
    async function auto(d){init();var o=order();for(var i=0;i<o.length;i++){await wait(d);tap(o[i]);}}
    return {reset:init,solve:function(){return auto(0);},reveal:function(){return auto(280);},wrong:function(){init();tap(0);}};
  }});

/* ---------- 3. explore: the base case ---------- */
scenes.push({id:"base",phase:"explore",kind:"check",
  say:"A person with no reports still asks: \"left, how deep are you?\" But there's nobody there, which in Python is `None`. Recursion needs an answer for that, called the base case.",
  prompt:"Pick what `maxDepth(None)` returns, then **Check** to run the whole chart.",
  explain:"0. An empty spot has no boxes, so a leaf answers 1 + max(0, 0) = 1. Every recursion needs a case that answers without asking anyone.",
  more:"With no base case, Python tries `None.left` and stops with an AttributeError. Return 1 instead and every answer is one too big.",
  mount:function(stage,api){
    var t=T.mk(DEEP),v=T.view(t),pick=null,nt=T.note("maxDepth(root) = ?");
    var tl=K.tiles({items:[{label:"return 0",value:"0"},{label:"return 1",value:"1"},{label:"no base case",value:"none"}],onChange:function(x){pick=x[0]||null;api.ready(!!pick);}});
    stage.appendChild(tl.el);stage.appendChild(v.el);stage.appendChild(nt);v.draw({});
    async function run(d){var b={},m={};if(pick==="none"){await wait(d);var leaf=t.nodes.filter(function(n){return !n.l&&!n.r;})[0];m[leaf.id]="#ff5c5c";b[leaf.id]="💥";v.draw({badge:b,mark:m});nt.textContent="AttributeError: 'NoneType' object has no attribute 'left'";return;}
      var base=+pick;(function w(n){if(!n)return base;var r=1+Math.max(w(n.l),w(n.r));b[n.id]=r;return r;})(t.root);
      v.draw({badge:b,mark:{0:pick==="0"?"#22b866":"#ff5c5c"}});nt.textContent="maxDepth(root) = "+b[0]+"   (want 4)";await wait(d);}
    return {check:async function(){await run(LAB.fast?0:300);if(pick==="0"){tl.mark(function(x){return x==="0"?"good":null;});return {ok:true};}
        tl.mark(function(x){return x===pick?"bad":null;});
        return {ok:false,why:pick==="1"?"Then a leaf says 1 + max(1, 1) = 2, and every answer is one too big: 5 instead of 4.":"Without a base case the leaf asks `None.left`, and Python crashes. Something has to answer without asking."};},
      retry:function(){tl.mark(function(){return null;});v.draw({});nt.textContent="maxDepth(root) = ?";},reset:function(){tl.set([]);tl.mark(function(){return null;});v.draw({});nt.textContent="maxDepth(root) = ?";},
      solve:function(){tl.set(["0"]);},wrong:function(){tl.set(["1"]);},reveal:async function(){tl.set(["0"]);await run(300);}};
  }});

/* ---------- 4. name: holes in maxDepth ---------- */
scenes.push({id:"code",phase:"name",kind:"check",
  say:"Base case plus \"ask your kids\" is the whole program. This pattern is called recursive DFS.",
  prompt:"Fill each **?**, then **Check** to run it on the chart.",
  explain:"`not root`, `0`, `1 + max(left, right)`. Every node runs once, so it's O(n) time, and the call stack is as deep as the tree.",
  more:"Almost every Trees A problem is this exact shape. Only the base case and the combine line change.",
  mount:function(stage,api){
    var t=T.mk(DEEP),v=T.view(t,{dy:44}),fill={a:null,b:null,c:null},cur="a",nt=T.note("want 4");
    var BL=["not root","0","1","1 + max(left, right)","left + right","max(left, right)"].map(function(x){return {label:x,value:x};});
    var cv=K.code(["def maxDepth(root):","    if {{a}}:","        return {{b}}","    left = maxDepth(root.left)","    right = maxDepth(root.right)","    return {{c}}"],{onHole:function(h){cur=h;paint();}});
    var tl=K.tiles({items:BL,onChange:function(x){if(!x.length)return;fill[cur]=x[0];var nx=["a","b","c"].filter(function(h){return !fill[h];})[0];if(nx)cur=nx;tl.set([]);paint();K.beep("tap");}});
    stage.appendChild(cv.el);stage.appendChild(tl.el);stage.appendChild(v.el);stage.appendChild(nt);v.draw({});
    function paint(){["a","b","c"].forEach(function(h){var e=cv.hole(h);e.textContent=fill[h]||"?";e.className="k-hole"+(fill[h]?" full":"")+(cur===h?" sel":"");});api.ready(!!(fill.a&&fill.b&&fill.c));}
    paint();
    function run(){var b={};
      if(fill.a!=="not root")return {err:"AttributeError: 'NoneType' object has no attribute 'left'"};
      var base={"0":0,"1":1,"not root":1}[fill.b];if(base==null)return {err:"NameError: name 'left' is not defined"};
      var comb={"1 + max(left, right)":function(l,r){return 1+Math.max(l,r);},"left + right":function(l,r){return l+r;},"max(left, right)":function(l,r){return Math.max(l,r);},"0":function(){return 0;},"1":function(){return 1;},"not root":function(){return 0;}}[fill.c];
      var r=(function w(n){if(!n)return base;var x=comb(w(n.l),w(n.r));b[n.id]=x;return x;})(t.root);return {r:r,b:b};}
    async function check(){var x=run();
      if(x.err){v.draw({mark:{0:"#ff5c5c"}});nt.textContent="💥 "+x.err;return {ok:false,why:fill.a!=="not root"?"The base case must catch an empty spot: `if not root`. Otherwise a leaf calls `None.left`.":"The base case runs before `left` exists. An empty spot just returns 0."};}
      v.draw({badge:x.b,mark:{0:x.r===4?"#22b866":"#ff5c5c"}});nt.textContent="maxDepth(root) = "+x.r+"   (want 4)";await wait(LAB.fast?0:300);
      if(x.r===4)return {ok:true};
      if(fill.b!=="0")return {ok:false,why:"An empty spot holds no boxes, so it returns 0. With 1, every answer is one too big."};
      return {ok:false,why:"Each person counts themselves plus their deeper side: `1 + max(left, right)`."};}
    return {check:check,retry:function(){v.draw({});nt.textContent="want 4";paint();},reset:function(){fill={a:null,b:null,c:null};cur="a";v.draw({});paint();},
      solve:function(){fill={a:"not root",b:"0",c:"1 + max(left, right)"};paint();},wrong:function(){fill={a:"not root",b:"1",c:"1 + max(left, right)"};paint();},
      reveal:async function(){fill={a:"not root",b:"0",c:"1 + max(left, right)"};paint();await check();}};
  }});

/* ---------- 5. practice: invert ---------- */
scenes.push({id:"invert",phase:"practice",kind:"auto",
  say:"LeetCode 226, Invert Binary Tree: make the chart's mirror image. Same recipe, but each person's job is to swap their left and right report.",
  prompt:"Tap every person who has reports to swap them. Each one swaps exactly once.",
  explain:"Mirrored. Swapping at every node, in any order, flips the whole tree. The code is `root.left, root.right = root.right, root.left` plus two recursive calls.",
  more:"Top-down or bottom-up both work here, because each swap only touches one node's own two links.",
  mount:function(stage,api){
    var t,v,done,nt=T.note(),box=el("div");stage.appendChild(box);stage.appendChild(nt);
    function init(){t=T.mk([4,2,7,1,3,6,9]);v=T.view(t);box.innerHTML="";box.appendChild(v.el);done={};draw();}
    function internal(){return t.nodes.filter(function(n){return n.l||n.r;});}
    function draw(){var m={};Object.keys(done).forEach(function(id){m[id]="#22b866";});v.draw({mark:m,onTap:tap});nt.textContent="level order: "+T.level(t).join(", ");}
    init();
    function tap(id){var n=t.nodes[id];if(!n.l&&!n.r){nt.textContent=n.v+" has no reports: nothing to swap";return;}
      if(done[id]){api.miss("You already swapped "+n.v+". Swapping again puts it back.");return;}
      var x=n.l;n.l=n.r;n.r=x;done[id]=1;K.beep("step");draw();if(Object.keys(done).length===internal().length)api.done(true);}
    async function auto(d){init();var ids=internal().map(function(n){return n.id;});for(var i=0;i<ids.length;i++){await wait(d);tap(ids[i]);}}
    return {reset:init,solve:function(){return auto(0);},reveal:function(){return auto(450);},wrong:function(){init();tap(0);tap(0);}};
  }});

/* ---------- 6. practice: balanced ---------- */
scenes.push({id:"balanced",phase:"practice",kind:"check",
  say:"LeetCode 110, Balanced Binary Tree: at every person, the two sides' depths may differ by at most 1. The badges show each person's depth.",
  prompt:"Tap the **lowest** person whose two sides differ by more than 1.",
  explain:"Person 2: depth 2 on the left, 0 on the right. The helper returns -1 from there, and every manager above just passes -1 up, so you never recompute.",
  more:"Returning \"height, or -1 for broken\" from one helper keeps it O(n). Calling a separate height function at every node is O(n²).",
  mount:function(stage,api){
    var t=T.mk([1,2,3,4,null,null,null,5]),v=T.view(t),pick=null,b={};
    t.nodes.forEach(function(n){b[n.id]=T.height(n);});
    stage.appendChild(v.el);var nt=T.note("badge = depth of that part");stage.appendChild(nt);
    function draw(m){var mk={};if(pick!=null)mk[pick]=m||"#ff8a00";v.draw({badge:b,mark:mk,onTap:function(id){pick=id;K.beep("tap");draw();api.ready(true);}});}
    draw();
    function hs(n){return [T.height(n.l),T.height(n.r)];}
    return {check:function(){var n=t.nodes[pick],h=hs(n);if(pick===1){draw("#22b866");return {ok:true};}draw("#ff5c5c");
        if(Math.abs(h[0]-h[1])>1)return {ok:false,why:n.v+" is out of balance too ("+h[0]+" vs "+h[1]+"), but there's a lower one. The bottom-up walk hits that one first."};
        return {ok:false,why:n.v+"'s sides are "+h[0]+" and "+h[1]+", which is fine. Look for a gap bigger than 1."};},
      retry:function(){draw();},reset:function(){pick=null;draw();api.ready(false);},
      solve:function(){pick=1;draw();api.ready(true);},wrong:function(){pick=0;draw();api.ready(true);},reveal:async function(){pick=1;draw("#22b866");}};
  }});

/* ---------- 7. practice: diameter ---------- */
var DIA=[1,2,null,3,4,5,null,null,6,7,null,null,8];
scenes.push({id:"diameter",phase:"practice",kind:"check",
  say:"LeetCode 543, Diameter of Binary Tree: the longest path between any two people, counted in lines. It doesn't have to go through the top.",
  prompt:"Tap the **two people** at the ends of the longest path.",
  explain:"7 to 8, 6 lines, bending at 2. At each person, the longest path bending there is left depth + right depth, and you keep the best one seen.",
  more:"The helper returns depth (for its manager) but records `left + right` on the side. Mixing those two up is the boss trap.",
  mount:function(stage,api){
    var t=T.mk(DIA),v=T.view(t,{dx:38}),P=T.parents(t),picks=[],nt=T.note("tap two people");
    stage.appendChild(v.el);stage.appendChild(nt);
    function up(id){var o=[id];while(P[o[o.length-1]])o.push(P[o[o.length-1]].id);return o;}
    function path(a,b){var A=up(a),B=up(b),i;for(i=0;i<A.length;i++)if(B.indexOf(A[i])>=0)break;return A.slice(0,i+1).concat(B.slice(0,B.indexOf(A[i])).reverse());}
    function draw(col){var m={},e={};picks.forEach(function(id){m[id]=col||"#ff8a00";});
      if(picks.length===2&&col){var p=path(picks[0],picks[1]);p.forEach(function(id,i){if(i&&P[id]&&P[id].id===p[i-1])e[id]=col;if(i&&P[p[i-1]]&&P[p[i-1]].id===id)e[p[i-1]]=col;});}
      v.draw({mark:m,edge:e,onTap:function(id){var k=picks.indexOf(id);if(k>=0)picks.splice(k,1);else{if(picks.length===2)picks.shift();picks.push(id);}K.beep("tap");draw();api.ready(picks.length===2);}});
      nt.textContent=picks.length===2?"path: "+(path(picks[0],picks[1]).length-1)+" lines":"tap two people";}
    draw();
    function idOf(v){return t.nodes.filter(function(n){return n.v===v;})[0].id;}
    function set(a){picks=a.map(idOf);draw();api.ready(picks.length===2);}
    return {check:function(){var L=path(picks[0],picks[1]).length-1;if(L===6){draw("#22b866");return {ok:true};}draw("#ff5c5c");
        return {ok:false,why:"That path is "+L+" lines. There's a longer one, and it bends below the top person."};},
      retry:function(){draw();},reset:function(){picks=[];draw();api.ready(false);},
      solve:function(){set([7,8]);},wrong:function(){set([7,1]);},reveal:async function(){set([7]);await wait(250);set([7,8]);draw("#22b866");}};
  }});

/* ---------- 8. practice: good nodes ---------- */
scenes.push({id:"good",phase:"practice",kind:"auto",
  say:"LeetCode 1448, Count Good Nodes: a person is \"good\" if nobody above them on their path has a bigger number. This time information flows **down**: pass the biggest number so far to your reports.",
  prompt:"Tap every good person.",
  explain:"4 good people: 3, 3, 4 and 5. Each call gets `max_so_far` from above, checks `node.val >= max_so_far`, and passes the new max down.",
  more:"Some problems send answers up (depth, diameter), some send facts down (good nodes, valid BST ranges). Many do both.",
  mount:function(stage,api){
    var t=T.mk([3,1,4,3,null,1,5]),v=T.view(t),P=T.parents(t),got,nt=T.note();stage.appendChild(v.el);stage.appendChild(nt);
    function above(n){var m=-1e9,p=P[n.id];while(p){m=Math.max(m,p.v);p=P[p.id];}return m;}
    var GOOD=t.nodes.filter(function(n){return n.v>=above(n);}).map(function(n){return n.id;});
    function draw(){var m={},b={};Object.keys(got).forEach(function(id){m[id]="#22b866";b[id]="good";});v.draw({mark:m,badge:b,onTap:tap});nt.textContent="good: "+Object.keys(got).length;}
    function init(){got={};draw();}
    init();
    function tap(id){if(got[id])return;var n=t.nodes[id],a=above(n);
      if(GOOD.indexOf(id)<0){api.miss(n.v+" has "+a+" above it on its path, so it isn't good.");return;}
      got[id]=1;K.beep("step");draw();if(Object.keys(got).length===GOOD.length)api.done(true);}
    async function auto(d){init();for(var i=0;i<GOOD.length;i++){await wait(d);tap(GOOD[i]);}}
    return {reset:init,solve:function(){return auto(0);},reveal:function(){return auto(400);},wrong:function(){init();tap(1);}};
  }});

/* ---------- 9 + 10. make: type 104 and 226 ---------- */
scenes.push(PYCODE.scene({id:"type104",phase:"make",
  say:"Your turn to type it. `TreeNode` and `build` are loaded, and the tests describe trees as LeetCode lists, where `None` marks an empty spot.",
  prompt:"Write `maxDepth(root)`: base case, ask both kids, combine. Then press **Check** to run 4 tests.",
  explain:"LeetCode 104, written by you. One more: the mirror.",
  more:"`[3, 9, 20, None, None, 15, 7]` reads level by level: 3 on top, 9 and 20 below it, then 9's two empty spots, then 15 and 7 under 20.",
  lc:"104 · Maximum Depth of Binary Tree",task:"Return how many nodes are on the longest path from the root down to a leaf.",
  example:"<code>[3,9,20,None,None,15,7]</code> → <code>3</code>",
  fn:"run",call:"maxDepth",hidden:TREE.PY+"\ndef run(vals):\n    return maxDepth(build(vals))\n",
  starter:"def maxDepth(root):\n    ",
  solution:"def maxDepth(root):\n    if not root:\n        return 0\n    left = maxDepth(root.left)\n    right = maxDepth(root.right)\n    return 1 + max(left, right)",
  alt:["def maxDepth(root):\n    if not root:\n        return 0\n    return 1 + max(maxDepth(root.left), maxDepth(root.right))"],
  wrongCode:"def maxDepth(root):\n    if not root:\n        return 1\n    left = maxDepth(root.left)\n    right = maxDepth(root.right)\n    return 1 + max(left, right)",
  tests:[{args:[[3,9,20,null,null,15,7]],want:3},{args:[[1,null,2]],want:2},{args:[[]],want:0},{args:[[1]],want:1}]}));
scenes.push(PYCODE.scene({id:"type226",phase:"make",
  say:"Now the mirror. Swap the two kids, then ask each kid to invert itself.",
  prompt:"Write `invertTree(root)` and return the root. Then press **Check** to run 4 tests.",
  explain:"LeetCode 226, written by you. Now the boss: a diameter helper that returns the wrong thing.",
  more:"`a, b = b, a` swaps in one line because Python builds the right side first. The tests turn your tree back into a level-order list.",
  lc:"226 · Invert Binary Tree",task:"Mirror the tree left to right and return its root.",
  example:"<code>[4,2,7,1,3,6,9]</code> → <code>[4,7,2,9,6,3,1]</code>",
  fn:"run",call:"invertTree",hidden:TREE.PY+"\ndef run(vals):\n    return dump(invertTree(build(vals)))\n",
  starter:"def invertTree(root):\n    ",
  solution:"def invertTree(root):\n    if not root:\n        return None\n    root.left, root.right = root.right, root.left\n    invertTree(root.left)\n    invertTree(root.right)\n    return root",
  alt:["def invertTree(root):\n    if not root:\n        return root\n    root.left, root.right = invertTree(root.right), invertTree(root.left)\n    return root"],
  wrongCode:"def invertTree(root):\n    if not root:\n        return None\n    root.left, root.right = root.right, root.left\n    return root",
  tests:[{args:[[4,2,7,1,3,6,9]],want:[4,7,2,9,6,3,1]},{args:[[2,1,3]],want:[2,3,1]},{args:[[]],want:[]},{args:[[1,2]],want:[1,null,2]}]}));

/* ---------- 11. boss: diameter helper returns the wrong thing ---------- */
scenes.push({id:"trap",phase:"boss",kind:"check",
  say:"Boss time. A classmate wrote LeetCode 543 with a helper that records `l + r` on the side. Then they returned `l + r` too, \"since that's what we want\".",
  prompt:"Pick what `dfs` should return, then **Check** to run it on the chart.",
  explain:"`1 + max(l, r)`. The helper's return value is for its manager, who needs a depth. The diameter is only recorded in `best`.",
  more:"Two different numbers live at each node: the depth you hand upward, and the best path that bends here. Write them down separately and this bug can't happen.",
  mount:function(stage,api){
    var t=T.mk(DIA),v=T.view(t,{dx:38,dy:44}),pick=null,nt=T.note("want 6");
    var cv=K.code(["def diameterOfBinaryTree(root):","    best = 0","    def dfs(node):","        nonlocal best","        if not node:","            return 0","        l = dfs(node.left)","        r = dfs(node.right)","        best = max(best, l + r)","        return {{a}}","    dfs(root)","    return best"]);
    cv.el.style.fontSize="12px";
    var OPTS=[{label:"1 + max(l, r)",value:"h"},{label:"l + r",value:"lr"},{label:"max(l, r)",value:"m"}];
    var tl=K.tiles({items:OPTS,onChange:function(x){pick=x[0]||null;var h=cv.hole("a");h.textContent=pick?OPTS.filter(function(o){return o.value===pick;})[0].label:"?";h.className="k-hole"+(pick?" full":"");api.ready(!!pick);}});
    stage.appendChild(cv.el);stage.appendChild(tl.el);stage.appendChild(v.el);stage.appendChild(nt);v.draw({});
    async function run(d){var b={},best=0;(function w(n){if(!n)return 0;var l=w(n.l),r=w(n.r);best=Math.max(best,l+r);var x=pick==="h"?1+Math.max(l,r):pick==="lr"?l+r:Math.max(l,r);b[n.id]=x;return x;})(t.root);
      v.draw({badge:b});await wait(d);nt.textContent="returned best = "+best+"   (want 6)";return best;}
    return {check:async function(){var best=await run(LAB.fast?0:400);if(best===6)return {ok:true};
        return {ok:false,why:"Every leaf returned 0, so every manager saw 0 + 0 and the whole chart reported "+best+". The helper must hand up a **depth**: 1 + the deeper side."};},
      retry:function(){v.draw({});nt.textContent="want 6";},reset:function(){tl.set([]);v.draw({});nt.textContent="want 6";},
      solve:function(){tl.set(["h"]);},wrong:function(){tl.set(["lr"]);},reveal:async function(){tl.set(["h"]);await run(300);}};
  }});

/* ---------- 12. boss: type 100 cold ---------- */
scenes.push(PYCODE.scene({id:"type100",phase:"boss",peek:false,
  say:"Final boss: Same Tree, from a blank page. Walk both charts in lockstep: two empty spots match, one empty spot or different numbers don't, otherwise ask both pairs of kids.",
  prompt:"Write `isSameTree(p, q)`, then press **Check** to run 4 tests.",
  explain:"LeetCode 100, typed cold. LeetCode 572, Subtree of Another Tree, is just this check run at every node of the big tree.",
  more:"Order the base cases carefully: check \"both None\" before \"either None\", or two empty spots will look different.",
  lc:"100 · Same Tree",task:"Return `True` if the two trees have the same shape and the same numbers in the same places.",
  example:"<code>[1,2,3], [1,2,3]</code> → <code>True</code>",
  fn:"run",call:"isSameTree",hidden:TREE.PY+"\ndef run(a, b):\n    return isSameTree(build(a), build(b))\n",
  starter:"def isSameTree(p, q):\n    ",
  solution:"def isSameTree(p, q):\n    if not p and not q:\n        return True\n    if not p or not q or p.val != q.val:\n        return False\n    return isSameTree(p.left, q.left) and isSameTree(p.right, q.right)",
  wrongCode:"def isSameTree(p, q):\n    if not p and not q:\n        return True\n    if not p or not q:\n        return False\n    return isSameTree(p.left, q.left) and isSameTree(p.right, q.right)",
  tests:[{args:[[1,2,3],[1,2,3]],want:true},{args:[[1,2],[1,null,2]],want:false},{args:[[1,2,1],[1,1,2]],want:false},{args:[[],[]],want:true}]}));

/* ---------- 13. recap ---------- */
scenes.push({id:"recap",phase:"recap",kind:"check",
  say:"Seven problems, one shape: a base case, ask the kids, combine. What changes is what you hand up or pass down.",
  prompt:"Tap a problem, then its combine step.",
  explain:"That's recursive DFS. LeetCode 124, Max Path Sum, is the stretch: the 543 idea with numbers, where you drop any side that's negative. Next lesson: trees level by level.",
  more:"124: `gain = node.val + max(l, r, 0)` goes up, and `node.val + max(l, 0) + max(r, 0)` updates the best. It's Hard, so save it for after your first pass.",
  mount:function(stage,api){
    var probs=[["104 Max Depth","depth"],["226 Invert","swap"],["110 Balanced","neg"],["543 Diameter","side"],["1448 Good Nodes","down"],["100 Same Tree","lock"],["572 Subtree","every"]];
    var items=[{label:"1 + max(l, r)",value:"depth"},{label:"swap the kids",value:"swap"},{label:"height or -1",value:"neg"},{label:"best l + r on the side",value:"side"},{label:"pass max down",value:"down"},{label:"compare in lockstep",value:"lock"},{label:"same-tree at every node",value:"every"}];
    var WHY={depth:"hands up 1 + the deeper side",swap:"swaps left and right",neg:"hands up a height, or -1 once broken",side:"records l + r while handing up depth",down:"passes the biggest value so far down",lock:"walks two trees at once",every:"runs Same Tree from every node"};
    return T.recap(stage,api,probs,items,WHY);
  }});

window.LESSON={id:"trees-a",title:"Trees A: Recursion (DFS)",emoji:"🌳",minutes:12,
  goal:"Solve tree problems with one shape: a base case, ask both kids, combine.",
  review_next:["Maximum Depth (LC 104)","Diameter of Binary Tree (LC 543)","Same Tree (LC 100)"],
  scenes:scenes};
})();
