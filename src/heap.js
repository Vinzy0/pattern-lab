/* @uses tree-kit.js */
/* Lesson 8: Heap / Priority Queue. World: an ER triage desk. Lower number = more urgent; the most urgent patient is always on top. */
(function(){
var K=LAB.kit, el=K.el, svg=K.svg, wait=K.wait, T=TREE;
var scenes=[];
document.head.appendChild(el("style",{text:
".hp-room{display:flex;gap:6px;justify-content:center;flex-wrap:wrap;min-height:52px;margin:6px 0;padding:8px;border:2px dashed #cfd5e6;border-radius:12px;background:#fff}"+
".hp-p{width:40px;height:40px;border-radius:12px;background:#ff8a80;color:#fff;font:900 16px ui-monospace,Menlo,monospace;display:flex;align-items:center;justify-content:center;border:2px solid rgba(0,0,0,.12);border-bottom-width:4px;animation:rise .2s ease}"+
".hp-p.s{background:#9aa0b2}.hp-p.k{background:#5b8cff}"+
".hp-log{font:700 13px/1.5 ui-monospace,Menlo,monospace;background:#fff;border:2px solid #dfe2ea;border-radius:10px;padding:6px 10px;min-height:44px;margin-top:8px;white-space:pre-wrap}"+
".hp-arr{display:flex;gap:3px;justify-content:center;margin:4px 0}.hp-arr span{min-width:30px;height:28px;border-radius:7px;background:#fff;border:2px solid #dfe2ea;font:900 13px ui-monospace,Menlo,monospace;display:flex;align-items:center;justify-content:center}"+
".hp-tl{display:flex;gap:4px;justify-content:center;flex-wrap:wrap;margin:8px 0}.hp-tl span{width:34px;height:38px;border-radius:9px;border:2px dashed #cfd5e6;background:#fff;font:900 15px ui-monospace,Menlo,monospace;display:flex;align-items:center;justify-content:center}"+
".hp-tl span.A{background:#ffe1e1;border:2px solid #ff8a80}.hp-tl span.B{background:#e8efff;border:2px solid #9db6ff}.hp-tl span.i{background:#f2f3f7;border:2px solid #dfe2ea;color:#9aa0b2;font-size:11px}"+
".hp-two{display:flex;gap:8px;justify-content:center}.hp-two>div{flex:1;text-align:center;font:800 12px ui-monospace,Menlo,monospace;color:#7b8090}"}));
function room(){var w=el("div",{cls:"hp-room","data-visual":"room"});return {el:w,set:function(vals,o){o=o||{};w.innerHTML="";
  if(!vals.length)w.appendChild(el("span",{style:{alignSelf:"center",color:"#9aa0b2",fontWeight:800},text:o.empty||"empty"}));
  vals.forEach(function(v,i){var b=el("button",{cls:"hp-p"+(o.cls?" "+o.cls(v,i):""),text:String(v),onclick:function(){if(o.tap)o.tap(i);}});w.appendChild(b);});}};}
/* tiny heapq in JS (min-heap on numbers) */
function push(h,x){h.push(x);var i=h.length-1;while(i>0){var p=(i-1)>>1;if(h[p]<=h[i])break;var t=h[p];h[p]=h[i];h[i]=t;i=p;}}
function pop(h){var top=h[0],last=h.pop();if(h.length){h[0]=last;var i=0;while(true){var l=2*i+1,r=l+1,m=i;if(l<h.length&&h[l]<h[m])m=l;if(r<h.length&&h[r]<h[m])m=r;if(m===i)break;var t=h[m];h[m]=h[i];h[i]=t;i=m;}}return top;}
function arrRow(a){var w=el("div",{cls:"hp-arr"});a.forEach(function(v){w.appendChild(el("span",{text:String(v)}));});return w;}

/* ---------- 1. hook: always serve the most urgent ---------- */
scenes.push({id:"hook",phase:"hook",kind:"auto",
  say:"Welcome to the ER triage desk! Patients arrive with an urgency number, and lower means more urgent. This desk is a priority queue, the tool behind LeetCode 215, 703 and 1046.",
  prompt:"Tap **Next** to let events happen. When the doctor is free, tap the patient to serve.",
  explain:"You always picked the smallest number in the room. Scanning the whole room each time is O(n). A heap hands you the smallest in O(log n).",
  more:"With a sorted list you'd pay O(n) to insert each new patient in the right spot. A heap is \"sorted just enough\".",
  mount:function(stage,api){
    var EV=["+5","+3","serve","+8","+1","serve","serve","+4","serve"],i,inroom,served,waitingServe,rm=room(),lg=el("div",{cls:"hp-log"}),nt=T.note();
    var bN=el("button",{cls:"k-btn",text:"Next ▶",onclick:function(){next();}});
    stage.appendChild(rm.el);stage.appendChild(nt);stage.appendChild(el("div",{cls:"tk-acts"},bN));stage.appendChild(lg);
    function draw(){rm.set(inroom,{tap:tap,empty:"waiting room empty"});lg.textContent="served: "+(served.join(", ")||"nobody yet");
      nt.textContent=waitingServe?"Doctor free: tap the most urgent":i<EV.length?"next event: "+(EV[i]==="serve"?"doctor frees up":"patient "+EV[i].slice(1)+" arrives"):"shift over";bN.disabled=waitingServe||i>=EV.length;}
    function init(){i=0;inroom=[];served=[];waitingServe=false;draw();}
    init();
    function next(){if(waitingServe||i>=EV.length)return;var e=EV[i];if(e==="serve"){waitingServe=true;}else{inroom.push(+e.slice(1));i++;}K.beep("step");draw();}
    function tap(j){if(!waitingServe)return;var m=Math.min.apply(null,inroom);
      if(inroom[j]!==m){api.miss(m+" is more urgent than "+inroom[j]+". Lower number first.");return;}
      served.push(inroom.splice(j,1)[0]);waitingServe=false;i++;K.beep("step");draw();if(i>=EV.length)api.done(true);}
    async function auto(d){init();while(i<EV.length){await wait(d);if(waitingServe)tap(inroom.indexOf(Math.min.apply(null,inroom)));else next();}}
    return {reset:init,solve:function(){return auto(0);},reveal:function(){return auto(330);},wrong:function(){init();next();next();next();tap(inroom.indexOf(5));}};
  }});

/* ---------- 2. explore: the heap shape, push and pop ---------- */
scenes.push({id:"shape",phase:"explore",kind:"auto",
  say:"A heap is a tree where every parent is at most its kids, so the root is the smallest. It's stored as a plain list, filled floor by floor.",
  prompt:"Patient 2 just joined at the bottom. Bubble them up, then pop the root and sink the new top down.",
  explain:"Push bubbles up, pop sinks down. Each move climbs one floor, and a heap of n has about log n floors, so both are O(log n).",
  more:"The kids of list index `i` sit at `2i + 1` and `2i + 2`, and its parent at `(i - 1) // 2`. No pointers needed.",
  mount:function(stage,api){
    var a,at,phase,box=el("div"),nt=T.note(),acts=el("div",{cls:"tk-acts"}),arr=el("div");stage.appendChild(box);stage.appendChild(arr);stage.appendChild(nt);stage.appendChild(acts);
    function btn(t,k,c){return el("button",{cls:"k-btn"+(c?" "+c:""),text:t,onclick:function(){act(k);}});}
    function kids(i){return [2*i+1,2*i+2].filter(function(j){return j<a.length;});}
    function draw(){box.innerHTML="";var t=T.mk(a),v=T.view(t,{dy:46});box.appendChild(v.el);var r={};if(at!=null)r[at]="#ffb800";v.draw({ring:r});
      arr.innerHTML="";arr.appendChild(arrRow(a));acts.innerHTML="";
      if(phase==="up"){nt.textContent=at>0?"2 vs parent "+a[(at-1)>>1]:"2 reached the top";acts.appendChild(btn("swap with parent","U"));acts.appendChild(btn("stop here","S","alt"));}
      else if(phase==="pop"){nt.textContent="heap ready. Pop the most urgent.";acts.appendChild(btn("pop the root","P","ok"));}
      else if(phase==="down"){var k=kids(at);nt.textContent=a[at]+" vs kids "+k.map(function(j){return a[j];}).join(" and ");
        k.forEach(function(j,n){acts.appendChild(btn("swap with "+(n?"right":"left")+" kid ("+a[j]+")",n?"R":"L"));});acts.appendChild(btn("stop here","S","alt"));}
      else nt.textContent="heap is valid again";}
    function init(){a=[1,3,8,6,5,9,2];at=6;phase="up";draw();}
    init();
    function sw(i,j){var t=a[i];a[i]=a[j];a[j]=t;}
    function act(k){
      if(phase==="up"){var p=(at-1)>>1,can=at>0&&a[at]<a[p];
        if(k==="U"){if(!can){api.miss(at===0?"2 is already the root.":"2 isn't smaller than its parent "+a[p]+" any more.");return;}sw(at,p);at=p;}
        else{if(can){api.miss("2 is smaller than its parent "+a[p]+", so the heap rule is broken. Keep bubbling.");return;}phase="pop";at=null;}}
      else if(phase==="pop"){a[0]=a.pop();at=0;phase="down";}
      else if(phase==="down"){var ks=kids(at),m=ks.reduce(function(b,j){return a[j]<a[b]?j:b;},at);
        if(k==="S"){if(m!==at){api.miss(a[at]+" is bigger than its kid "+a[m]+". Keep sinking.");return;}phase="done";at=null;draw();api.done(true);return;}
        var j=k==="L"?2*at+1:2*at+2;if(m===at){api.miss(a[at]+" is already at most both kids. Stop here.");return;}
        if(j!==m){api.miss("Swap with the **smaller** kid, "+a[m]+". Otherwise "+a[m]+" ends up under a bigger parent.");return;}sw(at,j);at=j;}
      K.beep("step");draw();}
    async function auto(d){init();while(phase!=="done"){await wait(d);
      if(phase==="up"){var p=(at-1)>>1;act(at>0&&a[at]<a[p]?"U":"S");}
      else if(phase==="pop")act("P");
      else{var ks=kids(at),m=ks.reduce(function(b,j){return a[j]<a[b]?j:b;},at);act(m===at?"S":m===2*at+1?"L":"R");}}}
    return {reset:init,solve:function(){return auto(0);},reveal:function(){return auto(500);},wrong:function(){init();act("S");}};
  }});

/* ---------- 3. explore: heapq is a min-heap ---------- */
scenes.push({id:"negate",phase:"explore",kind:"check",
  say:"Python's `heapq` only ever pops the **smallest**. Sometimes you want the biggest first, like the heaviest stones in LeetCode 1046.",
  prompt:"How do you get the biggest out of a min-heap? Pick one, then **Check**.",
  explain:"Push `-x`. The biggest number becomes the smallest negative, so it pops first. Flip the sign back when it comes out.",
  more:"There's no `max=True` switch in `heapq`. For tuples, negate the part you sort by: `(-dist, point)`.",
  mount:function(stage,api){
    var S=[2,7,4,1,8,1],pick=null,out=el("div",{cls:"hp-log"});
    var tl=K.tiles({items:[{label:"push -x, flip it back on pop",value:"neg"},{label:"heappop(h, max=True)",value:"max"},{label:"pop from the end: h.pop()",value:"end"}],onChange:function(x){pick=x[0]||null;api.ready(!!pick);}});
    stage.appendChild(arrRow(S));stage.appendChild(tl.el);stage.appendChild(out);
    return {check:function(){if(pick==="neg"){var h=[];S.forEach(function(x){push(h,-x);});out.textContent="heap holds "+h.join(", ")+"\npop → "+pop(h)+", flip → 8";tl.mark(function(x){return x==="neg"?"good":null;});return {ok:true};}
        tl.mark(function(x){return x===pick?"bad":null;});
        if(pick==="max"){out.textContent="TypeError: heappop() takes exactly one argument";return {ok:false,why:"`heappop` has no max option. Python only ships a min-heap."};}
        var h2=[];S.forEach(function(x){push(h2,x);});out.textContent="heap list: "+h2.join(", ")+"\nh.pop() → "+h2[h2.length-1];
        return {ok:false,why:"The heap list is only sorted \"enough\": its last slot is just the last leaf, not the biggest. Here it's "+h2[h2.length-1]+", not 8."};},
      retry:function(){tl.mark(function(){return null;});out.textContent="";},reset:function(){tl.set([]);tl.mark(function(){return null;});out.textContent="";},
      solve:function(){tl.set(["neg"]);},wrong:function(){tl.set(["end"]);},reveal:async function(){tl.set(["neg"]);}};
  }});

/* ---------- 4. explore: top-k with a size-k min-heap (703) ---------- */
scenes.push({id:"topk",phase:"explore",kind:"auto",
  say:"LeetCode 703, Kth Largest in a Stream, with k = 3. Keep only the 3 biggest numbers seen so far in a min-heap. Its root, the smallest of the three, is the 3rd largest.",
  prompt:"Tap **Next** for each new number. When the heap holds 4, tap the one to kick out.",
  explain:"You always kicked the root, the smallest. The heap never grows past k, so each number costs O(log k), and the root answers instantly.",
  more:"LeetCode 215, Kth Largest Element in an Array, is the same trick on a fixed list: push everything, popping whenever the size goes over k.",
  mount:function(stage,api){
    var IN=[4,5,8,2,3,5,10,9,4],i,h,full,rm=room(),nt=T.note(),lg=el("div",{cls:"hp-log"});
    var bN=el("button",{cls:"k-btn",text:"Next ▶",onclick:function(){next();}});
    stage.appendChild(el("div",{cls:"tc-lab",style:{textAlign:"center",font:"800 12px ui-monospace,Menlo,monospace",color:"#7b8090"},text:"min-heap, size k = 3"}));stage.appendChild(rm.el);stage.appendChild(nt);stage.appendChild(el("div",{cls:"tk-acts"},bN));stage.appendChild(lg);
    var hist=[];
    function draw(){var s=h.slice().sort(function(a,b){return a-b;});rm.set(s,{cls:function(v,j){return j===0?"k":"";},tap:function(j){kick(s[j]);}});
      nt.textContent=full?"4 in the heap: kick one out":i<IN.length?"next number: "+IN[i]:"stream done";
      lg.textContent=hist.length?"3rd largest after each add: "+hist.join(", "):"";bN.disabled=full||i>=IN.length;}
    function init(){i=0;h=[];full=false;hist=[];draw();}
    init();
    function next(){if(full||i>=IN.length)return;push(h,IN[i]);i++;if(h.length>3)full=true;else if(h.length===3&&i>3)hist.push(h[0]);K.beep("step");draw();if(!full&&i>=IN.length)api.done(true);}
    function kick(v){if(!full)return;if(v!==h[0]){api.miss(v+" is one of the 3 biggest so far. Kick out the smallest, "+h[0]+".");return;}
      pop(h);full=false;if(i>=4)hist.push(h[0]);K.beep("step");draw();if(i>=IN.length)api.done(true);}
    async function auto(d){init();while(i<IN.length||full){await wait(d);if(full)kick(h[0]);else next();}}
    return {reset:init,solve:function(){return auto(0);},reveal:function(){return auto(300);},wrong:function(){init();next();next();next();next();kick(8);}};
  }});

/* ---------- 5. name: holes in findKthLargest ---------- */
scenes.push({id:"code",phase:"name",kind:"check",
  say:"That stream trick, written with `heapq`, solves LeetCode 215.",
  prompt:"Fill each **?**, then **Check** to run it on `[3, 2, 1, 5, 6, 4]` with k = 2.",
  explain:"Push `x`, pop when the size passes `k`, return `heap[0]`. O(n log k) time and O(k) space.",
  more:"`heap[0]` is always the smallest item in a heapq list. `heap[-1]` is just the last leaf and means nothing on its own.",
  mount:function(stage,api){
    var N=[3,2,1,5,6,4],KK=2,fill={a:null,b:null,c:null},cur="a",out=el("div",{cls:"hp-log",text:"want 5"});
    var BL=["x","-x","k","k - 1","heap[0]","heap[-1]"].map(function(x){return {label:x,value:x};});
    var cv=K.code(["def findKthLargest(nums, k):","    heap = []","    for x in nums:","        heapq.heappush(heap, {{a}})","        if len(heap) > {{b}}:","            heapq.heappop(heap)","    return {{c}}"],{onHole:function(h){cur=h;paint();}});
    var tl=K.tiles({items:BL,onChange:function(x){if(!x.length)return;fill[cur]=x[0];var nx=["a","b","c"].filter(function(h){return !fill[h];})[0];if(nx)cur=nx;tl.set([]);paint();K.beep("tap");}});
    stage.appendChild(cv.el);stage.appendChild(tl.el);stage.appendChild(out);
    function paint(){["a","b","c"].forEach(function(h){var e=cv.hole(h);e.textContent=fill[h]||"?";e.className="k-hole"+(fill[h]?" full":"")+(cur===h?" sel":"");});api.ready(!!(fill.a&&fill.b&&fill.c));}
    paint();
    function run(){var lim={"k":KK,"k - 1":KK-1}[fill.b];if(lim==null)return {err:"TypeError: '>' not supported for that"};
      if(fill.a!=="x"&&fill.a!=="-x")return {err:"NameError: that isn't a number to push"};
      var h=[];N.forEach(function(x){push(h,fill.a==="x"?x:-x);if(h.length>lim)pop(h);});
      if(fill.c!=="heap[0]"&&fill.c!=="heap[-1]")return {err:"that isn't a value"};
      return {r:fill.c==="heap[0]"?h[0]:h[h.length-1],h:h};}
    async function check(){var x=run();await wait(LAB.fast?0:250);
      if(x.err){out.textContent="💥 "+x.err;return {ok:false,why:"Push numbers, compare the size with a number, and return a number."};}
      out.textContent="heap ends as "+JSON.stringify(x.h)+"\nreturns "+x.r+"   (want 5)";if(x.r===5)return {ok:true};
      if(fill.a!=="x")return {ok:false,why:"Pushing `-x` turns it into a max-heap, so the pops throw away the **biggest** numbers. Keep the big ones: push `x`."};
      if(fill.b!=="k")return {ok:false,why:"Keep exactly k numbers, so pop when the size goes over `k`."};
      return {ok:false,why:"The answer is the smallest of the k kept, the root: `heap[0]`."};}
    return {check:check,retry:function(){paint();},reset:function(){fill={a:null,b:null,c:null};cur="a";out.textContent="want 5";paint();},
      solve:function(){fill={a:"x",b:"k",c:"heap[0]"};paint();},wrong:function(){fill={a:"x",b:"k - 1",c:"heap[0]"};paint();},
      reveal:async function(){fill={a:"x",b:"k",c:"heap[0]"};paint();await check();}};
  }});

/* ---------- 6. practice: last stone weight ---------- */
scenes.push({id:"stones",phase:"practice",kind:"auto",
  say:"LeetCode 1046, Last Stone Weight. Each round, smash the two heaviest stones. Equal ones both vanish; otherwise the difference goes back in.",
  prompt:"Tap the two heaviest stones each round until one or none is left.",
  explain:"1 is left. Every round needs the two biggest, which is exactly what a max-heap (negated `heapq`) serves.",
  more:"Each round is two pops and maybe one push, O(log n) each. Re-sorting the pile every round would be O(n log n) per round.",
  mount:function(stage,api){
    var s,picks,rm=room(),nt=T.note(),lg=el("div",{cls:"hp-log"}),log;
    stage.appendChild(rm.el);stage.appendChild(nt);stage.appendChild(lg);
    function draw(){rm.set(s,{cls:function(v,j){return picks.indexOf(j)>=0?"k":"s";},tap:tap,empty:"no stones left"});nt.textContent=s.length>1?"pick the two heaviest":"left: "+(s[0]||0);lg.textContent=log.join("\n");}
    function init(){s=[2,7,4,1,8,1];picks=[];log=[];draw();}
    init();
    function tap(j){if(s.length<2||picks.indexOf(j)>=0)return;var sorted=s.map(function(v,i){return [v,i];}).filter(function(p){return picks.indexOf(p[1])<0;}).sort(function(a,b){return b[0]-a[0];});
      if(s[j]<sorted[0][0]){api.miss(sorted[0][0]+" is heavier than "+s[j]+". Smash the two heaviest.");return;}
      picks.push(j);K.beep("tap");
      if(picks.length===2){var a=s[picks[0]],b=s[picks[1]],keep=s.filter(function(_,i){return picks.indexOf(i)<0;});var d=Math.abs(a-b);if(d)keep.push(d);
        log.push(Math.max(a,b)+" vs "+Math.min(a,b)+(d?" → "+d+" goes back":" → both gone"));s=keep;picks=[];}
      draw();if(s.length<=1)api.done(true);}
    function best(){var m=-1,k=-1;s.forEach(function(v,i){if(picks.indexOf(i)<0&&v>m){m=v;k=i;}});return k;}
    async function auto(d){init();while(s.length>1){await wait(d);tap(best());}}
    return {reset:init,solve:function(){return auto(0);},reveal:function(){return auto(300);},wrong:function(){init();tap(0);}};
  }});

/* ---------- 7. practice: k closest points ---------- */
scenes.push({id:"closest",phase:"practice",kind:"check",
  say:"LeetCode 973, K Closest Points to Origin: an ambulance at (0, 0) can reach the 2 closest callers first. Compare distance squared, x² + y², so there's no square root.",
  prompt:"Tap the **2** callers closest to the ambulance.",
  explain:"(1, −2) and (−3, −1), at 5 and 10. In code, keep a heap of `(-dist, point)` with size k, so the farthest of the kept ones pops first.",
  more:"`heapq.nsmallest(k, points, key=...)` does the same thing in one line, using a heap inside.",
  mount:function(stage,api){
    var P=[[3,3],[5,-1],[-2,4],[1,-2],[-3,-1]],picks=[],W=240,S=20;
    var root=svg("svg",{viewBox:"0 0 "+W+" "+W,width:"100%","data-visual":"grid",style:"display:block;max-width:260px;margin:0 auto"});stage.appendChild(root);var nt=T.note("tap two callers");stage.appendChild(nt);
    function X(x){return W/2+x*S;}function Y(y){return W/2-y*S;}
    function d2(p){return p[0]*p[0]+p[1]*p[1];}
    function draw(show,col){root.innerHTML="";for(var g=-5;g<=5;g++){root.appendChild(svg("line",{x1:X(g),y1:Y(-5.5),x2:X(g),y2:Y(5.5),stroke:g?"#eef0f6":"#b4bccf","stroke-width":g?1:2}));root.appendChild(svg("line",{x1:X(-5.5),y1:Y(g),x2:X(5.5),y2:Y(g),stroke:g?"#eef0f6":"#b4bccf","stroke-width":g?1:2}));}
      root.appendChild(svg("text",{x:X(0),y:Y(0)+5,"text-anchor":"middle","font-size":15,text:"🚑"}));
      P.forEach(function(p,i){var on=picks.indexOf(i)>=0,g=svg("g",{style:"cursor:pointer"});
        g.appendChild(svg("circle",{cx:X(p[0]),cy:Y(p[1]),r:10,fill:on?(col||"#ff8a00"):"#5b8cff",stroke:"#fff","stroke-width":2.5}));
        if(show)g.appendChild(svg("text",{x:X(p[0]),y:Y(p[1])-14,"text-anchor":"middle","font-size":11,"font-weight":900,fill:"#5a4300",text:String(d2(p))}));
        g.addEventListener("click",function(){var k=picks.indexOf(i);if(k>=0)picks.splice(k,1);else{if(picks.length===2)picks.shift();picks.push(i);}K.beep("tap");draw();api.ready(picks.length===2);});root.appendChild(g);});
      nt.textContent=picks.length?picks.map(function(i){return "("+P[i].join(", ")+")";}).join(" and "):"tap two callers";}
    draw();
    return {check:function(){var s=picks.map(function(i){return d2(P[i]);}).sort(function(a,b){return a-b;});if(s.join()==="5,10"){draw(true,"#22b866");return {ok:true};}draw(true,"#ff5c5c");
        return {ok:false,why:"Compare x² + y² for each caller. The badges show it now: the two smallest are 5 and 10."};},
      retry:function(){draw();},reset:function(){picks=[];draw();api.ready(false);},
      solve:function(){picks=[3,4];draw();api.ready(true);},wrong:function(){picks=[0,3];draw();api.ready(true);},reveal:async function(){picks=[3,4];draw(true,"#22b866");}};
  }});

/* ---------- 8. practice: task scheduler ---------- */
scenes.push({id:"sched",phase:"practice",kind:"auto",
  say:"LeetCode 621, Task Scheduler: run tasks A A A B B B on one machine, and the same letter needs 2 slots of rest before it runs again. Use idle only when nothing else may run.",
  prompt:"Fill the timeline slot by slot.",
  explain:"8 slots: A B idle A B idle A B. The most frequent tasks set the frame: (3 − 1) × (2 + 1) + 2 = 8.",
  more:"The heap version pops the task with the most runs left, runs it, and parks it in a cooldown queue for n slots. The formula is the shortcut.",
  mount:function(stage,api){
    var tl=el("div",{cls:"hp-tl","data-visual":"1"}),nt=T.note(),acts=el("div",{cls:"tk-acts"}),seq,left;stage.appendChild(tl);stage.appendChild(nt);stage.appendChild(acts);
    ["A","B","idle"].forEach(function(t){acts.appendChild(el("button",{cls:"k-btn"+(t==="idle"?" dim":t==="B"?" alt":""),text:t,onclick:function(){put(t);}}));});
    function last(t){for(var i=seq.length-1;i>=0;i--)if(seq[i]===t)return seq.length-i;return 99;}
    function ok(t){return left[t]>0&&last(t)>2;}
    function draw(){tl.innerHTML="";for(var i=0;i<Math.max(8,seq.length);i++){var t=seq[i];tl.appendChild(el("span",{cls:t?(t==="idle"?"i":t):"",text:t?(t==="idle"?"idle":t):""}));}
      nt.textContent="left: A×"+left.A+"  B×"+left.B;}
    function init(){seq=[];left={A:3,B:3};draw();}
    init();
    function put(t){if(!left.A&&!left.B)return;
      if(t==="idle"){if(ok("A")||ok("B")){api.miss((ok("A")?"A":"B")+" is allowed right now. Only idle when every remaining task is resting.");return;}}
      else{if(!left[t]){api.miss("No "+t+" tasks left.");return;}if(last(t)<=2){api.miss(t+" ran "+(last(t)===1?"in the last slot":"2 slots ago")+". It needs 2 slots of rest.");return;}left[t]--;}
      seq.push(t);K.beep("step");draw();if(!left.A&&!left.B)api.done(true);}
    async function auto(d){init();while(left.A||left.B){await wait(d);put(ok("A")?"A":ok("B")?"B":"idle");}}
    return {reset:init,solve:function(){return auto(0);},reveal:function(){return auto(280);},wrong:function(){init();put("A");put("A");}};
  }});

/* ---------- 9. practice: median from a stream (two heaps) ---------- */
scenes.push({id:"median",phase:"practice",kind:"auto",
  say:"LeetCode 295, Find Median from Data Stream: keep the lower half in a max-heap and the upper half in a min-heap. The median sits on their tops.",
  prompt:"Send each number to the low half or the high half. The desk rebalances so sizes differ by at most 1.",
  explain:"Median 4: the tops are 3 and 5. Adding is O(log n) and reading the median is O(1), since you only look at two tops.",
  more:"Rule of thumb: if the number is at most the low half's top, it goes low; otherwise high. Then move one top across if a side gets 2 bigger.",
  mount:function(stage,api){
    var IN=[5,2,8,3],i,lo,hi,nt=T.note(),med=T.note(),rl=room(),rh=room();
    var bL=el("button",{cls:"k-btn",text:"low half",onclick:function(){act("L");}}),bH=el("button",{cls:"k-btn alt",text:"high half",onclick:function(){act("H");}});
    stage.appendChild(el("div",{cls:"hp-two"},el("div",{},"low half (max-heap)",rl.el),el("div",{},"high half (min-heap)",rh.el)));stage.appendChild(nt);stage.appendChild(el("div",{cls:"tk-acts"},bL,bH));stage.appendChild(med);
    function m(){var a=lo.slice().sort(function(x,y){return y-x;}),b=hi.slice().sort(function(x,y){return x-y;});if(!a.length&&!b.length)return "-";
      if(a.length>b.length)return a[0];if(b.length>a.length)return b[0];return (a[0]+b[0])/2;}
    function draw(){var a=lo.slice().sort(function(x,y){return y-x;}),b=hi.slice().sort(function(x,y){return x-y;});
      rl.set(a,{cls:function(v,j){return j===0?"k":"s";}});rh.set(b,{cls:function(v,j){return j===0?"k":"s";}});
      nt.textContent=i<IN.length?"next number: "+IN[i]:"stream done";med.textContent="median: "+m();bL.disabled=bH.disabled=i>=IN.length;}
    function init(){i=0;lo=[];hi=[];draw();}
    init();
    function want(x){var top=lo.length?Math.max.apply(null,lo):null;return top===null||x<=top?"L":"H";}
    function act(k){if(i>=IN.length)return;var x=IN[i],w=want(x);
      if(k!==w){var top=Math.max.apply(null,lo);api.miss(w==="L"?x+" is at most the low half's top, "+top+", so it belongs low.":x+" is bigger than the low half's top, "+top+", so it belongs high.");return;}
      (k==="L"?lo:hi).push(x);
      if(lo.length>hi.length+1){var t=Math.max.apply(null,lo);lo.splice(lo.indexOf(t),1);hi.push(t);}
      else if(hi.length>lo.length+1){var u=Math.min.apply(null,hi);hi.splice(hi.indexOf(u),1);lo.push(u);}
      i++;K.beep("step");draw();if(i>=IN.length)api.done(true);}
    async function auto(d){init();while(i<IN.length){await wait(d);act(want(IN[i]));}}
    return {reset:init,solve:function(){return auto(0);},reveal:function(){return auto(500);},wrong:function(){init();act("H");}};
  }});

/* ---------- 10. make: type 215 ---------- */
scenes.push(PYCODE.scene({id:"type215",phase:"make",
  say:"Your turn to type it. Import `heapq`, keep a min-heap of size k, and the root is your answer.",
  prompt:"Write `findKthLargest(nums, k)`, then press **Check** to run 4 tests.",
  explain:"LeetCode 215, written by you. Now the boss: smashing stones with the wrong kind of heap.",
  more:"`heapq.heappushpop(heap, x)` pushes and pops in one step, a small speedup once the heap is full.",
  lc:"215 · Kth Largest Element in an Array",task:"Return the `k`th largest number in `nums` (counting duplicates). Try it without sorting.",
  example:"<code>[3,2,1,5,6,4], k=2</code> → <code>5</code>",
  fn:"findKthLargest",starter:"import heapq\n\ndef findKthLargest(nums, k):\n    ",
  solution:"import heapq\n\ndef findKthLargest(nums, k):\n    heap = []\n    for x in nums:\n        heapq.heappush(heap, x)\n        if len(heap) > k:\n            heapq.heappop(heap)\n    return heap[0]",
  alt:["import heapq\n\ndef findKthLargest(nums, k):\n    return heapq.nlargest(k, nums)[-1]"],
  wrongCode:"import heapq\n\ndef findKthLargest(nums, k):\n    heap = []\n    for x in nums:\n        heapq.heappush(heap, x)\n        if len(heap) > k:\n            heapq.heappop(heap)\n    return heap[-1]",
  tests:[{args:[[3,2,1,5,6,4],2],want:5},{args:[[3,2,3,1,2,4,5,5,6],4],want:4},{args:[[1],1],want:1},{args:[[2,1],2],want:1}]}));

/* ---------- 11. boss: last stone weight with a min-heap ---------- */
scenes.push({id:"trap",phase:"boss",kind:"check",
  say:"Boss time. Three classmates wrote LeetCode 1046 for stones `[2, 7, 4, 1, 8, 1]`, where the answer is 1. Each one gets the \"two heaviest\" a different way.",
  prompt:"Pick a version, then **Check** to run it.",
  explain:"Only the negated heap works. A plain `heapq` smashes the two **lightest**, and a list sorted once stops being sorted after the first push.",
  more:"Sorting once and popping from the end looks fine until a smashed difference gets appended to the end. Now the \"biggest\" slot holds a small stone.",
  mount:function(stage,api){
    var S=[2,7,4,1,8,1],pick=null,lg=el("div",{cls:"hp-log"});
    var tl=K.tiles({items:[{label:"push -s, flip on pop",value:"neg"},{label:"plain heapq, no minus",value:"min"},{label:"sort once, pop from the end",value:"sort"}],onChange:function(x){pick=x[0]||null;api.ready(!!pick);}});
    stage.appendChild(arrRow(S));stage.appendChild(tl.el);stage.appendChild(lg);
    function run(){var log=[],h;
      if(pick==="neg"){h=[];S.forEach(function(x){push(h,-x);});while(h.length>1){var a=-pop(h),b=-pop(h);log.push("smash "+a+", "+b);if(a!==b)push(h,-(a-b));}return {r:h.length?-h[0]:0,log:log};}
      if(pick==="min"){h=[];S.forEach(function(x){push(h,x);});while(h.length>1){var c=pop(h),d=pop(h);log.push("smash "+c+", "+d);if(c!==d)push(h,Math.abs(c-d));}return {r:h.length?h[0]:0,log:log};}
      h=S.slice().sort(function(x,y){return x-y;});while(h.length>1){var e=h.pop(),f=h.pop();log.push("smash "+e+", "+f);if(e!==f)h.push(e-f);}return {r:h.length?h[0]:0,log:log};}
    async function show(){var x=run();lg.textContent="";for(var i=0;i<x.log.length;i++){lg.textContent+=(i?"\n":"")+x.log[i];await wait(LAB.fast?0:200);}lg.textContent+="\nreturns "+x.r+"   (want 1)";return x;}
    return {check:async function(){var x=await show();if(x.r===1&&pick==="neg"){tl.mark(function(v){return v==="neg"?"good":null;});return {ok:true};}
        tl.mark(function(v){return v===pick?"bad":null;});
        return {ok:false,why:pick==="min"?"`heapq` pops the **smallest**: it smashed 1 and 1 first. You need the heaviest, so push negatives.":"After the first smash, 1 was appended to the end of the sorted list, so the next \"biggest\" pop grabbed 1. The list isn't sorted any more."};},
      retry:function(){tl.mark(function(){return null;});lg.textContent="";},reset:function(){tl.set([]);tl.mark(function(){return null;});lg.textContent="";},
      solve:function(){tl.set(["neg"]);},wrong:function(){tl.set(["min"]);},reveal:async function(){tl.set(["neg"]);await show();}};
  }});

/* ---------- 12. boss: type 1046 cold ---------- */
scenes.push(PYCODE.scene({id:"type1046",phase:"boss",peek:false,
  say:"Final boss: Last Stone Weight, from a blank page. Negate to get a max-heap, smash the two heaviest, push back the difference.",
  prompt:"Write `lastStoneWeight(stones)`, then press **Check** to run 4 tests.",
  explain:"LeetCode 1046, typed cold. Last screen: what the heap holds in each problem.",
  more:"`heapq.heapify(h)` turns a whole list into a heap in O(n), faster than n pushes.",
  lc:"1046 · Last Stone Weight",task:"Smash the two heaviest stones until at most one is left. Equal stones both vanish; otherwise the difference stays. Return the last weight, or 0.",
  example:"<code>[2,7,4,1,8,1]</code> → <code>1</code>",
  fn:"lastStoneWeight",starter:"import heapq\n\ndef lastStoneWeight(stones):\n    ",
  solution:"import heapq\n\ndef lastStoneWeight(stones):\n    h = [-s for s in stones]\n    heapq.heapify(h)\n    while len(h) > 1:\n        a = -heapq.heappop(h)\n        b = -heapq.heappop(h)\n        if a != b:\n            heapq.heappush(h, -(a - b))\n    return -h[0] if h else 0",
  wrongCode:"import heapq\n\ndef lastStoneWeight(stones):\n    h = list(stones)\n    heapq.heapify(h)\n    while len(h) > 1:\n        a = heapq.heappop(h)\n        b = heapq.heappop(h)\n        if a != b:\n            heapq.heappush(h, abs(a - b))\n    return h[0] if h else 0",
  tests:[{args:[[2,7,4,1,8,1]],want:1},{args:[[1]],want:1},{args:[[3,3]],want:0},{args:[[10,4,2,10]],want:2}]}));

/* ---------- 13. recap ---------- */
scenes.push({id:"recap",phase:"recap",kind:"check",
  say:"Every problem today kept something in a heap so the right patient was always on top.",
  prompt:"Tap a problem, then what its heap holds.",
  explain:"Size-k min-heaps for kth largest, negatives for the heaviest, (distance, point) pairs, task counts, and two halves for the median. LeetCode 355, Design Twitter, merges k feeds with a heap. Next lesson: backtracking.",
  more:"355: push each followed user's newest tweet as `(-time, tweet)`, pop the newest, then push that user's next older tweet. It's LeetCode 23's merge with timestamps.",
  mount:function(stage,api){
    var probs=[["703 / 215 Kth Largest","k"],["1046 Last Stone","neg"],["973 K Closest","dist"],["621 Task Scheduler","count"],["295 Median Stream","two"]];
    var items=[{label:"the k biggest, min on top",value:"k"},{label:"negated weights",value:"neg"},{label:"(distance, point) pairs",value:"dist"},{label:"tasks by runs left",value:"count"},{label:"two halves, two tops",value:"two"}];
    var WHY={k:"keeps the k biggest so the root is the kth largest",neg:"stores negatives so the heaviest pops first",dist:"orders points by distance",count:"serves the task with the most runs left",two:"splits the numbers into a low and a high half"};
    return T.recap(stage,api,probs,items,WHY);
  }});

window.LESSON={id:"heap",title:"Heap / Priority Queue",emoji:"🚑",minutes:12,
  goal:"Keep the most urgent item on top with heapq: min-heaps, negated max-heaps, size-k heaps and two heaps.",
  review_next:["Kth Largest Element (LC 215)","Last Stone Weight (LC 1046)","Find Median from Data Stream (LC 295)"],
  scenes:scenes};
})();
