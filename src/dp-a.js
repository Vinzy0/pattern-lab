/* @uses tree-kit.js */
/* Lesson 13A: 1-D DP, remember sub-answers. World: a staircase, then a street of houses. */
(function(){
var K=LAB.kit, el=K.el, svg=K.svg, wait=K.wait, T=TREE;
var scenes=[];
document.head.appendChild(el("style",{text:
".dp-row{display:flex;gap:4px;justify-content:center;flex-wrap:wrap;margin:8px 0}"+
".dp-c{display:flex;flex-direction:column;align-items:center;gap:2px}"+
".dp-c i{font:800 10.5px ui-monospace,Menlo,monospace;color:#9aa0b2;font-style:normal}"+
".dp-c b{min-width:34px;height:36px;padding:0 4px;border-radius:9px;background:#fff;border:2px solid #dfe2ea;font:900 14px ui-monospace,Menlo,monospace;color:#23252b;display:flex;align-items:center;justify-content:center;cursor:pointer}"+
".dp-c b.f{background:#e8efff;border-color:#9db6ff}.dp-c b.n{background:#fff3c4;border-color:#ffb800}.dp-c b.s{background:#e2f7ea;border-color:#22b866}.dp-c b.x{opacity:.35}"+
".dp-c small{font:800 10.5px ui-monospace,Menlo,monospace;color:#7b8090}"+
".dp-log{font:700 13px/1.5 ui-monospace,Menlo,monospace;background:#fff;border:2px solid #dfe2ea;border-radius:10px;padding:6px 10px;min-height:44px;margin-top:8px;white-space:pre-wrap}"+
".dp-list{display:flex;gap:5px;justify-content:center;flex-wrap:wrap;margin:6px 0;min-height:30px}.dp-list span{padding:3px 9px;border-radius:9px;background:#fff;border:2px solid #dfe2ea;font:800 13px ui-monospace,Menlo,monospace;animation:rise .2s ease}"}));
/* a row of dp cells. cells: [{v, top, sub, cls}], tap(i) */
function row(cells,tap){var w=el("div",{cls:"dp-row","data-visual":"dp"});cells.forEach(function(c,i){var b=el("b",{cls:c.cls||"",text:c.v==null?"":String(c.v),onclick:function(){if(tap)tap(i);}});
  w.appendChild(el("div",{cls:"dp-c"},el("i",{text:c.top!=null?String(c.top):String(i)}),b,c.sub!=null?el("small",{text:String(c.sub)}):null));});return w;}
function houses(vals,o){o=o||{};var W=Math.max(300,vals.length*58),r=svg("svg",{viewBox:"0 0 "+W+" 96",width:"100%","data-visual":"street",style:"display:block;max-width:"+W+"px;margin:0 auto"});
  vals.forEach(function(v,i){var x=W/2+(i-(vals.length-1)/2)*56,st=o.st&&o.st[i],col=st==="rob"?"#22b866":st==="no"?"#c4c9d6":st==="cur"?"#ffb800":"#ff8a80",g=svg("g",{style:o.tap?"cursor:pointer":""});
    g.appendChild(svg("polygon",{points:[x-22,40,x,18,x+22,40].join(" "),fill:col}));
    g.appendChild(svg("rect",{x:x-18,y:40,width:36,height:32,rx:3,fill:"#fff",stroke:col,"stroke-width":3}));
    g.appendChild(svg("text",{x:x,y:62,"text-anchor":"middle","font-size":14,"font-weight":900,fill:"#23252b","font-family":"ui-monospace,Menlo,monospace",text:String(v)}));
    g.appendChild(svg("text",{x:x,y:90,"text-anchor":"middle","font-size":11,"font-weight":800,fill:"#9aa0b2",text:"#"+i}));
    if(o.tap)g.addEventListener("click",function(){o.tap(i);});r.appendChild(g);});
  return r;}

/* ---------- 1. hook: ways up 4 stairs ---------- */
scenes.push({id:"hook",phase:"hook",kind:"auto",
  say:"Welcome to the staircase! You can climb 1 or 2 steps at a time. There are several different ways to reach step 4.",
  prompt:"Tap **1 step** or **2 steps** to climb. Find all 5 ways to land exactly on step 4.",
  explain:"5 ways. Every way to step 4 ends with a 1-step from step 3 or a 2-step from step 2, so ways(4) = ways(3) + ways(2). That's LeetCode 70, Climbing Stairs.",
  more:"The counts 1, 2, 3, 5, 8, ... are the Fibonacci numbers, shifted by one.",
  mount:function(stage,api){
    var at,path,found,box=el("div"),nt=T.note(),list=el("div",{cls:"dp-list"});
    var b1=el("button",{cls:"k-btn",text:"1 step",onclick:function(){go(1);}}),b2=el("button",{cls:"k-btn alt",text:"2 steps",onclick:function(){go(2);}});
    stage.appendChild(box);stage.appendChild(el("div",{cls:"tk-acts"},b1,b2));stage.appendChild(nt);stage.appendChild(list);
    function draw(){var r=svg("svg",{viewBox:"0 0 300 150",width:"100%","data-visual":"stairs",style:"display:block;max-width:320px;margin:0 auto"});
      for(var s=0;s<=4;s++){r.appendChild(svg("rect",{x:20+s*55,y:130-s*25,width:55,height:s*25+16,fill:s===4?"#ffe9a8":"#e8efff",stroke:"#9db6ff","stroke-width":2}));
        r.appendChild(svg("text",{x:47+s*55,y:146,"text-anchor":"middle","font-size":11,"font-weight":800,fill:"#5b6b8f",text:String(s)}));}
      var px=[],acc=0;path.forEach(function(p){acc+=p;px.push(acc);});var prev=0;
      px.forEach(function(s){r.appendChild(svg("path",{d:"M"+(47+prev*55)+" "+(122-prev*25)+" Q"+(47+(prev+s)*27.5)+" "+(80-Math.max(prev,s)*25)+" "+(47+s*55)+" "+(122-s*25),fill:"none",stroke:"#ff8a00","stroke-width":3,"stroke-dasharray":"5 4"}));prev=s;});
      r.appendChild(svg("circle",{cx:47+at*55,cy:116-at*25,r:10,fill:"#ff8a00",stroke:"#fff","stroke-width":3}));box.innerHTML="";box.appendChild(r);
      nt.textContent="on step "+at+"  ·  found "+found.length+" of 5";list.innerHTML="";found.forEach(function(f){list.appendChild(el("span",{text:f}));});}
    function init(){at=0;path=[];found=[];draw();}
    init();
    function go(k){if(found.length>=5)return;if(at+k>4){api.miss("A "+k+"-step from step "+at+" overshoots step 4. Land exactly on it.");return;}
      at+=k;path.push(k);K.beep("step");
      if(at===4){var key=path.join(" + ");if(found.indexOf(key)>=0){api.miss(key+" is already saved. Try a different order.");}else found.push(key);at=0;path=[];}
      draw();if(found.length===5)api.done(true);}
    var SEQ=[1,1,1,1, 1,1,2, 1,2,1, 2,1,1, 2,2];
    async function auto(d){init();for(var i=0;i<SEQ.length;i++){await wait(d);go(SEQ[i]);}}
    return {reset:init,solve:function(){return auto(0);},reveal:function(){return auto(260);},wrong:function(){init();go(2);go(2);go(2);go(2);}};
  }});

/* ---------- 2. explore: repeated subproblems ---------- */
scenes.push({id:"repeat",phase:"explore",kind:"check",
  say:"Here's the plain recursion for 5 stairs: each call asks for the two below it. Calls at 1 or 2 already know their answer.",
  prompt:"How many times does this tree compute ways(2)? Pick one, then **Check**.",
  explain:"3 times, and ways(3) twice. The tree grows like 2ⁿ, but there are only n different questions. Remember each answer once and the work drops to O(n): that's dynamic programming.",
  more:"For n = 40, the plain recursion makes over 300 million calls. With memory it makes about 40.",
  mount:function(stage,api){
    var t=T.mk([5,4,3,3,2,2,1,2,1]),v=T.view(t,{dy:50}),pick=null,show=false;stage.appendChild(v.el);
    function draw(){var m={},b={};t.nodes.forEach(function(n){b[n.id]="w("+n.v+")";if(show&&n.v===2)m[n.id]="#ff8a00";if(show&&n.v===3)m[n.id]="#a77bff";});v.draw({mark:m,badge:show?null:null});}
    draw();
    var tl=K.tiles({items:[{label:"1",value:1},{label:"2",value:2},{label:"3",value:3}],onChange:function(x){pick=x.length?x[0]:null;api.ready(pick!=null);}});stage.appendChild(tl.el);
    return {check:function(){show=true;draw();if(pick===3){tl.mark(function(v){return v===3?"good":null;});return {ok:true};}
        tl.mark(function(v){return v===pick?"bad":null;});return {ok:false,why:"Count the orange 2s now: one under 4, and one under each of the two 3s."};},
      retry:function(){show=false;draw();tl.mark(function(){return null;});},reset:function(){show=false;draw();tl.set([]);tl.mark(function(){return null;});},
      solve:function(){tl.set([3]);},wrong:function(){tl.set([1]);},reveal:async function(){tl.set([3]);show=true;draw();}};
  }});

/* ---------- 3. explore: fill the table ---------- */
scenes.push({id:"table",phase:"explore",kind:"auto",
  say:"Instead of recursing down, fill a table up from the bottom. `dp[i]` is the number of ways to reach step i, and it only needs the two cells before it.",
  prompt:"For each new cell, tap the **two** cells it adds up. Fill up to step 6.",
  explain:"dp[6] = 13. Each cell looked back exactly two places, so you only ever need the last two numbers. Two variables, `a` and `b`, replace the whole table: O(n) time, O(1) space.",
  more:"Top-down with a memo dict gives the same answer. Bottom-up just skips the recursion.",
  mount:function(stage,api){
    var dp,i,picks,box=el("div"),nt=T.note();stage.appendChild(box);stage.appendChild(nt);
    function draw(){box.innerHTML="";box.appendChild(row(dp.map(function(v,k){return {v:v,cls:k===i?"n":picks.indexOf(k)>=0?"s":v!=null?"f":""};}),tap));
      nt.textContent=i>6?"dp[6] = "+dp[6]:"dp["+i+"] = dp[?] + dp[?]";}
    function init(){dp=[1,1,null,null,null,null,null];i=2;picks=[];draw();}
    init();
    function tap(k){if(i>6)return;if(k!==i-1&&k!==i-2){api.miss(k>=i?"That cell isn't filled yet.":"Step "+i+" is reached from step "+(i-1)+" (1 step) or step "+(i-2)+" (2 steps). Not from "+k+".");return;}
      if(picks.indexOf(k)>=0)return;picks.push(k);K.beep("tap");
      if(picks.length===2){dp[i]=dp[i-1]+dp[i-2];i++;picks=[];K.beep("step");}draw();if(i>6)api.done(true);}
    async function auto(d){init();while(i<=6){await wait(d);tap(i-1);await wait(d/2);tap(i-2);}}
    return {reset:init,solve:function(){return auto(0);},reveal:function(){return auto(320);},wrong:function(){init();tap(0);tap(1);init();tap(5);}};
  }});

/* ---------- 4. name: holes in climbStairs ---------- */
scenes.push({id:"code",phase:"name",kind:"check",
  say:"Here's LeetCode 70 with just two variables: `a` and `b` are the ways to reach the last two steps.",
  prompt:"Fill each **?**, then **Check** with n = 4.",
  explain:"Loop `n - 1` times, slide the pair forward with `a, b = b, a + b`, and return `b`. The tuple swap updates both at once, so `a + b` still uses the old values.",
  more:"Written as two lines, `a = b` then `b = a + b`, the second line would read the new `a`. The tuple form avoids that.",
  mount:function(stage,api){
    var HO=["a","b","c"],fill={a:null,b:null,c:null},cur="a",out=el("div",{cls:"dp-log",text:"want 5"});
    var BL=["n - 1","n","b, a + b","a + b, b","b","a"].map(function(x){return {label:x,value:x};});
    var cv=K.code(["def climbStairs(n):","    a, b = 1, 1","    for _ in range({{a}}):","        a, b = {{b}}","    return {{c}}"],{onHole:function(h){cur=h;paint();}});
    var tl=K.tiles({items:BL,onChange:function(x){if(!x.length)return;fill[cur]=x[0];var nx=HO.filter(function(h){return !fill[h];})[0];if(nx)cur=nx;tl.set([]);paint();K.beep("tap");}});
    stage.appendChild(cv.el);stage.appendChild(tl.el);stage.appendChild(out);
    function paint(){HO.forEach(function(h){var e=cv.hole(h);e.textContent=fill[h]||"?";e.className="k-hole"+(fill[h]?" full":"")+(cur===h?" sel":"");});api.ready(!!(fill.a&&fill.b&&fill.c));}
    paint();
    var OK={a:["n - 1","n"],b:["b, a + b","a + b, b"],c:["b","a"]};
    async function check(){await wait(LAB.fast?0:250);
      if(HO.some(function(h){return OK[h].indexOf(fill[h])<0;})){out.textContent="💥 SyntaxError: a piece doesn't fit its slot";return {ok:false,why:"The loop needs a count, the swap needs two values, and the return needs one name."};}
      var a=1,b=1,n=4,L=fill.a==="n"?n:n-1;for(var k=0;k<L;k++){var t=fill.b==="b, a + b"?[b,a+b]:[a+b,b];a=t[0];b=t[1];}var r=fill.c==="b"?b:a;
      out.textContent="climbStairs(4) → "+r+"   (want 5)";if(r===5)return {ok:true};
      if(fill.b!=="b, a + b")return {ok:false,why:"`a, b = a + b, b` puts the sum in `a` and never moves `b`. Slide forward: the old `b` becomes `a`, and the sum becomes `b`."};
      if(fill.a!=="n - 1")return {ok:false,why:"`a, b` start as the ways to reach steps 0 and 1. Reaching step n takes `n - 1` more slides; `n` goes one step too far."};
      return {ok:false,why:"After the loop, `b` holds step n and `a` holds step n − 1. Return `b`."};}
    return {check:check,retry:function(){paint();},reset:function(){fill={a:null,b:null,c:null};cur="a";out.textContent="want 5";paint();},
      solve:function(){fill={a:"n - 1",b:"b, a + b",c:"b"};paint();},wrong:function(){fill={a:"n",b:"b, a + b",c:"b"};paint();},
      reveal:async function(){fill={a:"n - 1",b:"b, a + b",c:"b"};paint();await check();}};
  }});

/* ---------- 5. practice: min cost climbing stairs (746) ---------- */
scenes.push({id:"cost",phase:"practice",kind:"auto",
  say:"LeetCode 746, Min Cost Climbing Stairs: each step has a toll you pay when you stand on it. `dp[i]` is the cheapest way to stand on step i.",
  prompt:"For each new step, tap the **cheaper** of the two cells it can come from.",
  explain:"The top costs 6: the min of the last two cells. Each cell is its own toll plus the cheaper of the two before it, the same two-back shape as Climbing Stairs.",
  more:"You may start on step 0 or step 1 for free, which is why dp[0] and dp[1] are just their own tolls.",
  mount:function(stage,api){
    var C=[1,100,1,1,1,100,1,1,100,1],dp,i,box=el("div"),nt=T.note();stage.appendChild(box);stage.appendChild(nt);
    function draw(){box.innerHTML="";box.appendChild(row(C.map(function(c,k){return {v:dp[k],sub:"+"+c,cls:k===i?"n":(k===i-1||k===i-2)&&i<C.length?"s":dp[k]!=null?"f":""};}),tap));
      nt.textContent=i>=C.length?"top: min("+dp[8]+", "+dp[9]+") = "+Math.min(dp[8],dp[9]):"dp["+i+"] = "+C[i]+" + min(dp["+(i-1)+"], dp["+(i-2)+"])";}
    function init(){dp=[1,100];i=2;draw();}
    init();
    function tap(k){if(i>=C.length)return;if(k!==i-1&&k!==i-2){api.miss("Step "+i+" comes from step "+(i-1)+" or "+(i-2)+".");return;}
      var o=k===i-1?i-2:i-1;if(dp[k]>dp[o]){api.miss("dp["+k+"] is "+dp[k]+" but dp["+o+"] is only "+dp[o]+". Come from the cheaper one.");return;}
      dp[i]=C[i]+dp[k];i++;K.beep("step");draw();if(i>=C.length)api.done(true);}
    async function auto(d){init();while(i<C.length){await wait(d);tap(dp[i-1]<=dp[i-2]?i-1:i-2);}}
    return {reset:init,solve:function(){return auto(0);},reveal:function(){return auto(300);},wrong:function(){init();tap(1);}};
  }});

/* ---------- 6. practice: house robber (198) ---------- */
scenes.push({id:"rob",phase:"practice",kind:"auto",
  say:"LeetCode 198, House Robber: take money from houses along a street, but never from two neighbors. At each house: rob it plus the best from two back, or skip it and keep the best so far.",
  prompt:"At each house, tap the bigger choice.",
  explain:"12: houses 0, 2 and 4 give 2 + 9 + 1. Each step is `max(rob + best two back, best one back)`, so again only two numbers need remembering.",
  more:"`rob1, rob2 = rob2, max(rob1 + x, rob2)` is the whole loop in one line.",
  mount:function(stage,api){
    var H=[2,7,9,3,1],best,i,box=el("div"),dpb=el("div"),nt=T.note(),acts=el("div",{cls:"tk-acts"});stage.appendChild(box);stage.appendChild(dpb);stage.appendChild(nt);stage.appendChild(acts);
    function b(k){return k<0?0:best[k];}
    function draw(){var st={};for(var k=0;k<H.length;k++)st[k]=k===i?"cur":null;box.innerHTML="";box.appendChild(houses(H,{st:st}));
      dpb.innerHTML="";dpb.appendChild(row(H.map(function(_,k){return {v:best[k],top:"best"+k,cls:k===i?"n":best[k]!=null?"f":""};})));acts.innerHTML="";
      if(i>=H.length){nt.textContent="best for the whole street: "+best[H.length-1];return;}
      nt.textContent="house "+i+" has "+H[i];
      acts.appendChild(el("button",{cls:"k-btn ok",text:"rob: "+H[i]+" + "+b(i-2)+" = "+(H[i]+b(i-2)),onclick:function(){act(true);}}));
      acts.appendChild(el("button",{cls:"k-btn dim",text:"skip: "+b(i-1),onclick:function(){act(false);}}));}
    function init(){best=H.map(function(){return null;});i=0;draw();}
    init();
    function act(r){if(i>=H.length)return;var R=H[i]+b(i-2),S=b(i-1);if(r?R<S:S<R){api.miss(r?"Robbing gives "+R+", but skipping keeps "+S+". Take the bigger.":"Skipping keeps "+S+", but robbing gives "+R+". Take the bigger.");return;}
      best[i]=Math.max(R,S);i++;K.beep("step");draw();if(i>=H.length)api.done(true);}
    async function auto(d){init();while(i<H.length){await wait(d);act(H[i]+b(i-2)>=b(i-1));}}
    return {reset:init,solve:function(){return auto(0);},reveal:function(){return auto(420);},wrong:function(){init();act(true);act(false);}};
  }});

/* ---------- 7. practice: houses in a circle (213) ---------- */
scenes.push({id:"circle",phase:"practice",kind:"check",
  say:"LeetCode 213, House Robber II: the houses sit in a circle, so the first and last are neighbors too. The street is `[2, 3, 2]`.",
  prompt:"What's the most you can take? Pick one, then **Check**.",
  explain:"3. Robbing both 2s takes from two neighbors around the circle. The fix: run House Robber twice, once without the first house and once without the last, and keep the bigger.",
  more:"One of the two runs always leaves out whichever end you didn't rob, so together they cover every legal choice.",
  mount:function(stage,api){
    var H=[2,3,2],pick=null,box=el("div");stage.appendChild(box);
    function draw(show){var r=svg("svg",{viewBox:"0 0 300 170",width:"100%","data-visual":"circle",style:"display:block;max-width:300px;margin:0 auto"});
      var P=[[150,38],[240,128],[60,128]];r.appendChild(svg("circle",{cx:150,cy:98,r:72,fill:"none",stroke:"#dfe2ea","stroke-width":3,"stroke-dasharray":"6 5"}));
      if(show)r.appendChild(svg("line",{x1:240,y1:128,x2:60,y2:128,stroke:"#ff5c5c","stroke-width":4}));
      H.forEach(function(v,k){var x=P[k][0],y=P[k][1],c=show&&k===1?"#22b866":"#ff8a80";r.appendChild(svg("polygon",{points:[x-20,y-6,x,y-26,x+20,y-6].join(" "),fill:c}));
        r.appendChild(svg("rect",{x:x-16,y:y-6,width:32,height:28,rx:3,fill:"#fff",stroke:c,"stroke-width":3}));r.appendChild(svg("text",{x:x,y:y+13,"text-anchor":"middle","font-size":14,"font-weight":900,fill:"#23252b",text:String(v)}));
        r.appendChild(svg("text",{x:x,y:y+36,"text-anchor":"middle","font-size":11,"font-weight":800,fill:"#9aa0b2",text:"#"+k}));});
      box.innerHTML="";box.appendChild(r);}
    draw(false);
    var tl=K.tiles({items:[{label:"2",value:2},{label:"3",value:3},{label:"4",value:4}],onChange:function(x){pick=x.length?x[0]:null;api.ready(pick!=null);}});stage.appendChild(tl.el);
    return {check:function(){draw(true);if(pick===3){tl.mark(function(v){return v===3?"good":null;});return {ok:true};}
        tl.mark(function(v){return v===pick?"bad":null;});return {ok:false,why:pick===4?"Houses 0 and 2 touch around the circle (the red line), so you can't rob both.":"You can do better: house 1 alone has 3."};},
      retry:function(){draw(false);tl.mark(function(){return null;});},reset:function(){draw(false);tl.set([]);tl.mark(function(){return null;});},
      solve:function(){tl.set([3]);},wrong:function(){tl.set([4]);},reveal:async function(){tl.set([3]);draw(true);}};
  }});

/* ---------- 8. practice: coin change (322) ---------- */
scenes.push({id:"coins",phase:"practice",kind:"auto",
  say:"LeetCode 322, Coin Change: the fewest coins from `[1, 3, 4]` that make 6. Grabbing the biggest coin first gives 4 + 1 + 1, three coins. DP finds better.",
  prompt:"For each amount, tap the coin that leaves the **smallest** leftover count, so `dp[a] = dp[a − coin] + 1` is lowest.",
  explain:"dp[6] = 2, from 3 + 3. Each amount tries every coin and keeps the best `dp[a − coin] + 1`. That's O(amount × coins).",
  more:"Amounts nobody can make stay at infinity. If `dp[amount]` is still infinity at the end, return -1.",
  mount:function(stage,api){
    var C=[1,3,4],N=6,dp,a,box=el("div"),nt=T.note(),acts=el("div",{cls:"tk-acts"});stage.appendChild(box);stage.appendChild(nt);stage.appendChild(acts);
    function opt(c){return c<=a?dp[a-c]+1:null;}
    function draw(){box.innerHTML="";box.appendChild(row(dp.map(function(v,k){return {v:v,top:"$"+k,cls:k===a?"n":v!=null?"f":""};})));acts.innerHTML="";
      if(a>N){nt.textContent="fewest coins for 6: "+dp[N];return;}nt.textContent="amount "+a+": which coin?";
      C.forEach(function(c){var o=opt(c);acts.appendChild(el("button",{cls:"k-btn"+(o==null?" dim":""),text:o==null?"coin "+c+": too big":"coin "+c+": dp["+(a-c)+"] + 1 = "+o,onclick:function(){act(c);}}));});}
    function init(){dp=[0,null,null,null,null,null,null];a=1;draw();}
    init();
    function best(){return Math.min.apply(null,C.filter(function(c){return c<=a;}).map(opt));}
    function act(c){if(a>N)return;var o=opt(c);if(o==null){api.miss("Coin "+c+" is bigger than "+a+".");return;}
      if(o>best()){api.miss("Coin "+c+" leads to "+o+" coins, but another coin gets "+a+" with "+best()+".");return;}
      dp[a]=o;a++;K.beep("step");draw();if(a>N)api.done(true);}
    async function auto(d){init();while(a<=N){await wait(d);var b=best();act(C.filter(function(c){return c<=a&&opt(c)===b;})[0]);}}
    return {reset:init,solve:function(){return auto(0);},reveal:function(){return auto(380);},wrong:function(){init();act(1);act(1);act(1);act(1);act(1);act(4);}};
  }});

/* ---------- 9. practice: decode ways (91) ---------- */
scenes.push({id:"decode",phase:"practice",kind:"check",
  say:"LeetCode 91, Decode Ways: letters are coded A = 1 up to Z = 26, so `\"226\"` can be read more than one way.",
  prompt:"How many ways can `\"226\"` be decoded? Pick one, then **Check**.",
  explain:"3: 2 2 6 (BBF), 22 6 (VF) and 2 26 (BZ). `dp[i]` adds `dp[i − 1]` if the last digit is 1 to 9, and `dp[i − 2]` if the last two digits are 10 to 26.",
  more:"A 0 can't stand alone, so \"06\" has no decoding at all. That's the edge case that trips most first tries.",
  mount:function(stage,api){
    var pick=null,box=el("div");stage.appendChild(box);
    function draw(show){box.innerHTML="";var r=svg("svg",{viewBox:"0 0 300 "+(show?160:60),width:"100%","data-visual":"cuts",style:"display:block;max-width:300px;margin:0 auto"});
      "226".split("").forEach(function(d,k){r.appendChild(svg("rect",{x:105+k*32,y:8,width:28,height:36,rx:7,fill:"#fff",stroke:"#9db6ff","stroke-width":2}));r.appendChild(svg("text",{x:119+k*32,y:32,"text-anchor":"middle","font-size":17,"font-weight":900,fill:"#23252b",text:d}));});
      if(show)[["2 | 2 | 6","B B F"],["22 | 6","V F"],["2 | 26","B Z"]].forEach(function(w,k){r.appendChild(svg("text",{x:150,y:76+k*28,"text-anchor":"middle","font-size":14,"font-weight":900,fill:"#178a4b","font-family":"ui-monospace,Menlo,monospace",text:w[0]+"  →  "+w[1]}));});
      box.appendChild(r);}
    draw(false);
    var tl=K.tiles({items:[{label:"2",value:2},{label:"3",value:3},{label:"4",value:4}],onChange:function(x){pick=x.length?x[0]:null;api.ready(pick!=null);}});stage.appendChild(tl.el);
    return {check:function(){draw(true);if(pick===3){tl.mark(function(v){return v===3?"good":null;});return {ok:true};}
        tl.mark(function(v){return v===pick?"bad":null;});return {ok:false,why:pick===2?"Don't forget 2 | 26: 26 is Z.":"226 as one piece is over 26, and 6 can't pair with anything after it. Only three cuts work."};},
      retry:function(){draw(false);tl.mark(function(){return null;});},reset:function(){draw(false);tl.set([]);tl.mark(function(){return null;});},
      solve:function(){tl.set([3]);},wrong:function(){tl.set([2]);},reveal:async function(){tl.set([3]);draw(true);}};
  }});

/* ---------- 10. make: type 198 ---------- */
scenes.push(PYCODE.scene({id:"type198",phase:"make",
  say:"Your turn to type House Robber. Keep the best totals for one and two houses back, and slide them along the street.",
  prompt:"Write `rob(nums)`, then press **Check** to run 4 tests.",
  explain:"LeetCode 198, written by you. Next, the boss: a shortcut that looks right but isn't.",
  more:"A full `dp` list works too and is easier to debug. Squash it to two variables once it passes.",
  lc:"198 · House Robber",task:"Return the most money you can rob from `nums` without robbing two neighboring houses.",
  example:"<code>[2,7,9,3,1]</code> → <code>12</code>",
  fn:"rob",starter:"def rob(nums):\n    ",
  solution:"def rob(nums):\n    rob1, rob2 = 0, 0\n    for x in nums:\n        rob1, rob2 = rob2, max(rob1 + x, rob2)\n    return rob2",
  wrongCode:"def rob(nums):\n    return max(sum(nums[0::2]), sum(nums[1::2]))",
  tests:[{args:[[1,2,3,1]],want:4},{args:[[2,7,9,3,1]],want:12},{args:[[2,1,1,2]],want:4},{args:[[5]],want:5}]}));

/* ---------- 11. boss: every other house ---------- */
scenes.push({id:"trap",phase:"boss",kind:"check",
  say:"Boss time. Three classmates solved House Robber on `[2, 1, 1, 2]`, where the answer is 4. Two of them found a \"shortcut\".",
  prompt:"Pick the version that gets 4, then **Check** to run it.",
  explain:"Only the DP works. The best plan robs houses 0 and 3, which are three apart, so neither \"every other house\" pattern nor a left-to-right grab finds it.",
  more:"Skipping two houses in a row is sometimes right. The DP allows that because \"skip\" just carries the best total forward.",
  mount:function(stage,api){
    var H=[2,1,1,2],pick=null,box=el("div"),lg=el("div",{cls:"dp-log"});stage.appendChild(box);
    var tl=K.tiles({items:[{label:"rob or skip, keep the max",value:"dp"},{label:"best of even or odd houses",value:"alt"},{label:"rob each house you're allowed to",value:"greedy"}],onChange:function(x){pick=x[0]||null;api.ready(!!pick);}});
    stage.appendChild(tl.el);stage.appendChild(lg);
    function draw(st){box.innerHTML="";box.appendChild(houses(H,{st:st||{}}));}
    draw();
    async function show(){var d=LAB.fast?0:450,r,st={};lg.textContent="";
      if(pick==="dp"){st={0:"rob",1:"no",2:"no",3:"rob"};r=4;lg.textContent="best: 2, 2, 3, 4\nrob houses 0 and 3 → 4";}
      else if(pick==="alt"){draw({0:"rob",2:"rob",1:"no",3:"no"});lg.textContent="even houses: 2 + 1 = 3";await wait(d);st={1:"rob",3:"rob",0:"no",2:"no"};lg.textContent+="\nodd houses: 1 + 2 = 3\nreturns 3";r=3;}
      else{st={0:"rob",1:"no",2:"rob",3:"no"};lg.textContent="rob 0, skip 1, rob 2, skip 3\nreturns 3";r=3;}
      draw(st);await wait(d);return r;}
    return {check:async function(){var r=await show();if(r===4){tl.mark(function(v){return v==="dp"?"good":null;});return {ok:true};}
        tl.mark(function(v){return v===pick?"bad":null;});return {ok:false,why:"That gets 3. The best plan is houses 0 and 3, with two skipped houses between them, which only the rob-or-skip DP considers."};},
      retry:function(){tl.mark(function(){return null;});lg.textContent="";draw();},reset:function(){tl.set([]);tl.mark(function(){return null;});lg.textContent="";draw();},
      solve:function(){tl.set(["dp"]);},wrong:function(){tl.set(["alt"]);},reveal:async function(){tl.set(["dp"]);await show();}};
  }});

/* ---------- 12. boss: type 322 cold ---------- */
scenes.push(PYCODE.scene({id:"type322",phase:"boss",peek:false,
  say:"Final boss: Coin Change from a blank page. Fill `dp` from 0 up to the amount, trying every coin at each step.",
  prompt:"Write `coinChange(coins, amount)`, then press **Check** to run 4 tests.",
  explain:"LeetCode 322, typed cold. Last screen: the recurrence behind each problem.",
  more:"`float(\"inf\")` makes a clean \"impossible\" value: `inf + 1` is still `inf`, and `min` ignores it.",
  lc:"322 · Coin Change",task:"Return the fewest coins from `coins` (unlimited of each) that add up to `amount`, or -1 if it can't be done.",
  example:"<code>[1,2,5], 11</code> → <code>3</code>",
  fn:"coinChange",starter:"def coinChange(coins, amount):\n    ",
  solution:"def coinChange(coins, amount):\n    dp = [0] + [float(\"inf\")] * amount\n    for a in range(1, amount + 1):\n        for c in coins:\n            if c <= a:\n                dp[a] = min(dp[a], dp[a - c] + 1)\n    return dp[amount] if dp[amount] != float(\"inf\") else -1",
  wrongCode:"def coinChange(coins, amount):\n    count = 0\n    for c in sorted(coins, reverse=True):\n        count += amount // c\n        amount %= c\n    return count if amount == 0 else -1",
  tests:[{args:[[1,2,5],11],want:3},{args:[[2],3],want:-1},{args:[[1],0],want:0},{args:[[1,3,4],6],want:2}]}));

/* ---------- 13. recap ---------- */
scenes.push({id:"recap",phase:"recap",kind:"check",
  say:"Every problem today built each answer from a few smaller answers you'd already saved.",
  prompt:"Tap a problem, then its recurrence.",
  explain:"Stairs add the two below, Min Cost adds a toll to the cheaper one, Robber picks rob or skip, the circle runs Robber twice, Coin Change tries every coin, and Decode adds one-digit and two-digit reads. Next lesson: DP on strings.",
  more:"To find a recurrence, ask: what was the very last choice? Each possible last choice becomes one term.",
  mount:function(stage,api){
    var probs=[["70 Climbing Stairs","fib"],["746 Min Cost","toll"],["198 House Robber","rob"],["213 Robber II","twice"],["322 Coin Change","coin"],["91 Decode Ways","dec"]];
    var items=[{label:"dp[i-1] + dp[i-2]",value:"fib"},{label:"toll + min of two back",value:"toll"},{label:"max(rob + two back, skip)",value:"rob"},{label:"run 198 without each end",value:"twice"},{label:"min over coins of dp[a-c] + 1",value:"coin"},{label:"one-digit + two-digit reads",value:"dec"}];
    var WHY={fib:"adds the ways from one and two steps below",toll:"pays this step's toll on top of the cheaper way in",rob:"either robs this house or carries the best total forward",twice:"can't use both ends of the circle",coin:"keeps the best count over every last coin",dec:"counts reads ending in one digit or in two"};
    return T.recap(stage,api,probs,items,WHY);
  }});

window.LESSON={id:"dp-a",title:"1-D DP A: Remember Sub-answers",emoji:"🪜",minutes:12,
  goal:"Spot repeated subproblems, save their answers, and build each answer from a few earlier ones.",
  review_next:["Climbing Stairs (LC 70)","House Robber (LC 198)","Coin Change (LC 322)"],
  scenes:scenes};
})();
