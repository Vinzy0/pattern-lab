/* @uses tree-kit.js */
/* Lesson 15: Greedy. World: a road trip; each day you take the best local choice and never look back. */
(function(){
var K=LAB.kit, el=K.el, svg=K.svg, wait=K.wait, T=TREE;
var scenes=[];
document.head.appendChild(el("style",{text:
".gr-row{display:flex;gap:4px;justify-content:center;flex-wrap:wrap;margin:8px 0}.gr-row>div{display:flex;flex-direction:column;align-items:center;gap:2px;font:800 10.5px ui-monospace,Menlo,monospace;color:#9aa0b2}"+
".gr-row b{min-width:30px;height:34px;padding:0 4px;border-radius:9px;background:#fff;border:2px solid #dfe2ea;font:900 13.5px ui-monospace,Menlo,monospace;color:#23252b;display:flex;align-items:center;justify-content:center;cursor:pointer}"+
".gr-row b.f{background:#e8efff;border-color:#9db6ff}.gr-row b.n{background:#fff3c4;border-color:#ffb800}.gr-row b.s{background:#e2f7ea;border-color:#22b866}.gr-row b.x{background:#ffe3e3;border-color:#ff6b6b}.gr-row b.z{background:#f6f7fb;color:#b4b9c8}"+
".gr-row b.cut{box-shadow:inset -4px 0 0 #ff8a00}"+
".gr-log{font:700 13px/1.5 ui-monospace,Menlo,monospace;background:#fff;border:2px solid #dfe2ea;border-radius:10px;padding:6px 10px;min-height:44px;margin-top:8px;white-space:pre-wrap}"}));
function row(vals,o){o=o||{};var w=el("div",{cls:"gr-row","data-visual":"road"});vals.forEach(function(v,i){w.appendChild(el("div",{},el("span",{text:o.lab?o.lab(i):String(i)}),el("b",{cls:o.cls?o.cls(i):"",text:String(v),onclick:function(){if(o.tap)o.tap(i);}})));});return w;}
function pickScene(stage,api,opts,ans,draw,why){var pick=null;draw(false);
  var tl=K.tiles({items:opts,onChange:function(x){pick=x.length?x[0]:null;api.ready(pick!=null);}});stage.appendChild(tl.el);
  return {check:function(){draw(true,pick);if(pick===ans){tl.mark(function(v){return v===ans?"good":null;});return {ok:true};}tl.mark(function(v){return v===pick?"bad":null;});return {ok:false,why:why(pick)};},
    retry:function(){draw(false);tl.mark(function(){return null;});},reset:function(){draw(false);tl.set([]);tl.mark(function(){return null;});},
    solve:function(){tl.set([ans]);},wrong:function(){tl.set([opts.filter(function(o){return o.value!==ans;})[0].value]);},reveal:async function(){tl.set([ans]);draw(true,ans);}};}
var DAYS=[-2,1,-3,4,-1,2,1,-5,4];

/* ---------- 1. hook: best stretch of days ---------- */
scenes.push({id:"hook",phase:"hook",kind:"check",
  say:"Welcome to the road trip! Each day of the trip either earns you money or costs you some. You get to pick one unbroken stretch of days to drive.",
  prompt:"What's the most money one stretch can earn? Pick one, then **Check**.",
  explain:"6, from the stretch 4, −1, 2, 1. Finding it without trying every stretch is LeetCode 53, Maximum Subarray.",
  more:"Trying every start and end is O(n²). The greedy trick on the next screen does it in one pass.",
  mount:function(stage,api){var box=el("div");stage.appendChild(box);
    return pickScene(stage,api,[{label:"5",value:5},{label:"6",value:6},{label:"7",value:7}],6,function(show){box.innerHTML="";box.appendChild(row(DAYS,{lab:function(i){return "day "+(i+1);},cls:function(i){return show&&i>=3&&i<=6?"s":DAYS[i]<0?"x":"f";}}));},
      function(p){return p===7?"No stretch reaches 7. The 4, −1, 2, 1 run is 6, and adding any neighbor makes it smaller.":"There's a better stretch: 4, −1, 2, 1 adds to 6. The −1 is worth crossing to reach the 2 and 1.";});}});

/* ---------- 2. explore: keep going or start fresh ---------- */
scenes.push({id:"kadane",phase:"explore",kind:"auto",
  say:"Drive day by day with a running total. If what you're carrying is worse than just starting over today, drop it and start fresh.",
  prompt:"For each yellow day, tap **keep going** if total + today beats today alone. Otherwise tap **start fresh**.",
  explain:"Best is 6. `cur = max(x, cur + x)` throws away any negative baggage, and `best` remembers the highest `cur` ever seen. One pass, O(n).",
  more:"This is Kadane's algorithm. It's greedy because each day makes one local choice and never revisits it.",
  mount:function(stage,api){
    var i,cur,best,start,box=el("div"),nt=T.note(),acts=el("div",{cls:"tk-acts"});
    acts.appendChild(el("button",{cls:"k-btn ok",text:"keep going: cur + x",onclick:function(){act(true);}}));acts.appendChild(el("button",{cls:"k-btn dim",text:"start fresh: x",onclick:function(){act(false);}}));
    stage.appendChild(box);stage.appendChild(nt);stage.appendChild(acts);
    function draw(){box.innerHTML="";box.appendChild(row(DAYS,{lab:function(k){return "day "+(k+1);},cls:function(k){return k===i?"n":k<i&&k>=start?"s":k<i?"z":"";}}));
      nt.textContent=i<DAYS.length?"carrying "+cur+"   ·   best so far "+best:"best stretch: "+best;}
    function init(){i=1;cur=DAYS[0];best=DAYS[0];start=0;draw();}
    init();
    function act(keep){if(i>=DAYS.length)return;var x=DAYS[i],k=cur+x>x;
      if(keep!==k){api.miss(k?"Carrying "+cur+" + "+x+" = "+(cur+x)+" beats "+x+" alone, so keep going.":"Carrying "+cur+" + "+x+" = "+(cur+x)+" is no better than "+x+" alone. Drop the baggage.");return;}
      if(k)cur+=x;else{cur=x;start=i;}best=Math.max(best,cur);i++;K.beep("step");draw();if(i>=DAYS.length)api.done(true);}
    async function auto(d){init();while(i<DAYS.length){await wait(d);act(cur+DAYS[i]>DAYS[i]);}}
    return {reset:init,solve:function(){return auto(0);},reveal:function(){return auto(320);},wrong:function(){init();act(true);}};
  }});

/* ---------- 3. name: holes in maxSubArray ---------- */
scenes.push({id:"code",phase:"name",kind:"check",
  say:"Here's that drive as code. Both totals start at the first day, then every later day makes one choice.",
  prompt:"Fill each **?**, then **Check** on the road trip days.",
  explain:"`cur = max(x, cur + x)` picks fresh start or keep going, and `best = max(best, cur)` records the high point. Return `best`, not `cur`: the trip might end on a bad day.",
  more:"To get the stretch itself, remember the day you last started fresh whenever `best` improves.",
  mount:function(stage,api){
    var HO=["a","b","c"],fill={a:null,b:null,c:null},cur0="a",out=el("div",{cls:"gr-log",text:"want 6"});
    var BL=["cur + x","cur","best","best + x"].map(function(x){return {label:x,value:x};});
    var cv=K.code(["def maxSubArray(nums):","    cur = best = nums[0]","    for x in nums[1:]:","        cur = max(x, {{a}})","        best = max(best, {{b}})","    return {{c}}"],{onHole:function(h){cur0=h;paint();}});
    var tl=K.tiles({items:BL,onChange:function(x){if(!x.length)return;fill[cur0]=x[0];var nx=HO.filter(function(h){return !fill[h];})[0];if(nx)cur0=nx;tl.set([]);paint();K.beep("tap");}});
    stage.appendChild(cv.el);stage.appendChild(tl.el);stage.appendChild(out);
    function paint(){HO.forEach(function(h){var e=cv.hole(h);e.textContent=fill[h]||"?";e.className="k-hole"+(fill[h]?" full":"")+(cur0===h?" sel":"");});api.ready(!!(fill.a&&fill.b&&fill.c));}
    paint();
    function val(k,cur,best,x){return {"cur + x":cur+x,cur:cur,best:best,"best + x":best+x}[k];}
    function run(){var cur=DAYS[0],best=DAYS[0];for(var k=1;k<DAYS.length;k++){var x=DAYS[k];cur=Math.max(x,val(fill.a,cur,best,x));best=Math.max(best,val(fill.b,cur,best,x));}return fill.c==="cur"?cur:best;}
    async function check(){await wait(LAB.fast?0:250);
      if(fill.c!=="best"&&fill.c!=="cur"){out.textContent="returns a total plus one extra day";return {ok:false,why:"After the loop, hand back one of the totals you kept, with nothing added."};}
      var r=run();out.textContent="maxSubArray(road trip) → "+r+"   (want 6)";if(fill.a==="cur + x"&&fill.b==="cur"&&fill.c==="best")return {ok:true};
      if(fill.a!=="cur + x")return {ok:false,why:"\"Keep going\" means adding today to what you're carrying: `cur + x`."};
      if(fill.b!=="cur")return {ok:false,why:"`best` should remember the highest running total, so compare it with `cur`."};
      return {ok:false,why:"`cur` is what you're carrying on the last day, "+r+" here. The best stretch ended earlier: return `best`."};}
    return {check:check,retry:function(){paint();},reset:function(){fill={a:null,b:null,c:null};cur0="a";out.textContent="want 6";paint();},
      solve:function(){fill={a:"cur + x",b:"cur",c:"best"};paint();},wrong:function(){fill={a:"cur + x",b:"cur",c:"cur"};paint();},
      reveal:async function(){fill={a:"cur + x",b:"cur",c:"best"};paint();await check();}};
  }});

/* ---------- 4. practice: jump game (55) ---------- */
scenes.push({id:"reach",phase:"practice",kind:"auto",
  say:"LeetCode 55, Jump Game: each stop's number is how many stops ahead its fuel can carry you. Keep one number: the farthest stop you can reach so far.",
  prompt:"For each yellow stop, tap the **farthest** stop its fuel reaches. Get the green zone to the last stop.",
  explain:"The last stop is reachable, so the answer is true. You never pick an actual route: if the farthest reach ever covers the end, some route works. If you land on a stop past the reach, the answer is false.",
  more:"With `[3, 2, 1, 0, 4]` every route runs out at the 0: the reach gets stuck at stop 3, and stop 4 is past it.",
  mount:function(stage,api){
    var J=[2,0,2,0,1,0],i,reach,box=el("div"),nt=T.note();stage.appendChild(box);stage.appendChild(nt);
    function draw(){box.innerHTML="";box.appendChild(row(J,{cls:function(k){return k===i&&reach<J.length-1?"n":k<=reach?"s":"";},tap:tap}));
      nt.textContent=reach>=J.length-1?"reach "+reach+" covers the last stop: true":"stop "+i+" has fuel "+J[i]+"   ·   reach "+reach;}
    function init(){i=0;reach=0;draw();}
    init();
    function tap(k){if(reach>=J.length-1)return;var far=Math.min(i+J[i],J.length-1);
      if(k!==far){api.miss(J[i]===0?"Stop "+i+" has no fuel, so it reaches only itself. Tap stop "+i+".":"From stop "+i+", fuel "+J[i]+" reaches stop "+far+" at most.");return;}
      reach=Math.max(reach,far);i++;K.beep("step");draw();if(reach>=J.length-1)api.done(true);}
    async function auto(d){init();while(reach<J.length-1){await wait(d);tap(Math.min(i+J[i],J.length-1));}}
    return {reset:init,solve:function(){return auto(0);},reveal:function(){return auto(380);},wrong:function(){init();tap(1);}};
  }});

/* ---------- 5. practice: jump game II (45) ---------- */
scenes.push({id:"jumps",phase:"practice",kind:"check",
  say:"LeetCode 45, Jump Game II: now count the **fewest** jumps to the last stop. Think in windows: every stop one jump away forms a window, and the next window is everywhere they can reach.",
  prompt:"With fuel `[2, 3, 1, 1, 4]`, how few jumps reach the end? Pick one, then **Check**.",
  explain:"2 jumps: stop 0 to stop 1, then stop 1 straight to the end. Each window's farthest reach becomes the end of the next window, so the window count is the jump count.",
  more:"It's breadth-first search without a queue: each window is one layer of stops.",
  mount:function(stage,api){var J=[2,3,1,1,4],box=el("div"),lg=el("div",{cls:"gr-log",text:"fuel: 2, 3, 1, 1, 4"});stage.appendChild(box);stage.appendChild(lg);
    var W=[0,1,1,2,2];
    return pickScene(stage,api,[{label:"2",value:2},{label:"3",value:3},{label:"4",value:4}],2,function(show){box.innerHTML="";box.appendChild(row(J,{cls:function(k){return !show?"":["n","f","s"][W[k]];}}));
      lg.textContent=show?"window 0: stop 0          reach 2\nwindow 1: stops 1 to 2    reach 4 → done\njumps: 2":"fuel: 2, 3, 1, 1, 4";},
      function(p){return "Stop 0 can jump to stop 1, and stop 1's fuel of 3 reaches the last stop. That's only 2 jumps.";});}});

/* ---------- 6. practice: gas station (134) ---------- */
scenes.push({id:"gas",phase:"practice",kind:"check",
  say:"LeetCode 134, Gas Station: stations sit on a loop. You fill up `gas[i]` at each one and burn `cost[i]` driving to the next.",
  prompt:"Gas `[1, 2, 3, 4, 5]`, cost `[3, 4, 5, 1, 2]`. Which station can you start at and get all the way around?",
  explain:"Station 3. Drive with a running tank: whenever it goes negative, no station so far can be the start, so restart just past it. Total gas ≥ total cost means the last restart works.",
  more:"The skip is the greedy part. If you ran dry going from a to b, starting anywhere between them leaves you with even less gas.",
  mount:function(stage,api){var G=[1,2,3,4,5],C=[3,4,5,1,2],box=el("div"),lg=el("div",{cls:"gr-log",text:"gain per station: −2, −2, −2, +3, +3"});stage.appendChild(box);stage.appendChild(lg);
    return pickScene(stage,api,[0,1,2,3,4].map(function(k){return {label:"station "+k,value:k};}),3,function(show){box.innerHTML="";box.appendChild(row(G.map(function(g,k){return (g-C[k]>0?"+":"")+(g-C[k]);}),{lab:function(k){return "st "+k;},cls:function(k){return show&&k===3?"s":show&&k<3?"x":"f";}}));
      if(show)lg.textContent="start 0: tank −2 → dry, restart at 1\nstart 1: tank −2 → dry, restart at 2\nstart 2: tank −2 → dry, restart at 3\nstart 3: tank 3, 6, 4, 2, 0 → made it home";else lg.textContent="gain per station: −2, −2, −2, +3, +3";},
      function(p){return "Starting at station "+p+" runs dry: its gain is "+(G[p]-C[p])+(p<3?". Start where the tank can build up before the losing stretch.":", and the trip around loses more than it banked. Station 3 banks +6 first.");});}});

/* ---------- 7. practice: partition labels (763) ---------- */
scenes.push({id:"labels",phase:"practice",kind:"auto",
  say:"LeetCode 763, Partition Labels: cut a string into as many pieces as you can so each letter lives in only one piece. First, note the **last** spot each letter appears.",
  prompt:"Walk the letters, stretching the piece's end to each letter's last spot. Tap **cut here** when you reach that end.",
  explain:"Pieces of size 3, 4 and 1: aba, cdcd and e. A piece can't close until every letter in it has finished appearing, and cutting the moment it can gives the most pieces.",
  more:"Two passes, O(n): one to record each letter's last index, one to walk and cut.",
  mount:function(stage,api){
    var S="abacdcde".split(""),LAST={},i,end,cuts,box=el("div"),nt=T.note(),acts=el("div",{cls:"tk-acts"});S.forEach(function(c,k){LAST[c]=k;});
    acts.appendChild(el("button",{cls:"k-btn dim",text:"keep going",onclick:function(){act(false);}}));acts.appendChild(el("button",{cls:"k-btn ok",text:"cut here ✂️",onclick:function(){act(true);}}));
    stage.appendChild(box);stage.appendChild(nt);stage.appendChild(acts);
    function draw(){box.innerHTML="";box.appendChild(row(S,{cls:function(k){return (k===i?"n":k<i?"s":"")+(cuts.indexOf(k)>=0?" cut":"");}}));
      nt.textContent=i<S.length?"'"+S[i]+"' last appears at "+LAST[S[i]]+"   ·   piece ends at "+Math.max(end,LAST[S[i]]):"pieces: "+cuts.map(function(c,k){return c-(k?cuts[k-1]:-1);}).join(", ");}
    function init(){i=0;end=0;cuts=[];draw();}
    init();
    function act(cut){if(i>=S.length)return;var e=Math.max(end,LAST[S[i]]),should=e===i;
      if(cut!==should){api.miss(should?"Every letter so far has finished: this is the end of the piece. Cut.":"The piece can't end yet: some letter in it shows up again at "+e+".");return;}
      end=e;if(cut)cuts.push(i);i++;K.beep("step");draw();if(i>=S.length)api.done(true);}
    async function auto(d){init();while(i<S.length){await wait(d);act(Math.max(end,LAST[S[i]])===i);}}
    return {reset:init,solve:function(){return auto(0);},reveal:function(){return auto(300);},wrong:function(){init();act(true);}};
  }});

/* ---------- 8. practice: valid parenthesis string (678) ---------- */
scenes.push({id:"stars",phase:"practice",kind:"check",
  say:"LeetCode 678, Valid Parenthesis String: each `*` can be `(`, `)` or nothing. Track a **range** of possible open counts: lowest and highest.",
  prompt:"Which string can be made valid? Pick one, then **Check**.",
  explain:"`(*))` works if the star is an open paren. An open paren raises both ends, a close lowers both, and a star widens the range by one each way. Fail if the top drops below 0; succeed if 0 is still in range at the end.",
  more:"Clamp the low end at 0 as you go. A negative low only means some choices were bad, and those choices are simply dropped.",
  mount:function(stage,api){var lg=el("div",{cls:"gr-log",text:"open count range: [low, high]"});stage.appendChild(lg);
    var TR={"(*))":"( → [1, 1]\n* → [0, 2]\n) → [0, 1]\n) → [0, 0]   0 in range: valid",")*(":") → [-1, -1]   high below 0: invalid","(((*)":"( → [1,1]  ( → [2,2]  ( → [3,3]\n* → [2, 4]\n) → [1, 3]   ends without 0: invalid"};
    return pickScene(stage,api,[{label:")*(",value:")*("},{label:"(*))",value:"(*))"},{label:"(((*)",value:"(((*)"}],"(*))",function(show,p){lg.textContent=show?TR[p||"(*))"]:"open count range: [low, high]";},
      function(p){return p===")*("?"It starts with `)` and nothing is open yet, so it fails right away.":"Three `(` need three closers, and there's only one `)` and one `*`.";});}});

/* ---------- 9. make: type 53 ---------- */
scenes.push(PYCODE.scene({id:"type53",phase:"make",
  say:"Your turn to type Kadane's. Start both totals at the first number, then let each next number keep going or start fresh.",
  prompt:"Write `maxSubArray(nums)`, then press **Check** to run 4 tests.",
  explain:"LeetCode 53, written by you. Next, the boss: one tiny change to the starting value that breaks on a sad trip.",
  more:"Divide and conquer also solves it in O(n log n), but Kadane's is the one interviewers want.",
  lc:"53 · Maximum Subarray",task:"Return the largest sum of any non-empty run of neighboring numbers in `nums`.",
  example:"<code>[-2, 1, -3, 4, -1, 2, 1, -5, 4]</code> → <code>6</code>",
  fn:"maxSubArray",starter:"def maxSubArray(nums):\n    ",
  solution:"def maxSubArray(nums):\n    cur = best = nums[0]\n    for x in nums[1:]:\n        cur = max(x, cur + x)\n        best = max(best, cur)\n    return best",
  wrongCode:"def maxSubArray(nums):\n    cur = best = 0\n    for x in nums:\n        cur = max(x, cur + x)\n        best = max(best, cur)\n    return best",
  tests:[{args:[[-2,1,-3,4,-1,2,1,-5,4]],want:6},{args:[[1]],want:1},{args:[[5,4,-1,7,8]],want:23},{args:[[-3,-1,-2]],want:-1}]}));

/* ---------- 10. boss: best = 0 ---------- */
scenes.push({id:"trap",phase:"boss",kind:"check",
  say:"Boss time. Three classmates ran their Kadane's on a sad trip where every day loses money: `[-3, -1, -2]`. The best stretch is just the −1 day.",
  prompt:"Pick the version that returns −1, then **Check** to run it.",
  explain:"Starting `best` at 0 claims a stretch of zero days, which isn't allowed. Starting at `nums[0]` means `best` is always a real stretch.",
  more:"Clamping `cur` at 0 has the same bug: it pretends you can drive no days at all.",
  mount:function(stage,api){
    var N=[-3,-1,-2],pick=null,lg=el("div",{cls:"gr-log"}),box=el("div");stage.appendChild(box);
    var V={ok:"cur = best = nums[0]\ncur = max(x, cur + x)",zero:"cur = best = 0\ncur = max(x, cur + x)",clamp:"cur = best = nums[0]\ncur = max(0, cur + x)"};
    var tl=K.tiles({items:[{label:"start at nums[0]",value:"ok"},{label:"start best at 0",value:"zero"},{label:"clamp cur at 0",value:"clamp"}],onChange:function(x){pick=x[0]||null;api.ready(!!pick);draw();}});
    stage.appendChild(tl.el);stage.appendChild(lg);
    function draw(hot){box.innerHTML="";box.appendChild(row(N,{lab:function(k){return "day "+(k+1);},cls:function(k){return k===hot?"n":"x";}}));lg.textContent=pick?V[pick]:"";}
    draw();
    async function show(){var d=LAB.fast?0:380,L=[V[pick]],cur,best,start=pick==="zero"?0:1;cur=best=pick==="zero"?0:N[0];
      for(var k=start;k<N.length;k++){var x=N[k];cur=pick==="clamp"?Math.max(0,cur+x):Math.max(x,cur+x);best=Math.max(best,cur);L.push("day "+(k+1)+": cur "+cur+", best "+best);lg.textContent=L.join("\n");draw(k);lg.textContent=L.join("\n");await wait(d);}
      L.push("returns "+best);lg.textContent=L.join("\n");return best;}
    return {check:async function(){var r=await show();if(r===-1){tl.mark(function(v){return v==="ok"?"good":null;});return {ok:true};}
        tl.mark(function(v){return v===pick?"bad":null;});
        return {ok:false,why:"That returns 0, the money from driving zero days. The trip must include at least one day, so start `best` at `nums[0]` and never clamp to 0."};},
      retry:function(){tl.mark(function(){return null;});draw();},reset:function(){tl.set([]);pick=null;tl.mark(function(){return null;});draw();},
      solve:function(){tl.set(["ok"]);pick="ok";},wrong:function(){tl.set(["zero"]);pick="zero";},reveal:async function(){tl.set(["ok"]);pick="ok";await show();}};
  }});

/* ---------- 11. boss: type 55 cold ---------- */
scenes.push(PYCODE.scene({id:"type55",phase:"boss",peek:false,
  say:"Final boss: Jump Game from a blank page. Keep the farthest reach; if you ever stand past it, you're stuck.",
  prompt:"Write `canJump(nums)`, then press **Check** to run 4 tests.",
  explain:"LeetCode 55, typed cold. Last screen: the one greedy choice behind each problem.",
  more:"Walking backward also works: keep a goal index and move it left whenever a stop can reach it. Return whether the goal reaches 0.",
  lc:"55 · Jump Game",task:"`nums[i]` is the longest jump from index i. Return whether you can reach the last index from index 0.",
  example:"<code>[2, 3, 1, 1, 4]</code> → <code>True</code>",
  fn:"canJump",starter:"def canJump(nums):\n    ",
  solution:"def canJump(nums):\n    reach = 0\n    for i, x in enumerate(nums):\n        if i > reach:\n            return False\n        reach = max(reach, i + x)\n    return True",
  wrongCode:"def canJump(nums):\n    return 0 not in nums[:-1]",
  tests:[{args:[[2,3,1,1,4]],want:true},{args:[[3,2,1,0,4]],want:false},{args:[[0]],want:true},{args:[[2,0,0]],want:true}]}));

/* ---------- 12. recap ---------- */
scenes.push({id:"recap",phase:"recap",kind:"check",
  say:"Every problem today made one local choice per step and never went back. The skill is spotting which choice is safe.",
  prompt:"Tap a problem, then its greedy choice.",
  explain:"Kadane drops negative baggage, Jump Game keeps the farthest reach, Jump Game II counts windows, Gas Station restarts after running dry, and Partition Labels cuts as soon as it can. Next lesson: intervals.",
  more:"After your first pass, try 846 Hand of Straights, 1899 Merge Triplets to Form Target and 1851 Minimum Interval to Include Each Query.",
  mount:function(stage,api){
    var probs=[["53 Maximum Subarray","kad"],["55 Jump Game","reach"],["45 Jump Game II","win"],["134 Gas Station","gas"],["763 Partition Labels","cut"]];
    var items=[{label:"cur = max(x, cur + x)",value:"kad"},{label:"keep the farthest reach",value:"reach"},{label:"one jump per window",value:"win"},{label:"restart after the tank dips",value:"gas"},{label:"cut when i hits the last spot",value:"cut"}];
    var WHY={kad:"drops a negative running total",reach:"only the farthest reach matters",win:"each window is one jump",gas:"no station before the dip can start",cut:"a piece closes once all its letters are done"};
    return T.recap(stage,api,probs,items,WHY);
  }});

window.LESSON={id:"greedy",title:"Greedy: Best Move Now",emoji:"🚗",minutes:12,
  goal:"Make one safe local choice per step: drop bad baggage, stretch your reach, restart after a dip and cut as early as you can.",
  review_next:["Maximum Subarray (LC 53)","Jump Game (LC 55)","Gas Station (LC 134)"],
  scenes:scenes};
})();
