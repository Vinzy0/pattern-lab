/* @uses tree-kit.js */
/* Lesson 7B: Trees, part B. Levels (BFS). World: the floors of an office building; a queue is the elevator line. */
(function(){
var K=LAB.kit, el=K.el, wait=K.wait, T=TREE;
var scenes=[];
var B8=[1,2,3,4,5,6,7,null,8];
document.head.appendChild(el("style",{text:
".tb-q{display:flex;align-items:center;gap:5px;justify-content:center;flex-wrap:wrap;min-height:44px;margin:6px 0;padding:6px;border:2px dashed #cfd5e6;border-radius:12px;background:#fff}"+
".tb-q .lab{font:800 11.5px ui-monospace,Menlo,monospace;color:#7b8090}"+
".tb-q .p{width:32px;height:32px;border-radius:50%;background:#5b8cff;color:#fff;font:900 14px ui-monospace,Menlo,monospace;display:flex;align-items:center;justify-content:center;animation:rise .2s ease}"+
".tb-q .p.f{box-shadow:0 0 0 3px #ffb800}"+
".tb-res{font:800 13.5px ui-monospace,Menlo,monospace;text-align:center;color:#23252b;margin-top:6px;min-height:20px;word-break:break-word}"+
".tb-two{display:flex;gap:6px;justify-content:center;align-items:flex-start}.tb-two>div{flex:1;min-width:0}"}));
function queue(){var w=el("div",{cls:"tb-q","data-visual":"queue"});
  return {el:w,set:function(vals){w.innerHTML="";w.appendChild(el("span",{cls:"lab",text:"front"}));
    if(!vals.length)w.appendChild(el("span",{cls:"lab",text:"(empty)"}));
    vals.forEach(function(v,i){w.appendChild(el("span",{cls:"p"+(i===0?" f":""),text:String(v)}));});w.appendChild(el("span",{cls:"lab",text:"back"}));}};}
function levels(t){var out=[],q=t.root?[t.root]:[];while(q.length){var n=q.length,lv=[];for(var i=0;i<n;i++){var x=q.shift();lv.push(x);if(x.l)q.push(x.l);if(x.r)q.push(x.r);}out.push(lv);}return out;}
function fmt(L){return "["+L.map(function(l){return "["+l.join(", ")+"]";}).join(", ")+"]";}

/* ---------- 1. hook: read floor by floor ---------- */
scenes.push({id:"hook",phase:"hook",kind:"auto",
  say:"New building! The top person is floor 1, their reports are floor 2, and so on. LeetCode 102, Level Order Traversal, wants everyone listed floor by floor, left to right.",
  prompt:"Tap everyone in that order.",
  explain:"[[1], [2, 3], [4, 5, 6, 7], [8]]. Recursion from Trees A dives deep first, so it would visit 4 before 3. Floors need a different tool.",
  more:"This order is called breadth-first search, BFS: finish everything near the top before going deeper.",
  mount:function(stage,api){
    var t=T.mk(B8),v=T.view(t),order=[].concat.apply([],levels(t)).map(function(n){return n.id;}),k,nt=T.note();
    stage.appendChild(v.el);stage.appendChild(nt);
    function draw(){var m={},b={};order.slice(0,k).forEach(function(id,i){m[id]="#22b866";b[id]=i+1;});v.draw({mark:m,badge:b,onTap:tap});nt.textContent=k?"listed: "+order.slice(0,k).map(function(id){return t.nodes[id].v;}).join(", "):"start at the top";}
    function init(){k=0;draw();}
    init();
    function tap(id){if(order.indexOf(id)<k)return;if(id!==order[k]){var w=t.nodes[order[k]];api.miss(w.v+" comes first: it's "+(t.nodes[id].v>w.v?"on a higher floor or further left.":"further left on this floor."));return;}
      k++;K.beep("step");draw();if(k===order.length)api.done(true);}
    async function auto(d){init();for(var i=0;i<order.length;i++){await wait(d);tap(order[i]);}}
    return {reset:init,solve:function(){return auto(0);},reveal:function(){return auto(260);},wrong:function(){init();tap(order[0]);tap(order[3]);}};
  }});

/* ---------- 2. explore: the elevator line (queue) ---------- */
scenes.push({id:"queue",phase:"explore",kind:"auto",
  say:"The trick is a line, like at an elevator. Take the person at the front, then their reports join the **back** of the line. In Python that line is `collections.deque`, and `popleft()` takes the front.",
  prompt:"The front person was just served. Tap their reports, left one first, to send them to the back.",
  explain:"The line served everyone in floor order, without ever knowing what floor they were on. First in, first out: that's a queue.",
  more:"A plain list's `pop(0)` shifts everyone forward, which is O(n). `deque.popleft()` is O(1).",
  mount:function(stage,api){
    var t=T.mk(B8),v=T.view(t,{dy:46}),q,cur,need,served,qv=queue(),nt=T.note();
    stage.appendChild(v.el);stage.appendChild(qv.el);stage.appendChild(nt);
    function kids(n){return [n.l,n.r].filter(Boolean);}
    function draw(){var m={},r={};served.forEach(function(id){m[id]="#9aa0b2";});if(cur)r[cur.id]="#ffb800";q.forEach(function(n){m[n.id]="#5b8cff";});
      v.draw({mark:m,ring:r,onTap:tap});qv.set(q.map(function(n){return n.v;}));
      nt.textContent=cur?"served "+cur.v+(need.length?": add its reports":": no reports"):"line is empty: everyone served";}
    function advance(){while(true){if(cur&&need.length)return;if(!q.length){cur=null;return;}cur=q.shift();served.push(cur.id);need=kids(cur);if(need.length)return;}}
    function init(){q=[t.root];served=[];cur=null;need=[];advance();draw();}
    init();
    function tap(id){if(!cur)return;var n=t.nodes[id];
      if(need.indexOf(n)<0){api.miss(kids(cur).indexOf(n)>=0?n.v+" is already in line.":n.v+" doesn't report to "+cur.v+". Only the served person's reports join now.");return;}
      if(need[0]!==n){api.miss("Left report first, so each floor stays in left-to-right order.");return;}
      need.shift();q.push(n);K.beep("step");if(!need.length)advance();draw();if(!cur)api.done(true);}
    async function auto(d){init();while(cur){await wait(d);tap(need[0].id);}}
    return {reset:init,solve:function(){return auto(0);},reveal:function(){return auto(330);},wrong:function(){init();tap(t.root.r.id);}};
  }});

/* ---------- 3. explore: freeze the floor size ---------- */
scenes.push({id:"freeze",phase:"explore",kind:"check",
  say:"One problem: reports join the line while you're serving, so where does a floor end? Floor 2 starts with exactly 2, 3 in line.",
  prompt:"Pick the rule for one round, then **Check** to run it.",
  explain:"Count the line **before** the round starts. Exactly that many people are on this floor, and anyone joining during the round belongs to the next one.",
  more:"`for _ in range(len(q))` freezes the count for you: Python works out `range(2)` once, before the loop body runs.",
  mount:function(stage,api){
    var t=T.mk(B8),v=T.view(t,{dy:46}),pick=null,out=el("div",{cls:"tb-res"});
    var tl=K.tiles({items:[{label:"serve len(q) people, counted first",value:"len"},{label:"serve until the line is empty",value:"empty"},{label:"serve 2 people a round",value:"two"}],onChange:function(x){pick=x[0]||null;api.ready(!!pick);}});
    stage.appendChild(tl.el);stage.appendChild(v.el);stage.appendChild(out);v.draw({});
    function run(){var q=[t.root],res=[],g=0;while(q.length&&g++<20){var lv=[],n=pick==="len"?q.length:pick==="two"?2:1e9;
        for(var i=0;i<n&&q.length;i++){var x=q.shift();lv.push(x.v);if(x.l)q.push(x.l);if(x.r)q.push(x.r);}res.push(lv);}return res;}
    return {check:async function(){var r=run();out.textContent=fmt(r);var good=pick==="len";
        if(good){tl.mark(function(x){return x==="len"?"good":null;});return {ok:true};}tl.mark(function(x){return x===pick?"bad":null;});
        return {ok:false,why:pick==="empty"?"The line never empties mid-round, since reports keep joining. Everyone landed on one floor.":"Floors aren't all size 2. Floor 3 has 4 people, so they got split across rounds."};},
      retry:function(){tl.mark(function(){return null;});out.textContent="";},reset:function(){tl.set([]);tl.mark(function(){return null;});out.textContent="";},
      solve:function(){tl.set(["len"]);},wrong:function(){tl.set(["empty"]);},reveal:async function(){tl.set(["len"]);out.textContent=fmt(run());}};
  }});

/* ---------- 4. name: holes in levelOrder ---------- */
scenes.push({id:"code",phase:"name",kind:"check",
  say:"Line, frozen count, reports to the back: that's the whole program. This is BFS.",
  prompt:"Fill each **?**, then **Check** to run it on the building.",
  explain:"`range(len(q))` and `q.popleft()`. Every person joins and leaves the line once, so it's O(n) time, and the line holds at most one floor.",
  more:"BFS is the tool whenever a question says \"level\", \"floor\", \"nearest\" or \"fewest steps\". You'll see it again in Graphs.",
  mount:function(stage,api){
    var t=T.mk(B8),fill={a:null,b:null},cur="a",out=el("div",{cls:"tb-res",text:"want [[1], [2, 3], [4, 5, 6, 7], [8]]"});
    var BL=["len(q)","len(level)","2","q.popleft()","q.pop()"].map(function(x){return {label:x,value:x};});
    var cv=K.code(["def levelOrder(root):","    res = []","    q = deque([root] if root else [])","    while q:","        level = []","        for _ in range({{a}}):","            node = {{b}}","            level.append(node.val)","            if node.left:","                q.append(node.left)","            if node.right:","                q.append(node.right)","        res.append(level)","    return res"],{onHole:function(h){cur=h;paint();}});
    cv.el.style.fontSize="12.5px";
    var tl=K.tiles({items:BL,onChange:function(x){if(!x.length)return;fill[cur]=x[0];var nx=["a","b"].filter(function(h){return !fill[h];})[0];if(nx)cur=nx;tl.set([]);paint();K.beep("tap");}});
    stage.appendChild(cv.el);stage.appendChild(tl.el);stage.appendChild(out);
    function paint(){["a","b"].forEach(function(h){var e=cv.hole(h);e.textContent=fill[h]||"?";e.className="k-hole"+(fill[h]?" full":"")+(cur===h?" sel":"");});api.ready(!!(fill.a&&fill.b));}
    paint();
    function run(){if(["len(q)","len(level)","2"].indexOf(fill.a)<0)return {err:"TypeError: '"+(fill.a.indexOf("pop")>=0?"TreeNode":"deque")+"' object cannot be interpreted as an integer"};
      if(["q.popleft()","q.pop()"].indexOf(fill.b)<0)return {err:"AttributeError: 'int' object has no attribute 'val'"};
      var q=[t.root],res=[],g=0;while(q.length){if(++g>12)return {loop:1};var lv=[],n=fill.a==="len(q)"?q.length:fill.a==="2"?2:lv.length;
        for(var i=0;i<n;i++){if(!q.length)return {err:"IndexError: pop from an empty deque"};var x=fill.b==="q.popleft()"?q.shift():q.pop();lv.push(x.v);if(x.l)q.push(x.l);if(x.r)q.push(x.r);}res.push(lv);}
      return {res:res};}
    async function check(){var x=run();await wait(LAB.fast?0:250);
      if(x.loop){out.textContent="⏳ never stops";return {ok:false,why:"`level` is empty when the round starts, so `range(len(level))` serves nobody and the line never shrinks."};}
      if(x.err){out.textContent="💥 "+x.err;return {ok:false,why:"Python can't run that: "+x.err+". The count needs a number and the front needs a person."};}
      out.textContent=fmt(x.res);if(fmt(x.res)===fmt(levels(t).map(function(l){return l.map(function(n){return n.v;});})))return {ok:true};
      if(fill.b!=="q.popleft()")return {ok:false,why:"`q.pop()` takes from the **back**, so the newest arrival jumps the line. Take the front with `popleft()`."};
      return {ok:false,why:"Count the line at the start of each round: `range(len(q))`. Floors aren't all the same size."};}
    return {check:check,retry:function(){paint();},reset:function(){fill={a:null,b:null};cur="a";out.textContent="want [[1], [2, 3], [4, 5, 6, 7], [8]]";paint();},
      solve:function(){fill={a:"len(q)",b:"q.popleft()"};paint();},wrong:function(){fill={a:"len(q)",b:"q.pop()"};paint();},
      reveal:async function(){fill={a:"len(q)",b:"q.popleft()"};paint();await check();}};
  }});

/* ---------- 5. practice: right side view ---------- */
scenes.push({id:"right",phase:"practice",kind:"auto",
  say:"LeetCode 199, Right Side View: stand to the right of the building and look in. On each floor you only see one person.",
  prompt:"Tap the person you'd see on each floor, top to bottom.",
  explain:"1, 3, 4, 5. It's the **last** person of each floor in BFS order, even when they're on the left side of the chart.",
  more:"In code: inside the frozen round, record `node.val` when `i == n - 1`. Or save `level[-1]` after each round.",
  mount:function(stage,api){
    var t=T.mk([1,2,3,4,null,null,null,5]),v=T.view(t),L=levels(t),ANS=L.map(function(l){return l[l.length-1].id;}),k,nt=T.note();
    stage.appendChild(v.el);stage.appendChild(nt);
    function draw(){var m={};ANS.slice(0,k).forEach(function(id){m[id]="#22b866";});v.draw({mark:m,onTap:tap});nt.textContent="seen: "+ANS.slice(0,k).map(function(id){return t.nodes[id].v;}).join(", ");}
    function init(){k=0;draw();}
    init();
    function tap(id){if(ANS.indexOf(id)<k&&ANS.indexOf(id)>=0)return;
      if(id!==ANS[k]){var fl=L.findIndex(function(l){return l.some(function(n){return n.id===id;});});
        api.miss(fl!==k?"Go floor by floor from the top. Floor "+(k+1)+" first.":t.nodes[id].v+" is hidden behind "+t.nodes[ANS[k]].v+", who stands further right on that floor.");return;}
      k++;K.beep("step");draw();if(k===ANS.length)api.done(true);}
    async function auto(d){init();for(var i=0;i<ANS.length;i++){await wait(d);tap(ANS[i]);}}
    return {reset:init,solve:function(){return auto(0);},reveal:function(){return auto(400);},wrong:function(){init();tap(ANS[0]);tap(t.root.l.id);}};
  }});

/* ---------- 6. practice: serialize needs None markers ---------- */
scenes.push({id:"serial",phase:"practice",kind:"check",
  say:"LeetCode 297, Serialize and Deserialize: save the chart as one string, then rebuild it exactly. BFS order works, if you write down the empty spots too.",
  prompt:"Pick the string that rebuilds **this** chart, then **Check** to rebuild it.",
  explain:"With `N` for every empty spot, the rebuild knows exactly where 4 hangs. Without markers, \"1,2,3,4\" could be several different charts.",
  more:"Rebuild with the same line: read a value for the front person's left, then their right, and queue every real person you create.",
  mount:function(stage,api){
    var SRC=[1,2,3,null,4],t=T.mk(SRC),v=T.view(t,{dy:44}),pick=null,box=el("div"),out=el("div",{cls:"tb-res"});
    var OPTS=[{label:"1,2,3,4",value:"1,2,3,4"},{label:"1,2,3,N,4,N,N,N,N",value:"1,2,3,N,4,N,N,N,N"},{label:"1,2,3,4,N,N,N,N,N",value:"1,2,3,4,N,N,N,N,N"}];
    var tl=K.tiles({items:OPTS,onChange:function(x){pick=x[0]||null;api.ready(!!pick);}});
    stage.appendChild(el("div",{cls:"tb-two"},el("div",{},T.note("original"),v.el),el("div",{},T.note("rebuilt"),box)));stage.appendChild(tl.el);stage.appendChild(out);v.draw({});
    return {check:function(){var vals=pick.split(",").map(function(x){return x==="N"?null:+x;}),r=T.mk(vals),rv=T.view(r,{dy:44});box.innerHTML="";box.appendChild(rv.el);
        var same=T.level(r).join()===T.level(t).join();rv.draw({mark:same?{}:Object.fromEntries(r.nodes.map(function(n){return [n.id,"#ff5c5c"];}))});
        if(same){out.textContent="rebuilt chart matches";tl.mark(function(x){return x===pick?"good":null;});return {ok:true};}
        out.textContent="rebuilt chart is different";tl.mark(function(x){return x===pick?"bad":null;});
        return {ok:false,why:pick==="1,2,3,4"?"Without markers the rebuild fills spots left to right, so 4 lands under 2 on the left. The original has it on 2's right.":"That string puts 4 in 2's **left** spot. Write N for the empty left spot first."};},
      retry:function(){tl.mark(function(){return null;});box.innerHTML="";out.textContent="";},reset:function(){tl.set([]);tl.mark(function(){return null;});box.innerHTML="";out.textContent="";},
      solve:function(){tl.set(["1,2,3,N,4,N,N,N,N"]);},wrong:function(){tl.set(["1,2,3,4"]);},reveal:async function(){tl.set(["1,2,3,N,4,N,N,N,N"]);}};
  }});

/* ---------- 7. make: type 102 ---------- */
scenes.push(PYCODE.scene({id:"type102",phase:"make",
  say:"Your turn to type it. Import `deque`, freeze the count each round, and send reports to the back.",
  prompt:"Write `levelOrder(root)`, then press **Check** to run 4 tests.",
  explain:"LeetCode 102, written by you. Now the boss: the same loop without the frozen count.",
  more:"An empty tree should return `[]`, not `[[]]`. Starting the line empty when `root` is None handles that.",
  lc:"102 · Binary Tree Level Order Traversal",task:"Return the values floor by floor, each floor as its own list, left to right.",
  example:"<code>[3,9,20,None,None,15,7]</code> → <code>[[3],[9,20],[15,7]]</code>",
  fn:"run",call:"levelOrder",hidden:TREE.PY+"\ndef run(vals):\n    return levelOrder(build(vals))\n",
  starter:"from collections import deque\n\ndef levelOrder(root):\n    ",
  solution:"from collections import deque\n\ndef levelOrder(root):\n    res = []\n    q = deque([root] if root else [])\n    while q:\n        level = []\n        for _ in range(len(q)):\n            node = q.popleft()\n            level.append(node.val)\n            if node.left:\n                q.append(node.left)\n            if node.right:\n                q.append(node.right)\n        res.append(level)\n    return res",
  wrongCode:"from collections import deque\n\ndef levelOrder(root):\n    res = []\n    q = deque([root])\n    while q:\n        level = []\n        for _ in range(len(q)):\n            node = q.popleft()\n            if node:\n                level.append(node.val)\n                q.append(node.left)\n                q.append(node.right)\n        res.append(level)\n    return res",
  tests:[{args:[[3,9,20,null,null,15,7]],want:[[3],[9,20],[15,7]]},{args:[[1]],want:[[1]]},{args:[[]],want:[]},{args:[[1,2,3,4,null,null,5]],want:[[1],[2,3],[4,5]]}]}));

/* ---------- 8. boss: no frozen count ---------- */
scenes.push({id:"trap",phase:"boss",kind:"check",
  say:"Boss time. A classmate dropped the `for` line and served with `while q:` inside each round instead, \"since it stops when the line's empty anyway\".",
  prompt:"Predict what it returns for this building, then **Check** to run it.",
  explain:"One giant floor. The inner `while q` keeps serving the reports that just joined, so the first round swallows the whole building.",
  more:"The fix is the frozen `for _ in range(len(q))`. Then the round ends exactly where the floor does.",
  mount:function(stage,api){
    var t=T.mk([1,2,3,4,5,6,7]),v=T.view(t,{dy:44}),pick=null,out=el("div",{cls:"tb-res"});
    var cv=K.code(["    while q:","        level = []","        while q:","            node = q.popleft()","            level.append(node.val)","            # reports join the back","        res.append(level)"]);
    var tl=K.tiles({items:[{label:"[[1], [2, 3], [4, 5, 6, 7]]",value:"ok"},{label:"[[1, 2, 3, 4, 5, 6, 7]]",value:"one"},{label:"never stops",value:"loop"}],onChange:function(x){pick=x[0]||null;api.ready(!!pick);}});
    stage.appendChild(cv.el);stage.appendChild(tl.el);stage.appendChild(v.el);stage.appendChild(out);v.draw({});
    async function run(d){var b={},m={};for(var i=0;i<t.nodes.length;i++){b[i]="round 1";m[i]="#ff8a00";v.draw({badge:b,mark:m});await wait(d);}out.textContent="[[1, 2, 3, 4, 5, 6, 7]]";}
    return {check:async function(){await run(LAB.fast?0:160);if(pick==="one"){tl.mark(function(x){return x==="one"?"good":null;});return {ok:true};}
        tl.mark(function(x){return x===pick?"bad":null;});
        return {ok:false,why:pick==="ok"?"The inner `while q` doesn't know where floor 1 ends. It serves 2 and 3 in the same round, then their reports too.":"It does stop: once the last person leaves the line, both loops end. It just puts everyone on one floor."};},
      retry:function(){tl.mark(function(){return null;});v.draw({});out.textContent="";},reset:function(){tl.set([]);tl.mark(function(){return null;});v.draw({});out.textContent="";},
      solve:function(){tl.set(["one"]);},wrong:function(){tl.set(["ok"]);},reveal:async function(){tl.set(["one"]);await run(150);}};
  }});

/* ---------- 9. boss: type 199 cold ---------- */
scenes.push(PYCODE.scene({id:"type199",phase:"boss",peek:false,
  say:"Final boss: Right Side View, from a blank page. Same BFS, but from each floor keep only the last person.",
  prompt:"Write `rightSideView(root)`, then press **Check** to run 4 tests.",
  explain:"LeetCode 199, typed cold. Last screen: what BFS does for each problem.",
  more:"A DFS version also works: visit right before left, and record the first node you reach at each new depth.",
  lc:"199 · Binary Tree Right Side View",task:"Return the values you'd see looking at the tree from the right, top to bottom.",
  example:"<code>[1,2,3,None,5,None,4]</code> → <code>[1,3,4]</code>",
  fn:"run",call:"rightSideView",hidden:TREE.PY+"\ndef run(vals):\n    return rightSideView(build(vals))\n",
  starter:"from collections import deque\n\ndef rightSideView(root):\n    ",
  solution:"from collections import deque\n\ndef rightSideView(root):\n    res = []\n    q = deque([root] if root else [])\n    while q:\n        n = len(q)\n        for i in range(n):\n            node = q.popleft()\n            if i == n - 1:\n                res.append(node.val)\n            if node.left:\n                q.append(node.left)\n            if node.right:\n                q.append(node.right)\n    return res",
  wrongCode:"def rightSideView(root):\n    res = []\n    while root:\n        res.append(root.val)\n        root = root.right\n    return res",
  tests:[{args:[[1,2,3,null,5,null,4]],want:[1,3,4]},{args:[[1,null,3]],want:[1,3]},{args:[[]],want:[]},{args:[[1,2,3,4]],want:[1,3,4]}]}));

/* ---------- 10. recap ---------- */
scenes.push({id:"recap",phase:"recap",kind:"check",
  say:"One line, frozen rounds, reports to the back. Each problem only changes what you keep from a floor.",
  prompt:"Tap a problem, then what you keep from each floor.",
  explain:"The whole floor, the last person, every spot including empties, or just the count of floors. Next lesson: binary search trees.",
  mount:function(stage,api){
    var probs=[["102 Level Order","all"],["199 Right Side View","last"],["297 Serialize","marks"],["104 Max Depth (BFS)","count"]];
    var items=[{label:"the whole floor",value:"all"},{label:"the last person",value:"last"},{label:"values plus N markers",value:"marks"},{label:"just count floors",value:"count"}];
    var WHY={all:"keeps every value on the floor",last:"keeps only the rightmost value",marks:"writes empty spots too, so the shape survives",count:"only counts how many rounds there were"};
    return T.recap(stage,api,probs,items,WHY);
  }});

window.LESSON={id:"trees-b",title:"Trees B: Levels (BFS)",emoji:"🏢",minutes:10,
  goal:"Walk a tree floor by floor with a queue and a frozen count.",
  review_next:["Level Order Traversal (LC 102)","Right Side View (LC 199)","Serialize and Deserialize (LC 297)"],
  scenes:scenes};
})();
