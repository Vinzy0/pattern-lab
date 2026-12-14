/* Lesson 3: Sliding Window. Grow right, shrink left. */
(function(){
var K=LAB.kit, el=K.el, wait=K.wait;
var scenes=[];

/* ---------- world: a train of letter cars with a frame (the window) ---------- */
document.head.appendChild(el("style",{text:
".sw-train{display:flex;gap:4px;justify-content:center;flex-wrap:wrap;padding:4px 0 2px}"+
".sw-car{position:relative;width:36px;height:48px;border-radius:9px;background:#fff;border:2px solid #cfd5e6;border-bottom-width:4px;display:flex;flex-direction:column;align-items:center;justify-content:center;font:900 20px ui-monospace,Menlo,monospace;color:#23252b;padding:0;transition:background .2s,border-color .2s}"+
"button.sw-car{cursor:pointer}"+
".sw-car small{position:absolute;bottom:-20px;font:800 11px ui-monospace,Menlo,monospace;color:#7b8090}"+
".sw-car.in{background:#dfe8ff;border-color:#5b8cff}.sw-car.next{box-shadow:0 0 0 3px #ffd23f}"+
".sw-car.dup{background:#ffe1e1;border-color:#ff5c5c}.sw-car.best{background:#d9f7e6;border-color:#22b866}.sw-car.pick{background:#ede3ff;border-color:#a77bff}"+
".sw-marks{display:flex;gap:4px;justify-content:center;height:22px;margin-bottom:6px}"+
".sw-marks span{width:36px;text-align:center;font:900 13px ui-monospace,Menlo,monospace}"+
".sw-marks .l{color:#2a4fc4}.sw-marks .r{color:#c2410c}"+
".sw-info{display:flex;gap:8px;justify-content:center;flex-wrap:wrap;margin-top:10px}"+
".sw-info div{background:#fff;border:2px solid #dfe2ea;border-radius:10px;padding:5px 10px;font:800 13.5px ui-monospace,Menlo,monospace;color:#23252b}"+
".sw-acts{display:flex;gap:10px;justify-content:center;flex-wrap:wrap;margin-top:14px}"+
".sw-big{font:900 22px ui-monospace,Menlo,monospace;text-align:center;color:#23252b;margin-bottom:8px}"+
".sw-bars{display:flex;gap:8px;justify-content:center;align-items:flex-end;height:120px;margin-top:4px}"+
".sw-bar{width:40px;background:#cfd5e6;border-radius:6px 6px 0 0;position:relative;transition:background .2s}"+
".sw-bar b{position:absolute;top:-20px;left:0;right:0;text-align:center;font:900 13px ui-monospace,Menlo,monospace;color:#23252b}"+
".sw-bar.buy{background:#5b8cff}.sw-bar.sell{background:#ff9f43}.sw-bar.done{opacity:.45}"+
".sw-days{display:flex;gap:8px;justify-content:center;margin-top:4px}.sw-days span{width:40px;text-align:center;font:800 11px ui-monospace,Menlo,monospace;color:#7b8090}"+
".sw-trace{margin-top:10px;font:12.5px/1.5 ui-monospace,Menlo,monospace;background:#fff;border:2px solid #dfe2ea;border-radius:10px;padding:8px 12px;min-height:40px;white-space:pre-wrap}"+
".sw-row{display:flex;align-items:center;gap:8px;justify-content:space-between;flex-wrap:wrap;border-bottom:1px solid #e3e6ef;padding:8px 0}"+
".sw-row .nm{font-weight:900;font-size:14.5px;min-width:120px}"+
".sw-row .k-tiles{padding:0;gap:6px;justify-content:flex-start}.sw-row .k-tile{padding:7px 9px;min-width:0;font-size:13px}"
}));
function train(s,o){o=o||{};
  var row=el("div",{cls:"sw-train","data-visual":"1"}),marks=el("div",{cls:"sw-marks"});
  var cells=s.split("").map(function(c,i){var b=el(o.tap?"button":"div",{cls:"sw-car",onclick:o.tap?function(){o.tap(i);}:null},c,el("small",{text:String(i)}));row.appendChild(b);return b;});
  var wrap=el("div",{},row,el("div",{style:{height:"18px"}}),marks);
  function frame(l,r,nx){cells.forEach(function(c,i){c.classList.toggle("in",i>=l&&i<=r);c.classList.toggle("next",i===nx);});
    marks.innerHTML="";s.split("").forEach(function(_,i){var t=(i===l?"l":"")+(i===r?(i===l?" r":"r"):"");marks.appendChild(el("span",{cls:i===l?"l":"r",text:t?"▲"+t:""}));});}
  return {el:wrap,cells:cells,frame:frame,clear:function(){cells.forEach(function(c){c.className="sw-car";});marks.innerHTML="";}};}

/* grow/shrink runner used by two scenes */
function runner(stage,api,s,opt){
  var t=train(s);stage.appendChild(t.el);
  var info=el("div",{cls:"sw-info"});stage.appendChild(info);
  var g=el("button",{cls:"k-btn",text:"➡️ Grow (r + 1)",onclick:function(){move("g");}});
  var sh=el("button",{cls:"k-btn alt",text:"⬅️ Shrink (l + 1)",onclick:function(){move("s");}});
  stage.appendChild(el("div",{cls:"sw-acts"},g,sh));
  var l,r,best,fin;
  function win(){return s.slice(l,r+1);}
  function draw(){var nx=r+1<s.length?r+1:-1;t.frame(l,r,fin?-1:nx);
    info.innerHTML="";
    info.appendChild(el("div",{text:"window = {"+win().split("").map(function(c){return "'"+c+"'";}).join(", ")+"}"}));
    info.appendChild(el("div",{text:"length "+(r-l+1)+" · best "+best}));
    if(!fin&&nx>=0)info.appendChild(el("div",{text:"next: '"+s[nx]+"'"+(opt.showIn?(win().indexOf(s[nx])>=0?" (inside!)":" (new)"):"")}));}
  function need(){return win().indexOf(s[r+1])>=0?"s":"g";}
  function move(m){if(fin)return;var c=s[r+1],want=need();
    if(m!==want){if(m==="g"){t.cells[win().indexOf(c)+l].classList.add("dup");setTimeout(draw,700);return api.miss("Growing would put a second '"+c+"' in the window: '"+c+"' is already inside. Shrink from the left until it's gone.");}
      return api.miss("'"+c+"' is new to the window, so there's no reason to give anything up. Grow to the right.");}
    if(m==="g"){r++;best=Math.max(best,r-l+1);}else l++;
    api.beep("step");if(r===s.length-1){fin=true;t.cells.forEach(function(x,i){x.classList.remove("in");});
      draw();api.done(true);return;}draw();}
  function init(){l=0;r=0;best=1;fin=false;t.clear();draw();}
  init();
  async function auto(d){init();while(!fin){await wait(d);move(need());}}
  return {reset:init,solve:function(){return auto(0);},reveal:function(){return auto(450);},wrong:function(){init();move("s");},grow:g};
}

/* ---------- 1. hook ---------- */
scenes.push({id:"hook",phase:"hook",kind:"check",
  say:"New world: a train of letter cars. You want the longest stretch of cars where no letter repeats.",
  prompt:"Tap the **first** car of the stretch, then the **last** car, then Check.",
  explain:"Length 3, like w-k-e. You probably slid your eyes along and stopped whenever a letter repeated. That sliding is the whole lesson.",
  mount:function(stage,api){
    var s="pwwkew",a=null,b=null;
    var t=train(s,{tap:function(i){if(a===null||b!==null){a=i;b=null;}else{b=i;if(b<a){var x=a;a=b;b=x;}}paint();}});
    stage.appendChild(t.el);var note=el("div",{cls:"k-note",text:"tap a start car"});stage.appendChild(note);
    api.hint(t.cells[0],"tap a car");
    function paint(){t.cells.forEach(function(c,i){c.className="sw-car"+((a!==null&&(b===null?i===a:i>=a&&i<=b))?" pick":"");});
      note.textContent=a===null?"tap a start car":b===null?"now tap the last car":"\""+s.slice(a,b+1)+"\" · length "+(b-a+1);api.ready(b!==null);}
    function set(x,y){a=x;b=y;paint();}
    return {
      check:function(){var w=s.slice(a,b+1);for(var i=0;i<w.length;i++)if(w.indexOf(w[i])!==i){
          t.cells.forEach(function(c,k){if(k>=a&&k<=b&&s[k]===w[i])c.classList.add("dup");});
          return {ok:false,why:"\""+w+"\" has two '"+w[i]+"'s. The stretch can't contain any letter twice."};}
        if(w.length<3)return {ok:false,why:"\""+w+"\" has no repeats, nice, but there's a longer stretch somewhere."};
        t.cells.forEach(function(c,k){if(k>=a&&k<=b)c.classList.add("best");});return {ok:true};},
      retry:function(){paint();},reset:function(){a=null;b=null;paint();},
      reveal:async function(){set(2,2);await wait(400);set(2,4);t.cells.forEach(function(c,k){if(k>=2&&k<=4)c.classList.add("best");});},
      solve:function(){set(2,4);},wrong:function(){set(0,1);}};
  }});

/* ---------- 2. grow and shrink ---------- */
scenes.push({id:"slide",phase:"explore",kind:"auto",
  say:"Let's do that sliding with rules a computer can follow. The blue cars are the **window**, from `l` to `r`, and the yellow ring is the next car.",
  prompt:"If the next letter is **new**, tap Grow. If it's **already inside**, tap Shrink until it's gone.",
  explain:"Best = 4 (c-b-a-d). Grow when the next letter is new, shrink from the left while it's a repeat. The window only ever slides right, it never jumps back.",
  more:"The window is always valid (no repeats inside). Each time it grows, it might be the longest so far, so we update best right then.",
  mount:function(stage,api){return runner(stage,api,"abcbad",{showIn:true});}});

/* ---------- 3. why it's fast ---------- */
scenes.push({id:"cost",phase:"explore",kind:"check",
  say:"Count what just happened on \"abcbad\": 5 grows and 2 shrinks. Every letter got added once and removed at most once.",
  prompt:"So for a string of **1,000** letters, at most how many grow + shrink moves?",
  explain:"At most 2,000: each letter enters once and leaves once. That's O(n). Restarting from every start letter (brute force) re-reads letters again and again, O(n²).",
  more:"`r` goes from 0 to n − 1 once. `l` also only moves right and never passes `r + 1`. Two pointers that never go back means about 2n steps total.",
  mount:function(stage,api){
    var s="abcbad",pick=null,t=train(s);stage.appendChild(t.el);
    var ins=[1,1,1,1,1,1],outs=[1,1,0,0,0,0];
    var tb=el("div",{cls:"sw-info"});stage.appendChild(tb);
    s.split("").forEach(function(c,i){tb.appendChild(el("div",{text:"'"+c+"' in ✓"+(outs[i]?" out ✓":"")}));});
    var tl=K.tiles({items:[["about 1,000",1000],["at most 2,000",2000],["about 500,000",500000],["about 1,000,000",1000000]].map(function(x){return {label:x[0],value:x[1]};}),onChange:function(v){pick=v[0]||null;api.ready(!!pick);}});
    stage.appendChild(tl.el);
    return {
      check:function(){if(pick===2000)return {ok:true};
        return {ok:false,why:pick===1000?"Close, but shrinks count too. Each letter can be added once **and** removed once, so up to 2 moves per letter.":"That's brute force numbers. The window never goes back, so each letter costs at most 2 moves: in and out."};},
      retry:function(){},reset:function(){tl.set([]);},
      reveal:async function(){tl.set([2000]);},solve:function(){tl.set([2000]);},wrong:function(){tl.set([500000]);}};
  }});

/* ---------- 4. name it ---------- */
scenes.push({id:"code",phase:"name",kind:"check",
  say:"Name time: this is **LeetCode 3, Longest Substring Without Repeating Characters**. The window is a set, just like last lesson's clipboard.",
  prompt:"Tap a **?** hole, then tap the code that fills it.",
  explain:"That's the sliding window: `for r` grows, `while` shrinks, and `r - l + 1` is the window's length. One pass, O(n).",
  more:"Why `r - l + 1`? With l = 2 and r = 4 the window holds cars 2, 3 and 4: three cars, and 4 − 2 + 1 = 3.",
  mount:function(stage,api){
    var want={a:"s[r] in window",b:"window.remove(s[l])",c:"l += 1",d:"r - l + 1"},fill={},cur="a",H=["a","b","c","d"];
    var cv=K.code(["def lengthOfLongestSubstring(s):","    window = set()","    l = 0","    best = 0","    for r in range(len(s)):","        while {{a}}:","            {{b}}","            {{c}}","        window.add(s[r])","        size = {{d}}","        best = max(best, size)","    return best"],{onHole:function(n){cur=n;paint();}});
    stage.appendChild(cv.el);
    var opts=["s[r] in window","s[l] in window","window.remove(s[l])","window.remove(s[r])","l += 1","r += 1","r - l + 1","r - l"];
    var row=el("div",{cls:"k-tiles"});opts.forEach(function(o){row.appendChild(el("button",{cls:"k-tile",style:{fontFamily:"ui-monospace,Menlo,monospace",fontSize:"13.5px",padding:"10px 12px"},text:o,onclick:function(){put(o);}}));});
    stage.appendChild(row);
    function paint(){H.forEach(function(h){var x=cv.hole(h);x.textContent=fill[h]||"?";x.classList.toggle("full",!!fill[h]);x.classList.toggle("sel",h===cur);});api.ready(Object.keys(fill).length===4);}
    function put(o){fill[cur]=o;api.beep("tap");cur=H.filter(function(h){return !fill[h];})[0]||cur;paint();}
    paint();
    var WHY={a:{"s[l] in window":"`s[l]` is always in the window, it's the left car! The question is whether the **new** car `s[r]` is already inside."},
      b:{"window.remove(s[r])":"Shrinking drops the **left** car, `s[l]`. The new car `s[r]` hasn't even been added yet."},
      c:{"r += 1":"`r` is moved by the for loop. Shrinking moves the left edge: `l += 1`."},
      d:{"r - l":"Off by one: l = 2, r = 4 is three cars, but 4 − 2 = 2. Add 1."}};
    return {
      check:function(){for(var h of H)if(fill[h]!==want[h])return {ok:false,why:(WHY[h]&&WHY[h][fill[h]])||("`"+fill[h]+"` doesn't belong there. Match the line to a move: shrink test, drop left car, move l, window length.")};return {ok:true};},
      retry:function(){},reset:function(){fill={};cur="a";paint();},
      reveal:async function(){fill={};for(var h of H){cur=h;await wait(350);fill[h]=want[h];paint();}},
      solve:function(){fill=Object.assign({},want);paint();},
      wrong:function(){fill=Object.assign({},want,{d:"r - l"});paint();}};
  }});

/* ---------- 5. practice: same moves, new train, no help ---------- */
scenes.push({id:"again",phase:"practice",kind:"auto",
  say:"Same rules, new train, and this time the \"inside or new\" label is gone. Watch for the double m.",
  prompt:"Grow or Shrink until the window reaches the last car.",
  explain:"Best = 5 (m-z-u-x-t). The double m made you shrink twice in a row, and the window even went empty for a moment. That's why the code uses `while`, not `if`.",
  mount:function(stage,api){return runner(stage,api,"tmmzuxt",{showIn:false});}});

/* ---------- 6. practice: Best Time to Buy and Sell Stock ---------- */
scenes.push({id:"stock",phase:"practice",kind:"auto",
  say:"New costume, **LeetCode 121 Best Time to Buy and Sell Stock**. The left edge is your buy day, the right edge is today, and you can only sell after you buy.",
  prompt:"For each new day (orange), tap **Buy here** if it's cheaper than your buy day, or **Check profit** if it isn't.",
  explain:"Best profit = 5: buy at 1, sell at 6. Same window move: when you find a cheaper day, jump the left edge there. Otherwise measure `prices[r] - prices[l]`.",
  more:"You never need an older buy day once a cheaper one shows up, since any future sale would earn more from the cheaper day. That's why the left edge can jump straight to r.",
  mount:function(stage,api){
    var p=[7,1,5,3,6,4],L,R,best,fin;
    var big=el("div",{cls:"sw-big","data-visual":"1"});stage.appendChild(big);
    var bars=el("div",{cls:"sw-bars"}),days=el("div",{cls:"sw-days"}),B=p.map(function(v,i){var b=el("div",{cls:"sw-bar",style:{height:(v*14)+"px"}},el("b",{text:String(v)}));bars.appendChild(b);days.appendChild(el("span",{text:"day "+i}));return b;});
    stage.appendChild(bars);stage.appendChild(days);
    var bb=el("button",{cls:"k-btn",text:"📉 Buy here instead",onclick:function(){move("b");}});
    var pb=el("button",{cls:"k-btn alt",text:"💰 Check profit",onclick:function(){move("p");}});
    stage.appendChild(el("div",{cls:"sw-acts"},bb,pb));
    function draw(){B.forEach(function(b,i){b.className="sw-bar"+(i===L?" buy":i===R&&!fin?" sell":(i<R&&i!==L?" done":""));});
      big.textContent=fin?"best profit = "+best:"buy day "+L+" (₱"+p[L]+") · today ₱"+p[R]+" · best "+best;}
    function move(m){if(fin)return;var want=p[R]<p[L]?"b":"p";
      if(m!==want)return api.miss(want==="b"?"Today is ₱"+p[R]+", cheaper than your buy day at ₱"+p[L]+". Any future sale earns more from here, so move the buy day.":"₱"+p[R]+" isn't cheaper than ₱"+p[L]+", so keep your buy day and check the profit: "+p[R]+" − "+p[L]+" = "+(p[R]-p[L])+".");
      if(m==="b")L=R;else best=Math.max(best,p[R]-p[L]);
      R++;api.beep("step");if(R===p.length){fin=true;draw();api.done(true);return;}draw();}
    function init(){L=0;R=1;best=0;fin=false;draw();}
    init();
    async function auto(d){init();while(!fin){await wait(d);move(p[R]<p[L]?"b":"p");}}
    return {reset:init,solve:function(){return auto(0);},reveal:function(){return auto(500);},wrong:function(){init();move("p");}};
  }});

/* ---------- 7. practice: fixed-size window, Permutation in String ---------- */
scenes.push({id:"fixed",phase:"practice",kind:"check",
  say:"Sometimes the window has a fixed size. **LeetCode 567 Permutation in String** asks: does some 2-car window hold exactly the letters of \"ab\", in any order?",
  prompt:"Tap the **first car** of the 2-car window that's a scramble of \"ab\", then Check.",
  explain:"Cars 3 and 4 hold \"ba\". A fixed window slides one car at a time: add the new right letter's count, drop the old left letter's count, then compare counts with \"ab\".",
  more:"Comparing two small count dicts per slide is O(26) at worst, so the whole scan stays O(n).",
  mount:function(stage,api){
    var s="eidbaooo",at=null,t=train(s,{tap:function(i){at=Math.min(i,s.length-2);paint();api.ready(true);}});
    stage.appendChild(t.el);var note=el("div",{cls:"k-note",text:"target letters: a × 1, b × 1"});stage.appendChild(note);
    api.hint(t.cells[0],"tap a car");
    function paint(){t.cells.forEach(function(c,i){c.className="sw-car"+(at!==null&&i>=at&&i<=at+1?" pick":"");});
      if(at!==null)note.textContent="window \""+s.slice(at,at+2)+"\" · target a × 1, b × 1";}
    return {
      check:function(){if(at===3){t.cells[3].classList.add("best");t.cells[4].classList.add("best");return {ok:true};}
        return {ok:false,why:"That window is \""+s.slice(at,at+2)+"\". It needs exactly one 'a' and one 'b'."};},
      retry:function(){},reset:function(){at=null;paint();note.textContent="target letters: a × 1, b × 1";api.ready(false);},
      reveal:async function(){for(var i=0;i<=3;i++){at=i;paint();await wait(300);}},
      solve:function(){at=3;paint();api.ready(true);},wrong:function(){at=2;paint();api.ready(true);}};
  }});

/* ---------- 8. make: type LC 3 ---------- */
scenes.push(PYCODE.scene({id:"type3",phase:"make",
  say:"Now type it for real. This one shows up on HackerRank in disguise all the time.",
  prompt:"Write `lengthOfLongestSubstring(s)`, then press **Check** to run 6 tests.",
  explain:"LeetCode 3, from memory, passing \"abba\" and the empty string too. Next, the boss tries to break your `while`.",
  lc:"3 · Longest Substring Without Repeating Characters",task:"Return the length of the longest substring of `s` with no repeated letters.",
  example:"<code>\"abcabcbb\"</code> → <code>3</code> &nbsp; <code>\"bbbbb\"</code> → <code>1</code>",
  fn:"lengthOfLongestSubstring",starter:"def lengthOfLongestSubstring(s):\n    ",
  solution:"def lengthOfLongestSubstring(s):\n    window = set()\n    l = 0\n    best = 0\n    for r in range(len(s)):\n        while s[r] in window:\n            window.remove(s[l])\n            l += 1\n        window.add(s[r])\n        best = max(best, r - l + 1)\n    return best",
  alt:["def lengthOfLongestSubstring(s):\n    last = {}\n    l = 0\n    best = 0\n    for r, c in enumerate(s):\n        if c in last and last[c] >= l:\n            l = last[c] + 1\n        last[c] = r\n        best = max(best, r - l + 1)\n    return best"],
  wrongCode:"def lengthOfLongestSubstring(s):\n    window = set()\n    l = 0\n    best = 0\n    for r in range(len(s)):\n        if s[r] in window:\n            window.remove(s[l])\n            l += 1\n        window.add(s[r])\n        best = max(best, r - l + 1)\n    return best",
  tests:[{args:["abcabcbb"],want:3},{args:["bbbbb"],want:1},{args:["pwwkew"],want:3},{args:[""],want:0},{args:["abba"],want:2},{args:["tmmzuxt"],want:5}]}));

/* ---------- 9. boss: if vs while ---------- */
scenes.push({id:"ifwhile",phase:"boss",kind:"check",
  say:"Boss: someone \"simplified\" the shrink loop. One word decides whether it works.",
  prompt:"Pick `if` or `while` for line 6, then **Check** to run it on \"abba\" (the answer should be 2).",
  explain:"`while`. On the second b you must drop **both** a and b, and `if` drops only one, leaving two b's in the window and reporting 3. Shrink until the repeat is gone, not just once.",
  mount:function(stage,api){
    var pick=null,box=el("div",{"data-visual":"1"});stage.appendChild(box);
    var tl=K.tiles({items:[{label:"if",value:"if"},{label:"while",value:"while"}],onChange:function(v){pick=v[0]||null;draw();api.ready(!!pick);}});
    tl.btns.forEach(function(b){b.style.fontFamily="ui-monospace,Menlo,monospace";});
    stage.appendChild(tl.el);var tr=el("div",{cls:"sw-trace",text:"trace shows up here"});stage.appendChild(tr);
    var cv;
    function draw(){box.innerHTML="";cv=K.code(["for r in range(len(s)):","    "+(pick||"???")+" s[r] in window:","        window.remove(s[l])","        l += 1","    window.add(s[r])","    best = max(best, r - l + 1)"]);box.appendChild(cv.el);}
    draw();
    async function run(){var s="abba",w=[],l=0,best=0,out=[];tr.textContent="";
      for(var r=0;r<s.length;r++){
        if(pick==="while"){while(w.indexOf(s[r])>=0){w.splice(w.indexOf(s[l]),1);l++;}}
        else if(w.indexOf(s[r])>=0){w.splice(w.indexOf(s[l]),1);l++;}
        if(w.indexOf(s[r])<0)w.push(s[r]);
        best=Math.max(best,r-l+1);
        out.push("r="+r+" '"+s[r]+"' window=\""+s.slice(l,r+1)+"\" length "+(r-l+1)+" best "+best);tr.textContent=out.join("\n");cv.on(6);await wait(420);}
      cv.clear();return best;}
    return {
      check:async function(){var b=await run();return b===2?{ok:true}:{ok:false,why:"It returned "+b+". Look at r=3: the window is \"bba\" with two b's. `if` only shrinks once, so the second b never left."};},
      retry:function(){tr.textContent="trace shows up here";},reset:function(){tl.set([]);tr.textContent="trace shows up here";},
      reveal:async function(){tl.set(["while"]);await run();},solve:function(){tl.set(["while"]);},wrong:function(){tl.set(["if"]);}};
  }});

/* ---------- 10. boss: type LC 121 cold ---------- */
scenes.push(PYCODE.scene({id:"type121",phase:"boss",peek:false,
  say:"Final boss: Best Time to Buy and Sell Stock from a blank page. No peeking, the tests will tell you what broke.",
  prompt:"Write `maxProfit(prices)` returning the best single buy-then-sell profit (0 if none). Press **Check**.",
  explain:"LeetCode 121, done cold. Buy day jumps to anything cheaper, otherwise you measure the profit. Last screen: when does each window move?",
  lc:"121 · Best Time to Buy and Sell Stock",task:"Pick one day to buy and a later day to sell. Return the max profit, or `0`.",
  example:"<code>[7,1,5,3,6,4]</code> → <code>5</code> &nbsp; <code>[7,6,4,3,1]</code> → <code>0</code>",
  fn:"maxProfit",starter:"def maxProfit(prices):\n    ",
  solution:"def maxProfit(prices):\n    buy = 0\n    best = 0\n    for sell in range(1, len(prices)):\n        if prices[sell] < prices[buy]:\n            buy = sell\n        else:\n            best = max(best, prices[sell] - prices[buy])\n    return best",
  alt:["def maxProfit(prices):\n    low = float('inf')\n    best = 0\n    for p in prices:\n        low = min(low, p)\n        best = max(best, p - low)\n    return best"],
  wrongCode:"def maxProfit(prices):\n    return max(prices) - min(prices)",
  tests:[{args:[[7,1,5,3,6,4]],want:5},{args:[[7,6,4,3,1]],want:0},{args:[[2,4,1]],want:2},{args:[[1]],want:0},{args:[[3,8,1,4]],want:5}]}));

/* ---------- 11. recap ---------- */
scenes.push({id:"recap",phase:"recap",kind:"check",
  say:"Every window problem is the same two edges. What changes is **when the left edge moves**.",
  prompt:"For each problem, tap when the left edge `l` moves.",
  explain:"Repeat inside means shrink until it's gone, a cheaper day means jump, and a fixed size means both edges slide together. Next lesson: Stack.",
  mount:function(stage,api){
    var probs=[["3 Longest Substring","rep"],["121 Buy and Sell Stock","cheap"],["567 Permutation in String","fixed"]];
    var items=[{label:"while a repeat is inside",value:"rep"},{label:"jump to a cheaper day",value:"cheap"},{label:"every step, size stays k",value:"fixed"}];
    var rows=probs.map(function(p){var t=K.tiles({items:items,onChange:upd});stage.appendChild(el("div",{cls:"sw-row","data-visual":"1"},el("span",{cls:"nm",text:p[0]}),t.el));return t;});
    function upd(){api.ready(rows.every(function(t){return t.picked().length===1;}));}
    var D={rep:"shrinks while the new letter repeats",cheap:"jumps to a cheaper buy day",fixed:"slides one step every time"};
    return {
      check:function(){for(var i=0;i<probs.length;i++){var g=rows[i].picked()[0];if(g!==probs[i][1]){rows[i].mark(function(v){return v===g?"bad":null;});return {ok:false,why:probs[i][0]+"'s left edge "+D[probs[i][1]]+"."};}}
        rows.forEach(function(t,i){t.mark(function(v){return v===probs[i][1]?"good":null;});});return {ok:true};},
      retry:function(){rows.forEach(function(t){t.mark(function(){return null;});});},
      reset:function(){rows.forEach(function(t){t.set([]);t.mark(function(){return null;});});},
      reveal:async function(){for(var i=0;i<probs.length;i++){rows[i].set([probs[i][1]]);await wait(250);}},
      solve:function(){rows.forEach(function(t,i){t.set([probs[i][1]]);});},
      wrong:function(){rows.forEach(function(t,i){t.set([probs[i][1]]);});rows[0].set(["fixed"]);}};
  }});

window.LESSON={id:"nc-window",title:"Sliding Window: Grow Right, Shrink Left",emoji:"🚃",minutes:12,
  goal:"Find the best stretch of a string or array in **one pass** by moving two edges right, then type LeetCode 3 and 121 by hand.",
  review_next:["LC 3 Longest Substring","LC 121 Buy and Sell Stock","LC 567 Permutation in String","LC 424 Character Replacement","LC 76 Minimum Window Substring","Next: Stack"],scenes:scenes};
})();
