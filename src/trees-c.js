/* @uses tree-kit.js */
/* Lesson 7C: Trees, part C. BST rules. World: a library where every book's left side holds smaller call numbers and the right side bigger ones. */
(function(){
var K=LAB.kit, el=K.el, wait=K.wait, T=TREE;
var scenes=[];
document.head.appendChild(el("style",{text:
".tc-arr{display:flex;gap:4px;justify-content:center;flex-wrap:wrap;margin:6px 0}"+
".tc-arr button{width:42px;height:40px;border-radius:9px;border:2px solid #dfe2ea;border-bottom-width:4px;background:#fff;font:900 16px ui-monospace,Menlo,monospace;color:#23252b}"+
".tc-arr button.l{background:#e8efff;border-color:#9db6ff}.tc-arr button.r{background:#f1e8ff;border-color:#c7a6ff}.tc-arr button.root{background:#ffe9c2;border-color:#ffb800}"+
".tc-lab{font:800 12px ui-monospace,Menlo,monospace;color:#7b8090;text-align:center;margin-top:6px}"}));
function inorder(t){var o=[];(function w(n){if(!n)return;w(n.l);o.push(n);w(n.r);})(t.root);return o;}
var LIB=[50,30,70,20,40,60,80,null,null,35,45];

/* ---------- 1. hook: find a book ---------- */
scenes.push({id:"hook",phase:"hook",kind:"auto",
  say:"Welcome to the library! Every shelf has one rule: smaller call numbers go to its left, bigger ones to its right. That's a binary search tree, the shape behind LeetCode 98, 230 and 235.",
  prompt:"Find book **45**. At each shelf, go left or right.",
  explain:"Three choices and you're there. Each step throws away a whole side, just like binary search on a sorted list.",
  more:"On a balanced BST that's O(log n). On a lopsided one, like books added in sorted order, it can sink to O(n).",
  mount:function(stage,api){
    var t=T.mk(LIB),v=T.view(t),cur,path,nt=T.note(),GOAL=45;
    var bL=el("button",{cls:"k-btn",text:"← smaller, go left",onclick:function(){act("L");}}),bR=el("button",{cls:"k-btn alt",text:"bigger, go right →",onclick:function(){act("R");}});
    stage.appendChild(v.el);stage.appendChild(nt);stage.appendChild(el("div",{cls:"tk-acts"},bL,bR));
    function draw(){var m={};path.forEach(function(id){m[id]="#9aa0b2";});m[cur.id]=cur.v===GOAL?"#22b866":"#ff8a00";v.draw({mark:m});
      nt.textContent=cur.v===GOAL?"found 45 in "+(path.length)+" steps":"at "+cur.v+": 45 is "+(GOAL<cur.v?"smaller":"bigger");bL.disabled=bR.disabled=cur.v===GOAL;}
    function init(){cur=t.root;path=[];draw();}
    init();
    function act(k){if(cur.v===GOAL)return;var want=GOAL<cur.v?"L":"R";
      if(k!==want){api.miss("45 is "+(want==="L"?"smaller":"bigger")+" than "+cur.v+", so it can only be on the "+(want==="L"?"left":"right")+".");return;}
      path.push(cur.id);cur=k==="L"?cur.l:cur.r;K.beep("step");draw();if(cur.v===GOAL)api.done(true);}
    async function auto(d){init();while(cur.v!==GOAL){await wait(d);act(GOAL<cur.v?"L":"R");}}
    return {reset:init,solve:function(){return auto(0);},reveal:function(){return auto(450);},wrong:function(){init();act("R");}};
  }});

/* ---------- 2. explore: in-order reads it sorted ---------- */
scenes.push({id:"inorder",phase:"explore",kind:"auto",
  say:"The librarian wants every book in order, smallest first. The rule tells you how: everything on a shelf's left is smaller, so read the left side, then the shelf, then the right side.",
  prompt:"Tap the books from smallest to biggest.",
  explain:"Left, me, right, at every shelf. That's in-order traversal, and on a BST it always comes out sorted.",
  more:"In code: `inorder(n.left)`, then use `n.val`, then `inorder(n.right)`. Same recursion as Trees A, with the visit in the middle.",
  mount:function(stage,api){
    var t=T.mk(LIB),v=T.view(t),ord=inorder(t),k,nt=T.note();stage.appendChild(v.el);stage.appendChild(nt);
    function draw(){var m={},b={};ord.slice(0,k).forEach(function(n,i){m[n.id]="#22b866";b[n.id]=i+1;});v.draw({mark:m,badge:b,onTap:tap});nt.textContent=k?ord.slice(0,k).map(function(n){return n.v;}).join(", "):"start with the smallest";}
    function init(){k=0;draw();}
    init();
    function tap(id){var i=ord.findIndex(function(n){return n.id===id;});if(i<k)return;
      if(i!==k){api.miss(ord[k].v+" is smaller than "+t.nodes[id].v+". Go as far left as you can first.");return;}k++;K.beep("step");draw();if(k===ord.length)api.done(true);}
    async function auto(d){init();for(var i=0;i<ord.length;i++){await wait(d);tap(ord[i].id);}}
    return {reset:init,solve:function(){return auto(0);},reveal:function(){return auto(260);},wrong:function(){init();tap(t.root.id);}};
  }});

/* ---------- 3. explore: a rule is a range, not a parent check ---------- */
scenes.push({id:"range",phase:"explore",kind:"check",
  say:"A new volunteer shelved some books. Every book is on the correct side of the shelf right above it, and still one is in the wrong place.",
  prompt:"Tap the misplaced book.",
  explain:"6 sits on 3's right, which is fine for 3. But it's also on 5's **left** side, where everything must be under 5. Each book has a range from **all** its ancestors.",
  more:"Going left caps the range at the parent's value. Going right raises the floor to it. So 6's allowed range is 3 to 5.",
  mount:function(stage,api){
    var t=T.mk([5,3,8,1,6,7,9]),v=T.view(t),pick=null,nt=T.note("every pair checks out locally...");stage.appendChild(v.el);stage.appendChild(nt);
    function ranges(){var b={};(function w(n,lo,hi){if(!n)return;b[n.id]=(lo==null?"−∞":lo)+".."+(hi==null?"∞":hi);w(n.l,lo,n.v);w(n.r,n.v,hi);})(t.root,null,null);return b;}
    function draw(col,rg){var m={};if(pick!=null)m[pick]=col||"#ff8a00";v.draw({mark:m,badge:rg?ranges():null,onTap:function(id){pick=id;K.beep("tap");draw();api.ready(true);}});}
    draw();
    var BAD=t.root.l.r.id;
    return {check:function(){if(pick===BAD){draw("#22b866",true);nt.textContent="badge = allowed range";return {ok:true};}draw("#ff5c5c",true);nt.textContent="badge = allowed range";
        return {ok:false,why:t.nodes[pick].v+" fits inside its range. Check each book against every shelf above it, not just its parent."};},
      retry:function(){draw();nt.textContent="every pair checks out locally...";},reset:function(){pick=null;draw();api.ready(false);},
      solve:function(){pick=BAD;draw();api.ready(true);},wrong:function(){pick=t.root.r.l.id;draw();api.ready(true);},reveal:async function(){pick=BAD;draw("#22b866",true);}};
  }});

/* ---------- 4. name: holes in isValidBST ---------- */
scenes.push({id:"code",phase:"name",kind:"check",
  say:"Pass the range down as you go. That's LeetCode 98, Validate Binary Search Tree.",
  prompt:"Fill each **?**, then **Check** to run it on a good library and the volunteer's one.",
  explain:"`lo < n.val < hi`, left gets `lo, n.val`, right gets `n.val, hi`. Each book is checked once: O(n).",
  more:"Use strict `<`. LeetCode 98 says equal values aren't allowed, so `[2, 2, 2]` is not a valid BST.",
  mount:function(stage,api){
    var fill={a:null,b:null,c:null},cur="a";
    var BL=["lo < n.val < hi","n.left.val < n.val","lo, n.val","n.val, hi","lo, hi"].map(function(x){return {label:x,value:x};});
    var cv=K.code(["def isValidBST(root):","    inf = float('inf')","    def ok(n, lo, hi):","        if not n:","            return True","        if not ({{a}}):","            return False","        L = ok(n.left, {{b}})","        R = ok(n.right, {{c}})","        return L and R","    return ok(root, -inf, inf)"],{onHole:function(h){cur=h;paint();}});
    cv.el.style.fontSize="12px";
    var tl=K.tiles({items:BL,onChange:function(x){if(!x.length)return;fill[cur]=x[0];var nx=["a","b","c"].filter(function(h){return !fill[h];})[0];if(nx)cur=nx;tl.set([]);paint();K.beep("tap");}});
    var G=T.mk([5,3,8,1,4,7,9]),B=T.mk([5,3,8,1,6,7,9]),vg=T.view(G,{dx:30,dy:38}),vb=T.view(B,{dx:30,dy:38}),og=T.note(),ob=T.note();
    stage.appendChild(cv.el);stage.appendChild(tl.el);
    stage.appendChild(el("div",{style:{display:"flex",gap:"6px"}},el("div",{style:{flex:1,minWidth:0}},vg.el,og),el("div",{style:{flex:1,minWidth:0}},vb.el,ob)));
    function home(){vg.draw({});vb.draw({});og.textContent="good: want True";ob.textContent="volunteer's: want False";}
    function paint(){["a","b","c"].forEach(function(h){var e=cv.hole(h);e.textContent=fill[h]||"?";e.className="k-hole"+(fill[h]?" full":"")+(cur===h?" sel":"");});api.ready(!!(fill.a&&fill.b&&fill.c));}
    home();paint();
    function sim(t){var I=1e9,bad=null;
      function rng(e,lo,hi,v){if(e==="lo, n.val")return [lo,v];if(e==="n.val, hi")return [v,hi];if(e==="lo, hi")return [lo,hi];throw "TypeError: ok() missing 1 required positional argument";}
      function ok(n,lo,hi){if(!n)return true;var pass;
        if(fill.a==="lo < n.val < hi")pass=lo<n.v&&n.v<hi;else if(fill.a==="n.left.val < n.val"){if(!n.l)throw "AttributeError: 'NoneType' object has no attribute 'val'";pass=n.l.v<n.v;}
        else throw "TypeError: that isn't a yes/no check";
        if(!pass){bad=n.id;return false;}var L=rng(fill.b,lo,hi,n.v),R=rng(fill.c,lo,hi,n.v);return ok(n.l,L[0],L[1])&&ok(n.r,R[0],R[1]);}
      try{return {r:ok(t.root,-I,I),bad:bad};}catch(e){return {err:e};}}
    async function check(){var g=sim(G),b=sim(B);await wait(LAB.fast?0:250);
      og.textContent="good → "+(g.err?"💥":g.r?"True":"False");ob.textContent="volunteer's → "+(b.err?"💥":b.r?"True":"False");
      vg.draw({mark:g.bad!=null?{[g.bad]:"#ff5c5c"}:{}});vb.draw({mark:b.bad!=null?{[b.bad]:"#22b866"}:{}});
      if(g.r===true&&b.r===false)return {ok:true};
      if(g.err||b.err)return {ok:false,why:"Python stopped: "+(g.err||b.err)+". The first hole should test one book against its range: `lo < n.val < hi`."};
      if(fill.a!=="lo < n.val < hi")return {ok:false,why:"Compare each book with its **range**, not only with its left neighbour."};
      return {ok:false,why:"Going left, the parent becomes the new ceiling: `lo, n.val`. Going right, it becomes the new floor: `n.val, hi`."};}
    return {check:check,retry:function(){home();paint();},reset:function(){fill={a:null,b:null,c:null};cur="a";home();paint();},
      solve:function(){fill={a:"lo < n.val < hi",b:"lo, n.val",c:"n.val, hi"};paint();},wrong:function(){fill={a:"lo < n.val < hi",b:"lo, hi",c:"lo, hi"};paint();},
      reveal:async function(){fill={a:"lo < n.val < hi",b:"lo, n.val",c:"n.val, hi"};paint();await check();}};
  }});

/* ---------- 5. practice: lowest common ancestor ---------- */
scenes.push({id:"lca",phase:"practice",kind:"auto",
  say:"LeetCode 235, Lowest Common Ancestor of a BST: find the lowest shelf that has both book 3 and book 5 somewhere underneath it, or is one of them.",
  prompt:"Walk down from the top. Stop at the shelf where 3 and 5 split to different sides.",
  explain:"4. Above it both books were on the same side, so you kept walking. At 4 they split: 3 goes left, 5 goes right.",
  more:"No recursion needed: `while` both are smaller go left, both bigger go right, else return the current node. O(height).",
  mount:function(stage,api){
    var t=T.mk([6,2,8,0,4,7,9,null,null,3,5]),v=T.view(t),cur,path,nt=T.note(),P=3,Q=5;
    var bL=el("button",{cls:"k-btn",text:"both smaller ←",onclick:function(){act("L");}}),bR=el("button",{cls:"k-btn alt",text:"both bigger →",onclick:function(){act("R");}}),bS=el("button",{cls:"k-btn ok",text:"they split here",onclick:function(){act("S");}});
    stage.appendChild(v.el);stage.appendChild(nt);stage.appendChild(el("div",{cls:"tk-acts"},bL,bR,bS));
    function want(){return P<cur.v&&Q<cur.v?"L":P>cur.v&&Q>cur.v?"R":"S";}
    var found;
    function draw(){var m={},r={};path.forEach(function(id){m[id]="#9aa0b2";});t.nodes.forEach(function(n){if(n.v===P||n.v===Q)r[n.id]="#ff5c8a";});m[cur.id]=found?"#22b866":"#ff8a00";v.draw({mark:m,ring:r});
      nt.textContent=found?"LCA(3, 5) = "+cur.v:"at "+cur.v;bL.disabled=bR.disabled=bS.disabled=found;}
    function init(){cur=t.root;path=[];found=false;draw();}
    init();
    function act(k){if(found)return;var w=want();
      if(k!==w){api.miss(w==="S"?"3 is smaller than "+cur.v+" and 5 is bigger. They split here.":"3 and 5 are both "+(w==="L"?"smaller":"bigger")+" than "+cur.v+", so they're both on the "+(w==="L"?"left":"right")+".");return;}
      if(k==="S"){found=true;draw();api.done(true);return;}path.push(cur.id);cur=k==="L"?cur.l:cur.r;K.beep("step");draw();}
    async function auto(d){init();while(!found){await wait(d);act(want());}}
    return {reset:init,solve:function(){return auto(0);},reveal:function(){return auto(500);},wrong:function(){init();act("S");}};
  }});

/* ---------- 6. practice: kth smallest ---------- */
scenes.push({id:"kth",phase:"practice",kind:"auto",
  say:"LeetCode 230, Kth Smallest Element in a BST: what's the 3rd smallest book? In-order reading gives books smallest first, so just count.",
  prompt:"Read books in order. Stop on the **3rd** one.",
  explain:"3. You only read three books, not the whole library. In code, count as you visit and return the moment the count hits k.",
  more:"An iterative version uses a stack: push left children all the way down, pop one, count it, then step right.",
  mount:function(stage,api){
    var t=T.mk([5,3,6,2,4,null,null,1]),v=T.view(t),ord=inorder(t),k,K3=3,nt=T.note();stage.appendChild(v.el);stage.appendChild(nt);
    function draw(){var m={},b={};ord.slice(0,k).forEach(function(n,i){m[n.id]=i===K3-1?"#22b866":"#9aa0b2";b[n.id]="#"+(i+1);});v.draw({mark:m,badge:b,onTap:tap});nt.textContent=k===K3?"k = 3: answer "+ord[K3-1].v:"count: "+k;}
    function init(){k=0;draw();}
    init();
    function tap(id){if(k>=K3)return;var i=ord.findIndex(function(n){return n.id===id;});if(i<k)return;
      if(i!==k){api.miss(ord[k].v+" comes before "+t.nodes[id].v+" in order. Read the smallest unread book next.");return;}k++;K.beep("step");draw();if(k===K3)api.done(true);}
    async function auto(d){init();for(var i=0;i<K3;i++){await wait(d);tap(ord[i].id);}}
    return {reset:init,solve:function(){return auto(0);},reveal:function(){return auto(450);},wrong:function(){init();tap(t.root.id);}};
  }});

/* ---------- 7. practice: build from preorder + inorder ---------- */
scenes.push({id:"build",phase:"practice",kind:"check",
  say:"LeetCode 105 rebuilds a tree from two reading orders. Preorder visits a shelf before its sides, so `preorder[0]` is always the top. Inorder puts left side, shelf, right side.",
  prompt:"The top is 3. Tap where 3 splits the **inorder** list into left and right.",
  explain:"Left of 3 in inorder is `[9]`, the left side. Right of it is `[15, 20, 7]`, the right side. Then do the same thing to each side.",
  more:"Store each value's inorder index in a dict first, so each split is O(1). The whole rebuild is then O(n).",
  mount:function(stage,api){
    var PRE=[3,9,20,15,7],IN=[9,3,15,20,7],pick=null;
    var pre=el("div",{cls:"tc-arr","data-visual":"1"}),ino=el("div",{cls:"tc-arr","data-visual":"1"});
    PRE.forEach(function(v,i){pre.appendChild(el("button",{cls:i===0?"root":"",text:String(v),disabled:true}));});
    var bs=IN.map(function(v,i){var b=el("button",{text:String(v),onclick:function(){pick=i;K.beep("tap");paint();api.ready(true);}});ino.appendChild(b);return b;});
    var box=el("div");
    stage.appendChild(el("div",{cls:"tc-lab",text:"preorder (top first)"}));stage.appendChild(pre);stage.appendChild(el("div",{cls:"tc-lab",text:"inorder (left, top, right)"}));stage.appendChild(ino);stage.appendChild(box);
    function paint(split){bs.forEach(function(b,i){b.className=split!=null?(i<split?"l":i===split?"root":"r"):(i===pick?"root":"");});}
    function show(){box.innerHTML="";var t=T.mk([3,9,20,null,null,15,7]),v=T.view(t,{dy:44});box.appendChild(v.el);v.draw({mark:{0:"#ffb800",1:"#5b8cff",2:"#a77bff",3:"#a77bff",4:"#a77bff"}});}
    return {check:function(){if(IN[pick]===3){paint(pick);show();return {ok:true};}paint();
        return {ok:false,why:IN[pick]+" isn't the top. Find 3, the first preorder value, in the inorder list."};},
      retry:function(){paint();box.innerHTML="";},reset:function(){pick=null;paint();box.innerHTML="";api.ready(false);},
      solve:function(){pick=1;paint();api.ready(true);},wrong:function(){pick=3;paint();api.ready(true);},reveal:async function(){pick=1;paint(1);show();}};
  }});

/* ---------- 8. make: type 98 ---------- */
scenes.push(PYCODE.scene({id:"type98",phase:"make",
  say:"Your turn to type it. A helper carries each book's range down, starting from minus infinity to infinity.",
  prompt:"Write `isValidBST(root)`, then press **Check** to run 5 tests.",
  explain:"LeetCode 98, written by you. Now the boss: the parent-only version, and why it lies.",
  more:"`float('inf')` is bigger than any number, so it's a safe starting ceiling. An in-order walk that checks \"strictly increasing\" also works.",
  lc:"98 · Validate Binary Search Tree",task:"Return `True` if every node is bigger than everything in its left subtree and smaller than everything in its right subtree.",
  example:"<code>[5,1,4,None,None,3,6]</code> → <code>False</code>",
  fn:"run",call:"isValidBST",hidden:TREE.PY+"\ndef run(vals):\n    return isValidBST(build(vals))\n",
  starter:"def isValidBST(root):\n    ",
  solution:"def isValidBST(root):\n    inf = float('inf')\n    def ok(n, lo, hi):\n        if not n:\n            return True\n        if not (lo < n.val < hi):\n            return False\n        L = ok(n.left, lo, n.val)\n        R = ok(n.right, n.val, hi)\n        return L and R\n    return ok(root, -inf, inf)",
  alt:["def isValidBST(root):\n    def ok(n, lo, hi):\n        if not n:\n            return True\n        if not (lo < n.val < hi):\n            return False\n        return ok(n.left, lo, n.val) and ok(n.right, n.val, hi)\n    return ok(root, float('-inf'), float('inf'))"],
  wrongCode:"def isValidBST(root):\n    if not root:\n        return True\n    if root.left and root.left.val >= root.val:\n        return False\n    if root.right and root.right.val <= root.val:\n        return False\n    return isValidBST(root.left) and isValidBST(root.right)",
  tests:[{args:[[2,1,3]],want:true},{args:[[5,1,4,null,null,3,6]],want:false},{args:[[5,4,6,null,null,3,7]],want:false},{args:[[2,2,2]],want:false},{args:[[1]],want:true}]}));

/* ---------- 9. boss: parent-only check ---------- */
scenes.push({id:"trap",phase:"boss",kind:"check",
  say:"Boss time. A classmate checks each shelf only against its two direct neighbours, then recurses. It looks airtight.",
  prompt:"Predict what it says about this library, then **Check** to run it.",
  explain:"It says True, but 3 sits on 5's right side, where everything must be bigger than 5. Local checks can't see a grandparent's rule.",
  more:"That exact tree, `[5, 4, 6, None, None, 3, 7]`, is one of LeetCode's tests for 98. Ranges catch it; neighbour checks don't.",
  mount:function(stage,api){
    var t=T.mk([5,4,6,null,null,3,7]),v=T.view(t),pick=null,nt=T.note();
    var cv=K.code(["def isValidBST(n):","    if not n:","        return True","    if n.left and n.left.val >= n.val:","        return False","    if n.right and n.right.val <= n.val:","        return False","    return (isValidBST(n.left)","            and isValidBST(n.right))"]);
    cv.el.style.fontSize="12px";
    var tl=K.tiles({items:[{label:"True",value:"t"},{label:"False",value:"f"}],onChange:function(x){pick=x[0]||null;api.ready(!!pick);}});
    stage.appendChild(cv.el);stage.appendChild(tl.el);stage.appendChild(v.el);stage.appendChild(nt);v.draw({});
    async function run(d){var e={};nt.textContent="";for(var i=0;i<t.nodes.length;i++){var n=t.nodes[i];[n.l,n.r].forEach(function(c){if(c)e[c.id]="#22b866";});v.draw({edge:e});await wait(d);}
      nt.textContent="every neighbour pair passed → True";await wait(d);v.draw({edge:e,mark:{0:"#ff5c5c",[t.root.r.l.id]:"#ff5c5c"}});nt.textContent="returned True, but 3 < 5 on 5's right side";}
    return {check:async function(){await run(LAB.fast?0:350);if(pick==="t"){tl.mark(function(x){return x==="t"?"good":null;});return {ok:true};}
        tl.mark(function(x){return x===pick?"bad":null;});
        return {ok:false,why:"Every pair it looks at is fine: 4 < 5, 6 > 5, 3 < 6, 7 > 6. So it says True, even though 3 breaks 5's rule."};},
      retry:function(){tl.mark(function(){return null;});v.draw({});nt.textContent="";},reset:function(){tl.set([]);tl.mark(function(){return null;});v.draw({});nt.textContent="";},
      solve:function(){tl.set(["t"]);},wrong:function(){tl.set(["f"]);},reveal:async function(){tl.set(["t"]);await run(300);}};
  }});

/* ---------- 10. boss: type 230 cold ---------- */
scenes.push(PYCODE.scene({id:"type230",phase:"boss",peek:false,
  say:"Final boss: Kth Smallest Element in a BST, from a blank page. Read in order, count, and stop at k.",
  prompt:"Write `kthSmallest(root, k)`, then press **Check** to run 4 tests.",
  explain:"LeetCode 230, typed cold. Last screen: the BST move behind each problem.",
  more:"Collecting the whole in-order list and returning `vals[k - 1]` also passes. Stopping early is the follow-up interviewers ask about.",
  lc:"230 · Kth Smallest Element in a BST",task:"Return the `k`th smallest value in the BST, counting from 1.",
  example:"<code>[5,3,6,2,4,None,None,1], k=3</code> → <code>3</code>",
  fn:"run",call:"kthSmallest",hidden:TREE.PY+"\ndef run(vals, k):\n    return kthSmallest(build(vals), k)\n",
  starter:"def kthSmallest(root, k):\n    ",
  solution:"def kthSmallest(root, k):\n    stack = []\n    cur = root\n    while stack or cur:\n        while cur:\n            stack.append(cur)\n            cur = cur.left\n        cur = stack.pop()\n        k -= 1\n        if k == 0:\n            return cur.val\n        cur = cur.right",
  alt:["def kthSmallest(root, k):\n    vals = []\n    def walk(n):\n        if not n:\n            return\n        walk(n.left)\n        vals.append(n.val)\n        walk(n.right)\n    walk(root)\n    return vals[k - 1]"],
  wrongCode:"def kthSmallest(root, k):\n    vals = []\n    def walk(n):\n        if not n:\n            return\n        vals.append(n.val)\n        walk(n.left)\n        walk(n.right)\n    walk(root)\n    return vals[k - 1]",
  tests:[{args:[[3,1,4,null,2],1],want:1},{args:[[5,3,6,2,4,null,null,1],3],want:3},{args:[[1],1],want:1},{args:[[2,1,3],3],want:3}]}));

/* ---------- 11. recap ---------- */
scenes.push({id:"recap",phase:"recap",kind:"check",
  say:"One rule, smaller left and bigger right, and four ways to use it.",
  prompt:"Tap a problem, then the BST move it uses.",
  explain:"Ranges for 98, the split point for 235, in-order counting for 230, and the preorder top splitting the inorder list for 105. Next lesson: heaps.",
  mount:function(stage,api){
    var probs=[["98 Validate BST","range"],["235 Lowest Common Ancestor","split"],["230 Kth Smallest","count"],["105 Build from Orders","pre"]];
    var items=[{label:"pass a range down",value:"range"},{label:"walk to the split",value:"split"},{label:"in-order, stop at k",value:"count"},{label:"preorder[0] splits inorder",value:"pre"}];
    var WHY={range:"carries a low and high limit down to every node",split:"walks down until the two values go different ways",count:"reads smallest first and stops at the kth",pre:"takes the top from preorder and finds it in inorder"};
    return T.recap(stage,api,probs,items,WHY);
  }});

window.LESSON={id:"trees-c",title:"Trees C: BST Rules",emoji:"📚",minutes:11,
  goal:"Use the binary search tree rule, smaller left and bigger right, to search, validate, count and rebuild.",
  review_next:["Validate BST (LC 98)","Kth Smallest in a BST (LC 230)","Construct from Preorder and Inorder (LC 105)"],
  scenes:scenes};
})();
