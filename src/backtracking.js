/* @uses tree-kit.js */
/* Lesson 9: Backtracking. World: a pizza builder. Each topping is "take it or skip it" on a decision tree. */
(function(){
var K=LAB.kit, el=K.el, svg=K.svg, wait=K.wait, T=TREE;
var scenes=[];
var TOP=[{k:"M",name:"mushroom",c:"#b07a48"},{k:"P",name:"pepper",c:"#22b866"},{k:"O",name:"olive",c:"#7a5cff"}];
var TOPM={};TOP.forEach(function(t){TOPM[t.k]=t;});
document.head.appendChild(el("style",{text:
".bt-row{display:flex;gap:6px;justify-content:center;flex-wrap:wrap;margin:6px 0;min-height:34px}"+
".bt-chip{min-width:34px;height:30px;padding:0 8px;border-radius:9px;background:#fff;border:2px solid #dfe2ea;font:900 13px ui-monospace,Menlo,monospace;display:inline-flex;align-items:center;justify-content:center;gap:3px;color:#23252b;animation:rise .2s ease}"+
".bt-chip.dash{border-style:dashed;color:#9aa0b2}"+
".bt-log{font:700 13px/1.5 ui-monospace,Menlo,monospace;background:#fff;border:2px solid #dfe2ea;border-radius:10px;padding:6px 10px;min-height:44px;margin-top:8px;white-space:pre-wrap}"+
".bt-coin{width:36px;height:36px;border-radius:50%;background:#ffd36b;border:2px solid #e0a800;border-bottom-width:4px;font:900 14px ui-monospace,Menlo,monospace;color:#5a4300;display:inline-flex;align-items:center;justify-content:center;animation:rise .2s ease}"+
".k-btn.coin{background:#ffd36b;color:#5a4300;box-shadow:0 3px 0 #e0a800;min-width:48px}"+
".bt-keys{display:flex;gap:10px;justify-content:center;margin:4px 0 8px}"+
".bt-key{width:66px;height:58px;border-radius:12px;background:#fff;border:2px solid #dfe2ea;border-bottom-width:4px;display:flex;flex-direction:column;align-items:center;justify-content:center;font:900 20px ui-monospace,Menlo,monospace;color:#23252b}"+
".bt-key small{font-size:12px;color:#7b8090;letter-spacing:2px}"}));

function chip(keys,cls){var c=el("span",{cls:"bt-chip"+(cls?" "+cls:"")});
  if(!keys.length)c.textContent="plain";else keys.split("").forEach(function(k){c.appendChild(el("span",{style:{color:TOPM[k].c},text:k}));});return c;}
function desc(keys){return keys?keys.split("").map(function(k){return TOPM[k].name;}).join(" + "):"plain";}
function pizza(sel){var r=svg("svg",{viewBox:"0 0 120 120",width:120,height:120,"data-visual":"pizza",style:"display:block;margin:0 auto"});
  r.appendChild(svg("circle",{cx:60,cy:60,r:56,fill:"#f2c27b",stroke:"#d99a4e","stroke-width":3}));
  r.appendChild(svg("circle",{cx:60,cy:60,r:46,fill:"#ff8a65"}));
  [[46,48],[72,44],[60,74],[40,76],[80,72]].forEach(function(p){r.appendChild(svg("circle",{cx:p[0],cy:p[1],r:9,fill:"#ffe08a",opacity:.9}));});
  if(sel.M)[[40,40],[76,66],[52,84]].forEach(function(p){r.appendChild(svg("circle",{cx:p[0],cy:p[1],r:7,fill:TOPM.M.c,stroke:"#7d5128","stroke-width":2}));});
  if(sel.P)[[70,34],[34,64],[86,50]].forEach(function(p){r.appendChild(svg("circle",{cx:p[0],cy:p[1],r:6,fill:"none",stroke:TOPM.P.c,"stroke-width":4}));});
  if(sel.O)[[58,56],[46,92],[82,84],[62,26]].forEach(function(p){r.appendChild(svg("circle",{cx:p[0],cy:p[1],r:5,fill:TOPM.O.c}));r.appendChild(svg("circle",{cx:p[0],cy:p[1],r:2,fill:"#ff8a65"}));});
  return r;}
/* decision tree: L = levels [{k,c}], node ids are bit strings ("1" = take, left). st = {at, leaf:{id:"done"|"sel"|"good"|"bad"}, label(id), onLeaf(id)} */
var LEAF={done:["#e2f7ea","#22b866"],good:["#e2f7ea","#22b866"],sel:["#fff0d6","#ff8a00"],bad:["#ffe1e1","#ff5c5c"]};
function dtree(L,st){st=st||{};var n=L.length,SP=n>=3?42:66,LX=34,DY=n>=3?50:58,TY=16,W=LX+(1<<n)*SP+4,H=TY+n*DY+22,at=st.at;
  var r=svg("svg",{viewBox:"0 0 "+W+" "+H,width:"100%","data-visual":"tree",style:"display:block;max-width:"+Math.round(W*1.1)+"px;margin:0 auto"});
  function idx(s){var v=0;for(var k=0;k<s.length;k++)if(s[k]==="0")v+=1<<(n-1-k);return v;}
  function X(s){return LX+(idx(s)+((1<<(n-s.length))-1)/2)*SP+SP/2;}
  function Y(s){return TY+s.length*DY;}
  var all=[""];for(var d=0;d<n;d++)all.filter(function(s){return s.length===d;}).forEach(function(s){all.push(s+"1",s+"0");});
  for(d=0;d<n;d++)r.appendChild(svg("text",{x:2,y:TY+d*DY+DY/2+4,"font-size":12,"font-weight":900,fill:L[d].c,text:L[d].k+"?"}));
  all.forEach(function(s){if(s.length===n)return;var dd=s.length;[["1",L[dd].c],["0","#c4c9d6"]].forEach(function(e){var c=s+e[0],on=at!=null&&at.indexOf(c)===0;
    r.appendChild(svg("line",{x1:X(s),y1:Y(s),x2:X(c),y2:Y(c),stroke:e[1],"stroke-width":on?5:2.5,"stroke-dasharray":e[0]==="0"?"5 4":"none","stroke-linecap":"round",opacity:at!=null&&!on?.5:1}));});});
  all.forEach(function(s){var x=X(s),y=Y(s);
    if(s.length<n){if(at===s)r.appendChild(svg("circle",{cx:x,cy:y,r:13,fill:"none",stroke:"#ffb800","stroke-width":3.5}));
      r.appendChild(svg("circle",{cx:x,cy:y,r:8,fill:at!=null&&at.indexOf(s)===0?"#5b8cff":"#b4bccf",stroke:"#fff","stroke-width":2.5}));return;}
    var lab=st.label?st.label(s):s.split("").map(function(b,k){return b==="1"?L[k].k:"";}).join("")||"plain";
    var m=st.leaf&&st.leaf[s],col=m?LEAF[m]:at===s?["#fff3c4","#ffb800"]:["#fff","#dfe2ea"],w=SP-6,g=svg("g",{style:st.onLeaf?"cursor:pointer":""});
    g.appendChild(svg("rect",{x:x-w/2,y:y-11,width:w,height:24,rx:7,fill:col[0],stroke:col[1],"stroke-width":2}));
    g.appendChild(svg("text",{x:x,y:y+5,"text-anchor":"middle","font-size":n>=3?11:13,"font-weight":900,fill:"#23252b","font-family":"ui-monospace,Menlo,monospace",style:"pointer-events:none",text:lab}));
    if(st.onLeaf)g.addEventListener("click",function(){st.onLeaf(s);});r.appendChild(g);});
  return r;}
function lst(a){return "["+a.map(function(x){return Array.isArray(x)?lst(x):String(x);}).join(", ")+"]";}

/* ---------- 1. hook: bake every pizza ---------- */
scenes.push({id:"hook",phase:"hook",kind:"auto",
  say:"Welcome to the pizza builder! There are three toppings: mushroom, pepper and olive. Every pizza either has each topping or it doesn't.",
  prompt:"Toggle toppings and tap **Bake** to add a pizza to the menu. Bake every different one, plain included.",
  explain:"8 pizzas. Each topping doubles the count, so 3 toppings give 2 × 2 × 2. Listing every option like this is LeetCode 78, Subsets, and the method is called backtracking.",
  more:"n items have 2ⁿ subsets. That's why backtracking is fine for n up to about 20 and hopeless for n = 100.",
  mount:function(stage,api){
    var sel,menu,pz=el("div"),acts=el("div",{cls:"tk-acts"}),row=el("div",{cls:"bt-row","data-visual":"menu"}),nt=T.note();
    stage.appendChild(pz);stage.appendChild(acts);stage.appendChild(nt);stage.appendChild(row);
    function key(){return TOP.filter(function(t){return sel[t.k];}).map(function(t){return t.k;}).join("");}
    function draw(){pz.innerHTML="";pz.appendChild(pizza(sel));acts.innerHTML="";
      TOP.forEach(function(t){var b=el("button",{cls:"k-btn"+(sel[t.k]?"":" dim"),text:t.name,onclick:function(){sel[t.k]=!sel[t.k];K.beep("tap");draw();}});if(sel[t.k]){b.style.background=t.c;b.style.boxShadow="0 3px 0 rgba(0,0,0,.25)";}acts.appendChild(b);});
      acts.appendChild(el("button",{cls:"k-btn ok",text:"Bake",onclick:function(){bake();}}));
      row.innerHTML="";menu.forEach(function(k){row.appendChild(chip(k));});nt.textContent="menu: "+menu.length+" pizza"+(menu.length===1?"":"s");}
    function init(){sel={M:false,P:false,O:false};menu=[];draw();}
    init();
    function bake(){var k=key();if(menu.indexOf(k)>=0){api.miss("The "+desc(k)+" pizza is already on the menu. Change a topping.");return;}
      menu.push(k);K.beep("step");draw();if(menu.length===8)api.done(true);}
    async function auto(d){init();for(var m=7;m>=0;m--){sel={M:!!(m&4),P:!!(m&2),O:!!(m&1)};draw();await wait(d);bake();}}
    return {reset:init,solve:function(){return auto(0);},reveal:function(){return auto(300);},wrong:function(){init();bake();bake();}};
  }});

/* ---------- 2. explore: the decision tree ---------- */
scenes.push({id:"tree",phase:"explore",kind:"auto",
  say:"Here's every pizza as a decision tree. Each floor asks about one topping: take it or skip it. The 8 leaves at the bottom are the 8 pizzas.",
  prompt:"Fill each order. Tap **take** or **skip** on every floor to reach the right leaf.",
  explain:"Every path from top to bottom is one set of choices, and every leaf is one answer. Backtracking is a walk through this tree.",
  more:"The tree has one floor per item, so a path is n choices deep. That's also how deep the recursion goes.",
  mount:function(stage,api){
    var ORD=["PO","M"],o,at,doneL,box=el("div"),nt=T.note(),acts=el("div",{cls:"tk-acts"});stage.appendChild(box);stage.appendChild(nt);stage.appendChild(acts);
    function draw(){box.innerHTML="";box.appendChild(dtree(TOP,{at:at,leaf:doneL}));acts.innerHTML="";
      if(o>=ORD.length){nt.textContent="both orders ready";return;}
      nt.textContent="order "+(o+1)+": "+desc(ORD[o]);var t=TOP[at.length];if(!t)return;
      acts.appendChild(el("button",{cls:"k-btn",text:"take "+t.name,onclick:function(){act("1");}}));
      acts.appendChild(el("button",{cls:"k-btn dim",text:"skip "+t.name,onclick:function(){act("0");}}));}
    function init(){o=0;at="";doneL={};draw();}
    init();
    function want(){return ORD[o].indexOf(TOP[at.length].k)>=0?"1":"0";}
    function act(b){if(o>=ORD.length)return;var t=TOP[at.length];
      if(b!==want()){api.miss("This order is "+desc(ORD[o])+", so it "+(b==="1"?"has no ":"needs ")+t.name+". "+(b==="1"?"Skip":"Take")+" it.");return;}
      at+=b;K.beep("step");if(at.length===3){doneL[at]="done";o++;if(o>=ORD.length){draw();api.done(true);return;}at="";}draw();}
    async function auto(d){init();while(o<ORD.length){await wait(d);act(want());}}
    return {reset:init,solve:function(){return auto(0);},reveal:function(){return auto(450);},wrong:function(){init();act("1");}};
  }});

/* ---------- 3. explore: choose, explore, unchoose ---------- */
scenes.push({id:"walk",phase:"explore",kind:"auto",
  say:"Code walks the tree with one list, `path`. Going down a take edge appends, and coming back pops, so `path` always matches where you stand.",
  prompt:"Walk the whole tree for M and P, trying **take** before skip. **Save** each leaf you reach.",
  explain:"`path.pop()` is the unchoose step: it undoes the append so the skip branch starts clean. Choose, explore, unchoose is the whole pattern.",
  more:"The pop waits until the entire take subtree is finished. That's why recursion fits: the call stack remembers where to come back to.",
  mount:function(stage,api){
    var n=2,L=TOP.slice(0,2),at,path,res,stg,saved,fin,box=el("div"),acts=el("div",{cls:"tk-acts"}),lg=el("div",{cls:"bt-log"});
    var cv=K.code(["def dfs(i):","    if i == len(tops):","        res.append(path[:])","        return","    path.append(tops[i])","    dfs(i + 1)","    path.pop()","    dfs(i + 1)"]);
    [["take ↙","take",""],["pop, skip ↘","skip","alt"],["save","save","ok"],["back ↑","back","dim"]].forEach(function(b){acts.appendChild(el("button",{cls:"k-btn"+(b[2]?" "+b[2]:""),text:b[0],onclick:function(){act(b[1]);}}));});
    stage.appendChild(box);stage.appendChild(acts);stage.appendChild(lg);stage.appendChild(cv.el);
    function draw(){box.innerHTML="";var lf={};Object.keys(saved).forEach(function(s){lf[s]="done";});box.appendChild(dtree(L,{at:fin?null:at,leaf:lf}));
      lg.textContent="path = "+lst(path)+"\nres  = "+lst(res);}
    function init(){at="";path=[];res=[];stg={};saved={};fin=false;cv.clear();draw();}
    init();
    function exp(){if(at.length===n)return saved[at]?"back":"save";var s=stg[at]||0;return s===0?"take":s===1?"skip":"back";}
    function why(k,e,d){if(e==="save")return "Every topping is decided here, so this leaf is a pizza. **Save** it before going back.";
      if(k==="save")return "Only save at a leaf, when every topping is decided.";
      if(e==="take")return k==="skip"?"Try **take** first: append "+L[d].k+", then explore below it.":"You haven't tried taking "+L[d].name+" yet.";
      if(e==="skip")return k==="take"?"You already explored taking "+L[d].name+". Pop it and try skipping.":"You haven't tried skipping "+L[d].name+" yet.";
      return d===n?"This pizza is saved. Go **back** up.":"Both branches under here are done. Go **back** up.";}
    function act(k){if(fin)return;var e=exp(),d=at.length;if(k!==e){api.miss(why(k,e,d));return;}
      if(k==="take"){path.push(L[d].k);at+="1";cv.on(5);}
      else if(k==="skip"){path.pop();at+="0";cv.on(7);}
      else if(k==="save"){res.push(path.slice());saved[at]=1;cv.on(3);}
      else{if(at===""){fin=true;cv.clear();draw();api.done(true);return;}var ch=at;at=at.slice(0,-1);stg[at]=ch[ch.length-1]==="1"?1:2;cv.on(ch.length===n?4:0);}
      K.beep("step");draw();}
    async function auto(d){init();while(!fin){await wait(d);act(exp());}}
    return {reset:init,solve:function(){return auto(0);},reveal:function(){return auto(380);},wrong:function(){init();act("skip");}};
  }});

/* ---------- 4. name: holes in subsets ---------- */
scenes.push({id:"code",phase:"name",kind:"check",
  say:"Here's that walk as LeetCode 78, Subsets.",
  prompt:"Fill each **?**, then **Check** to run it on `[1, 2]`.",
  explain:"Save a **copy** with `path[:]`, recurse on `i + 1`, and unchoose with `path.pop()`. That's O(n · 2ⁿ): 2ⁿ leaves, each copied in O(n).",
  more:"`path[:]` and `list(path)` both copy. The boss later shows what happens without a copy.",
  mount:function(stage,api){
    var fill={a:null,b:null,c:null},cur="a",out=el("div",{cls:"bt-log",text:"want [[1, 2], [1], [2], []]"});
    var BL=["path[:]","path","i + 1","i","path.pop()","path.clear()"].map(function(x){return {label:x,value:x};});
    var cv=K.code(["def subsets(nums):","    res, path = [], []","    def dfs(i):","        if i == len(nums):","            res.append({{a}})","            return","        path.append(nums[i])","        dfs({{b}})","        {{c}}","        dfs(i + 1)","    dfs(0)","    return res"],{onHole:function(h){cur=h;paint();}});
    var tl=K.tiles({items:BL,onChange:function(x){if(!x.length)return;fill[cur]=x[0];var nx=["a","b","c"].filter(function(h){return !fill[h];})[0];if(nx)cur=nx;tl.set([]);paint();K.beep("tap");}});
    stage.appendChild(cv.el);stage.appendChild(tl.el);stage.appendChild(out);
    function paint(){["a","b","c"].forEach(function(h){var e=cv.hole(h);e.textContent=fill[h]||"?";e.className="k-hole"+(fill[h]?" full":"")+(cur===h?" sel":"");});api.ready(!!(fill.a&&fill.b&&fill.c));}
    paint();
    function run(){if(["path[:]","path"].indexOf(fill.a)<0||["i + 1","i"].indexOf(fill.b)<0||["path.pop()","path.clear()"].indexOf(fill.c)<0)return {err:"SyntaxError: a piece doesn't fit its slot"};
      if(fill.b==="i")return {err:"RecursionError: maximum recursion depth exceeded"};
      var N=[1,2],path=[],res=[];(function dfs(i){if(i===N.length){res.push(fill.a==="path[:]"?path.slice():path);return;}path.push(N[i]);dfs(i+1);if(fill.c==="path.pop()")path.pop();else path.length=0;dfs(i+1);})(0);
      return {r:lst(res)};}
    async function check(){var x=run();await wait(LAB.fast?0:250);
      if(x.err){out.textContent="💥 "+x.err;return {ok:false,why:fill.b==="i"?"`dfs(i)` calls itself with the same `i` forever. Move to the next number: `i + 1`.":"Save a list, recurse on a number, and undo with a list method."};}
      out.textContent="returns "+x.r+"\nwant    [[1, 2], [1], [2], []]";if(x.r==="[[1, 2], [1], [2], []]")return {ok:true};
      if(fill.a!=="path[:]")return {ok:false,why:"`res` holds the same `path` list 4 times, and it ends empty. Save a copy: `path[:]`."};
      return {ok:false,why:"`path.clear()` wipes **every** choice, even ones made higher up the tree. Undo only the last one: `path.pop()`."};}
    return {check:check,retry:function(){paint();},reset:function(){fill={a:null,b:null,c:null};cur="a";out.textContent="want [[1, 2], [1], [2], []]";paint();},
      solve:function(){fill={a:"path[:]",b:"i + 1",c:"path.pop()"};paint();},wrong:function(){fill={a:"path",b:"i + 1",c:"path.pop()"};paint();},
      reveal:async function(){fill={a:"path[:]",b:"i + 1",c:"path.pop()"};paint();await check();}};
  }});

/* ---------- 5. practice: permutations ---------- */
scenes.push({id:"perms",phase:"practice",kind:"auto",
  say:"LeetCode 46, Permutations: friends 1, 2 and 3 line up for slices in every possible order. Now each floor can pick **any** friend who isn't in line yet.",
  prompt:"Tap a friend to add them, and **back ↑** to pop the last one. Find all 6 orders.",
  explain:"6 = 3 × 2 × 1 orders. In code, loop over `nums` and skip anything already in `path`. Append, recurse, pop stays the same.",
  more:"`x in path` costs O(n). A `used` set makes the check O(1), which helps on bigger inputs.",
  mount:function(stage,api){
    var path,found,line=el("div",{cls:"bt-row","data-visual":"line"}),nt=T.note(),acts=el("div",{cls:"tk-acts"}),row=el("div",{cls:"bt-row"});
    [1,2,3].forEach(function(x){acts.appendChild(el("button",{cls:"k-btn",text:"friend "+x,onclick:function(){tap(x);}}));});
    acts.appendChild(el("button",{cls:"k-btn dim",text:"back ↑",onclick:function(){back();}}));
    stage.appendChild(line);stage.appendChild(nt);stage.appendChild(acts);stage.appendChild(row);
    function draw(){line.innerHTML="";for(var i=0;i<3;i++)line.appendChild(el("span",{cls:"bt-chip"+(path[i]?"":" dash"),text:path[i]?String(path[i]):"spot "+(i+1)}));
      row.innerHTML="";found.forEach(function(k){row.appendChild(el("span",{cls:"bt-chip",text:k.split("").join(" ")}));});
      nt.textContent="found "+found.length+" of 6"+(path.length===3&&found.indexOf(path.join(""))>=0?"  ·  pop back for more":"");}
    function init(){path=[];found=[];draw();}
    init();
    function tap(x){if(found.length>=6)return;if(path.length===3){api.miss("The line is full. Tap **back ↑** to pop the last friend.");return;}
      if(path.indexOf(x)>=0){api.miss("Friend "+x+" is already in line. Each friend gets one spot.");return;}
      path.push(x);if(path.length===3&&found.indexOf(path.join(""))<0)found.push(path.join(""));K.beep("step");draw();if(found.length===6)api.done(true);}
    function back(){if(found.length>=6)return;if(!path.length){api.miss("The line is empty. Tap a friend to start.");return;}path.pop();K.beep("tap");draw();}
    function seq(){var a=[];(function d(p){if(p.length===3)return;for(var x=1;x<=3;x++){if(p.indexOf(x)>=0)continue;a.push(x);p.push(x);d(p);p.pop();a.push("back");}})([]);return a;}
    async function auto(d){init();var s=seq();for(var i=0;i<s.length&&found.length<6;i++){await wait(d);if(s[i]==="back")back();else tap(s[i]);}}
    return {reset:init,solve:function(){return auto(0);},reveal:function(){return auto(260);},wrong:function(){init();tap(1);tap(1);}};
  }});

/* ---------- 6. practice: combination sum ---------- */
scenes.push({id:"coins",phase:"practice",kind:"auto",
  say:"LeetCode 39, Combination Sum: pay exactly 7 with coins 2, 3, 6 and 7, reusing any coin. To avoid repeats like 2, 3, 2, never go back to a smaller coin.",
  prompt:"Tap coins to build a pile and **back ↑** to pop one. Find every pile that makes 7.",
  explain:"[2, 2, 3] and [7]. Reuse means the next call stays on index `i` instead of `i + 1`, and never looking back means no repeats. A branch stops as soon as the sum passes 7.",
  more:"Sort the coins first and you can `break` the loop once a coin is too big, since every later coin is bigger too.",
  mount:function(stage,api){
    var C=[2,3,6,7],pile,found,pl=el("div",{cls:"bt-row","data-visual":"pile"}),nt=T.note(),acts=el("div",{cls:"tk-acts"}),row=el("div",{cls:"bt-row"});
    C.forEach(function(c){acts.appendChild(el("button",{cls:"k-btn coin",text:String(c),onclick:function(){tap(c);}}));});
    acts.appendChild(el("button",{cls:"k-btn dim",text:"back ↑",onclick:function(){back();}}));
    stage.appendChild(pl);stage.appendChild(nt);stage.appendChild(acts);stage.appendChild(row);
    function sum(){return pile.reduce(function(a,b){return a+b;},0);}
    function draw(){pl.innerHTML="";if(!pile.length)pl.appendChild(el("span",{cls:"bt-chip dash",text:"empty pile"}));pile.forEach(function(c){pl.appendChild(el("span",{cls:"bt-coin",text:String(c)}));});
      var s=sum();nt.textContent="sum "+s+" of 7"+(s>7?"  ·  over: dead end":s===7?"  ·  makes 7!":"");nt.style.color=s>7?"#ff5c5c":s===7?"#178a4b":"#23252b";
      row.innerHTML="";found.forEach(function(k){row.appendChild(el("span",{cls:"bt-chip",text:k.split(",").join(" + ")}));});}
    function init(){pile=[];found=[];draw();}
    init();
    function tap(c){if(found.length>=2)return;var s=sum();if(s>=7){api.miss(s===7?"This pile already makes 7. Pop back to look for another.":"This pile is over 7, a dead end. Pop back.");return;}
      var last=pile[pile.length-1];if(last!=null&&c<last){api.miss("Going back to "+c+" after "+last+" rebuilds a pile you'd count in another order. Pick "+last+" or bigger.");return;}
      pile.push(c);if(sum()===7&&found.indexOf(pile.join(","))<0)found.push(pile.join(","));K.beep("step");draw();if(found.length===2)api.done(true);}
    function back(){if(found.length>=2)return;if(!pile.length){api.miss("The pile is empty. Tap a coin to start.");return;}pile.pop();K.beep("tap");draw();}
    var SEQ=[2,2,3,"back","back","back",7];
    async function auto(d){init();for(var i=0;i<SEQ.length;i++){await wait(d);if(SEQ[i]==="back")back();else tap(SEQ[i]);}}
    return {reset:init,solve:function(){return auto(0);},reveal:function(){return auto(380);},wrong:function(){init();tap(3);tap(2);}};
  }});

/* ---------- 7. practice: letter combinations ---------- */
scenes.push({id:"phone",phase:"practice",kind:"check",
  say:"LeetCode 17, Letter Combinations: on a phone keypad, 2 means a, b or c, and 3 means d, e or f. Each digit is one floor of the tree, and each letter is a branch.",
  prompt:"How many letter combos does `\"23\"` make? Pick one, then **Check**.",
  explain:"9: three branches on the first floor, then three under each. The code loops over the letters for `digits[i]`, appends, recurses with `i + 1`, then pops.",
  more:"Digit 7 has four letters (pqrs), so its floor is 4 wide. The answer count is the product of the floor widths.",
  mount:function(stage,api){
    var pick=null,box=el("div");
    stage.appendChild(el("div",{cls:"bt-keys"},el("div",{cls:"bt-key"},"2",el("small",{text:"abc"})),el("div",{cls:"bt-key"},"3",el("small",{text:"def"}))));stage.appendChild(box);
    var tl=K.tiles({items:[{label:"5",value:"5"},{label:"6",value:"6"},{label:"9",value:"9"}],onChange:function(x){pick=x[0]||null;api.ready(!!pick);}});stage.appendChild(tl.el);
    function draw(full){box.innerHTML="";var W=316,r=svg("svg",{viewBox:"0 0 "+W+" 132",width:"100%","data-visual":"tree",style:"display:block;max-width:340px;margin:0 auto"});
      var L1="abc",L2="def",rx=W/2;r.appendChild(svg("circle",{cx:rx,cy:12,r:7,fill:"#5b8cff"}));
      L1.split("").forEach(function(a,i){var x=W/6+i*W/3;r.appendChild(svg("line",{x1:rx,y1:12,x2:x,y2:56,stroke:"#5b8cff","stroke-width":2.5}));
        r.appendChild(svg("circle",{cx:x,cy:58,r:13,fill:"#5b8cff",stroke:"#fff","stroke-width":2.5}));r.appendChild(svg("text",{x:x,y:63,"text-anchor":"middle","font-size":14,"font-weight":900,fill:"#fff",text:a}));
        if(!full){r.appendChild(svg("text",{x:x,y:106,"text-anchor":"middle","font-size":16,"font-weight":900,fill:"#9aa0b2",text:"?"}));return;}
        L2.split("").forEach(function(b,j){var lx=x+(j-1)*34;r.appendChild(svg("line",{x1:x,y1:70,x2:lx,y2:100,stroke:"#22b866","stroke-width":2}));
          r.appendChild(svg("rect",{x:lx-15,y:100,width:30,height:22,rx:6,fill:"#e2f7ea",stroke:"#22b866","stroke-width":1.5}));
          r.appendChild(svg("text",{x:lx,y:115.5,"text-anchor":"middle","font-size":12,"font-weight":900,fill:"#23252b","font-family":"ui-monospace,Menlo,monospace",text:a+b}));});});
      box.appendChild(r);}
    draw(false);
    return {check:function(){draw(true);if(pick==="9"){tl.mark(function(v){return v==="9"?"good":null;});return {ok:true};}
        tl.mark(function(v){return v===pick?"bad":null;});
        return {ok:false,why:pick==="6"?"6 would be 3 + 3, one letter from either key. Each combo takes a letter from **each** key, so it's 3 × 3.":"Count the leaves: every first letter gets all three second letters."};},
      retry:function(){tl.mark(function(){return null;});draw(false);},reset:function(){tl.set([]);tl.mark(function(){return null;});draw(false);},
      solve:function(){tl.set(["9"]);},wrong:function(){tl.set(["6"]);},reveal:async function(){tl.set(["9"]);draw(true);}};
  }});

/* ---------- 8. practice: duplicates (90 / 40) ---------- */
scenes.push({id:"dupes",phase:"practice",kind:"check",
  say:"LeetCode 90, Subsets II: now the numbers are [1, 2, 2], with two of the same. The plain take-or-skip tree builds some subsets twice.",
  prompt:"Tap the **2** leaves that repeat an earlier leaf, then **Check**.",
  explain:"Sort first so copies sit side by side. When you skip a number, skip all its copies too, with a `while` loop that moves `i` past them. LeetCode 40, Combination Sum II, uses the same trick.",
  more:"The repeats come from skipping the first 2 and then taking the second one. That builds the same subset as taking the first 2.",
  mount:function(stage,api){
    var V=[1,2,2],L=[{k:"1",c:"#5b8cff"},{k:"2",c:"#22b866"},{k:"2",c:"#22b866"}],sel=[],marks=null,box=el("div"),nt=T.note();stage.appendChild(box);stage.appendChild(nt);
    function lab(s){var a=[];s.split("").forEach(function(b,k){if(b==="1")a.push(V[k]);});return a.length?a.join(" "):"[]";}
    function py(s){var l=lab(s);return l==="[]"?l:"["+l.replace(/ /g,", ")+"]";}
    var PAIRS=[["110","101"],["010","001"]];
    function draw(){var lf={};sel.forEach(function(s){lf[s]=marks?(marks[s]?"good":"bad"):"sel";});box.innerHTML="";
      box.appendChild(dtree(L,{leaf:lf,label:lab,onLeaf:function(s){var i=sel.indexOf(s);if(i>=0)sel.splice(i,1);else{if(sel.length===2)sel.shift();sel.push(s);}marks=null;K.beep("tap");draw();}}));
      nt.textContent=sel.length?"picked: "+sel.map(py).join(" and "):"tap a leaf";api.ready(sel.length===2);}
    draw();
    function good(){return sel.length===2&&PAIRS.every(function(p){return sel.filter(function(s){return p.indexOf(s)>=0;}).length===1;});}
    return {check:function(){var ok=good();marks={};sel.forEach(function(s){marks[s]=ok||PAIRS.some(function(p){return p.indexOf(s)>=0;})&&sel.filter(function(t){return p0(t,s);}).length===1;});draw();
        if(ok)return {ok:true};
        var lone=sel.filter(function(s){return !PAIRS.some(function(p){return p.indexOf(s)>=0;});})[0];
        if(lone)return {ok:false,why:py(lone)+" only shows up once. Look for two leaves with the same numbers."};
        return {ok:false,why:"Those two are copies of each other, so one of them is fine. There's a second pair of matching leaves too."};},
      retry:function(){marks=null;draw();},reset:function(){sel=[];marks=null;draw();},
      solve:function(){sel=["101","001"];marks=null;draw();},wrong:function(){sel=["111","110"];marks=null;draw();},
      reveal:async function(){sel=["101","001"];marks={"101":true,"001":true};draw();}};
    function p0(t,s){return PAIRS.some(function(p){return p.indexOf(s)>=0&&p.indexOf(t)>=0;});}
  }});

/* ---------- 9. make: type 78 ---------- */
var SUBSORT="\ndef run(nums):\n    return sorted(sorted(s) for s in subsets(nums))\n";
scenes.push(PYCODE.scene({id:"type78",phase:"make",
  say:"Your turn to type Subsets. Keep one `path`, save a copy at each leaf, and pop after the take branch.",
  prompt:"Write `subsets(nums)`, then press **Check** to run 4 tests. Any order of subsets is fine.",
  explain:"LeetCode 78, written by you. Next, the boss: one missing copy that turns every answer into an empty list.",
  more:"A loop version builds the same answer: start with `[[]]`, and for each number add it to a copy of every subset so far.",
  lc:"78 · Subsets",task:"Return every subset of `nums` (all numbers are different). Any order is fine.",
  example:"<code>[1,2]</code> → <code>[[1,2],[1],[2],[]]</code>",
  fn:"run",call:"subsets",hidden:SUBSORT,starter:"def subsets(nums):\n    ",
  solution:"def subsets(nums):\n    res, path = [], []\n\n    def dfs(i):\n        if i == len(nums):\n            res.append(path[:])\n            return\n        path.append(nums[i])\n        dfs(i + 1)\n        path.pop()\n        dfs(i + 1)\n\n    dfs(0)\n    return res",
  alt:["def subsets(nums):\n    res = [[]]\n    for x in nums:\n        res += [s + [x] for s in res]\n    return res"],
  wrongCode:"def subsets(nums):\n    res, path = [], []\n\n    def dfs(i):\n        if i == len(nums):\n            res.append(path)\n            return\n        path.append(nums[i])\n        dfs(i + 1)\n        path.pop()\n        dfs(i + 1)\n\n    dfs(0)\n    return res",
  tests:[{args:[[1,2,3]],want:[[],[1],[1,2],[1,2,3],[1,3],[2],[2,3],[3]]},{args:[[0]],want:[[],[0]]},{args:[[1,2]],want:[[],[1],[1,2],[2]]},{args:[[3,1]],want:[[],[1],[1,3],[3]]}]}));

/* ---------- 10. boss: append path without a copy ---------- */
scenes.push({id:"alias",phase:"boss",kind:"check",
  say:"Boss time. A classmate's Subsets saves with `res.append(path)`, no copy. They run it on `[1, 2]`.",
  prompt:"What does it return? Pick one, then **Check** to watch it run.",
  explain:"Four empty lists. `res` stored the same list object four times, and the last pop left `path` empty. `path[:]` saves a snapshot instead.",
  more:"A Python name points at an object. `res.append(path)` stores a pointer to the one shared list, so every later append and pop shows up in all four slots.",
  mount:function(stage,api){
    var pick=null,box=el("div"),lg=el("div",{cls:"bt-log"});stage.appendChild(box);
    var tl=K.tiles({items:[{label:"[[1, 2], [1], [2], []]",value:"right"},{label:"[[], [], [], []]",value:"empty"},{label:"[[1, 2], [1, 2], [1, 2], [1, 2]]",value:"full"}],onChange:function(x){pick=x[0]||null;api.ready(!!pick);}});
    stage.appendChild(tl.el);stage.appendChild(lg);
    function draw(path,n){box.innerHTML="";var r=svg("svg",{viewBox:"0 0 300 132",width:"100%","data-visual":"alias",style:"display:block;max-width:320px;margin:0 auto"});
      for(var j=0;j<4;j++){var x=12+j*72,on=j<n;if(on)r.appendChild(svg("line",{x1:x+30,y1:40,x2:150,y2:92,stroke:"#ff8a00","stroke-width":2.5}));
        r.appendChild(svg("rect",{x:x,y:8,width:60,height:32,rx:8,fill:on?"#fff0d6":"#fff",stroke:on?"#ff8a00":"#dfe2ea","stroke-width":2,"stroke-dasharray":on?"none":"4 3"}));
        r.appendChild(svg("text",{x:x+30,y:29,"text-anchor":"middle","font-size":12,"font-weight":900,fill:on?"#23252b":"#9aa0b2","font-family":"ui-monospace,Menlo,monospace",text:on?lst(path):"res["+j+"]"}));}
      r.appendChild(svg("rect",{x:80,y:92,width:140,height:34,rx:9,fill:"#e8efff",stroke:"#5b8cff","stroke-width":2.5}));
      r.appendChild(svg("text",{x:150,y:114,"text-anchor":"middle","font-size":13,"font-weight":900,fill:"#23252b","font-family":"ui-monospace,Menlo,monospace",text:"path = "+lst(path)}));
      box.appendChild(r);}
    draw([],0);
    var STEPS=[["append 1",[1],0],["append 2",[1,2],0],["save",[1,2],1],["pop",[1],1],["save",[1],2],["pop",[],2],["append 2",[2],2],["save",[2],3],["pop",[],3],["save",[],4]];
    async function show(){lg.textContent="";for(var i=0;i<STEPS.length;i++){var s=STEPS[i];draw(s[1],s[2]);lg.textContent=s[0]+(s[0]==="save"?" → res["+(s[2]-1)+"] points at path":"");await wait(LAB.fast?0:420);}
      lg.textContent="returns [[], [], [], []]";}
    return {check:async function(){await show();if(pick==="empty"){tl.mark(function(v){return v==="empty"?"good":null;});return {ok:true};}
        tl.mark(function(v){return v===pick?"bad":null;});
        return {ok:false,why:pick==="right"?"That's what `path[:]` gives. Without the copy, all four slots point at one list, and that list ends empty.":"All four slots do share one list, but it doesn't stay at [1, 2]. The last pop empties it."};},
      retry:function(){tl.mark(function(){return null;});lg.textContent="";draw([],0);},reset:function(){tl.set([]);tl.mark(function(){return null;});lg.textContent="";draw([],0);},
      solve:function(){tl.set(["empty"]);},wrong:function(){tl.set(["right"]);},reveal:async function(){tl.set(["empty"]);await show();}};
  }});

/* ---------- 11. boss: type 46 cold ---------- */
scenes.push(PYCODE.scene({id:"type46",phase:"boss",peek:false,
  say:"Final boss: Permutations from a blank page. Loop over `nums`, skip anything already in `path`, then append, recurse and pop.",
  prompt:"Write `permute(nums)`, then press **Check** to run 4 tests. Any order is fine.",
  explain:"LeetCode 46, typed cold. Last screen: what changes between backtracking problems.",
  more:"`itertools.permutations(nums)` exists, but interviews want the tree. Knowing both is a good look.",
  lc:"46 · Permutations",task:"Return every ordering of `nums` (all numbers are different). Any order is fine.",
  example:"<code>[1,2,3]</code> → <code>[[1,2,3],[1,3,2],[2,1,3],…]</code>",
  fn:"run",call:"permute",hidden:"\ndef run(nums):\n    return sorted(permute(nums))\n",starter:"def permute(nums):\n    ",
  solution:"def permute(nums):\n    res, path = [], []\n\n    def dfs():\n        if len(path) == len(nums):\n            res.append(path[:])\n            return\n        for x in nums:\n            if x in path:\n                continue\n            path.append(x)\n            dfs()\n            path.pop()\n\n    dfs()\n    return res",
  wrongCode:"def permute(nums):\n    res, path = [], []\n\n    def dfs():\n        if len(path) == len(nums):\n            res.append(path[:])\n            return\n        for x in nums:\n            path.append(x)\n            dfs()\n            path.pop()\n\n    dfs()\n    return res",
  tests:[{args:[[1,2,3]],want:[[1,2,3],[1,3,2],[2,1,3],[2,3,1],[3,1,2],[3,2,1]]},{args:[[0,1]],want:[[0,1],[1,0]]},{args:[[1]],want:[[1]]},{args:[[5,4]],want:[[4,5],[5,4]]}]}));

/* ---------- 12. recap ---------- */
scenes.push({id:"recap",phase:"recap",kind:"check",
  say:"Every problem today was the same move: choose, explore, unchoose. Only the list of choices changed.",
  prompt:"Tap a problem, then the choice it makes on each floor.",
  explain:"Subsets take or skip, Combination Sum stays put to reuse, Permutations pick anything unused. Word Search, Palindrome Partitioning and N-Queens only change which choices are allowed. Next lesson: tries.",
  more:"79 marks a cell `#` before exploring and restores it after, the same unchoose as `path.pop()`. 51 keeps sets of used columns and both diagonals (`r + c` and `r - c`).",
  mount:function(stage,api){
    var probs=[["78 Subsets","take"],["39 Combination Sum","stay"],["46 Permutations","unused"],["79 Word Search","cell"],["131 Palindrome Partition","cut"],["51 N-Queens","queen"]];
    var items=[{label:"take or skip nums[i]",value:"take"},{label:"reuse: recurse on i again",value:"stay"},{label:"anything not in path",value:"unused"},{label:"step to a matching neighbor",value:"cell"},{label:"cut a palindrome prefix",value:"cut"},{label:"a safe column in this row",value:"queen"}];
    var WHY={take:"branches on taking or skipping one number",stay:"lets a coin repeat, so it recurses on the same index",unused:"can use any number not already in the path",cell:"walks to a matching neighbor cell and unmarks it on the way back",cut:"chops off a palindrome prefix, then recurses on the rest",queen:"places one queen per row in a column nobody attacks"};
    return T.recap(stage,api,probs,items,WHY);
  }});

window.LESSON={id:"backtracking",title:"Backtracking",emoji:"🍕",minutes:12,
  goal:"Walk a decision tree with one path: choose, explore, unchoose. Subsets, permutations and combination sums.",
  review_next:["Subsets (LC 78)","Permutations (LC 46)","Combination Sum (LC 39)"],
  scenes:scenes};
})();
