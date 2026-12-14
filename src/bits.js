/* @uses tree-kit.js */
/* Lesson 18: Bit Manipulation. World: a switch panel; every number is a row of on/off switches. */
(function(){
var K=LAB.kit, el=K.el, svg=K.svg, wait=K.wait, T=TREE;
var scenes=[];
document.head.appendChild(el("style",{text:
".bt-p{display:flex;gap:5px;justify-content:center;margin:8px 0}.bt-p>div{display:flex;flex-direction:column;align-items:center;gap:3px;font:800 10px ui-monospace,Menlo,monospace;color:#9aa0b2}"+
".bt-p b{width:32px;height:44px;border-radius:9px;background:#f6f7fb;border:2px solid #dfe2ea;display:flex;align-items:flex-end;justify-content:center;padding-bottom:3px;cursor:pointer;font:900 14px ui-monospace,Menlo,monospace;color:#9aa0b2;box-sizing:border-box}"+
".bt-p b.on{background:#fff3c4;border-color:#ffb800;color:#23252b;align-items:flex-start;padding-top:3px}.bt-p b.n{box-shadow:0 0 0 3px #a77bff}.bt-p b.s{background:#e2f7ea;border-color:#22b866;color:#23252b}"+
".bt-log{font:700 13px/1.5 ui-monospace,Menlo,monospace;background:#fff;border:2px solid #dfe2ea;border-radius:10px;padding:6px 10px;min-height:44px;margin-top:8px;white-space:pre-wrap}"+
".bt-row{display:flex;gap:4px;justify-content:center;flex-wrap:wrap;margin:6px 0}.bt-row>div{display:flex;flex-direction:column;align-items:center;gap:2px;font:800 10.5px ui-monospace,Menlo,monospace;color:#9aa0b2}"+
".bt-row b{min-width:32px;height:34px;border-radius:9px;background:#fff;border:2px solid #dfe2ea;font:900 13.5px ui-monospace,Menlo,monospace;color:#23252b;display:flex;align-items:center;justify-content:center;cursor:pointer}"+
".bt-row b.f{background:#e8efff;border-color:#9db6ff}.bt-row b.n{background:#fff3c4;border-color:#ffb800}.bt-row b.s{background:#e2f7ea;border-color:#22b866}"}));
/* panel: value v over w switches, o.cls(bit), o.tap(bit); bit 0 is rightmost */
function panel(v,w,o){o=o||{};var p=el("div",{cls:"bt-p","data-visual":"switches"});
  for(var b=w-1;b>=0;b--)(function(b){var on=(v>>b)&1;p.appendChild(el("div",{},el("b",{cls:(on?"on ":"")+(o.cls?o.cls(b):""),text:on?"1":"0",onclick:function(){if(o.tap)o.tap(b);}}),el("span",{text:String(1<<b)})));})(b);
  return p;}
function bin(v,w){var s=v.toString(2);while(s.length<w)s="0"+s;return s;}
function row(vals,o){o=o||{};var w=el("div",{cls:"bt-row","data-visual":"row"});vals.forEach(function(v,i){w.appendChild(el("div",{},el("span",{text:o.lab?o.lab(i):String(i)}),el("b",{cls:o.cls?o.cls(i):"",text:v==null?"":String(v),onclick:function(){if(o.tap)o.tap(i);}})));});return w;}
function pickScene(stage,api,opts,ans,draw,why){var pick=null;draw(false);
  var tl=K.tiles({items:opts,onChange:function(x){pick=x.length?x[0]:null;api.ready(pick!=null);}});stage.appendChild(tl.el);
  return {check:function(){draw(true,pick);if(pick===ans){tl.mark(function(v){return v===ans?"good":null;});return {ok:true};}tl.mark(function(v){return v===pick?"bad":null;});return {ok:false,why:why(pick)};},
    retry:function(){draw(false);tl.mark(function(){return null;});},reset:function(){draw(false);tl.set([]);tl.mark(function(){return null;});},
    solve:function(){tl.set([ans]);},wrong:function(){tl.set([opts.filter(function(o){return o.value!==ans;})[0].value]);},reveal:async function(){tl.set([ans]);draw(true,ans);}};}

/* ---------- 1. hook: read the panel ---------- */
scenes.push({id:"hook",phase:"hook",kind:"check",
  say:"Welcome to the switch panel! Every number in a computer is a row of on/off switches, and each switch is worth double the one to its right.",
  prompt:"Which number does this panel show? Pick one, then **Check**.",
  explain:"13: the 8, 4 and 1 switches are on, and 8 + 4 + 1 = 13. In binary that's `1101`. Every trick in this lesson flips or reads these switches directly.",
  more:"`bin(13)` in Python prints `'0b1101'`, and `int('1101', 2)` turns it back into 13.",
  mount:function(stage,api){var box=el("div"),lg=el("div",{cls:"bt-log",text:"switch values: 8, 4, 2, 1"});stage.appendChild(box);stage.appendChild(lg);
    return pickScene(stage,api,[{label:"11",value:11},{label:"13",value:13},{label:"26",value:26}],13,function(show){box.innerHTML="";box.appendChild(panel(13,4,{cls:function(b){return show&&(13>>b)&1?"s":"";}}));lg.textContent=show?"8 + 4 + 1 = 13":"switch values: 8, 4, 2, 1";},
      function(p){return p===11?"11 is 8 + 2 + 1, but here the 4 switch is on and the 2 is off. That's 8 + 4 + 1.":"26 would need a 16 switch. Add only the switches that are on: 8 + 4 + 1.";});}});

/* ---------- 2. explore: XOR cancels pairs ---------- */
var XS=[4,1,2,1,2];
scenes.push({id:"xor",phase:"explore",kind:"auto",
  say:"XOR (`^`) flips a switch wherever the incoming number has a 1. Flip the same switch twice and it's back where it started.",
  prompt:"For each yellow number, tap the switches it flips on the panel. The panel starts all off.",
  explain:"The panel ends on 4, the number that appears once. Every pair flips the same switches twice and cancels out, so XOR-ing everything leaves the loner. That's LeetCode 136, Single Number: O(n) time, O(1) space.",
  more:"XOR rules: `x ^ x = 0`, `x ^ 0 = x`, and order doesn't matter. That's all this trick uses.",
  mount:function(stage,api){
    var i,acc,todo,rb=el("div"),box=el("div"),nt=T.note();stage.appendChild(rb);stage.appendChild(box);stage.appendChild(nt);
    function draw(){rb.innerHTML="";rb.appendChild(row(XS,{lab:function(k){return "#"+(k+1);},cls:function(k){return k===i?"n":k<i?"s":"f";}}));
      box.innerHTML="";box.appendChild(panel(acc,3,{tap:tap,cls:function(b){return i<XS.length&&(XS[i]>>b)&1&&todo[b]?"n":"";}}));
      nt.textContent=i<XS.length?"flip by "+XS[i]+" = "+bin(XS[i],3)+"   ·   panel "+bin(acc,3)+" = "+acc:"panel "+bin(acc,3)+" = "+acc+": the single number";}
    function load(){todo={};for(var b=0;b<3;b++)if((XS[i]>>b)&1)todo[b]=1;}
    function init(){i=0;acc=0;load();draw();}
    init();
    function tap(b){if(i>=XS.length)return;if(!todo[b]){api.miss(XS[i]+" is "+bin(XS[i],3)+". Only flip the switches where it has a 1.");return;}
      acc^=1<<b;delete todo[b];K.beep("tap");if(!Object.keys(todo).length){i++;if(i<XS.length)load();K.beep("step");}draw();if(i>=XS.length)api.done(true);}
    async function auto(d){init();while(i<XS.length){await wait(d);tap(+Object.keys(todo)[0]);}}
    return {reset:init,solve:function(){return auto(0);},reveal:function(){return auto(380);},wrong:function(){init();tap(0);}};
  }});

/* ---------- 3. name: holes in singleNumber ---------- */
scenes.push({id:"code",phase:"name",kind:"check",
  say:"Here's Single Number. Start the panel empty, then XOR in every number.",
  prompt:"Fill each **?**, then **Check** with `[4, 1, 2, 1, 2]`.",
  explain:"Start at `0` (all switches off), XOR in each number with `^=`, and return what's left. Any list order works, since XOR doesn't care about order.",
  more:"`functools.reduce(operator.xor, nums)` is the one-liner version.",
  mount:function(stage,api){
    var HO=["a","b","c"],fill={a:null,b:null,c:null},cur="a",out=el("div",{cls:"bt-log",text:"want 4"});
    var BL=["0","1","^=","+=","nums","nums[1:]"].map(function(x){return {label:x,value:x};});
    var cv=K.code(["def singleNumber(nums):","    res = {{a}}","    for x in {{c}}:","        res {{b}} x","    return res"],{onHole:function(h){cur=h;paint();}});
    var tl=K.tiles({items:BL,onChange:function(x){if(!x.length)return;fill[cur]=x[0];var nx=HO.filter(function(h){return !fill[h];})[0];if(nx)cur=nx;tl.set([]);paint();K.beep("tap");}});
    stage.appendChild(cv.el);stage.appendChild(tl.el);stage.appendChild(out);
    function paint(){HO.forEach(function(h){var e=cv.hole(h);e.textContent=fill[h]||"?";e.className="k-hole"+(fill[h]?" full":"")+(cur===h?" sel":"");});api.ready(!!(fill.a&&fill.b&&fill.c));}
    paint();
    var OK={a:["0","1"],b:["^=","+="],c:["nums","nums[1:]"]};
    async function check(){await wait(LAB.fast?0:250);
      if(HO.some(function(h){return OK[h].indexOf(fill[h])<0;})){out.textContent="💥 SyntaxError: a piece doesn't fit its slot";return {ok:false,why:"`res` needs a starting number, the loop needs a list, and the update needs an operator."};}
      var r=+fill.a;(fill.c==="nums"?XS:XS.slice(1)).forEach(function(x){r=fill.b==="^="?r^x:r+x;});out.textContent="singleNumber([4, 1, 2, 1, 2]) → "+r+"   (want 4)";
      if(r===4&&fill.b==="^=")return {ok:true};
      if(fill.b!=="^=")return {ok:false,why:"`+=` adds the pairs instead of cancelling them. XOR with `^=` so each pair flips back off."};
      if(fill.c==="nums[1:]")return {ok:false,why:"`nums[1:]` skips the first number, the 4, so it never reaches the panel. Loop over all of `nums`."};
      return {ok:false,why:"Starting at 1 leaves the 1 switch flipped wrong. Start with every switch off: `0`."};}
    return {check:check,retry:function(){paint();},reset:function(){fill={a:null,b:null,c:null};cur="a";out.textContent="want 4";paint();},
      solve:function(){fill={a:"0",b:"^=",c:"nums"};paint();},wrong:function(){fill={a:"0",b:"+=",c:"nums"};paint();},
      reveal:async function(){fill={a:"0",b:"^=",c:"nums"};paint();await check();}};
  }});

/* ---------- 4. practice: n & (n - 1) (191) ---------- */
scenes.push({id:"ones",phase:"practice",kind:"auto",
  say:"LeetCode 191, Number of 1 Bits: count the switches that are on. `n & (n - 1)` turns off exactly the **lowest** on switch, so count how many times you can do it.",
  prompt:"Tap the lowest switch that's on, until the panel is all off.",
  explain:"44 = `101100` has 3 switches on. Each `n &= n - 1` removes one, so the loop runs once per 1 bit instead of once per switch.",
  more:"Why it works: subtracting 1 flips the lowest 1 to 0 and every 0 below it to 1, so `&` with the original wipes them all.",
  mount:function(stage,api){
    var n,cnt,box=el("div"),nt=T.note();stage.appendChild(box);stage.appendChild(nt);
    function low(){return n?Math.log2(n&-n):-1;}
    function draw(){box.innerHTML="";box.appendChild(panel(n,6,{tap:tap}));nt.textContent=n?"n = "+n+" = "+bin(n,6)+"   ·   count "+cnt:"n = 0   ·   count "+cnt;}
    function init(){n=44;cnt=0;draw();}
    init();
    function tap(b){if(!n)return;if(b!==low()){api.miss(((n>>b)&1)?"That switch is on, but a lower one is too. `n & (n - 1)` clears the rightmost 1.":"That switch is already off. Find the rightmost 1.");return;}
      n&=n-1;cnt++;K.beep("step");draw();if(!n)api.done(true);}
    async function auto(d){init();while(n){await wait(d);tap(low());}}
    return {reset:init,solve:function(){return auto(0);},reveal:function(){return auto(450);},wrong:function(){init();tap(5);}};
  }});

/* ---------- 5. practice: counting bits (338) ---------- */
scenes.push({id:"count",phase:"practice",kind:"auto",
  say:"LeetCode 338, Counting Bits: list the 1-bit count for every number from 0 to 8. Shifting right (`i >> 1`) drops the last switch, and you already know that smaller number's count.",
  prompt:"For each yellow number i, tap the cell for `i >> 1` (half of i, rounded down). The last switch `i & 1` gets added.",
  explain:"`bits[i] = bits[i >> 1] + (i & 1)`. Each answer reuses an earlier one, so all of 0 to n takes O(n). It's dynamic programming on switches.",
  more:"`bits[i & (i - 1)] + 1` works too: drop the lowest 1 and add it back.",
  mount:function(stage,api){
    var N=8,dp,i,box=el("div"),nt=T.note();stage.appendChild(box);stage.appendChild(nt);
    function draw(){box.innerHTML="";box.appendChild(row(dp,{tap:tap,cls:function(k){return k===i?"n":dp[k]!=null?"f":"";}}));
      nt.textContent=i<=N?i+" = "+bin(i,4)+":  bits["+i+" >> 1] + "+(i&1):"bits: "+dp.join(", ");}
    function init(){dp=[0];for(var k=1;k<=N;k++)dp.push(null);i=1;draw();}
    init();
    function tap(k){if(i>N)return;if(k!==i>>1){api.miss(i+" >> 1 drops the last switch: "+bin(i,4)+" becomes "+bin(i>>1,4)+", which is "+(i>>1)+".");return;}
      dp[i]=dp[k]+(i&1);i++;K.beep("step");draw();if(i>N)api.done(true);}
    async function auto(d){init();while(i<=N){await wait(d);tap(i>>1);}}
    return {reset:init,solve:function(){return auto(0);},reveal:function(){return auto(300);},wrong:function(){init();tap(1);}};
  }});

/* ---------- 6. practice: missing number (268) ---------- */
scenes.push({id:"missing",phase:"practice",kind:"check",
  say:"LeetCode 268, Missing Number: `[3, 0, 1]` holds every number from 0 to 3 except one. XOR the list with 0, 1, 2 and 3, and every number that showed up twice cancels.",
  prompt:"Which number does that leave? Pick one, then **Check**.",
  explain:"2. The list and the full range share every number except the missing one, so it's the only switch pattern left. O(n) time, O(1) space.",
  more:"Sums work too: `n * (n + 1) // 2 - sum(nums)`. In Python big numbers can't overflow, so it's just as safe.",
  mount:function(stage,api){var box=el("div"),lg=el("div",{cls:"bt-log",text:"3 ^ 0 ^ 1  ^  0 ^ 1 ^ 2 ^ 3"});stage.appendChild(box);stage.appendChild(lg);
    return pickScene(stage,api,[{label:"0",value:0},{label:"2",value:2},{label:"3",value:3}],2,function(show){box.innerHTML="";
      box.appendChild(row([3,0,1],{lab:function(k){return k?"":"list";},cls:function(){return show?"s":"f";}}));box.appendChild(row([0,1,2,3],{lab:function(k){return k?"":"range";},cls:function(k){return show?(k===2?"n":"s"):"f";}}));lg.textContent=show?"pair up: 0^0, 1^1, 3^3 all → 0\nleft over: 2":"3 ^ 0 ^ 1  ^  0 ^ 1 ^ 2 ^ 3";},
      function(p){return p+" is in the list and in the range, so its two copies cancel. Only 2 appears once.";});}});

/* ---------- 7. practice: reverse bits (190) ---------- */
scenes.push({id:"rev",phase:"practice",kind:"check",
  say:"LeetCode 190, Reverse Bits: mirror the whole panel left to right. The real problem uses 32 switches; here's an 8-switch panel showing 13.",
  prompt:"Mirrored, what number does `00001101` show? Pick one, then **Check**.",
  explain:"176: `10110000` is 128 + 32 + 16. The loop takes the last switch with `n & 1`, shifts the answer left, drops it in, and shifts n right, once per switch.",
  more:"For 32 switches the loop runs exactly 32 times, even for small numbers, because the leading zeros end up as the low switches.",
  mount:function(stage,api){var box=el("div"),lg=el("div",{cls:"bt-log",text:"00001101 = 13"});stage.appendChild(box);stage.appendChild(lg);
    return pickScene(stage,api,[{label:"11",value:11},{label:"176",value:176},{label:"208",value:208}],176,function(show){box.innerHTML="";box.appendChild(panel(show?176:13,8,{cls:function(b){return show&&(176>>b)&1?"s":"";}}));lg.textContent=show?"10110000 = 128 + 32 + 16 = 176":"00001101 = 13";},
      function(p){return p===11?"11 is `1011`, which is only the four low switches flipped. Mirror all 8, so the 1s move to the top.":"208 is `11010000`: the 1s are mirrored but kept in the old order. Read the panel backward: `10110000`.";});}});

/* ---------- 8. make: type 136 ---------- */
scenes.push(PYCODE.scene({id:"type136",phase:"make",
  say:"Your turn to type Single Number. Start with every switch off and XOR in each number.",
  prompt:"Write `singleNumber(nums)`, then press **Check** to run 4 tests.",
  explain:"LeetCode 136, written by you. Next, the boss: Python numbers never overflow, but the problem says they do.",
  more:"A set also works: add on first sight, remove on second. That's O(n) space, which this problem asks you to avoid.",
  lc:"136 · Single Number",task:"Every number in `nums` appears twice except one. Return that one, using O(1) extra space.",
  example:"<code>[4, 1, 2, 1, 2]</code> → <code>4</code>",
  fn:"singleNumber",starter:"def singleNumber(nums):\n    ",
  solution:"def singleNumber(nums):\n    res = 0\n    for x in nums:\n        res ^= x\n    return res",
  wrongCode:"def singleNumber(nums):\n    return min(nums)",
  tests:[{args:[[2,2,1]],want:1},{args:[[4,1,2,1,2]],want:4},{args:[[1]],want:1},{args:[[-3,7,-3]],want:7}]}));

/* ---------- 9. boss: reverse integer 32-bit ---------- */
scenes.push({id:"trap",phase:"boss",kind:"check",
  say:"Boss time. LeetCode 7, Reverse Integer, says the computer only has **32 switches** for a signed number, up to 2,147,483,647. If the reversed number won't fit, return 0.",
  prompt:"Three classmates reversed `1534236469`. Pick the version that returns 0, then **Check**.",
  explain:"Reversed, it's 9,646,324,351, too big for 32 switches. Python never overflows on its own, so you have to check the **reversed** number against `2**31 - 1` yourself.",
  more:"In languages with real 32-bit ints, check before the last multiply: `rev > (2**31 - 1) // 10` means the next step would overflow.",
  mount:function(stage,api){
    var X=1534236469,pick=null,lg=el("div",{cls:"bt-log"}),box=el("div");stage.appendChild(box);
    function bars(show){box.innerHTML="";var r=svg("svg",{viewBox:"0 0 300 100",width:"100%","data-visual":"limit",style:"display:block;max-width:320px;margin:0 auto"}),S=270/9646324351;
      [["input",X,"#9db6ff","#e8efff"],["reversed",show?9646324351:0,"#ff6b6b","#ffe3e3"]].forEach(function(b,k){var y=10+k*40;r.appendChild(svg("text",{x:4,y:y+9,"font-size":10,"font-weight":800,fill:"#9aa0b2",text:b[0]}));
        if(b[1])r.appendChild(svg("rect",{x:4,y:y+13,width:Math.max(3,b[1]*S),height:16,rx:5,fill:b[3],stroke:b[2],"stroke-width":2}));else r.appendChild(svg("text",{x:10,y:y+26,"font-size":12,"font-weight":900,fill:"#c4c9d6",text:"?"}));});
      var lx=4+2147483647*S;r.appendChild(svg("line",{x1:lx,y1:4,x2:lx,y2:92,stroke:"#ff8a00","stroke-width":2.5,"stroke-dasharray":"4 3"}));
      r.appendChild(svg("text",{x:lx+4,y:96,"font-size":9.5,"font-weight":800,fill:"#ff8a00",text:"32-switch limit"}));box.appendChild(r);}
    bars(false);
    var tl=K.tiles({items:[{label:"no check",value:"none"},{label:"check x before reversing",value:"x"},{label:"check rev after reversing",value:"ok"}],onChange:function(x){pick=x[0]||null;api.ready(!!pick);}});
    stage.appendChild(tl.el);stage.appendChild(lg);
    async function show(){var d=LAB.fast?0:420,L=[],M=2147483647,R=9646324351;
      if(pick==="x"){L.push("x = 1,534,236,469 ≤ 2,147,483,647: fits, keep going");lg.textContent=L.join("\n");await wait(d);}
      L.push("reverse digits → 9,646,324,351");bars(true);lg.textContent=L.join("\n");await wait(d);
      var r=R;if(pick==="ok"){L.push("9,646,324,351 > 2,147,483,647: too big → 0");r=0;}
      L.push("returns "+(r?"9,646,324,351":"0"));lg.textContent=L.join("\n");await wait(d);return r;}
    return {check:async function(){var r=await show();if(r===0){tl.mark(function(v){return v==="ok"?"good":null;});return {ok:true};}
        tl.mark(function(v){return v===pick?"bad":null;});
        return {ok:false,why:pick==="x"?"The input fits; it's the reversed number that doesn't. Check `rev` after reversing.":"Python happily builds 9,646,324,351. The problem's 32-bit rule says return 0, so you must check `rev` yourself."};},
      retry:function(){tl.mark(function(){return null;});lg.textContent="";bars(false);},reset:function(){tl.set([]);tl.mark(function(){return null;});lg.textContent="";bars(false);},
      solve:function(){tl.set(["ok"]);},wrong:function(){tl.set(["none"]);},reveal:async function(){tl.set(["ok"]);await show();}};
  }});

/* ---------- 10. boss: type 268 cold ---------- */
scenes.push(PYCODE.scene({id:"type268",phase:"boss",peek:false,
  say:"Final boss: Missing Number from a blank page. XOR every index and every value together, plus n itself.",
  prompt:"Write `missingNumber(nums)`, then press **Check** to run 4 tests.",
  explain:"LeetCode 268, typed cold. Last screen: the switch trick behind each problem.",
  more:"`res = len(nums)`, then `res ^= i ^ x` for each index i and value x, is the tidy way to fold in the range.",
  lc:"268 · Missing Number",task:"`nums` holds n different numbers from the range 0 to n. Return the one number in that range that's missing.",
  example:"<code>[3, 0, 1]</code> → <code>2</code>",
  fn:"missingNumber",starter:"def missingNumber(nums):\n    ",
  solution:"def missingNumber(nums):\n    res = len(nums)\n    for i, x in enumerate(nums):\n        res ^= i ^ x\n    return res",
  wrongCode:"def missingNumber(nums):\n    return len(nums)",
  tests:[{args:[[3,0,1]],want:2},{args:[[0,1]],want:2},{args:[[9,6,4,2,3,5,7,0,1]],want:8},{args:[[1]],want:0}]}));

/* ---------- 11. recap ---------- */
scenes.push({id:"recap",phase:"recap",kind:"check",
  say:"Every problem today read or flipped switches directly instead of doing math on whole numbers.",
  prompt:"Tap a problem, then its switch trick.",
  explain:"Single and Missing Number cancel pairs with XOR, 1 Bits clears the lowest 1 with `n & (n - 1)`, Counting Bits reuses `i >> 1`, and Reverse Integer checks 32 bits by hand. That's the whole roadmap. Well done!",
  more:"After your first pass, try 371 Sum of Two Integers: XOR adds without carrying, and `(a & b) << 1` is the carry. Repeat until the carry is 0 (in Python, mask to 32 bits).",
  mount:function(stage,api){
    var probs=[["136 Single Number","xor"],["191 Number of 1 Bits","low"],["338 Counting Bits","half"],["268 Missing Number","range"],["7 Reverse Integer","cap"]];
    var items=[{label:"XOR everything",value:"xor"},{label:"n & (n − 1) until 0",value:"low"},{label:"bits[i >> 1] + (i & 1)",value:"half"},{label:"XOR values with 0 to n",value:"range"},{label:"check against 2³¹ − 1",value:"cap"}];
    var WHY={xor:"pairs cancel, the loner stays",low:"one step per 1 bit",half:"each count reuses a smaller one",range:"only the missing number lacks a twin",cap:"Python won't overflow for you"};
    return T.recap(stage,api,probs,items,WHY);
  }});

window.LESSON={id:"bit-manipulation",title:"Bit Manipulation: The Switch Panel",emoji:"🎛️",minutes:10,
  goal:"Read numbers as switches: XOR away pairs, clear the lowest 1, reuse half-counts and respect the 32-switch limit.",
  review_next:["Single Number (LC 136)","Number of 1 Bits (LC 191)","Missing Number (LC 268)"],
  scenes:scenes};
})();
