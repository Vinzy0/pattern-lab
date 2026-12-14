/* Lesson 4B: Stack, part B. Monotonic stack: days still waiting for a warmer day. */
(function(){
var K=LAB.kit, el=K.el, svg=K.svg, wait=K.wait;
var scenes=[];

/* ---------- world: a weather strip + the waiting stack ---------- */
document.head.appendChild(el("style",{text:
".sb-bar{transition:opacity .2s}.sb-bar.cur{stroke:#ffb800;stroke-width:5;stroke-opacity:1}"+
".sb-bar.good{fill:#9ee6b8}.sb-bar.bad{fill:#ffb3b3}.sb-bar.done{opacity:.35}.sb-bar.wait{fill:#cfe0ff}"+
".sb-mid{display:flex;gap:14px;align-items:flex-end;justify-content:center;flex-wrap:wrap;margin-top:6px}"+
".sb-col{display:flex;flex-direction:column;align-items:center}"+
".sb-pile{display:flex;flex-direction:column-reverse;align-items:center;gap:4px;min-height:112px;width:128px;padding:4px 0}"+
".sb-plate{width:118px;height:30px;border-radius:15px;background:#fff;border:2px solid #cfd5e6;border-bottom-width:4px;display:flex;align-items:center;justify-content:center;font:900 14px ui-monospace,Menlo,monospace;color:#23252b;animation:rise .2s ease}"+
".sb-plate.top{border-color:#5b8cff;background:#e8efff}"+
".sb-base{width:128px;height:8px;border-radius:4px;background:#9aa3bd}"+
".sb-lab{font:800 12.5px ui-monospace,Menlo,monospace;color:#7b8090;margin-top:5px}"+
".sb-res{display:grid;gap:4px;margin-top:10px}"+
".sb-res .c{height:34px;border-radius:8px;border:2px dashed #cfd5e6;background:#fff;display:flex;align-items:center;justify-content:center;font:900 15px ui-monospace,Menlo,monospace;color:#b4b8c6}"+
".sb-res .c.f{border-style:solid;border-color:#22b866;background:#dcf8e8;color:#14713d}.sb-res .c.bad{border-style:solid;border-color:#ff5c5c;background:#ffe1e1;color:#b42323}"+
".sb-res .h{font:800 11px ui-monospace,Menlo,monospace;color:#7b8090;text-align:center}"+
".sb-acts{display:flex;gap:10px;justify-content:center;flex-wrap:wrap;margin-top:12px}"+
".sb-note{font:800 14px ui-monospace,Menlo,monospace;text-align:center;color:#23252b;min-height:22px;margin-top:8px}"+
".sb-cnt{display:flex;gap:10px;justify-content:center;margin-top:8px}"+
".sb-cnt div{background:#fff;border:2px solid #dfe2ea;border-radius:10px;padding:4px 12px;font:800 13px ui-monospace,Menlo,monospace;text-align:center}"+
".sb-cnt b{display:block;font-size:20px}"+
".sb-chips{display:flex;gap:6px;flex-wrap:wrap;justify-content:center;min-height:30px;margin-top:6px}"+
".sb-chip{background:#e8efff;border:2px solid #9db6ff;border-radius:8px;padding:3px 9px;font:800 14px ui-monospace,Menlo,monospace;color:#2a4fc4;animation:rise .25s ease}"+
".sb-tok{display:flex;gap:5px;justify-content:center;min-height:44px;margin:4px 0 6px}"+
".sb-tok span{width:34px;height:40px;border-radius:9px;background:#fff;border:2px solid #cfd5e6;border-bottom-width:4px;display:flex;align-items:center;justify-content:center;font:900 20px ui-monospace,Menlo,monospace}"+
".sb-tok span.e{border-style:dashed;color:#cfd5e6}"+
".sb-mrow{display:flex;align-items:center;gap:8px;justify-content:space-between;flex-wrap:wrap;border-bottom:1px solid #e3e6ef;padding:8px 0}"+
".sb-mrow .nm{font-weight:900;font-size:14.5px;min-width:120px}"+
".sb-mrow .k-tiles{padding:0;gap:6px;justify-content:flex-start}.sb-mrow .k-tile{padding:7px 9px;min-width:0;font-size:13px}"
}));
/* week(temps, {tap, min, max}): a bar per day, height = temperature, label i=. */
function week(temps,o){o=o||{};var n=temps.length,W=330,bw=W/n,H=o.h||130,min=o.min||66,max=o.max||77;
  var S=svg("svg",{viewBox:"0 -4 "+W+" "+(H+26),width:"100%",style:"display:block;max-width:440px;margin:0 auto","data-visual":"1"});
  var arcs=svg("g");var bars=[],tops=[];
  temps.forEach(function(t,i){var h=24+(t-min)/(max-min)*(H-44),x=i*bw+4,y=H-h;
    var g=svg("g",{style:o.tap?"cursor:pointer":""});
    var r=svg("rect",{"class":"sb-bar",x:x,y:y,width:bw-8,height:h,rx:5,fill:"#ffd7a8",stroke:"#23252b","stroke-opacity":.18,"stroke-width":2});
    g.appendChild(r);g.appendChild(svg("text",{x:x+(bw-8)/2,y:y+17,"text-anchor":"middle","font-size":13,"font-weight":900,fill:"#3b2408",text:t+"°"}));
    g.appendChild(svg("text",{x:x+(bw-8)/2,y:H+15,"text-anchor":"middle","font-size":11,"font-family":"ui-monospace,Menlo,monospace",fill:"#7b8090",text:"i="+i}));
    if(o.tap)g.addEventListener("click",function(){o.tap(i);});
    S.appendChild(g);bars.push(r);tops.push(y);});
  S.appendChild(arcs);
  function cx(i){return i*bw+bw/2;}
  return {el:S,bars:bars,
    set:function(i,c){bars[i].classList.add(c);},
    unset:function(i,c){bars[i].classList.remove(c);},
    ring:function(i){bars.forEach(function(b,j){b.classList.toggle("cur",j===i);});},
    clear:function(){bars.forEach(function(b){b.setAttribute("class","sb-bar");});arcs.innerHTML="";},
    arc:function(i,j,label){var a=cx(i),b=cx(j),top=Math.min(tops[i],tops[j])-6,h=Math.min(top+2,10+(j-i)*6);
      arcs.appendChild(svg("path",{d:"M"+a+" "+(tops[i]-2)+" Q"+((a+b)/2)+" "+(top-h)+" "+b+" "+(tops[j]-2),fill:"none",stroke:"#22b866","stroke-width":2.5,"stroke-dasharray":"5 3"}));
      if(label)arcs.appendChild(svg("text",{x:(a+b)/2,y:top-h/2-2,"text-anchor":"middle","font-size":11,"font-weight":900,fill:"#14713d",text:label}));}};}
function pile(label){
  var p=el("div",{cls:"sb-pile"}),items=[];
  var col=el("div",{cls:"sb-col","data-visual":"1"},p,el("div",{cls:"sb-base"}),el("div",{cls:"sb-lab",text:label||"stack"}));
  function paint(){[].forEach.call(p.children,function(c,i){c.classList.toggle("top",i===p.children.length-1);});}
  return {el:col,items:items,
    push:function(v,txt){items.push(v);p.appendChild(el("div",{cls:"sb-plate",text:txt==null?String(v):txt}));paint();},
    pop:function(){var v=items.pop();if(p.lastChild)p.removeChild(p.lastChild);paint();return v;},
    top:function(){return items[items.length-1];},
    clear:function(){items.length=0;p.innerHTML="";}};}
function resRow(n,label){var g=el("div",{cls:"sb-res",style:{gridTemplateColumns:"repeat("+n+",1fr)"}}),cs=[];
  for(var i=0;i<n;i++){var c=el("div",{cls:"c",text:"?"});cs.push(c);g.appendChild(c);}
  var wrap=el("div",{"data-visual":"1"},el("div",{cls:"sb-lab",style:{textAlign:"center"},text:label||"res"}),g);
  return {el:wrap,cells:cs,set:function(i,v,c){cs[i].textContent=String(v);cs[i].className="c "+(c||"f");},
    reset:function(){cs.forEach(function(c){c.textContent="?";c.className="c";});}};}

var T=[73,74,75,71,69,72,76,73], ANS=[1,1,4,2,1,1,0,0];

/* ---------- 1. hook: next warmer day by eye ---------- */
scenes.push({id:"hook",phase:"hook",kind:"auto",
  say:"Imus weather report, 8 days. Everyone hates the heat, but Lola wants to know how long until it gets **warmer** so she can dry her laundry.",
  prompt:"For the ringed day, tap the **first** later day that's warmer, or **no warmer day**.",
  explain:"Day 2 waits until day 6, day 3 until day 5, and day 6 waits forever. That's **LeetCode 739, Daily Temperatures**: the answer for each day is how many days it waits. Next: how slow is the obvious way?",
  mount:function(stage,api){
    var ask=[2,3,6],want={2:6,3:5,6:-1},k=0;
    var w=week(T,{tap:function(i){tap(i);}});stage.appendChild(w.el);
    var note=el("div",{cls:"sb-note"});stage.appendChild(note);
    var none=el("button",{cls:"k-btn dim",text:"☁️ No warmer day",onclick:function(){tap(-1);}});
    stage.appendChild(el("div",{cls:"sb-acts"},none));
    function draw(){w.ring(k<ask.length?ask[k]:-1);note.textContent=k<ask.length?"day "+ask[k]+" is "+T[ask[k]]+"°. Waiting for…?":"all three answered ✓";}
    function tap(i){if(k>=ask.length)return;var d=ask[k],g=want[d];
      if(i===g){if(g>=0){w.arc(d,g,"+"+(g-d));w.set(g,"good");}api.beep("step");k++;draw();if(k===ask.length)api.done(true);return;}
      if(i===-1)return api.miss("Look right of day "+d+": day "+g+" hits "+T[g]+"°, warmer than "+T[d]+"°.");
      if(i<=d)return api.miss("Day "+i+" already happened. Waiting means looking at the days **after** day "+d+".");
      if(T[i]<=T[d])return api.miss(T[i]+"° isn't warmer than "+T[d]+"°. Keep looking right.");
      return api.miss("Day "+i+" is warmer, but day "+g+" gets there first. The question is the **first** warmer day.");}
    function init(){k=0;w.clear();draw();}
    init();
    async function auto(dl){init();for(var j=0;j<ask.length;j++){await wait(dl);tap(want[ask[j]]);}}
    return {reset:init,solve:function(){return auto(0);},reveal:function(){return auto(600);},wrong:function(){init();tap(-1);}};
  }});

/* ---------- 2. brute force, counted ---------- */
scenes.push({id:"brute",phase:"explore",kind:"check",
  say:"The obvious way: for every day, scan right one day at a time until something is warmer. Let's count the checks.",
  prompt:"Tap **▶ Scan** to run it on this week. Then predict: how many checks for a week that gets **colder every day**?",
  explain:"28: on a cooling week nobody finds a warmer day, so day 0 checks 7, day 1 checks 6, down to 0. That's n × (n − 1) / 2, so brute force is O(n²). Next: a way that never scans twice.",
  more:"With 100,000 days (LeetCode's limit) a cooling stretch means about 5 billion checks. The stack version does at most 200,000 moves.",
  mount:function(stage,api){
    var pick=null,scanned=false;
    var w=week(T);stage.appendChild(w.el);
    var cnt=el("div",{cls:"sb-cnt"}),cb=el("b",{text:"0"});cnt.appendChild(el("div",null,cb,"checks"));stage.appendChild(cnt);
    var go=el("button",{cls:"k-btn",text:"▶ Scan this week",onclick:function(){scan(T,w);}});
    stage.appendChild(el("div",{cls:"sb-acts"},go));
    stage.appendChild(el("div",{cls:"k-note",style:{padding:"10px 0 0"},text:"8 days, every day colder than the last → checks?"}));
    var t=K.tiles({items:[8,16,28,64].map(function(v){return {label:String(v),value:v};}),onChange:function(v){pick=v[0]||null;api.ready(!!pick&&scanned);}});
    t.lock(true);stage.appendChild(t.el);
    async function scan(temps,ww){go.disabled=true;var c=0;cb.textContent="0";
      for(var i=0;i<temps.length;i++){ww.ring(i);
        for(var j=i+1;j<temps.length;j++){c++;cb.textContent=String(c);ww.set(j,"wait");await wait(70);ww.unset(j,"wait");if(temps[j]>temps[i])break;}
        await wait(60);}
      ww.ring(-1);scanned=true;t.lock(false);go.textContent="11 checks this week";api.ready(!!pick);return c;}
    var cool=null;
    return {
      check:async function(){
        if(!cool){cool=week([77,76,75,74,73,72,71,70],{min:66,max:77});w.el.replaceWith(cool.el);w=cool;}
        var c=await scan([77,76,75,74,73,72,71,70],cool);
        if(pick===28)return {ok:true};
        return {ok:false,why:pick<28?pick+" is too few. Nobody finds a warmer day, so every day scans to the end: 7 + 6 + 5 + 4 + 3 + 2 + 1 = 28.":pick+" is too many. Each day only scans the days after it: 7 + 6 + 5 + 4 + 3 + 2 + 1 = 28."};},
      retry:function(){},
      reset:function(){pick=null;t.set([]);},
      reveal:async function(){if(!scanned)await scan(T,w);t.set([28]);},
      solve:async function(){if(!scanned)await scan(T,w);t.set([28]);},
      wrong:async function(){if(!scanned)await scan(T,w);t.set([16]);}};
  }});

/* ---------- 3. the waiting stack ---------- */
scenes.push({id:"walk",phase:"explore",kind:"auto",
  say:"New plan: walk left to right once, and keep a stack of days **still waiting** for a warmer day. A warm day settles everyone colder on top.",
  prompt:"For the ringed day: **Pop** if it's warmer than the top of the stack, otherwise **Push** it.",
  explain:"Pop while today is warmer, writing each popped day's wait as `i - j`. Then push today. The stack always runs from warm at the bottom to cold on top: that's a **monotonic stack**.",
  more:"Days left on the stack at the end never found a warmer day, so their answer stays 0. That's why `res` starts as all zeros.",
  mount:function(stage,api){
    var i=0;
    var w=week(T);stage.appendChild(w.el);
    var p=pile("stack (temp, i)"),r=resRow(8,"res = days waited");
    stage.appendChild(el("div",{cls:"sb-mid"},p.el));stage.appendChild(r.el);
    var pop=el("button",{cls:"k-btn",text:"🔥 Pop: today is warmer",onclick:function(){move("pop");}});
    var push=el("button",{cls:"k-btn alt",text:"⬇ Push today",onclick:function(){move("push");}});
    stage.appendChild(el("div",{cls:"sb-acts"},pop,push));
    function should(){var tp=p.top();return tp&&T[i]>tp[0]?"pop":"push";}
    function move(m){if(i>=T.length)return;var s=should(),tp=p.top();
      if(m!==s){
        if(m==="push")return api.miss("Today's "+T[i]+"° beats "+tp[0]+"° on top (day "+tp[1]+"). Day "+tp[1]+"'s wait is over: pop it first.");
        if(!tp)return api.miss("The stack is empty, so nobody is waiting. Push today.");
        return api.miss("Today's "+T[i]+"° isn't warmer than "+tp[0]+"° on top, so nobody's wait ends. Push today and let it wait too.");}
      if(m==="pop"){var x=p.pop();r.set(x[1],i-x[1]);w.arc(x[1],i,"+"+(i-x[1]));w.set(x[1],"done");api.beep("step");return;}
      p.push([T[i],i],"("+T[i]+", "+i+")");i++;api.beep("tap");
      if(i===T.length){[6,7].forEach(function(d){r.set(d,0);});w.ring(-1);api.done(true);}else w.ring(i);}
    function init(){i=0;p.clear();r.reset();w.clear();w.ring(0);}
    init();
    async function auto(dl){init();while(i<T.length){await wait(dl);move(should());}}
    return {reset:init,solve:function(){return auto(0);},reveal:function(){return auto(300);},wrong:function(){init();move("pop");}};
  }});

/* ---------- 4. why it's O(n) ---------- */
scenes.push({id:"once",phase:"explore",kind:"check",
  say:"A `while` inside a `for` usually smells like O(n²). Here's the tally from your walk: every day went **in** once, and 6 days came **out** once.",
  prompt:"With **1,000** days, what's the most stack moves (pushes + pops) there could ever be?",
  explain:"About 2,000: a day can only be pushed once and popped once. So the inner `while` runs at most n times **in total**, not per day, and the whole thing is O(n). Next: put the moves into code.",
  more:"This is called amortized analysis: one day might pop 5 others at once, but those 5 can never be popped again, so the total stays bounded.",
  mount:function(stage,api){
    var pick=null;
    var S=svg("svg",{viewBox:"0 0 330 96",width:"100%",style:"display:block;max-width:440px;margin:0 auto","data-visual":"1"});
    var popAt={0:1,1:2,2:6,3:5,4:5,5:6};
    T.forEach(function(t,d){var x=d*41.25+20.6;
      S.appendChild(svg("text",{x:x,y:14,"text-anchor":"middle","font-size":11,"font-family":"ui-monospace,Menlo,monospace",fill:"#7b8090",text:"i="+d}));
      S.appendChild(svg("rect",{x:x-15,y:22,width:30,height:24,rx:6,fill:"#e8efff",stroke:"#9db6ff","stroke-width":2}));
      S.appendChild(svg("text",{x:x,y:39,"text-anchor":"middle","font-size":12,"font-weight":900,fill:"#2a4fc4",text:"in"}));
      var out=d in popAt;
      S.appendChild(svg("rect",{x:x-15,y:56,width:30,height:24,rx:6,fill:out?"#dcf8e8":"#f3f4f8",stroke:out?"#22b866":"#dfe2ea","stroke-width":2,"stroke-dasharray":out?"":"4 3"}));
      S.appendChild(svg("text",{x:x,y:73,"text-anchor":"middle","font-size":12,"font-weight":900,fill:out?"#14713d":"#b4b8c6",text:out?"out":"·"}));});
    stage.appendChild(S);
    stage.appendChild(el("div",{cls:"sb-cnt"},el("div",null,el("b",{text:"8"}),"pushes"),el("div",null,el("b",{text:"6"}),"pops"),el("div",null,el("b",{text:"14"}),"moves")));
    var t=K.tiles({items:[{label:"about 2,000",value:2e3},{label:"about 500,000",value:5e5},{label:"about 1,000,000",value:1e6}],onChange:function(v){pick=v[0]||null;api.ready(!!pick);}});
    stage.appendChild(t.el);
    return {
      check:function(){return pick===2e3?{ok:true}:{ok:false,why:"That's what you'd get if every day could pop every other day. But a day leaves the stack at most once: 1,000 ins plus at most 1,000 outs."};},
      retry:function(){},reset:function(){t.set([]);},
      reveal:async function(){await wait(300);t.set([2e3]);},
      solve:function(){t.set([2e3]);},wrong:function(){t.set([1e6]);}};
  }});

/* ---------- 5. name it ---------- */
scenes.push({id:"code",phase:"name",kind:"check",
  say:"Name time. Each plate on your stack was a `(temp, i)` pair, and each move becomes a line of `dailyTemperatures`.",
  prompt:"Tap a **?** hole, then tap the code that fills it.",
  explain:"Warmer pops, `i - si` is the wait, and today goes on as a pair. That's the monotonic stack template: one loop, O(n). Next: the same stack, but cars instead of days.",
  more:"You could store only indexes and look the temperature up with `temps[stack[-1]]`. NeetCode stores the pair so the line stays short. Both are O(n).",
  mount:function(stage,api){
    var H=["a","b","c","d"],want={a:">",b:"stack.pop()",c:"i - si",d:"stack.append((t, i))"},fill={},cur="a";
    var cv=K.code(["def dailyTemperatures(temps):","    res = [0] * len(temps)","    stack = []  # (temp, i) pairs","    for i, t in enumerate(temps):","        while stack and t {{a}} stack[-1][0]:","            st, si = {{b}}","            res[si] = {{c}}","        {{d}}","    return res"],{onHole:function(name){cur=name;paint();}});
    cv.el.style.fontSize="12px";[].forEach.call(cv.el.querySelectorAll(".ln i"),function(x){x.style.display="none";});var ha=cv.hole("a");ha.style.minWidth="26px";ha.style.padding="0 3px";stage.appendChild(cv.el);
    var opts=[">","<","stack[-1]","stack.pop()","t - st","i - si","stack.append(t)","stack.append((t, i))"];
    var row=el("div",{cls:"k-tiles"});opts.forEach(function(o){row.appendChild(el("button",{cls:"k-tile",style:{fontFamily:"ui-monospace,Menlo,monospace",fontSize:"13px",padding:"9px 10px"},text:o,onclick:function(){put(o);}}));});
    stage.appendChild(row);
    function paint(){H.forEach(function(h){var x=cv.hole(h);x.textContent=fill[h]||"?";x.classList.toggle("full",!!fill[h]);x.classList.toggle("sel",h===cur);});api.ready(Object.keys(fill).length===4);}
    function put(o){fill[cur]=o;api.beep("tap");var nx=H.filter(function(h){return !fill[h];})[0];cur=nx||cur;paint();}
    paint();
    var WHY={a:{"<":"`t < top` would pop when today is **colder**. Only a warmer day ends someone's wait: `t > stack[-1][0]`."},
      b:{"stack[-1]":"`stack[-1]` only peeks. The day never leaves, so the `while` loops forever. `stack.pop()` takes it off."},
      c:{"t - st":"That's how many **degrees** warmer, not how many days. The wait is today's index minus theirs: `i - si`."},
      d:{"stack.append(t)":"Without the index, a popped plate can't tell you **which** day to write the answer for. Push the pair `(t, i)`."}};
    return {
      check:function(){for(var h of H)if(fill[h]!==want[h]){cur=h;paint();
        return {ok:false,why:(WHY[h]&&WHY[h][fill[h]])||("`"+fill[h]+"` doesn't fit there. Which move from your walk happens on that line?")};}
        return {ok:true};},
      retry:function(){},reset:function(){fill={};cur="a";paint();},
      reveal:async function(){fill={};for(var h of H){cur=h;await wait(350);fill[h]=want[h];paint();}},
      solve:function(){fill=Object.assign({},want);paint();},
      wrong:function(){fill={a:">",b:"stack.pop()",c:"t - st",d:"stack.append((t, i))"};paint();}};
  }});

/* ---------- 6. practice: Car Fleet ---------- */
scenes.push({id:"fleet",phase:"practice",kind:"auto",
  say:"**LeetCode 853, Car Fleet.** Jeepneys head to a terminal at mile 12. A fast one that catches a slower one ahead gets stuck behind it, and they arrive as one fleet.",
  prompt:"Cars are taken from the **front** first. Tap **New fleet** if this car arrives later than the fleet ahead, or **Joins** if it catches up.",
  explain:"3 fleets. Sort by position from the front, compute each car's arrival time, and push it only if it's **later** than the top of the stack. The stack's length is the answer.",
  more:"Arrival time = (target − position) / speed. A car behind that would arrive earlier can't pass, so it merges and takes the slower car's time, which is why you just skip pushing it.",
  mount:function(stage,api){
    var cars=[[10,2],[8,4],[5,1],[3,3],[0,1]],k=0,stack=[];
    var S=svg("svg",{viewBox:"0 0 330 92",width:"100%",style:"display:block;max-width:440px;margin:0 auto","data-visual":"1"});
    stage.appendChild(S);
    function X(p){return 14+p*24.5;}
    var lane=svg("g"),cg=[];S.appendChild(lane);
    lane.appendChild(svg("rect",{x:4,y:44,width:322,height:22,rx:4,fill:"#5b6070"}));
    for(var m=0;m<=12;m+=3)lane.appendChild(svg("text",{x:X(m),y:84,"text-anchor":"middle","font-size":10,"font-family":"ui-monospace,Menlo,monospace",fill:"#7b8090",text:"mi "+m}));
    lane.appendChild(svg("text",{x:X(12)-2,y:40,"text-anchor":"middle","font-size":18,text:"🏁"}));
    cars.forEach(function(c){var t=(12-c[0])/c[1];var g=svg("g");
      g.appendChild(svg("rect",{x:X(c[0])-11,y:47,width:22,height:16,rx:4,fill:"#ffd23f",stroke:"#d4a90d","stroke-width":2}));
      g.appendChild(svg("text",{x:X(c[0]),y:36,"text-anchor":"middle","font-size":10.5,"font-weight":900,fill:"#23252b",text:t+"h"}));
      g.appendChild(svg("text",{x:X(c[0]),y:24,"text-anchor":"middle","font-size":9.5,"font-family":"ui-monospace,Menlo,monospace",fill:"#7b8090",text:"v"+c[1]}));
      S.appendChild(g);cg.push(g);});
    var info=el("div",{cls:"sb-note"});stage.appendChild(info);
    var chips=el("div",{cls:"sb-chips"});stage.appendChild(el("div",{cls:"sb-lab",style:{textAlign:"center",marginTop:"8px"},text:"stack = fleet arrival times"}));stage.appendChild(chips);
    var nw=el("button",{cls:"k-btn",text:"🚐 New fleet (push)",onclick:function(){move("new");}});
    var jn=el("button",{cls:"k-btn alt",text:"🔗 Joins the fleet ahead",onclick:function(){move("join");}});
    stage.appendChild(el("div",{cls:"sb-acts"},nw,jn));
    function tm(c){return (12-c[0])/c[1];}
    function draw(){cg.forEach(function(g,j){g.style.opacity=j<k?.35:1;g.firstChild.setAttribute("stroke-width",j===k?4:2);g.firstChild.setAttribute("stroke",j===k?"#ff9f43":"#d4a90d");});
      chips.innerHTML="";stack.forEach(function(s){chips.appendChild(el("span",{cls:"sb-chip",text:s+"h"}));});
      info.textContent=k<cars.length?"car at mile "+cars[k][0]+": (12 − "+cars[k][0]+") / "+cars[k][1]+" = "+tm(cars[k])+"h":stack.length+" fleets arrive";}
    function move(m){if(k>=cars.length)return;var t=tm(cars[k]),top=stack[stack.length-1],s=(!stack.length||t>top)?"new":"join";
      if(m!==s){if(!stack.length)return api.miss("Nobody is ahead of the front car, so it starts the first fleet.");
        if(m==="new")return api.miss("This car would arrive at "+t+"h, but the fleet ahead arrives at "+top+"h. It catches up and gets stuck behind them, so it joins.");
        return api.miss("This car needs "+t+"h, later than the fleet ahead ("+top+"h). It never catches them, so it's a new fleet.");}
      if(s==="new")stack.push(t);k++;draw();api.beep("step");if(k===cars.length)api.done(true);}
    function init(){k=0;stack=[];draw();}
    init();
    async function auto(dl){init();for(var j=0;j<cars.length;j++){await wait(dl);var t=tm(cars[j]);move(!stack.length||t>stack[stack.length-1]?"new":"join");}}
    return {reset:init,solve:function(){return auto(0);},reveal:function(){return auto(500);},wrong:function(){init();move("new");move("new");}};
  }});

/* ---------- 7. practice: Largest Rectangle in Histogram (guided) ---------- */
scenes.push({id:"hist",phase:"practice",kind:"auto",
  say:"**LeetCode 84, Largest Rectangle in Histogram**, the hard cousin. Tall bars wait on the stack, and a **shorter** bar ends how far they can stretch.",
  prompt:"Bar 4 (height 2) just arrived and pops the taller bars. Tap the **area** of each popped bar's rectangle.",
  explain:"Bar 5 stretched across bar 6 for width 2, area 10, the biggest. A fake bar of height 0 at the end pops everyone left. Same stack, new question: how wide, not how long.",
  more:"Each plate stores `(start, height)`. When a bar pops, its width is `i - start`, and the shorter bar that popped it inherits that `start`, because it can stretch back that far too.",
  mount:function(stage,api){
    var hs=[2,1,5,6,2,3],step=0,busy=false,best=2;
    var Q=[{h:6,s:3,opts:[12,2,6],a:6},{h:5,s:2,opts:[5,10,15],a:10}];
    var S=svg("svg",{viewBox:"0 0 330 150",width:"100%",style:"display:block;max-width:440px;margin:0 auto","data-visual":"1"});stage.appendChild(S);
    var bw=46,base=126,u=18,ov=svg("g");
    function X(i){return 28+i*bw;}
    hs.forEach(function(h,i){S.appendChild(svg("rect",{x:X(i),y:base-h*u,width:bw-6,height:h*u,rx:3,fill:"#ffd7a8",stroke:"#b07d45","stroke-width":2}));
      S.appendChild(svg("text",{x:X(i)+(bw-6)/2,y:base-h*u+15,"text-anchor":"middle","font-size":13,"font-weight":900,fill:"#3b2408",text:String(h)}));
      S.appendChild(svg("text",{x:X(i)+(bw-6)/2,y:base+16,"text-anchor":"middle","font-size":11,"font-family":"ui-monospace,Menlo,monospace",fill:"#7b8090",text:"i="+i}));});
    S.appendChild(ov);
    var p=pile("stack (start, h)");stage.appendChild(el("div",{cls:"sb-mid"},p.el));
    var info=el("div",{cls:"sb-note"});stage.appendChild(info);
    var tl=el("div",{cls:"k-tiles"});stage.appendChild(tl);
    function box(s,i,h,c){ov.appendChild(svg("rect",{x:X(s)-2,y:base-h*u,width:(i-s)*bw-2,height:h*u,fill:c,"fill-opacity":.35,stroke:c,"stroke-width":3}));}
    function draw(){tl.innerHTML="";if(step<Q.length){var q=Q[step];info.textContent="pop ("+q.s+", "+q.h+"): width "+(4)+" − "+q.s+" = "+(4-q.s)+", area = ?";
      q.opts.forEach(function(v){tl.appendChild(el("button",{cls:"k-tile",text:String(v),onclick:function(){tap(v);}}));});}}
    async function tap(v){if(busy||step>=Q.length)return;var q=Q[step];
      if(v!==q.a)return api.miss("Height "+q.h+" can stretch from bar "+q.s+" up to bar 3, width "+(4-q.s)+". Area = "+q.h+" × "+(4-q.s)+" = "+q.a+", not "+v+".");
      p.pop();box(q.s,4,q.h,q.a===10?"#22b866":"#5b8cff");best=Math.max(best,q.a);api.beep("step");step++;
      if(step<Q.length){draw();return;}
      busy=true;tl.innerHTML="";p.push([2,2],"(2, 2)");info.textContent="push (2, 2): bar 4 inherits start 2";await wait(500);
      p.push([5,3],"(5, 3)");info.textContent="push (5, 3)";await wait(500);
      var fl=[[5,3,3],[2,2,8],[0,1,6]];
      for(var f of fl){p.pop();box(f[0],6,f[1],"#a77bff");info.textContent="height-0 bar pops ("+f[0]+", "+f[1]+"): area "+f[2];await wait(550);}
      info.textContent="best = 10";busy=false;api.done(true);}
    function init(){step=0;busy=false;best=2;ov.innerHTML="";p.clear();p.push([0,1],"(0, 1)");p.push([2,5],"(2, 5)");p.push([3,6],"(3, 6)");box(0,1,2,"#5b8cff");draw();}
    init();
    async function auto(dl){init();for(var j=0;j<Q.length;j++){await wait(dl);await tap(Q[j].a);}}
    return {reset:init,solve:function(){return auto(0);},reveal:function(){return auto(600);},wrong:function(){init();tap(12);}};
  }});

/* ---------- 8. practice: Generate Parentheses (bridge to backtracking) ---------- */
scenes.push({id:"parens",phase:"practice",kind:"auto",
  say:"**LeetCode 22, Generate Parentheses**, the odd one in this group. Instead of checking brackets, you build every valid string of n = 2 pairs, one bracket at a time.",
  prompt:"Tap **add (** or **add )** to build a string. Find **both** valid ones.",
  explain:"Two rules make every string valid: add `(` while open < n, add `)` while close < open. Each choice is a branch, and exploring every branch is **backtracking**, its own lesson later.",
  more:"The code is a recursive function with the string so far, `open` and `close`. When the string reaches length 2n, save it. There are 14 valid strings for n = 4 and 42 for n = 5.",
  mount:function(stage,api){
    var N=2,cur="",found=[];
    var NODES={"":[165,16],"(":[165,52],"((":[95,88],"()":[235,88],"(()":[95,124],"()(":[235,124],"(())":[95,160],"()()":[235,160]};
    var S=svg("svg",{viewBox:"0 0 330 176",width:"100%",style:"display:block;max-width:360px;margin:0 auto","data-visual":"1"});stage.appendChild(S);
    var dots={},edges={};
    Object.keys(NODES).forEach(function(k){if(!k)return;var par=k.slice(0,-1),a=NODES[par],b=NODES[k];
      edges[k]=svg("line",{x1:a[0],y1:a[1],x2:b[0],y2:b[1],stroke:"#dfe2ea","stroke-width":3});S.appendChild(edges[k]);});
    Object.keys(NODES).forEach(function(k){var a=NODES[k];var g=svg("g");
      var r=svg("rect",{x:a[0]-30,y:a[1]-12,width:60,height:24,rx:8,fill:"#fff",stroke:"#cfd5e6","stroke-width":2});g.appendChild(r);
      g.appendChild(svg("text",{x:a[0],y:a[1]+5,"text-anchor":"middle","font-size":14,"font-weight":900,"font-family":"ui-monospace,Menlo,monospace",fill:"#23252b",text:k||"\"\""}));S.appendChild(g);dots[k]=r;});
    var tok=el("div",{cls:"sb-tok"});stage.appendChild(tok);
    var info=el("div",{cls:"sb-note"});stage.appendChild(info);
    var op=el("button",{cls:"k-btn",text:"add (",onclick:function(){add("(");}});
    var cl=el("button",{cls:"k-btn alt",text:"add )",onclick:function(){add(")");}});
    stage.appendChild(el("div",{cls:"sb-acts"},op,cl));
    function cnt(s,c){return s.split(c).length-1;}
    function done(s){return ["(())","()()"].filter(function(x){return x.indexOf(s)===0;}).every(function(x){return found.indexOf(x)>=0;});}
    function draw(){tok.innerHTML="";for(var i=0;i<2*N;i++)tok.appendChild(el("span",{cls:i<cur.length?"":"e",text:i<cur.length?cur[i]:"·"}));
      Object.keys(dots).forEach(function(k){var on=cur.indexOf(k)===0&&k.length<=cur.length,f=found.indexOf(k)>=0;
        dots[k].setAttribute("fill",f?"#dcf8e8":on?"#fff4c2":"#fff");dots[k].setAttribute("stroke",f?"#22b866":on?"#ffb800":"#cfd5e6");
        if(edges[k])edges[k].setAttribute("stroke",on||found.some(function(x){return x.indexOf(k)===0;})?"#ffb800":"#dfe2ea");});
      info.textContent="open "+cnt(cur,"(")+" · close "+cnt(cur,")")+" · found: "+(found.length?found.join("  "):"none");}
    async function add(c){if(found.length===2)return;var o=cnt(cur,"("),z=cnt(cur,")");
      if(c==="("&&o>=N)return api.miss("You already opened "+N+", and n = "+N+". Rule: add `(` only while open < n.");
      if(c===")"&&z>=o)return api.miss(z===0?"Nothing is open yet, so a `)` would have nobody to close. Rule: add `)` only while close < open.":"Every `(` is already closed. Rule: add `)` only while close < open.");
      var nx=cur+c;
      if(done(nx))return api.miss("That branch only leads to "+found.filter(function(x){return x.indexOf(nx)===0;})[0]+", which you already have. Take the other branch.");
      cur=nx;api.beep("tap");draw();
      if(cur.length===2*N){found.push(cur);api.beep("step");draw();await wait(450);cur="";draw();if(found.length===2)api.done(true);}}
    function init(){cur="";found=[];draw();}
    init();
    async function auto(dl){init();for(var s of ["(())","()()"])for(var ch of s){await wait(dl);await add(ch);}}
    return {reset:init,solve:function(){return auto(0);},reveal:function(){return auto(300);},wrong:function(){init();add(")");}};
  }});

/* ---------- 9. make: type Daily Temperatures ---------- */
scenes.push(PYCODE.scene({id:"type739",phase:"make",
  say:"Your turn to type it. The plates were `(temp, i)` pairs, a warm day pops, and the wait is `i - si`.",
  prompt:"Write `dailyTemperatures(temps)` with a stack, then press **Check** to run 4 tests.",
  explain:"LeetCode 739 in one pass, written by you. Now the boss: a version that looks fine and quietly writes the answer on the wrong day.",
  lc:"739 · Daily Temperatures",task:"Return a list where item `i` is how many days after day `i` it gets warmer, or `0` if it never does.",
  example:"<code>[73,74,75,71,69,72,76,73]</code> → <code>[1,1,4,2,1,1,0,0]</code>",
  fn:"dailyTemperatures",starter:"def dailyTemperatures(temps):\n    ",
  solution:"def dailyTemperatures(temps):\n    res = [0] * len(temps)\n    stack = []\n    for i, t in enumerate(temps):\n        while stack and t > stack[-1][0]:\n            st, si = stack.pop()\n            res[si] = i - si\n        stack.append((t, i))\n    return res",
  alt:["def dailyTemperatures(temps):\n    res = [0] * len(temps)\n    stack = []\n    for i, t in enumerate(temps):\n        while stack and t > temps[stack[-1]]:\n            j = stack.pop()\n            res[j] = i - j\n        stack.append(i)\n    return res"],
  wrongCode:"def dailyTemperatures(temps):\n    res = [0] * len(temps)\n    stack = []\n    for i, t in enumerate(temps):\n        while stack and t > stack[-1][0]:\n            st, si = stack.pop()\n            res[si] = t - st\n        stack.append((t, i))\n    return res",
  tests:[{args:[[73,74,75,71,69,72,76,73]],want:[1,1,4,2,1,1,0,0]},{args:[[30,40,50,60]],want:[1,1,1,0]},{args:[[30,60,90]],want:[1,1,0]},{args:[[90,80]],want:[0,0]}]}));

/* ---------- 10. boss: temperatures only, find the day with index() ---------- */
scenes.push({id:"trap",phase:"boss",kind:"check",
  say:"Boss time. A classmate saved memory by pushing only the temperature, then used `temps.index(st)` to find the day again.",
  prompt:"Pick what the stack holds, then **Check** to run it on `[71, 70, 71, 72]`.",
  explain:"Keep the index on the stack. `temps.index(71)` always finds the **first** 71, so the second 71 (day 2) never gets its answer. With `(t, i)` pairs every plate knows its own day.",
  more:"`index()` is also O(n) by itself, so that version is O(n²) even when the values are all different. Repeated values are exactly what interviewers put in the hidden tests.",
  mount:function(stage,api){
    var D=[71,70,71,72],WANT=[3,1,1,0],mode=null;
    var box=el("div",{"data-visual":"1"});stage.appendChild(box);var cv;
    var A=["        while stack and t > stack[-1]:","            st = stack.pop()","            j = temps.index(st)","            res[j] = i - j","        stack.append(t)"];
    var B=["        while stack and t > stack[-1][0]:","            st, si = stack.pop()","            res[si] = i - si","        stack.append((t, i))"];
    function draw(){box.innerHTML="";cv=K.code(["def dailyTemperatures(temps):","    res = [0] * len(temps)","    stack = []","    for i, t in enumerate(temps):"].concat(mode==="pair"?B:A).concat(["    return res"]));cv.el.style.fontSize="12px";box.appendChild(cv.el);}
    var t=K.tiles({items:[{label:"stack holds t",value:"t"},{label:"stack holds (t, i)",value:"pair"}],onChange:function(v){mode=v[0]||null;draw();api.ready(!!mode);}});
    stage.appendChild(t.el);
    var w=week(D,{min:66,max:73,h:96});stage.appendChild(w.el);
    var r=resRow(4,"res");stage.appendChild(r.el);
    draw();
    async function run(){r.reset();w.clear();var res=[0,0,0,0],st=[];
      for(var i=0;i<D.length;i++){var x=D[i];w.ring(i);await wait(300);
        while(st.length&&x>(mode==="pair"?st[st.length-1][0]:st[st.length-1])){var top=st.pop(),j=mode==="pair"?top[1]:D.indexOf(top);res[j]=i-j;r.set(j,i-j);w.arc(j,i,"+"+(i-j));await wait(300);}
        st.push(mode==="pair"?[x,i]:x);}
      w.ring(-1);res.forEach(function(v,i){r.set(i,v,v===WANT[i]?"f":"bad");});return res;}
    return {
      check:async function(){var res=await run();if(JSON.stringify(res)===JSON.stringify(WANT))return {ok:true};
        return {ok:false,why:"It returned ["+res.join(", ")+"], but day 2 should wait 1 day. When 72 popped the second 71, `temps.index(71)` found day 0 again, so day 0 got written twice and day 2 never."};},
      retry:function(){r.reset();w.clear();},
      reset:function(){t.set([]);mode=null;draw();r.reset();w.clear();},
      reveal:async function(){t.set(["pair"]);await run();},
      solve:function(){t.set(["pair"]);},wrong:function(){t.set(["t"]);}};
  }});

/* ---------- 11. boss: type Car Fleet cold ---------- */
scenes.push(PYCODE.scene({id:"type853",phase:"boss",peek:false,
  say:"Final boss: Car Fleet from a blank page. Sort from the front, compute arrival times, push only the slower ones.",
  prompt:"Write `carFleet(target, position, speed)`, then press **Check** to run 4 tests.",
  explain:"LeetCode 853, typed cold. Last screen: what each stack holds and when it pops.",
  more:"`sorted(zip(position, speed), reverse=True)` sorts by position, biggest first, so the car closest to the target comes first.",
  lc:"853 · Car Fleet",task:"Cars drive toward `target`. A car can't pass a slower car ahead, so it joins it as one fleet. Return how many fleets arrive.",
  example:"<code>target=12, position=[10,8,0,5,3], speed=[2,4,1,1,3]</code> → <code>3</code>",
  fn:"carFleet",starter:"def carFleet(target, position, speed):\n    ",
  solution:"def carFleet(target, position, speed):\n    pairs = zip(position, speed)\n    cars = sorted(pairs, reverse=True)\n    stack = []\n    for p, s in cars:\n        t = (target - p) / s\n        if not stack or t > stack[-1]:\n            stack.append(t)\n    return len(stack)",
  wrongCode:"def carFleet(target, position, speed):\n    pairs = zip(position, speed)\n    cars = list(pairs)\n    stack = []\n    for p, s in cars:\n        t = (target - p) / s\n        if not stack or t > stack[-1]:\n            stack.append(t)\n    return len(stack)",
  tests:[{args:[12,[10,8,0,5,3],[2,4,1,1,3]],want:3},{args:[10,[3],[3]],want:1},{args:[100,[0,2,4],[4,2,1]],want:1},{args:[10,[6,8],[3,2]],want:2}]}));

/* ---------- 12. recap ---------- */
scenes.push({id:"recap",phase:"recap",kind:"check",
  say:"One shape of stack, three problems, plus a bridge to backtracking. The question is always: what's waiting, and what ends the wait?",
  prompt:"For each problem, tap what the stack holds (or what you track).",
  explain:"Colder days waiting for a warmer one, fleet arrival times, taller bars waiting for a shorter one, and open/close counts. Next lesson: Binary Search B, searching for answers.",
  mount:function(stage,api){
    var probs=[["739 Daily Temperatures","days"],["853 Car Fleet","fleet"],["84 Largest Rectangle","bars"],["22 Generate Parentheses","count"]];
    var items=[{label:"colder days waiting",value:"days"},{label:"fleet arrival times",value:"fleet"},{label:"taller bars waiting",value:"bars"},{label:"open / close counts",value:"count"}];
    var rows=probs.map(function(p){var t=K.tiles({items:items,onChange:upd});stage.appendChild(el("div",{cls:"sb-mrow","data-visual":"1"},el("span",{cls:"nm",text:p[0]}),t.el));return t;});
    function upd(){api.ready(rows.every(function(t){return t.picked().length===1;}));}
    var WHY={days:"holds days that pop when a warmer day shows up",fleet:"holds arrival times and only pushes a car that arrives later",bars:"holds bars that pop when a shorter bar ends their stretch",count:"tracks how many brackets are open and closed"};
    return {
      check:function(){for(var i=0;i<probs.length;i++){var g=rows[i].picked()[0];if(g!==probs[i][1]){rows[i].mark(function(v){return v===g?"bad":null;});
        return {ok:false,why:probs[i][0]+" "+WHY[probs[i][1]]+". The one you picked "+WHY[g]+"."};}}
        rows.forEach(function(t,i){t.mark(function(v){return v===probs[i][1]?"good":null;});});return {ok:true};},
      retry:function(){rows.forEach(function(t){t.mark(function(){return null;});});},
      reset:function(){rows.forEach(function(t){t.set([]);t.mark(function(){return null;});});},
      reveal:async function(){for(var i=0;i<probs.length;i++){rows[i].set([probs[i][1]]);await wait(250);}},
      solve:function(){rows.forEach(function(t,i){t.set([probs[i][1]]);});},
      wrong:function(){rows.forEach(function(t,i){t.set([probs[i][1]]);});rows[2].set(["days"]);}};
  }});

window.LESSON={id:"nc-stack-b",title:"Stack B: The Monotonic Stack",emoji:"🌡️",minutes:12,
  goal:"Keep a stack of things **still waiting**, pop them when their wait ends, and solve Daily Temperatures and Car Fleet in O(n).",
  review_next:["LC 739 Daily Temperatures","LC 853 Car Fleet","LC 84 Largest Rectangle in Histogram","LC 22 Generate Parentheses","Next: Binary Search B"],scenes:scenes};
})();
