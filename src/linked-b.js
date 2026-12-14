/* Lesson 6B: Linked List, part B. Fast and slow pointers. World: a running route of stops; the tortoise moves 1, the hare moves 2. */
(function(){
var K=LAB.kit, el=K.el, svg=K.svg, wait=K.wait;
var scenes=[];
var HC={slow:"#2ec4b6",fast:"#ff5c8a",left:"#3b6ff0",right:"#8c52f0",slow2:"#ff8a00",dummy:"#555b6e"};
var HN={slow:"🐢 slow",fast:"🐇 fast",slow2:"🐢 slow2"};

document.head.appendChild(el("style",{text:
".lb-acts{display:flex;gap:8px;justify-content:center;flex-wrap:wrap;margin-top:10px}"+
".lb-note{font:800 14px ui-monospace,Menlo,monospace;text-align:center;color:#23252b;min-height:22px;margin-top:6px}"+
".lb-rows{display:grid;gap:6px;margin:6px 0}"+
".lb-row{display:flex;align-items:center;gap:2px;flex-wrap:wrap;min-height:38px}"+
".lb-lab{font-weight:800;font-size:11.5px;color:#7b8090;width:46px;flex:none}"+
".lb-car{min-width:30px;height:30px;border-radius:50%;display:flex;align-items:center;justify-content:center;font:900 15px ui-monospace,Menlo,monospace;color:#fff;background:#5b8cff;border:2px solid rgba(0,0,0,.15);animation:rise .2s ease}"+
".lb-car.b{background:#a77bff}.lb-ar{color:#9aa0b2;font-weight:900;font-size:12px}"+
".lb-arr{display:flex;gap:4px;justify-content:center;margin:6px 0}"+
".lb-arr div{width:40px;text-align:center}.lb-arr b{display:block;height:36px;line-height:32px;border:2px solid #dfe2ea;border-radius:9px;background:#fff;font:900 16px ui-monospace,Menlo,monospace}"+
".lb-arr small{font:800 11px ui-monospace,Menlo,monospace;color:#7b8090}"+
".lb-mrow{display:flex;width:100%;align-items:center;gap:8px;justify-content:space-between;background:#fff;border:2px solid #dfe2ea;border-radius:12px;padding:8px 10px;margin-bottom:6px;text-align:left}"+
".lb-mrow .nm{font-weight:900;font-size:14px}.lb-mrow .sl{font-weight:800;font-size:13px;text-align:right}"}));

/* ---------- world: stops on a route; a tail and maybe a loop ---------- */
function rho(t,c,o){o=o||{};var D=48,cy=o.cy||96,pos=[],R=Math.max(44,c*D/(2*Math.PI));
  for(var i=0;i<t;i++)pos.push([26+i*D,cy]);var ex=26+t*D;
  for(var k=0;k<c;k++){var a=Math.PI+k*2*Math.PI/c;pos.push([ex+R+R*Math.cos(a),cy+R*Math.sin(a)]);}
  var next=[];for(var i=0;i<t+c;i++)next.push(i+1);if(c)next[t+c-1]=t;else next[t-1]=-1;
  var W=c?ex+2*R+26:26+t*D+40;return {pos:pos,next:next,t:t,W:W,H:cy+(c?R:0)+34,none:c?null:[26+t*D,cy]};}
function route(L,labels){
  var wrap=el("div",{"data-visual":"route",style:{padding:"2px 0"}});
  function arrow(root,a,b,c,curve){var dx=b[0]-a[0],dy=b[1]-a[1],d=Math.hypot(dx,dy)||1,ux=dx/d,uy=dy/d,r=17;
    var x1=a[0]+ux*r,y1=a[1]+uy*r,x2=b[0]-ux*(r+2),y2=b[1]-uy*(r+2),mx=(x1+x2)/2-uy*curve,my=(y1+y2)/2+ux*curve;
    root.appendChild(svg("path",{d:"M"+x1+","+y1+" Q"+mx+","+my+" "+x2+","+y2,fill:"none",stroke:c,"stroke-width":2.5}));
    var tx=x2-mx,ty=y2-my,tl=Math.hypot(tx,ty)||1;tx/=tl;ty/=tl;
    root.appendChild(svg("path",{d:"M"+x2+","+y2+" L"+(x2-tx*8-ty*4.5)+","+(y2-ty*8+tx*4.5)+" L"+(x2-tx*8+ty*4.5)+","+(y2-ty*8-tx*4.5)+" z",fill:c}));}
  function draw(st){st=st||{};wrap.innerHTML="";
    var root=svg("svg",{viewBox:"0 0 "+L.W+" "+L.H,width:"100%",style:"display:block;max-width:"+Math.round(L.W*1.25)+"px;margin:0 auto;overflow:visible"});wrap.appendChild(root);
    var next=st.next||L.next;
    if(L.none){root.appendChild(svg("rect",{x:L.none[0]-18,y:L.none[1]-13,width:36,height:26,rx:7,fill:"#fff",stroke:"#b9bfd0","stroke-width":2,"stroke-dasharray":"4 3"}));
      root.appendChild(svg("text",{x:L.none[0],y:L.none[1]+4,"text-anchor":"middle","font-size":10.5,"font-weight":800,fill:"#9aa0b2",text:"None"}));}
    next.forEach(function(j,i){if(st.hide&&st.hide[i])return;var b=j<0?(L.none?[L.none[0]-4,L.none[1]]:null):L.pos[j];if(!b)return;
      arrow(root,L.pos[i],b,(st.arcol&&st.arcol[i])||"#9aa0b2",L.curve&&i>=L.t&&j>=L.t?L.curve:(j>=0&&j<i?10:0));});
    L.pos.forEach(function(p,i){var g=svg("g",{opacity:st.dim&&st.dim[i]?.3:1});
      g.appendChild(svg("circle",{cx:p[0],cy:p[1],r:16,fill:(st.mark&&st.mark[i])||"#5b8cff",stroke:"#fff","stroke-width":3,style:o_click(i)}));
      g.appendChild(svg("text",{x:p[0],y:p[1]+5,"text-anchor":"middle","font-size":14,"font-weight":900,fill:"#fff",style:"pointer-events:none",text:String(labels?labels[i]:i+1)}));
      if(st.onTap)g.addEventListener("click",function(){st.onTap(i);});root.appendChild(g);});
    var stack={};Object.keys(st.hands||{}).forEach(function(nm){var s=st.hands[nm];if(s==null)return;var p=s<0?(L.none||L.pos[0]):L.pos[s],k=String(s),lvl=stack[k]||0;stack[k]=lvl+1;
      var lab=HN[nm]||nm,w=lab.length*7+16,y=p[1]-24-lvl*19,c=HC[nm]||"#22b866";
      root.appendChild(svg("rect",{x:p[0]-w/2,y:y-14,width:w,height:17,rx:5,fill:c}));
      if(lvl===0)root.appendChild(svg("path",{d:"M"+(p[0]-5)+","+(y+3)+" l5,5 l5,-5 z",fill:c}));
      root.appendChild(svg("text",{x:p[0],y:y-1.5,"text-anchor":"middle","font-size":11.5,"font-weight":900,fill:"#fff",text:lab}));});
  }
  function o_click(){return "cursor:pointer";}
  return {el:wrap,draw:draw};
}
function note(t){return el("div",{cls:"lb-note",text:t||""});}
var LLPY="class ListNode:\n    def __init__(self, val=0, next=None):\n        self.val = val\n        self.next = next\n\ndef build(vals):\n    head = None\n    for v in reversed(vals):\n        head = ListNode(v, head)\n    return head\n\ndef dump(node):\n    out = []\n    while node and len(out) < 1000:\n        out.append(node.val)\n        node = node.next\n    return out\n";

/* runner scenes: tortoise 1, hare 2 */
function raceScene(cfg){
  return {id:cfg.id,phase:cfg.phase,kind:"auto",say:cfg.say,prompt:cfg.prompt,explain:cfg.explain,more:cfg.more,
    mount:function(stage,api){
      var L=rho(cfg.t,cfg.c),rt=route(L),s,f,steps,nt=note();
      var bS=el("button",{cls:"k-btn",text:"Step",onclick:function(){act("S");}});
      var bM=el("button",{cls:"k-btn ok",text:"They met: loop",onclick:function(){act("M");}});
      var bN=el("button",{cls:"k-btn alt",text:"Hare fell off: no loop",onclick:function(){act("N");}});
      stage.appendChild(rt.el);stage.appendChild(nt);stage.appendChild(el("div",{cls:"lb-acts"},bS,bM,bN));
      function nx(i){return i<0?-1:L.next[i];}
      function stuck(){return f<0||nx(f)<0;}
      function draw(){rt.draw({hands:{slow:s,fast:f<0?null:f}});
        nt.textContent=s===f&&steps?"Same stop after "+steps+" steps!":stuck()?"fast.next is None: the hare can't take 2 more steps":"steps: "+steps;
        bS.disabled=stuck()||(s===f&&steps>0);}
      function init(){s=0;f=0;steps=0;draw();}
      init();
      function act(k){var met=s===f&&steps>0;
        if(k==="S"){if(stuck()||met)return;s=nx(s);f=nx(nx(f));steps++;K.beep("step");draw();return;}
        if(k==="M"){if(met){api.done(true);return;}api.miss(stuck()?"They never met. The hare reached the end of the route, so it can't loop.":"Not yet: they're on different stops. Keep stepping.");return;}
        if(stuck()){api.done(true);return;}
        api.miss(met?"The hare caught the tortoise, so it's running in a circle. A route with an end can't do that.":"The hare is still running. Keep stepping until something happens.");}
      async function auto(d){init();while(!stuck()&&!(s===f&&steps)){await wait(d);act("S");}await wait(d);act(cfg.c?"M":"N");}
      return {reset:init,solve:function(){return auto(0);},reveal:function(){return auto(450);},wrong:function(){init();act(cfg.c?"N":"M");}};
    }};
}

/* ---------- 1. hook ---------- */
scenes.push(raceScene({id:"hook",phase:"hook",t:2,c:5,
  say:"LeetCode 141, Linked List Cycle: does this route loop back on itself? Code only sees one stop at a time, so send two runners. The tortoise moves 1 stop per step, the hare moves 2.",
  prompt:"Tap **Step** until something happens, then say what it means.",
  explain:"They landed on the same stop, so the route has a loop. The hare can only catch the tortoise by lapping it.",
  more:"You could also keep a set of visited stops and stop at the first repeat. That works, but it costs O(n) memory. Two runners cost O(1)."}));

/* ---------- 2. explore: a route with an end ---------- */
scenes.push(raceScene({id:"noloop",phase:"explore",t:5,c:0,
  say:"Same runners, different route. This time watch the hare's front feet.",
  prompt:"Step until the hare can't move, then call it.",
  explain:"The hare hit the end, so there's no loop. It always gets there first, so the check is `fast and fast.next`.",
  more:"The hare needs `fast.next` to exist before it can jump to `fast.next.next`. That's why both are checked."}));

/* ---------- 3. explore: why the gap closes ---------- */
scenes.push({id:"gap",phase:"explore",kind:"check",
  say:"Why must they meet inside a loop? Every step the tortoise gains 1 stop and the hare gains 2, so the hare closes in by exactly 1.",
  prompt:"The hare is 4 stops behind. How many steps until they meet?",
  explain:"4 steps: the gap goes 4, 3, 2, 1, 0. It shrinks by exactly 1, so it can't jump over 0. That's why they always meet, in at most one lap.",
  mount:function(stage,api){
    var L=rho(0,6,{cy:96}),rt=route(L),pick=null,s=4,f=0,nt=note("gap: 4");
    var t=K.tiles({items:[{label:"2 steps",value:2},{label:"4 steps",value:4},{label:"they may never meet",value:0}],onChange:function(v){pick=v.length?v[0]:null;api.ready(pick!==null);}});
    stage.appendChild(rt.el);stage.appendChild(nt);stage.appendChild(t.el);
    function draw(){rt.draw({hands:{slow:s,fast:f}});}
    function home(){s=4;f=0;nt.textContent="gap: 4";draw();}
    home();
    async function run(d){home();for(var k=0;k<4;k++){await wait(d);s=(s+1)%6;f=(f+2)%6;nt.textContent="gap: "+((s-f+6)%6)+(s===f?"  (met!)":"");draw();}}
    return {check:async function(){await run(LAB.fast?0:500);if(pick===4){t.mark(function(v){return v===4?"good":null;});return {ok:true};}
        t.mark(function(v){return v===pick?"bad":null;});
        return {ok:false,why:pick===2?"The hare gains only 1 stop per step on the tortoise, not 2, since the tortoise moves too.":"The gap shrinks by exactly 1 every step, so it has to hit 0."};},
      retry:function(){t.mark(function(){return null;});home();},reset:function(){t.set([]);t.mark(function(){return null;});home();},
      solve:function(){t.set([4]);},wrong:function(){t.set([2]);},reveal:async function(){t.set([4]);await run(400);}};
  }});

/* ---------- 4. name: holes in hasCycle, run on two routes ---------- */
scenes.push({id:"code",phase:"name",kind:"check",
  say:"This is Floyd's tortoise and hare, LeetCode 141 in Python. Three holes are left.",
  prompt:"Fill each **?**, then **Check** to run it on a looped route and a route with an end.",
  explain:"`fast and fast.next`, `fast.next.next`, `slow is fast`. Compare the runners themselves, not their values, since two stops can hold the same number.",
  more:"`is` asks \"same object?\". `slow.val == fast.val` would say yes for two different stops that both hold a 3.",
  mount:function(stage,api){
    var fill={a:null,b:null,c:null},cur="a";
    var BL=["fast and fast.next","fast.next.next","slow is fast","fast.next","slow.val == fast.val"].map(function(x){return {label:x,value:x};});
    var cv=K.code(["def hasCycle(head):","    slow = fast = head","    while {{a}}:","        slow = slow.next","        fast = {{b}}","        if {{c}}:","            return True","    return False"],{onHole:function(h){cur=h;paint();}});
    cv.el.style.fontSize="12.5px";
    var tl=K.tiles({items:BL,onChange:function(v){if(!v.length)return;fill[cur]=v[0];var nx=["a","b","c"].filter(function(h){return !fill[h];})[0];if(nx)cur=nx;tl.set([]);paint();K.beep("tap");}});
    var A=rho(1,4,{cy:60}),B=rho(4,0,{cy:30}),ra=route(A,[3,1,4,3,5]),rb=route(B,[3,1,4,1]),oa=note(),ob=note();
    stage.appendChild(cv.el);stage.appendChild(tl.el);stage.appendChild(ra.el);stage.appendChild(oa);stage.appendChild(rb.el);stage.appendChild(ob);
    function paint(){["a","b","c"].forEach(function(h){var e=cv.hole(h);e.textContent=fill[h]||"?";e.className="k-hole"+(fill[h]?" full":"")+(cur===h?" sel":"");});api.ready(!!(fill.a&&fill.b&&fill.c));}
    function home(){ra.draw({});rb.draw({});oa.textContent="looped route: want True";ob.textContent="route with an end: want False";}
    home();paint();
    function sim(Lr,vals){var env={slow:0,fast:0},n=0;
      function val(e){var p=e.split(".");var x=env[p[0]];for(var i=1;i<p.length;i++){if(p[i]==="val"){if(x<0)throw "AttributeError: 'NoneType' object has no attribute 'val'";return vals[x];}
          if(x<0)throw "AttributeError: 'NoneType' object has no attribute 'next'";x=Lr.next[x];}return x;}
      function truth(e){if(e.indexOf(" and ")>0)return e.split(" and ").every(truth);if(e.indexOf(" is ")>0){var q=e.split(" is ");return val(q[0])===val(q[1]);}
        if(e.indexOf(" == ")>0){var q2=e.split(" == ");return val(q2[0])===val(q2[1]);}var v=val(e);return v>=0;}
      try{while(truth(fill.a)){if(++n>30)return {r:"loop"};env.slow=val("slow.next");env.fast=val(fill.b);if(truth(fill.c))return {r:true,env:env};}return {r:false,env:env};}
      catch(e){return {r:"crash",msg:e};}}
    function show(x){return x.r==="loop"?"never stops":x.r==="crash"?"💥 "+x.msg:x.r?"True":"False";}
    async function run(){home();var a=sim(A,[3,1,4,3,5]),b=sim(B,[3,1,4,1]);await wait(LAB.fast?0:300);
      oa.textContent="looped route → "+show(a);if(a.env)ra.draw({hands:{slow:a.env.slow,fast:a.env.fast}});await wait(LAB.fast?0:300);
      ob.textContent="route with an end → "+show(b);if(b.env)rb.draw({hands:{slow:b.env.slow,fast:b.env.fast}});
      if(a.r===true&&b.r===false)return {ok:true};
      if(fill.a!=="fast and fast.next")return {ok:false,why:"The loop has to stop when the hare can't take two more steps: `fast and fast.next`. Otherwise it crashes on None at the end of a route."};
      if(fill.b!=="fast.next.next")return {ok:false,why:"The hare moves **two** stops: `fast.next.next`. At one stop per step it walks side by side with the tortoise and \"meets\" it on a straight route."};
      return {ok:false,why:"Ask whether they're the same stop with `slow is fast`. Values repeat: two different stops both hold 3 or 1 here."};}
    return {check:run,retry:function(){home();paint();},reset:function(){fill={a:null,b:null,c:null};cur="a";home();paint();},
      solve:function(){fill={a:"fast and fast.next",b:"fast.next.next",c:"slow is fast"};paint();},
      wrong:function(){fill={a:"fast and fast.next",b:"fast.next",c:"slow is fast"};paint();},
      reveal:async function(){fill={a:"fast and fast.next",b:"fast.next.next",c:"slow is fast"};paint();await run();}};
  }});

/* ---------- 5. practice: remove nth from end (gap of n) ---------- */
scenes.push({id:"nth",phase:"practice",kind:"auto",
  say:"LeetCode 19: remove the 2nd stop from the end, in one pass. Put `left` on a dummy stop and `right` on the head, then give `right` a head start of n.",
  prompt:"Give `right` its head start, move both until `right` is None, then unhook.",
  explain:"`left` stopped just before stop 4, so `left.next = left.next.next` skips it: 1, 2, 3, 5. The gap of n did the counting for you.",
  more:"The dummy matters when you remove the head itself: `left` can still sit in front of it. Return `dummy.next`, not `head`.",
  mount:function(stage,api){
    var V=["D",1,2,3,4,5],N=2,L=rho(6,0,{cy:50}),rt=route(L,V),l,r,gap,cut,nt=note();
    var bR=el("button",{cls:"k-btn",text:"right += 1",onclick:function(){act("R");}});
    var bB=el("button",{cls:"k-btn alt",text:"both += 1",onclick:function(){act("B");}});
    var bU=el("button",{cls:"k-btn ok",text:"left.next = left.next.next",onclick:function(){act("U");}});
    [bR,bB,bU].forEach(function(b){b.style.fontFamily="ui-monospace,Menlo,monospace";});
    stage.appendChild(rt.el);stage.appendChild(nt);stage.appendChild(el("div",{cls:"lb-acts"},bR,bB,bU));
    function draw(){var nx=L.next.slice(),hide={},col={};if(cut){nx[3]=5;hide[4]=1;col[3]="#22b866";}
      rt.draw({next:nx,hide:hide,arcol:col,dim:cut?{4:1}:{},mark:{0:"#555b6e"},hands:{left:l,right:r}});
      nt.textContent=cut?"1 → 2 → 3 → 5":"head start: "+gap+" of "+N+(r<0?"   ·   right is None":"");}
    function init(){l=0;r=1;gap=0;cut=false;draw();}
    init();
    function act(k){if(cut)return;
      if(k==="R"){if(gap>=N){api.miss("The head start is n = "+N+". More than that and `left` stops too early.");return;}r=L.next[r];gap++;}
      else if(k==="B"){if(gap<N){api.miss("Give `right` its head start of "+N+" first, so the two hands stay "+N+" apart.");return;}if(r<0){api.miss("`right` is already None. Time to unhook.");return;}l=L.next[l];r=L.next[r];}
      else{if(r>=0||gap<N){api.miss("`right` hasn't reached None yet, so `left` isn't just before the target. Keep moving both.");return;}cut=true;draw();api.done(true);return;}
      K.beep("step");draw();}
    async function auto(d){init();for(var i=0;i<N;i++){await wait(d);act("R");}while(r>=0){await wait(d);act("B");}await wait(d);act("U");}
    return {reset:init,solve:function(){return auto(0);},reveal:function(){return auto(420);},wrong:function(){init();act("B");}};
  }});

/* ---------- 6. practice: reorder list = middle + reverse + zip ---------- */
scenes.push({id:"reorder",phase:"practice",kind:"auto",
  say:"LeetCode 143, Reorder List: turn 1 to 6 into 1, 6, 2, 5, 3, 4. It's three moves you already own: find the middle, reverse the back half, then zip.",
  prompt:"Tap the three moves in the order that works.",
  explain:"Middle with slow and fast, reverse with the 206 dance, then zip one from each half. All in place: O(n) time, O(1) space.",
  more:"When the hare stops, the tortoise is at the middle. Cut there with `slow.next = None`, so the front half ends cleanly.",
  mount:function(stage,api){
    var phase,rows=el("div",{cls:"lb-rows","data-visual":"1"}),nt=note();
    var B=[["mid","find the middle"],["rev","reverse the back half"],["zip","zip the halves"]].map(function(x){return el("button",{cls:"k-btn",text:x[1],onclick:function(){act(x[0]);}});});
    stage.appendChild(rows);stage.appendChild(nt);stage.appendChild(el("div",{cls:"lb-acts"},B));
    function row(lab,vals,cls){var r=el("div",{cls:"lb-row"},el("span",{cls:"lb-lab",text:lab}));vals.forEach(function(v,i){if(i)r.appendChild(el("span",{cls:"lb-ar",text:"→"}));r.appendChild(el("span",{cls:"lb-car"+(cls&&cls(v)?" b":""),text:String(v)}));});return r;}
    function back(v){return v>3;}
    function draw(){rows.innerHTML="";
      if(phase===0)rows.appendChild(row("list",[1,2,3,4,5,6]));
      if(phase===1){rows.appendChild(row("front",[1,2,3]));rows.appendChild(row("back",[4,5,6],back));}
      if(phase===2){rows.appendChild(row("front",[1,2,3]));rows.appendChild(row("back",[6,5,4],back));}
      if(phase===3)rows.appendChild(row("zipped",[1,6,2,5,3,4],back));
      nt.textContent=["slow and fast both start at 1","slow stopped at 3: cut after it","back half now runs 6, 5, 4","1, 6, 2, 5, 3, 4"][phase];
      B.forEach(function(b,i){b.disabled=i<phase;});}
    function init(){phase=0;draw();}
    init();
    var ORD=["mid","rev","zip"];
    function act(k){var want=ORD[phase];if(phase>=3)return;
      if(k!==want){api.miss(phase===0?"Find the middle first, so you know where the back half starts.":"Zip needs the back half running 6, 5, 4. Couplers only go forward, so reverse it first.");return;}
      phase++;K.beep("step");draw();if(phase===3)api.done(true);}
    async function auto(d){init();for(var i=0;i<3;i++){await wait(d);act(ORD[i]);}}
    return {reset:init,solve:function(){return auto(0);},reveal:function(){return auto(600);},wrong:function(){init();act("zip");}};
  }});

/* ---------- 7. practice: find the duplicate = where the loop starts ---------- */
scenes.push({id:"dup",phase:"practice",kind:"check",
  say:"LeetCode 287, Find the Duplicate Number: `[1, 3, 4, 2, 2]` holds 1 to 4 with one number twice. Read it as a route: stop `i` leads to stop `nums[i]`.",
  prompt:"Tap **Run Floyd** to watch both phases, then tap the stop where the loop starts.",
  explain:"Stop 2: two arrows land on it, because the value 2 appears twice. Phase 1 finds a meeting point inside the loop, and phase 2 walks two tortoises to the loop's entrance.",
  more:"Why phase 2 works: the distance from the start to the entrance equals the distance from the meeting point to the entrance, going around the loop. O(n) time, O(1) space, and the array is never changed.",
  mount:function(stage,api){
    var NUMS=[1,3,4,2,2],ORDER=[0,1,3,2,4],L=rho(3,2,{cy:70});L.curve=14;
    L.next=ORDER.map(function(idx){return ORDER.indexOf(NUMS[idx]);});
    var rt=route(L,ORDER),pick=null,hands={},nt=note("nums[i] is where stop i leads");
    var arr=el("div",{cls:"lb-arr","data-visual":"1"});NUMS.forEach(function(v,i){arr.appendChild(el("div",{},el("b",{text:String(v)}),el("small",{text:"i="+i})));});
    var bR=el("button",{cls:"k-btn",text:"▶ Run Floyd",onclick:function(){floyd(LAB.fast?0:420);}});
    stage.appendChild(arr);stage.appendChild(rt.el);stage.appendChild(nt);stage.appendChild(el("div",{cls:"lb-acts"},bR));
    function draw(marks){var m={};if(pick!==null)m[pick]=marks||"#ff8a00";rt.draw({hands:hands,mark:m,onTap:function(i){pick=i;K.beep("tap");draw();api.ready(true);}});}
    draw();
    function at(v){return ORDER.indexOf(v);}
    async function floyd(d){var s=0,f=0;hands={slow:at(s),fast:at(f)};nt.textContent="phase 1: slow 1 step, fast 2";draw();
      do{await wait(d);s=NUMS[s];f=NUMS[NUMS[f]];hands={slow:at(s),fast:at(f)};draw();}while(s!==f);
      nt.textContent="met at stop "+s+". phase 2: slow2 starts at 0";await wait(d*1.5);var s2=0;hands={slow:at(s),slow2:at(s2)};draw();
      while(s!==s2){await wait(d);s=NUMS[s];s2=NUMS[s2];hands={slow:at(s),slow2:at(s2)};draw();}
      nt.textContent="both tortoises meet at stop "+s;}
    return {check:function(){var v=ORDER[pick];if(v===2){draw("#22b866");return {ok:true};}draw("#ff5c5c");
        return {ok:false,why:"Stop "+v+" has only one arrow coming in. Look for the stop two arrows land on: that's the value that appears twice."};},
      retry:function(){draw();},reset:function(){pick=null;hands={};nt.textContent="nums[i] is where stop i leads";draw();api.ready(false);},
      solve:function(){pick=at(2);draw();api.ready(true);},wrong:function(){pick=at(4);draw();api.ready(true);},
      reveal:async function(){await floyd(350);pick=at(2);draw();}};
  }});

/* ---------- 8. make: type 141 ---------- */
scenes.push(PYCODE.scene({id:"type141",phase:"make",
  say:"Your turn to type it. The tests build each route from a list plus `pos`, the stop the last one loops back to, or -1 for no loop.",
  prompt:"Write `hasCycle(head)` with a slow and a fast pointer, then press **Check** to run 5 tests.",
  explain:"LeetCode 141, written by you. Now the boss: a loop condition that's one word too short.",
  more:"`slow = fast = head` puts both runners on the head. Checking `slow is fast` only after moving them avoids a false \"met\" at the start.",
  lc:"141 · Linked List Cycle",task:"Return `True` if following `next` from `head` ever comes back to a stop you've seen. `ListNode` is loaded.",
  example:"<code>[3,2,0,-4], pos=1</code> → <code>True</code>",
  fn:"run",call:"hasCycle",
  hidden:LLPY+"\ndef build_cycle(vals, pos):\n    nodes = [ListNode(v) for v in vals]\n    for a, b in zip(nodes, nodes[1:]):\n        a.next = b\n    if nodes and pos >= 0:\n        nodes[-1].next = nodes[pos]\n    return nodes[0] if nodes else None\n\ndef run(vals, pos):\n    return hasCycle(build_cycle(vals, pos))\n",
  starter:"def hasCycle(head):\n    ",
  solution:"def hasCycle(head):\n    slow = fast = head\n    while fast and fast.next:\n        slow = slow.next\n        fast = fast.next.next\n        if slow is fast:\n            return True\n    return False",
  alt:["def hasCycle(head):\n    seen = set()\n    while head:\n        if head in seen:\n            return True\n        seen.add(head)\n        head = head.next\n    return False"],
  wrongCode:"def hasCycle(head):\n    slow = fast = head\n    while fast.next:\n        slow = slow.next\n        fast = fast.next.next\n        if slow is fast:\n            return True\n    return False",
  tests:[{args:[[3,2,0,-4],1],want:true},{args:[[1,2],0],want:true},{args:[[1],-1],want:false},{args:[[1,2,3],-1],want:false},{args:[[1,2,3,4],-1],want:false}]}));

/* ---------- 9. boss: while fast.next ---------- */
scenes.push({id:"trap",phase:"boss",kind:"check",
  say:"Boss time. A classmate shortened the loop to `while fast.next:`. It passed their test on 1, 2, 3.",
  prompt:"Predict what it does on 1, 2, 3, 4, then **Check** to run it.",
  explain:"It crashes. On an even-length route the hare lands on None itself, and `None.next` is an error. Check `fast` first: `while fast and fast.next`.",
  more:"Odd lengths end with the hare on the last stop, where `fast.next` is None and the loop stops politely. That's why the bug hides from small tests.",
  mount:function(stage,api){
    var L=rho(4,0,{cy:44}),rt=route(L),pick=null;
    var cv=K.code(["def hasCycle(head):","    slow = fast = head","    while fast.next:","        slow = slow.next","        fast = fast.next.next","        if slow is fast:","            return True","    return False"]);
    var t=K.tiles({items:[{label:"returns False",value:"f"},{label:"returns True",value:"t"},{label:"crashes",value:"c"}],onChange:function(v){pick=v[0]||null;api.ready(!!pick);}});
    var nt=note("route: 1 → 2 → 3 → 4 → None");
    stage.appendChild(cv.el);stage.appendChild(t.el);stage.appendChild(rt.el);stage.appendChild(nt);
    function home(){cv.clear();rt.draw({hands:{slow:0,fast:0}});nt.textContent="route: 1 → 2 → 3 → 4 → None";}
    home();
    async function run(d){home();var s=0,f=0;
      while(true){cv.clear();cv.on(3);await wait(d);if(f<0){cv.clear();cv.mark(3,"bad");nt.textContent="💥 AttributeError: 'NoneType' has no attribute 'next'";return;}
        if(L.next[f]<0){nt.textContent="loop ends";return;}
        s=L.next[s];f=L.next[L.next[f]];if(f===undefined)f=-1;rt.draw({hands:{slow:s,fast:f}});cv.clear();cv.on(5);await wait(d);}}
    return {check:async function(){await run(LAB.fast?0:520);
        if(pick==="c"){t.mark(function(v){return v==="c"?"good":null;});return {ok:true};}
        t.mark(function(v){return v===pick?"bad":null;});
        return {ok:false,why:"Watch the hare: 1, then 3, then None. The loop asks `None.next`, and Python stops with an AttributeError."};},
      retry:function(){t.mark(function(){return null;});home();},reset:function(){t.set([]);t.mark(function(){return null;});home();},
      solve:function(){t.set(["c"]);},wrong:function(){t.set(["f"]);},reveal:async function(){t.set(["c"]);await run(420);}};
  }});

/* ---------- 10. boss: type 19 cold ---------- */
scenes.push(PYCODE.scene({id:"type19",phase:"boss",peek:false,
  say:"Final boss: Remove Nth Node From End, from a blank page. Dummy in front, `right` gets a head start of n, then both walk until `right` is None.",
  prompt:"Write `removeNthFromEnd(head, n)`, then press **Check** to run 4 tests.",
  explain:"LeetCode 19, typed cold. Last screen: what the two pointers do in each problem.",
  more:"`dummy = ListNode(0, head)` makes removing the very first stop work like any other. That's the `[1, 2], n = 2` test.",
  lc:"19 · Remove Nth Node From End of List",task:"Remove the `n`th stop from the end and return the head. `ListNode`, `build` and `dump` are loaded.",
  example:"<code>[1,2,3,4,5], n=2</code> → <code>[1,2,3,5]</code>",
  fn:"run",call:"removeNthFromEnd",hidden:LLPY+"\ndef run(vals, n):\n    return dump(removeNthFromEnd(build(vals), n))\n",
  starter:"def removeNthFromEnd(head, n):\n    ",
  solution:"def removeNthFromEnd(head, n):\n    dummy = ListNode(0, head)\n    left, right = dummy, head\n    for _ in range(n):\n        right = right.next\n    while right:\n        left = left.next\n        right = right.next\n    left.next = left.next.next\n    return dummy.next",
  wrongCode:"def removeNthFromEnd(head, n):\n    dummy = ListNode(0, head)\n    left, right = head, head\n    for _ in range(n):\n        right = right.next\n    while right:\n        left = left.next\n        right = right.next\n    left.next = left.next.next\n    return dummy.next",
  tests:[{args:[[1,2,3,4,5],2],want:[1,2,3,5]},{args:[[1],1],want:[]},{args:[[1,2],1],want:[1]},{args:[[1,2],2],want:[2]}]}));

/* ---------- 11. recap ---------- */
scenes.push({id:"recap",phase:"recap",kind:"check",
  say:"Two pointers on one route, at two speeds or with a gap between them. That's the whole family.",
  prompt:"Tap a problem, then what its two pointers do.",
  explain:"Lapping means a loop, the tortoise marks the middle, a gap of n counts from the end, and phase 2 finds the loop's entrance. Next lesson: Trees.",
  mount:function(stage,api){
    var probs=[["141 Linked List Cycle","lap"],["143 Reorder List","mid"],["19 Remove Nth From End","gap"],["287 Find the Duplicate","entry"]];
    var items=[{label:"hare laps tortoise",value:"lap"},{label:"tortoise marks the middle",value:"mid"},{label:"head start of n",value:"gap"},{label:"phase 2 finds the entrance",value:"entry"}];
    var fill=probs.map(function(){return null;}),cur=0,marks=null;
    var rows=probs.map(function(p,i){var sl=el("span",{cls:"sl"});var b=el("button",{cls:"lb-mrow","data-visual":"1",onclick:function(){cur=i;marks=null;paint();}},el("span",{cls:"nm",text:p[0]}),sl);stage.appendChild(b);return {b:b,sl:sl};});
    var bank=K.tiles({items:items,onChange:function(v){if(!v.length)return;fill[cur]=v[0];marks=null;var nx=fill.indexOf(null);if(nx>=0)cur=nx;bank.set([]);K.beep("tap");paint();}});
    stage.appendChild(bank.el);
    function lab(v){return items.filter(function(x){return x.value===v;})[0].label;}
    function paint(){rows.forEach(function(r,i){r.sl.textContent=fill[i]?lab(fill[i]):"tap, then a move";r.sl.style.color=fill[i]?"#23252b":"#9aa0b2";
      r.b.style.borderColor=marks?(marks[i]?"#22b866":"#ff5c5c"):(i===cur?"#5b8cff":"#dfe2ea");});api.ready(fill.indexOf(null)<0);}
    paint();
    var WHY={lap:"is a race where meeting means a loop",mid:"uses the tortoise's stop when the hare finishes",gap:"keeps the pointers n apart",entry:"walks two tortoises to where the loop starts"};
    function setAll(a){fill=a.slice();marks=null;paint();}
    return {check:function(){marks=probs.map(function(p,i){return fill[i]===p[1];});paint();var b=marks.indexOf(false);if(b<0)return {ok:true};
        return {ok:false,why:probs[b][0]+" "+WHY[probs[b][1]]+". The move you picked "+WHY[fill[b]]+"."};},
      retry:function(){marks=null;paint();},reset:function(){cur=0;setAll(probs.map(function(){return null;}));},
      reveal:async function(){for(var i=0;i<probs.length;i++){fill[i]=probs[i][1];paint();await wait(250);}},
      solve:function(){setAll(probs.map(function(p){return p[1];}));},
      wrong:function(){var a=probs.map(function(p){return p[1];});a[0]="gap";a[2]="lap";setAll(a);}};
  }});

window.LESSON={id:"linked-list-b",title:"Linked List B: Fast and Slow Pointers",emoji:"🐇",minutes:11,
  goal:"Use two pointers at different speeds, or a fixed gap apart, to find loops, middles and the nth from the end.",
  review_next:["Linked List Cycle (LC 141)","Remove Nth Node From End (LC 19)","Find the Duplicate Number (LC 287)"],
  scenes:scenes};
})();
