/* @uses tree-kit.js */
/* Lesson 16: Intervals. World: a booking calendar; each meeting is a bar on a timeline. */
(function(){
var K=LAB.kit, el=K.el, svg=K.svg, wait=K.wait, T=TREE;
var scenes=[];
document.head.appendChild(el("style",{text:
".iv-log{font:700 13px/1.5 ui-monospace,Menlo,monospace;background:#fff;border:2px solid #dfe2ea;border-radius:10px;padding:6px 10px;min-height:44px;margin-top:8px;white-space:pre-wrap}"}));
var COL={f:"#9db6ff",n:"#ffb800",s:"#22b866",x:"#ff6b6b",z:"#dfe2ea",m:"#a77bff"};
var FIL={f:"#e8efff",n:"#fff3c4",s:"#e2f7ea",x:"#ffe3e3",z:"#f6f7fb",m:"#f1e9ff"};
/* timeline: bars = [{s,e,cls,lab,lane}], o.max, o.tap(i) */
function tline(bars,o){o=o||{};var MX=o.max||10,W=300,L=18,U=(W-2*L)/MX,lanes=0;bars.forEach(function(b,i){lanes=Math.max(lanes,(b.lane==null?i:b.lane)+1);});
  var H=lanes*30+34,r=svg("svg",{viewBox:"0 0 "+W+" "+H,width:"100%","data-visual":"calendar",style:"display:block;max-width:340px;margin:6px auto"});
  for(var t=0;t<=MX;t++){r.appendChild(svg("line",{x1:L+t*U,y1:6,x2:L+t*U,y2:H-18,stroke:"#eef0f5","stroke-width":1}));r.appendChild(svg("text",{x:L+t*U,y:H-5,"text-anchor":"middle","font-size":9.5,"font-weight":800,fill:"#9aa0b2",text:String(t)}));}
  bars.forEach(function(b,i){var y=8+(b.lane==null?i:b.lane)*30,c=b.cls||"f",g=svg("g",{style:o.tap?"cursor:pointer":""});
    var lb=b.lab!=null?b.lab:"["+b.s+","+b.e+"]",bw=Math.max((b.e-b.s)*U,lb.length*6.4+6),cx=L+(b.s+b.e)/2*U;
    g.appendChild(svg("rect",{x:cx-bw/2,y:y,width:bw,height:22,rx:7,fill:FIL[c],stroke:COL[c],"stroke-width":2}));
    g.appendChild(svg("text",{x:L+(b.s+b.e)/2*U,y:y+15,"text-anchor":"middle","font-size":10.5,"font-weight":900,fill:"#23252b","font-family":"ui-monospace,Menlo,monospace",text:lb}));
    if(o.tap)g.addEventListener("click",function(){o.tap(i);});r.appendChild(g);});
  return r;}
function pickScene(stage,api,opts,ans,draw,why){var pick=null;draw(false);
  var tl=K.tiles({items:opts,onChange:function(x){pick=x.length?x[0]:null;api.ready(pick!=null);}});stage.appendChild(tl.el);
  return {check:function(){draw(true,pick);if(pick===ans){tl.mark(function(v){return v===ans?"good":null;});return {ok:true};}tl.mark(function(v){return v===pick?"bad":null;});return {ok:false,why:why(pick)};},
    retry:function(){draw(false);tl.mark(function(){return null;});},reset:function(){draw(false);tl.set([]);tl.mark(function(){return null;});},
    solve:function(){tl.set([ans]);},wrong:function(){tl.set([opts.filter(function(o){return o.value!==ans;})[0].value]);},reveal:async function(){tl.set([ans]);draw(true,ans);}};}

/* ---------- 1. hook: how many rooms ---------- */
var HOOK=[[0,4],[1,3],[5,8],[2,6]];
scenes.push({id:"hook",phase:"hook",kind:"check",
  say:"Welcome to the booking calendar! Each bar is a meeting, from its start hour to its end hour. Meetings that overlap can't share a room.",
  prompt:"What's the fewest rooms that fit all four meetings? Pick one, then **Check**.",
  explain:"3 rooms: between hours 2 and 3, the [0,4], [1,3] and [2,6] meetings are all running. That's LeetCode 253, Meeting Rooms II, the last problem of this lesson.",
  more:"The answer is always the most meetings running at one moment. The trick is finding that moment without checking every hour.",
  mount:function(stage,api){var box=el("div");stage.appendChild(box);
    return pickScene(stage,api,[{label:"2",value:2},{label:"3",value:3},{label:"4",value:4}],3,function(show){box.innerHTML="";var r=tline(HOOK.map(function(m,i){return {s:m[0],e:m[1],cls:show&&i!==2?"n":"f"};}),{max:8});
      if(show)r.appendChild(svg("rect",{x:18+2*33,y:4,width:33,height:122,fill:"#ffb800",opacity:.15}));box.appendChild(r);},
      function(p){return p===2?"At hour 2.5, three meetings are running at once, so two rooms can't hold them.":"The [5,8] meeting starts after [0,4] and [1,3] end, so it can reuse a room. 3 is enough.";});}});

/* ---------- 2. explore: merge ---------- */
var MI=[[1,3],[8,10],[2,6],[15,18],[9,11]];
scenes.push({id:"merge",phase:"explore",kind:"auto",
  say:"LeetCode 56, Merge Intervals: squash overlapping bookings into one. Step one is always the same: sort by start time.",
  prompt:"For each yellow bar, tap **merge** if it starts before the last block ends. Otherwise tap **new block**.",
  explain:"Three blocks: [1,6], [8,11] and [15,18]. After sorting, a bar can only overlap the last block, so one pass is enough. Sorting makes it O(n log n).",
  more:"Merging stretches the end to the bigger of the two ends: a short meeting inside a long one must not shrink it.",
  mount:function(stage,api){
    var S=MI.slice().sort(function(a,b){return a[0]-b[0];}),i,out,box=el("div"),nt=T.note(),acts=el("div",{cls:"tk-acts"});
    acts.appendChild(el("button",{cls:"k-btn ok",text:"merge",onclick:function(){act(true);}}));acts.appendChild(el("button",{cls:"k-btn dim",text:"new block",onclick:function(){act(false);}}));
    stage.appendChild(box);stage.appendChild(nt);stage.appendChild(acts);
    function draw(){box.innerHTML="";var bars=S.map(function(m,k){return {s:m[0],e:m[1],cls:k===i?"n":k<i?"z":"f",lane:k};});
      out.forEach(function(m){bars.push({s:m[0],e:m[1],cls:"s",lane:S.length});});box.appendChild(tline(bars,{max:18}));
      nt.textContent=i<S.length?"last block "+(out.length?"["+out[out.length-1].join(",")+"]":"none")+"   ·   next ["+S[i].join(",")+"]":"merged: "+out.map(function(m){return "["+m.join(",")+"]";}).join(" ");}
    function init(){i=1;out=[S[0].slice()];draw();}
    init();
    function act(m){if(i>=S.length)return;var last=out[out.length-1],ov=S[i][0]<=last[1];
      if(m!==ov){api.miss(ov?"["+S[i].join(",")+"] starts at "+S[i][0]+", before the block ends at "+last[1]+". Merge it.":"["+S[i].join(",")+"] starts at "+S[i][0]+", after the block ends at "+last[1]+". It's a new block.");return;}
      if(ov)last[1]=Math.max(last[1],S[i][1]);else out.push(S[i].slice());i++;K.beep("step");draw();if(i>=S.length)api.done(true);}
    async function auto(d){init();while(i<S.length){await wait(d);act(S[i][0]<=out[out.length-1][1]);}}
    return {reset:init,solve:function(){return auto(0);},reveal:function(){return auto(380);},wrong:function(){init();act(false);}};
  }});

/* ---------- 3. name: holes in merge ---------- */
scenes.push({id:"code",phase:"name",kind:"check",
  say:"Here's Merge Intervals. `out[-1]` is the last block built so far.",
  prompt:"Fill each **?**, then **Check** on the bookings you just merged.",
  explain:"Sort by start, merge when `start <= out[-1][1]`, and stretch with `max(out[-1][1], end)`. Otherwise append a new block.",
  more:"`<=` counts touching bars like [1,4] and [4,5] as one block. Some problems want `<` instead, so read the statement.",
  mount:function(stage,api){
    var HO=["a","b","c"],fill={a:null,b:null,c:null},cur="a",out=el("div",{cls:"iv-log",text:"want [[1,6], [8,11], [15,18]]"});
    var BL=["key=lambda m: m[0]","key=lambda m: m[1]","start <= out[-1][1]","start <= out[-1][0]","max(out[-1][1], end)","end"].map(function(x){return {label:x,value:x};});
    var cv=K.code(["def merge(intervals):","    intervals.sort({{a}})","    out = []","    for start, end in intervals:","        if out and {{b}}:","            out[-1][1] = {{c}}","        else:","            out.append([start, end])","    return out"],{onHole:function(h){cur=h;paint();}});
    cv.el.style.fontSize="11px";
    var tl=K.tiles({items:BL,onChange:function(x){if(!x.length)return;fill[cur]=x[0];var nx=HO.filter(function(h){return !fill[h];})[0];if(nx)cur=nx;tl.set([]);paint();K.beep("tap");}});
    stage.appendChild(cv.el);stage.appendChild(tl.el);stage.appendChild(out);
    function paint(){HO.forEach(function(h){var e=cv.hole(h);e.textContent=fill[h]||"?";e.className="k-hole"+(fill[h]?" full":"")+(cur===h?" sel":"");});api.ready(!!(fill.a&&fill.b&&fill.c));}
    paint();
    var OK={a:["key=lambda m: m[0]","key=lambda m: m[1]"],b:["start <= out[-1][1]","start <= out[-1][0]"],c:["max(out[-1][1], end)","end"]};
    function run(){var S=MI.map(function(m){return m.slice();}).sort(function(a,b){var k=fill.a==="key=lambda m: m[0]"?0:1;return a[k]-b[k];}),o=[];
      S.forEach(function(m){var L=o[o.length-1];if(L&&m[0]<=(fill.b==="start <= out[-1][1]"?L[1]:L[0]))L[1]=fill.c==="end"?m[1]:Math.max(L[1],m[1]);else o.push(m);});return o;}
    async function check(){await wait(LAB.fast?0:250);
      if(HO.some(function(h){return OK[h].indexOf(fill[h])<0;})){out.textContent="💥 SyntaxError: a piece doesn't fit its slot";return {ok:false,why:"`sort` takes a key, the `if` needs a comparison, and the end needs a number."};}
      var r=run(),s=r.map(function(m){return "["+m.join(", ")+"]";}).join(", ");out.textContent="merge → ["+s+"]";
      if(fill.a===BL[0].value&&fill.b===BL[2].value&&fill.c===BL[4].value)return {ok:true};
      if(fill.a!==BL[0].value)return {ok:false,why:"Sorting by end time can put a long early meeting after short later ones. Sort by start: `m[0]`."};
      if(fill.b!==BL[2].value)return {ok:false,why:"Overlap means this bar starts before the last block **ends**, and the end is `out[-1][1]`."};
      return {ok:false,why:"Setting the end to `end` can shrink a block when a short meeting sits inside a long one. Take `max(out[-1][1], end)`."};}
    return {check:check,retry:function(){paint();},reset:function(){fill={a:null,b:null,c:null};cur="a";out.textContent="want [[1,6], [8,11], [15,18]]";paint();},
      solve:function(){fill={a:BL[0].value,b:BL[2].value,c:BL[4].value};paint();},wrong:function(){fill={a:BL[0].value,b:BL[3].value,c:BL[4].value};paint();},
      reveal:async function(){fill={a:BL[0].value,b:BL[2].value,c:BL[4].value};paint();await check();}};
  }});

/* ---------- 4. practice: insert interval (57) ---------- */
scenes.push({id:"insert",phase:"practice",kind:"auto",
  say:"LeetCode 57, Insert Interval: the calendar is already sorted with no overlaps, and a new meeting `[4,8]` arrives. Every old meeting is before it, after it, or touching it.",
  prompt:"Tap each gray bar to sort it: **before**, **overlaps** or **after** the new orange meeting.",
  explain:"[1,2] stays, [3,5], [6,7] and [8,10] fold into [3,10], and [12,16] stays. Before-bars go out first, overlapping ones merge into the new meeting, and after-bars follow. One pass, O(n).",
  more:"No sort needed here, because the list arrived sorted. That's what makes it O(n) instead of O(n log n).",
  mount:function(stage,api){
    var OLD=[[1,2],[3,5],[6,7],[8,10],[12,16]],NW=[4,8],i,tag,box=el("div"),nt=T.note(),acts=el("div",{cls:"tk-acts"});
    [["before","k-btn dim"],["overlaps","k-btn ok"],["after","k-btn dim"]].forEach(function(b){acts.appendChild(el("button",{cls:b[1],text:b[0],onclick:function(){act(b[0]);}}));});
    stage.appendChild(box);stage.appendChild(nt);stage.appendChild(acts);
    function truth(m){return m[1]<NW[0]?"before":m[0]>NW[1]?"after":"overlaps";}
    function merged(){var s=NW[0],e=NW[1];OLD.forEach(function(m,k){if(tag[k]==="overlaps"){s=Math.min(s,m[0]);e=Math.max(e,m[1]);}});return [s,e];}
    function draw(){box.innerHTML="";var M=merged(),bars=OLD.map(function(m,k){return {s:m[0],e:m[1],lane:0,cls:k===i?"n":tag[k]==="overlaps"?"z":tag[k]?"s":"f"};});
      bars.push({s:M[0],e:M[1],lane:1,cls:"m"});box.appendChild(tline(bars,{max:16}));
      nt.textContent=i<OLD.length?"new meeting ["+M.join(",")+"]   ·   next ["+OLD[i].join(",")+"]":"result: "+OLD.filter(function(m,k){return tag[k]==="before";}).concat([M]).concat(OLD.filter(function(m,k){return tag[k]==="after";})).map(function(m){return "["+m.join(",")+"]";}).join(" ");}
    function init(){i=0;tag={};draw();}
    init();
    function act(t){if(i>=OLD.length)return;var w=truth(OLD[i]);
      if(t!==w){api.miss("["+OLD[i].join(",")+"] "+(w==="before"?"ends at "+OLD[i][1]+", before the new meeting starts at "+NW[0]+".":w==="after"?"starts at "+OLD[i][0]+", after the new meeting ends.":"shares time with [4,8], so it merges."));return;}
      tag[i]=t;i++;K.beep("step");draw();if(i>=OLD.length)api.done(true);}
    async function auto(d){init();while(i<OLD.length){await wait(d);act(truth(OLD[i]));}}
    return {reset:init,solve:function(){return auto(0);},reveal:function(){return auto(380);},wrong:function(){init();act("after");}};
  }});

/* ---------- 5. practice: non-overlapping (435) ---------- */
var NO=[[1,2],[2,3],[3,4],[1,3]];
scenes.push({id:"cancel",phase:"practice",kind:"check",
  say:"LeetCode 435, Non-overlapping Intervals: cancel as few meetings as possible so the rest never overlap. Greedy rule: when two clash, keep the one that **ends first**.",
  prompt:"How many meetings must be cancelled? Pick one, then **Check**.",
  explain:"1: cancel [1,3]. It ends later than [1,2], so it blocks more of the day. Keeping early finishers leaves the most room for everything after.",
  more:"Touching isn't overlapping here: [1,2] and [2,3] can both stay.",
  mount:function(stage,api){var box=el("div");stage.appendChild(box);
    return pickScene(stage,api,[{label:"0",value:0},{label:"1",value:1},{label:"2",value:2}],1,function(show){box.innerHTML="";box.appendChild(tline(NO.map(function(m,k){return {s:m[0],e:m[1],cls:show?(k===3?"x":"s"):"f",lane:k===3?1:0};}),{max:5}));},
      function(p){return p===0?"[1,3] runs into both [1,2] and [2,3], so something has to go.":"Only [1,3] clashes with anything. Cancel it and the other three fit in a row.";});}});

/* ---------- 6. practice: rooms by sweep (253) ---------- */
scenes.push({id:"rooms",phase:"practice",kind:"auto",
  say:"Back to rooms. Split each meeting into a **start** event (+1 room) and an **end** event (−1 room). Sort all events by time; ends go first on ties, since that room frees up just in time.",
  prompt:"Tap the events in time order. The most rooms in use at once is the answer.",
  explain:"Peak is 3, matching the hook. Sorting 2n events and sweeping once is O(n log n). The other classic version keeps a min-heap of end times.",
  more:"Ends before starts on ties means [1,3] then [3,5] share one room. Swap the tie rule and they'd wrongly need two.",
  mount:function(stage,api){
    var EV=[];HOOK.forEach(function(m){EV.push([m[0],1]);EV.push([m[1],-1]);});EV.sort(function(a,b){return a[0]-b[0]||a[1]-b[1];});
    var i,live,peak,box=el("div"),nt=T.note(),evb=el("div",{cls:"tk-acts"});stage.appendChild(box);stage.appendChild(nt);stage.appendChild(evb);
    var order=EV.map(function(e,k){return k;}).sort(function(a,b){return (a*7)%EV.length-(b*7)%EV.length;});
    function draw(){box.innerHTML="";var r=tline(HOOK.map(function(m){return {s:m[0],e:m[1],cls:"f"};}),{max:8});
      if(i>0){var t=EV[i-1][0];r.appendChild(svg("line",{x1:18+t*33,y1:4,x2:18+t*33,y2:126,stroke:"#ff8a00","stroke-width":3}));}box.appendChild(r);
      evb.innerHTML="";order.forEach(function(k){var e=EV[k];evb.appendChild(el("button",{cls:"k-btn"+(k<i?" dim":""),disabled:k<i,text:(e[1]>0?"start ":"end ")+e[0],onclick:function(){tap(k);}}));});
      nt.textContent="rooms in use "+live+"   ·   peak "+peak;}
    function init(){i=0;live=0;peak=0;draw();}
    init();
    function tap(k){if(i>=EV.length)return;if(EV[k][0]!==EV[i][0]||EV[k][1]!==EV[i][1]){api.miss("Earlier events come first: next is "+(EV[i][1]>0?"a start":"an end")+" at hour "+EV[i][0]+".");return;}
      if(k!==i){var t=EV[k];EV[k]=EV[i];EV[i]=t;}live+=EV[i][1];peak=Math.max(peak,live);i++;K.beep("step");draw();if(i>=EV.length)api.done(true);}
    async function auto(d){init();while(i<EV.length){await wait(d);tap(i);}}
    return {reset:init,solve:function(){return auto(0);},reveal:function(){return auto(330);},wrong:function(){init();tap(EV.length-1);}};
  }});

/* ---------- 7. make: type 56 ---------- */
scenes.push(PYCODE.scene({id:"type56",phase:"make",
  say:"Your turn to type Merge Intervals. Sort by start, then either stretch the last block or start a new one.",
  prompt:"Write `merge(intervals)`, then press **Check** to run 4 tests.",
  explain:"LeetCode 56, written by you. Next, the boss: one stretch that shrinks instead.",
  more:"Sorting in place changes the caller's list. Use `sorted(intervals, ...)` if that matters.",
  lc:"56 · Merge Intervals",task:"Merge all overlapping intervals and return the non-overlapping ones, sorted by start.",
  example:"<code>[[1,3],[2,6],[8,10],[15,18]]</code> → <code>[[1,6],[8,10],[15,18]]</code>",
  fn:"merge",starter:"def merge(intervals):\n    ",
  solution:"def merge(intervals):\n    intervals.sort(key=lambda m: m[0])\n    out = []\n    for start, end in intervals:\n        if out and start <= out[-1][1]:\n            out[-1][1] = max(out[-1][1], end)\n        else:\n            out.append([start, end])\n    return out",
  wrongCode:"def merge(intervals):\n    intervals.sort(key=lambda m: m[0])\n    out = []\n    for start, end in intervals:\n        if out and start <= out[-1][1]:\n            out[-1][1] = end\n        else:\n            out.append([start, end])\n    return out",
  tests:[{args:[[[1,3],[2,6],[8,10],[15,18]]],want:[[1,6],[8,10],[15,18]]},{args:[[[1,4],[4,5]]],want:[[1,5]]},{args:[[[1,10],[2,3]]],want:[[1,10]]},{args:[[[5,6],[1,2]]],want:[[1,2],[5,6]]}]}));

/* ---------- 8. boss: last[1] = end ---------- */
scenes.push({id:"trap",phase:"boss",kind:"check",
  say:"Boss time. Three classmates merged `[[1, 10], [2, 3], [4, 5]]`. One long meeting covers both short ones, so the answer is `[[1, 10]]`.",
  prompt:"Pick the version that returns `[[1, 10]]`, then **Check** to run it.",
  explain:"`last[1] = end` overwrites 10 with 3, so [4,5] looks like a separate block. Stretching with `max` never shrinks a block.",
  more:"It passes every test where meetings only grow later. Always test one meeting nested inside another.",
  mount:function(stage,api){
    var IN=[[1,10],[2,3],[4,5]],pick=null,lg=el("div",{cls:"iv-log"}),box=el("div");stage.appendChild(box);
    var tl=K.tiles({items:[{label:"last[1] = end",value:"end"},{label:"last[1] = max(last[1], end)",value:"ok"},{label:"if start < last[0]:",value:"lt"}],onChange:function(x){pick=x[0]||null;api.ready(!!pick);}});
    stage.appendChild(tl.el);stage.appendChild(lg);
    function draw(o){box.innerHTML="";var bars=IN.map(function(m,k){return {s:m[0],e:m[1],cls:"f",lane:k};});(o||[]).forEach(function(m){bars.push({s:m[0],e:m[1],cls:"s",lane:3});});box.appendChild(tline(bars,{max:10}));}
    draw();
    async function show(){var o=[[1,10]],L=["start: [1,10]"],d=LAB.fast?0:420;draw(o);
      for(var k=1;k<IN.length;k++){var m=IN[k],last=o[o.length-1],hit=pick==="lt"?m[0]<last[0]:m[0]<=last[1];
        if(hit)last[1]=pick==="end"?m[1]:Math.max(last[1],m[1]);else o.push(m.slice());
        L.push("["+m.join(",")+"]: "+(hit?"merge → ["+last.join(",")+"]":"new block"));lg.textContent=L.join("\n");draw(o.map(function(x){return x.slice();}));await wait(d);}
      var s=JSON.stringify(o).replace(/,/g,", ");L.push("returns "+s);lg.textContent=L.join("\n");return s;}
    return {check:async function(){var r=await show();if(r==="[[1, 10]]"){tl.mark(function(v){return v==="ok"?"good":null;});return {ok:true};}
        tl.mark(function(v){return v===pick?"bad":null;});
        return {ok:false,why:pick==="end"?"Merging [2,3] set the end to 3, so [4,5] no longer overlaps. Keep the bigger end with `max`.":"`start < last[0]` never fires on sorted input, since starts only grow. Compare with the block's end."};},
      retry:function(){tl.mark(function(){return null;});lg.textContent="";draw();},reset:function(){tl.set([]);tl.mark(function(){return null;});lg.textContent="";draw();},
      solve:function(){tl.set(["ok"]);},wrong:function(){tl.set(["end"]);},reveal:async function(){tl.set(["ok"]);await show();}};
  }});

/* ---------- 9. boss: type 435 cold ---------- */
scenes.push(PYCODE.scene({id:"type435",phase:"boss",peek:false,
  say:"Final boss: Non-overlapping Intervals from a blank page. Sort by end time, keep meetings that start after the last kept one ends, and count the rest.",
  prompt:"Write `eraseOverlapIntervals(intervals)`, then press **Check** to run 4 tests.",
  explain:"LeetCode 435, typed cold. Last screen: what each interval problem sorts by and keeps.",
  more:"Sorting by start works too: on a clash, keep whichever of the two ends first and count one removal.",
  lc:"435 · Non-overlapping Intervals",task:"Return the fewest intervals to remove so the rest don't overlap. Touching ends like [1,2] and [2,3] are fine.",
  example:"<code>[[1,2],[2,3],[3,4],[1,3]]</code> → <code>1</code>",
  fn:"eraseOverlapIntervals",starter:"def eraseOverlapIntervals(intervals):\n    ",
  solution:"def eraseOverlapIntervals(intervals):\n    intervals.sort(key=lambda m: m[1])\n    end = float('-inf')\n    removed = 0\n    for s, e in intervals:\n        if s >= end:\n            end = e\n        else:\n            removed += 1\n    return removed",
  wrongCode:"def eraseOverlapIntervals(intervals):\n    intervals.sort(key=lambda m: m[0])\n    end = float('-inf')\n    removed = 0\n    for s, e in intervals:\n        if s >= end:\n            end = e\n        else:\n            removed += 1\n    return removed",
  tests:[{args:[[[1,2],[2,3],[3,4],[1,3]]],want:1},{args:[[[1,2],[1,2],[1,2]]],want:2},{args:[[[1,2],[2,3]]],want:0},{args:[[[1,100],[11,22],[1,11],[2,12]]],want:2}]}));

/* ---------- 10. recap ---------- */
scenes.push({id:"recap",phase:"recap",kind:"check",
  say:"Every calendar problem today started by putting the meetings in order. What changed was the order and what you kept.",
  prompt:"Tap a problem, then its move.",
  explain:"Merge sorts by start and stretches, Insert sorts nothing and splits into before, overlap and after, Non-overlapping sorts by end and keeps early finishers, and Meeting Rooms sweeps +1 and −1 events. Next lesson: math and geometry.",
  more:"After your first pass, try 252 Meeting Rooms (just sort and check neighbors) and 1851 Minimum Interval to Include Each Query (sort both, plus a heap).",
  mount:function(stage,api){
    var probs=[["56 Merge Intervals","merge"],["57 Insert Interval","ins"],["435 Non-overlapping","keep"],["253 Meeting Rooms II","sweep"]];
    var items=[{label:"sort by start, stretch with max",value:"merge"},{label:"before, overlap, after",value:"ins"},{label:"sort by end, keep early finishers",value:"keep"},{label:"+1 / −1 events, track the peak",value:"sweep"}];
    var WHY={merge:"only the last block can overlap the next bar",ins:"the list is already sorted, so one pass",keep:"early finishers leave the most room",sweep:"the peak count is the rooms needed"};
    return T.recap(stage,api,probs,items,WHY);
  }});

window.LESSON={id:"intervals",title:"Intervals: The Booking Calendar",emoji:"📅",minutes:10,
  goal:"Sort meetings, then merge, insert, cancel or sweep them in one pass.",
  review_next:["Merge Intervals (LC 56)","Non-overlapping Intervals (LC 435)","Meeting Rooms II (LC 253)"],
  scenes:scenes};
})();
