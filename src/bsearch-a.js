/* Lesson 5A: Binary Search. Halve what's left. */
(function(){
var K=LAB.kit, el=K.el, wait=K.wait;
var scenes=[];

/* ---------- world: a row of gym lockers, numbers sorted inside, doors closed ---------- */
document.head.appendChild(el("style",{text:
".bs-row{display:flex;gap:4px;justify-content:center;padding:4px 0}"+
".bs-lk{position:relative;width:28px;height:62px;border-radius:6px;background:#8fa3c7;border:2px solid #6b7fa6;display:flex;flex-direction:column;align-items:center;justify-content:center;font:900 13px ui-monospace,Menlo,monospace;color:#fff;padding:0;cursor:pointer;transition:background .2s,opacity .2s}"+
".bs-lk:before{content:'';position:absolute;top:8px;width:14px;height:3px;border-radius:2px;background:rgba(255,255,255,.55);box-shadow:0 6px 0 rgba(255,255,255,.55)}"+
".bs-lk.open{background:#fff;color:#23252b;border-color:#cfd5e6}.bs-lk.open:before{display:none}"+
".bs-lk.out{opacity:.28}.bs-lk.mid{box-shadow:0 0 0 3px #ffd23f}.bs-lk.hit{background:#d9f7e6;border-color:#22b866;color:#14713d}.bs-lk.bad{background:#ff8a8a}"+
".bs-lk small{position:absolute;bottom:-18px;font:800 10.5px ui-monospace,Menlo,monospace;color:#7b8090}"+
".bs-marks{display:flex;gap:4px;justify-content:center;height:20px;margin-top:18px}"+
".bs-marks span{width:28px;text-align:center;font:900 11px ui-monospace,Menlo,monospace}"+
".bs-marks .l{color:#2a4fc4}.bs-marks .r{color:#c2410c}"+
".bs-info{display:flex;gap:8px;justify-content:center;flex-wrap:wrap;margin-top:8px}"+
".bs-info div{background:#fff;border:2px solid #dfe2ea;border-radius:10px;padding:5px 10px;font:800 13px ui-monospace,Menlo,monospace;color:#23252b}"+
".bs-acts{display:flex;gap:8px;justify-content:center;flex-wrap:wrap;margin-top:12px}"+
".bs-big{font:900 20px ui-monospace,Menlo,monospace;text-align:center;color:#23252b;margin:4px 0 10px}"+
".bs-grid{display:grid;grid-template-columns:repeat(8,1fr);gap:5px;max-width:330px;margin:0 auto}"+
".bs-grid .k-tile{padding:9px 0;min-width:0;font-size:14px}"+
".bs-grid .k-tile.out{opacity:.3}"+
".bs-mx{display:grid;grid-template-columns:repeat(4,52px);gap:6px;justify-content:center}"+
".bs-cell{height:46px;border-radius:9px;background:#fff;border:2px solid #cfd5e6;border-bottom-width:4px;font:900 16px ui-monospace,Menlo,monospace;color:#23252b;cursor:pointer;position:relative;padding:0}"+
".bs-cell small{position:absolute;top:2px;left:4px;font:800 9.5px ui-monospace,Menlo,monospace;color:#9aa3bd}"+
".bs-cell.out{opacity:.3}.bs-cell.mid{box-shadow:0 0 0 3px #ffd23f}.bs-cell.hit{background:#d9f7e6;border-color:#22b866}"+
".bs-trace{margin-top:10px;font:12.5px/1.5 ui-monospace,Menlo,monospace;background:#fff;border:2px solid #dfe2ea;border-radius:10px;padding:8px 12px;min-height:40px;white-space:pre-wrap}"+
".bs-rowq{display:flex;align-items:center;gap:8px;justify-content:space-between;flex-wrap:wrap;border-bottom:1px solid #e3e6ef;padding:8px 0}"+
".bs-rowq .nm{font:900 13.5px ui-monospace,Menlo,monospace;min-width:130px}"+
".bs-rowq .k-tiles{padding:0;gap:6px;justify-content:flex-start}.bs-rowq .k-tile{padding:7px 9px;min-width:0;font-size:12.5px;font-family:ui-monospace,Menlo,monospace}"
}));
function lockers(nums,tap){
  var row=el("div",{cls:"bs-row","data-visual":"1"}),marks=el("div",{cls:"bs-marks"});
  var cells=nums.map(function(v,i){var b=el("button",{cls:"bs-lk",onclick:function(){tap(i);}},el("span",{text:""}),el("small",{text:String(i)}));row.appendChild(b);return b;});
  return {el:el("div",{},row,marks),cells:cells,
    open:function(i){cells[i].classList.add("open");cells[i].firstChild.textContent=String(nums[i]);},
    paint:function(l,r,mid){cells.forEach(function(c,i){c.classList.toggle("out",i<l||i>r);c.classList.toggle("mid",i===mid);});
      marks.innerHTML="";nums.forEach(function(_,i){var t=(i===l?"l":"")+(i===r?(i===l?" r":"r"):"");marks.appendChild(el("span",{cls:i===l?"l":"r",text:t?"▲"+t:""}));});},
    reset:function(){cells.forEach(function(c){c.className="bs-lk";c.firstChild.textContent="";});}};}

/* a stepper over sorted lockers: tap the mid locker, then pick a direction */
function stepper(stage,api,nums,target){
  var L=lockers(nums,function(i){tapLocker(i);});stage.appendChild(L.el);
  var info=el("div",{cls:"bs-info"});stage.appendChild(info);
  var acts=el("div",{cls:"bs-acts"});stage.appendChild(acts);
  var l,r,phase,mid,fin;
  function draw(){L.paint(l,r,phase==="dir"?mid:-1);info.innerHTML="";
    info.appendChild(el("div",{text:"target "+target}));info.appendChild(el("div",{text:"l = "+l+" · r = "+r}));
    info.appendChild(el("div",{text:phase==="mid"?"mid = ("+l+" + "+r+") // 2 = ?":phase==="dir"?"nums["+mid+"] = "+nums[mid]:fin}));
    acts.innerHTML="";
    if(phase==="dir"){acts.appendChild(el("button",{cls:"k-btn",text:"⬅️ r = mid − 1",onclick:function(){dir("L");}}));acts.appendChild(el("button",{cls:"k-btn alt",text:"➡️ l = mid + 1",onclick:function(){dir("R");}}));}
    if(phase==="mid"&&l>r)acts.appendChild(el("button",{cls:"k-btn ok",text:"🛑 l passed r: return −1",onclick:stop}));}
  function tapLocker(i){if(phase!=="mid")return;
    if(l>r)return api.miss("l = "+l+" is already past r = "+r+": there's nothing left to search. The target isn't here.");
    var m=Math.floor((l+r)/2);
    if(i!==m)return api.miss("mid = ("+l+" + "+r+") // 2 = "+m+", so open locker "+m+". Always split what's left in half.");
    mid=m;L.open(m);api.beep("step");
    if(nums[m]===target){L.cells[m].classList.add("hit");phase="done";fin="found at index "+m;draw();api.done(true);return;}
    phase="dir";draw();}
  function dir(d){var want=nums[mid]<target?"R":"L";
    if(d!==want)return api.miss(nums[mid]+(want==="R"?" is smaller than ":" is bigger than ")+target+", so "+target+" can only be to the "+(want==="R"?"right. Move l past mid.":"left. Move r below mid."));
    if(d==="R")l=mid+1;else r=mid-1;phase="mid";api.beep("tap");draw();}
  function stop(){if(l>r){phase="done";fin="return -1";draw();api.done(true);}}
  function init(){l=0;r=nums.length-1;phase="mid";mid=-1;fin="";L.reset();draw();}
  init();
  async function auto(d){init();while(phase!=="done"){await wait(d);if(phase==="mid"){if(l>r)stop();else tapLocker(Math.floor((l+r)/2));}else dir(nums[mid]<target?"R":"L");}}
  return {reset:init,solve:function(){return auto(0);},reveal:function(){return auto(450);},wrong:function(){init();tapLocker(0);}};
}

/* ---------- 1. hook: higher or lower ---------- */
scenes.push({id:"hook",phase:"hook",kind:"auto",
  say:"Pip is thinking of a number from 1 to 16 and will say **higher** or **lower** after each guess.",
  prompt:"Tap numbers until you find it. Try to use 4 guesses or fewer.",
  explain:"Found it. If you guessed near the middle each time, you threw away half the numbers per guess: 16, 8, 4, 2, 1. That's binary search.",
  mount:function(stage,api){
    var secret=11,lo,hi,n;
    var big=el("div",{cls:"bs-big","data-visual":"1"});stage.appendChild(big);
    var g=el("div",{cls:"bs-grid"}),B=[];
    for(var i=1;i<=16;i++)(function(i){var b=el("button",{cls:"k-tile",text:String(i),onclick:function(){guess(i);}});B.push(b);g.appendChild(b);})(i);
    stage.appendChild(g);
    function draw(msg){big.textContent=msg||("it's between "+lo+" and "+hi+" · guesses: "+n);B.forEach(function(b,i){b.classList.toggle("out",i+1<lo||i+1>hi);});}
    function guess(v){if(lo>hi)return;
      if(v<lo||v>hi)return api.miss("You already know it's between "+lo+" and "+hi+". Guessing "+v+" wastes a turn.");
      n++;api.beep("tap");
      if(v===secret){B[v-1].classList.add("good");lo=hi+1;draw("🎯 "+v+"! in "+n+" guesses");api.done(true);return;}
      if(v<secret)lo=v+1;else hi=v-1;draw((v<secret?"⬆️ higher than ":"⬇️ lower than ")+v+" · between "+lo+" and "+hi);}
    function init(){lo=1;hi=16;n=0;B.forEach(function(b){b.className="k-tile";});draw();}
    init();
    async function auto(d){init();while(lo<=hi){await wait(d);guess(Math.floor((lo+hi)/2));}}
    return {reset:init,solve:function(){return auto(0);},reveal:function(){return auto(600);},wrong:function(){init();guess(8);guess(3);}};
  }});

/* ---------- 2. how fast halving is ---------- */
scenes.push({id:"halve",phase:"explore",kind:"check",
  say:"Halving is absurdly fast. Count it on small numbers first.",
  prompt:"Tap **Halve** until 1 number is left. Then pick: about how many halvings for **1,000,000** numbers?",
  explain:"About 20, since 2²⁰ is about a million. Checking every number one by one is O(n), but halving is O(log n): a million items in 20 steps.",
  more:"log₂(1,000,000) ≈ 19.9. Every time the input doubles, binary search needs just one more step.",
  mount:function(stage,api){
    var left=16,steps=0,pick=null;
    var big=el("div",{cls:"bs-big","data-visual":"1"});stage.appendChild(big);
    var bar=el("div",{style:{height:"18px",background:"#e3e6ef",borderRadius:"99px",overflow:"hidden",margin:"0 10px"}}),fill=el("div",{style:{height:"100%",background:"#5b8cff",transition:"width .3s"}});bar.appendChild(fill);stage.appendChild(bar);
    var hb=el("button",{cls:"k-btn",text:"✂️ Halve",onclick:function(){if(left>1){left/=2;steps++;draw();api.beep("step");}}});
    stage.appendChild(el("div",{cls:"bs-acts"},hb));
    var tl=K.tiles({items:[["about 20",20],["about 1,000",1000],["about 500,000",500000]].map(function(x){return {label:x[0],value:x[1]};}),onChange:function(v){pick=v[0]||null;api.ready(!!pick);}});
    stage.appendChild(el("div",{cls:"k-note",style:{paddingTop:"10px"},text:"1,000,000 numbers → how many halvings?"}));stage.appendChild(tl.el);
    function draw(){big.textContent=left+" left · "+steps+" halving"+(steps===1?"":"s");fill.style.width=(left/16*100)+"%";hb.disabled=left<=1;tl.lock(left>1);}
    draw();
    function done(){left=1;steps=4;draw();}
    return {
      check:function(){return pick===20?{ok:true}:{ok:false,why:pick===1000?"Halving shrinks way faster than that: 1,000 halvings would cover 2¹⁰⁰⁰ numbers. From 16 it took 4. Each doubling adds just 1.":"That's checking half of them one by one. Halving cuts the pile in half each step: 16 took 4 steps, and a million takes about 20."};},
      retry:function(){},reset:function(){left=16;steps=0;tl.set([]);draw();},
      reveal:async function(){while(left>1){left/=2;steps++;draw();await wait(300);}tl.set([20]);},
      solve:function(){done();tl.set([20]);},wrong:function(){done();tl.set([1000]);}};
  }});

/* ---------- 3. lockers: find it ---------- */
scenes.push({id:"find",phase:"explore",kind:"auto",
  say:"Now the real setup: 10 gym lockers with numbers inside, **sorted** from small to big, doors closed. `l` and `r` mark the part that's still possible.",
  prompt:"Find 23. Tap the **middle** locker to open it, then move `l` or `r` past it.",
  explain:"Found in 3 opens out of 10 lockers. Each open tells you which half to throw away, and that only works because the lockers are sorted.",
  more:"`mid = (l + r) // 2` is integer division: (5 + 9) // 2 = 7. When l and r are 1 apart, mid lands on l.",
  mount:function(stage,api){return stepper(stage,api,[2,5,8,12,16,23,38,56,72,91],23);}});

/* ---------- 4. lockers: not there ---------- */
scenes.push({id:"miss",phase:"explore",kind:"auto",
  say:"What if the number isn't in any locker? Same moves, and watch what happens to `l` and `r`.",
  prompt:"Search for **40**. When `l` passes `r`, stop and return −1.",
  explain:"`l` ended at 7 and `r` at 6: they crossed, so nothing is left to search. That's why the loop is `while l <= r`: it keeps going while at least one locker remains.",
  mount:function(stage,api){return stepper(stage,api,[2,5,8,12,16,23,38,56,72,91],40);}});

/* ---------- 5. name it ---------- */
scenes.push({id:"code",phase:"name",kind:"check",
  say:"Name time: **LeetCode 704, Binary Search**. Every button you pressed is a line.",
  prompt:"Tap a **?** hole, then tap the code that fills it.",
  explain:"Loop while a locker remains, open the middle, and move a bound **past** mid, never onto it. That's O(log n).",
  more:"Moving past mid (mid + 1, mid − 1) matters: you already checked mid, and moving onto it can loop forever when l and r are next to each other.",
  mount:function(stage,api){
    var want={a:"l <= r",b:"(l + r) // 2",c:"l = mid + 1",d:"r = mid - 1"},fill={},cur="a",H=["a","b","c","d"];
    var cv=K.code(["def search(nums, target):","    l, r = 0, len(nums) - 1","    while {{a}}:","        mid = {{b}}","        if nums[mid] == target:","            return mid","        elif nums[mid] < target:","            {{c}}","        else:","            {{d}}","    return -1"],{onHole:function(n){cur=n;paint();}});
    stage.appendChild(cv.el);
    var opts=["l <= r","l < r","(l + r) // 2","(l + r) / 2","l = mid + 1","l = mid","r = mid - 1","r = mid"];
    var row=el("div",{cls:"k-tiles"});opts.forEach(function(o){row.appendChild(el("button",{cls:"k-tile",style:{fontFamily:"ui-monospace,Menlo,monospace",fontSize:"13.5px",padding:"10px 11px"},text:o,onclick:function(){put(o);}}));});
    stage.appendChild(row);
    function paint(){H.forEach(function(h){var x=cv.hole(h);x.textContent=fill[h]||"?";x.classList.toggle("full",!!fill[h]);x.classList.toggle("sel",h===cur);});api.ready(Object.keys(fill).length===4);}
    function put(o){fill[cur]=o;api.beep("tap");cur=H.filter(function(h){return !fill[h];})[0]||cur;paint();}
    paint();
    var WHY={a:{"l < r":"With `l < r` the loop quits when one locker is left (l == r) without opening it. Searching [5] for 5 would return −1."},
      b:{"(l + r) / 2":"`/` gives a float like 3.5, and `nums[3.5]` crashes. Use `//` for whole-number division."},
      c:{"l = mid":"You already checked mid. `l = mid` can get stuck forever when l and r are neighbors. Move past it: `mid + 1`."},
      d:{"r = mid":"You already checked mid, so skip it: `r = mid - 1`. Otherwise the search can stall."}};
    return {
      check:function(){for(var h of H)if(fill[h]!==want[h])return {ok:false,why:(WHY[h]&&WHY[h][fill[h]])||("`"+fill[h]+"` doesn't go there. Line 3 is the loop test, line 4 the middle, line 8 goes right, line 10 goes left.")};return {ok:true};},
      retry:function(){},reset:function(){fill={};cur="a";paint();},
      reveal:async function(){fill={};for(var h of H){cur=h;await wait(350);fill[h]=want[h];paint();}},
      solve:function(){fill=Object.assign({},want);paint();},
      wrong:function(){fill=Object.assign({},want,{b:"(l + r) / 2"});paint();}};
  }});

/* ---------- 6. practice: 2D matrix as one long row ---------- */
scenes.push({id:"matrix",phase:"practice",kind:"auto",
  say:"**LeetCode 74, Search a 2D Matrix:** every row is sorted, and each row starts bigger than the last row ended. Read it row by row and it's one long sorted list of 12, indexes 0 to 11.",
  prompt:"Find 16. For each `mid`, tap its cell: **row = mid // 4**, **col = mid % 4**.",
  explain:"Same binary search, with one translation line: `matrix[mid // cols][mid % cols]`. O(log(rows × cols)).",
  more:"Index 6 in a 4-wide grid: 6 // 4 = 1 (second row), 6 % 4 = 2 (third column).",
  mount:function(stage,api){
    var M=[[1,3,5,7],[10,11,16,20],[23,30,34,60]],C=4,T=16,l,r,mid,fin;
    var info=el("div",{cls:"bs-big","data-visual":"1"});stage.appendChild(info);
    var g=el("div",{cls:"bs-mx"}),cells=[];
    for(var i=0;i<12;i++)(function(i){var b=el("button",{cls:"bs-cell",onclick:function(){tap(i);}},el("small",{text:String(i)}),String(M[Math.floor(i/C)][i%C]));cells.push(b);g.appendChild(b);})(i);
    stage.appendChild(g);var tr=el("div",{cls:"bs-trace"});stage.appendChild(tr);var log=[];
    function draw(){mid=Math.floor((l+r)/2);cells.forEach(function(c,i){c.classList.toggle("out",i<l||i>r);c.classList.toggle("mid",false);});
      info.textContent=fin?"found 16 at row 1, col 2":"l="+l+" r="+r+" → mid = "+mid+" → row ?, col ?";tr.textContent=log.join("\n")||"steps show up here";}
    function tap(i){if(fin)return;var rr=Math.floor(mid/C),cc=mid%C;
      if(i!==mid)return api.miss("mid = "+mid+" means row "+mid+" // 4 = "+rr+", col "+mid+" % 4 = "+cc+". That's the cell holding "+M[rr][cc]+".");
      var v=M[rr][cc];api.beep("step");
      if(v===T){fin=true;cells[i].classList.add("hit");log.push("mid "+mid+" → ["+rr+"]["+cc+"] = 16 ✓");draw();api.done(true);return;}
      log.push("mid "+mid+" → ["+rr+"]["+cc+"] = "+v+(v<T?" < 16 → l = "+(mid+1):" > 16 → r = "+(mid-1)));
      if(v<T)l=mid+1;else r=mid-1;draw();}
    function init(){l=0;r=11;fin=false;log=[];cells.forEach(function(c){c.classList.remove("hit");});draw();}
    init();
    async function auto(d){init();while(!fin){await wait(d);tap(mid);}}
    return {reset:init,solve:function(){return auto(0);},reveal:function(){return auto(550);},wrong:function(){init();tap(0);}};
  }});

/* ---------- 7. make: type binary search ---------- */
scenes.push(PYCODE.scene({id:"type704",phase:"make",
  say:"Your turn to type it. Binary search is short, but one wrong `<` or `+ 1` breaks it.",
  prompt:"Write `search(nums, target)` returning the index, or −1 if it's missing. Press **Check** to run 5 tests.",
  explain:"LeetCode 704 by hand, including the one-item and not-found cases. Next, the boss swaps one character in the loop.",
  lc:"704 · Binary Search",task:"`nums` is sorted ascending. Return the index of `target`, or `-1`. Must be O(log n).",
  example:"<code>[-1,0,3,5,9,12], 9</code> → <code>4</code>",
  fn:"search",starter:"def search(nums, target):\n    ",
  solution:"def search(nums, target):\n    l, r = 0, len(nums) - 1\n    while l <= r:\n        mid = (l + r) // 2\n        if nums[mid] == target:\n            return mid\n        elif nums[mid] < target:\n            l = mid + 1\n        else:\n            r = mid - 1\n    return -1",
  wrongCode:"def search(nums, target):\n    l, r = 0, len(nums) - 1\n    while l < r:\n        mid = (l + r) // 2\n        if nums[mid] == target:\n            return mid\n        elif nums[mid] < target:\n            l = mid + 1\n        else:\n            r = mid - 1\n    return -1",
  tests:[{args:[[-1,0,3,5,9,12],9],want:4},{args:[[-1,0,3,5,9,12],2],want:-1},{args:[[5],5],want:0},{args:[[2,5,8,12,16,23,38,56,72,91],23],want:5},{args:[[1,3],3],want:1}]}));

/* ---------- 8. boss: < vs <= ---------- */
scenes.push({id:"cond",phase:"boss",kind:"check",
  say:"Boss: the most common binary search bug is one character in the loop condition.",
  prompt:"Pick the loop condition, then **Check** to run it on `[1, 3]` searching for 3 (the answer is 1).",
  explain:"`l <= r`. With `<`, the loop quits as soon as one locker is left, so locker 1 never gets opened. `<=` means \"keep going while any locker remains.\"",
  mount:function(stage,api){
    var pick=null,box=el("div",{"data-visual":"1"});stage.appendChild(box);
    var tl=K.tiles({items:[{label:"while l < r:",value:"<"},{label:"while l <= r:",value:"<="}],onChange:function(v){pick=v[0]||null;api.ready(!!pick);}});
    tl.btns.forEach(function(b){b.style.fontFamily="ui-monospace,Menlo,monospace";});stage.appendChild(tl.el);
    var Lk=lockers([1,3],function(){});Lk.cells.forEach(function(c){c.style.cursor="default";});stage.appendChild(Lk.el);
    var tr=el("div",{cls:"bs-trace",text:"trace shows up here"});stage.appendChild(tr);
    async function run(){var nums=[1,3],l=0,r=1,log=[];Lk.reset();tr.textContent="";
      while(pick==="<="?l<=r:l<r){var m=Math.floor((l+r)/2);Lk.paint(l,r,m);Lk.open(m);log.push("l="+l+" r="+r+" mid="+m+" nums[mid]="+nums[m]);tr.textContent=log.join("\n");await wait(500);
        if(nums[m]===3){Lk.cells[m].classList.add("hit");log.push("→ return "+m);tr.textContent=log.join("\n");return m;}
        if(nums[m]<3)l=m+1;else r=m-1;}
      Lk.paint(l,r,-1);log.push("l="+l+" r="+r+" → loop stops → return -1");tr.textContent=log.join("\n");return -1;}
    return {
      check:async function(){var v=await run();return v===1?{ok:true}:{ok:false,why:"It returned −1, but 3 is right there at index 1. With l = r = 1 the condition `l < r` is false, so the last locker never got opened."};},
      retry:function(){Lk.reset();tr.textContent="trace shows up here";},reset:function(){tl.set([]);Lk.reset();tr.textContent="trace shows up here";},
      reveal:async function(){tl.set(["<="]);await run();},solve:function(){tl.set(["<="]);},wrong:function(){tl.set(["<"]);}};
  }});

/* ---------- 9. boss: type searchMatrix cold ---------- */
scenes.push(PYCODE.scene({id:"type74",phase:"boss",peek:false,
  say:"Final boss: Search a 2D Matrix from a blank page. It's binary search plus one translation line.",
  prompt:"Write `searchMatrix(matrix, target)` returning True or False. Press **Check** to run 5 tests.",
  explain:"LeetCode 74, typed cold. Last screen: match each situation to its move.",
  lc:"74 · Search a 2D Matrix",task:"Rows are sorted, and each row starts after the previous row ends. Return whether `target` is in `matrix`.",
  example:"<code>[[1,3,5,7],[10,11,16,20],[23,30,34,60]], 3</code> → <code>True</code>",
  fn:"searchMatrix",starter:"def searchMatrix(matrix, target):\n    ",
  solution:"def searchMatrix(matrix, target):\n    rows, cols = len(matrix), len(matrix[0])\n    l, r = 0, rows * cols - 1\n    while l <= r:\n        mid = (l + r) // 2\n        v = matrix[mid // cols][mid % cols]\n        if v == target:\n            return True\n        elif v < target:\n            l = mid + 1\n        else:\n            r = mid - 1\n    return False",
  wrongCode:"def searchMatrix(matrix, target):\n    rows, cols = len(matrix), len(matrix[0])\n    l, r = 0, rows * cols - 1\n    while l <= r:\n        mid = (l + r) // 2\n        v = matrix[mid // rows][mid % rows]\n        if v == target:\n            return True\n        elif v < target:\n            l = mid + 1\n        else:\n            r = mid - 1\n    return False",
  tests:[{args:[[[1,3,5,7],[10,11,16,20],[23,30,34,60]],3],want:true},{args:[[[1,3,5,7],[10,11,16,20],[23,30,34,60]],13],want:false},{args:[[[1,3,5,7],[10,11,16,20],[23,30,34,60]],60],want:true},{args:[[[1]],1],want:true},{args:[[[1,3]],2],want:false}]}));

/* ---------- 10. recap ---------- */
scenes.push({id:"recap",phase:"recap",kind:"check",
  say:"Binary search is four decisions. Lock them in.",
  prompt:"For each situation, tap the move.",
  explain:"Smaller means go right past mid, bigger means go left past mid, crossed means not found, and a grid index splits with // and %. Next: Binary Search B, searching on the answer (Koko Eating Bananas).",
  mount:function(stage,api){
    var probs=[["nums[mid] < target","R"],["nums[mid] > target","L"],["l > r","stop"],["mid in a 2D grid","grid"]];
    var items=[{label:"l = mid + 1",value:"R"},{label:"r = mid - 1",value:"L"},{label:"return -1",value:"stop"},{label:"[mid // cols][mid % cols]",value:"grid"}];
    var rows=probs.map(function(p){var t=K.tiles({items:items,onChange:upd});stage.appendChild(el("div",{cls:"bs-rowq","data-visual":"1"},el("span",{cls:"nm",text:p[0]}),t.el));return t;});
    function upd(){api.ready(rows.every(function(t){return t.picked().length===1;}));}
    var D={R:"means the target is to the right, so `l = mid + 1`",L:"means the target is to the left, so `r = mid - 1`",stop:"means nothing is left: `return -1`",grid:"turns into `matrix[mid // cols][mid % cols]`"};
    return {
      check:function(){for(var i=0;i<probs.length;i++){var g=rows[i].picked()[0];if(g!==probs[i][1]){rows[i].mark(function(v){return v===g?"bad":null;});return {ok:false,why:"`"+probs[i][0]+"` "+D[probs[i][1]]+"."};}}
        rows.forEach(function(t,i){t.mark(function(v){return v===probs[i][1]?"good":null;});});return {ok:true};},
      retry:function(){rows.forEach(function(t){t.mark(function(){return null;});});},
      reset:function(){rows.forEach(function(t){t.set([]);t.mark(function(){return null;});});},
      reveal:async function(){for(var i=0;i<probs.length;i++){rows[i].set([probs[i][1]]);await wait(250);}},
      solve:function(){rows.forEach(function(t,i){t.set([probs[i][1]]);});},
      wrong:function(){rows.forEach(function(t,i){t.set([probs[i][1]]);});rows[0].set(["L"]);}};
  }});

window.LESSON={id:"nc-bsearch-a",title:"Binary Search A: Halve What's Left",emoji:"🔐",minutes:11,
  goal:"Find anything in a sorted list in **O(log n)** by opening the middle and throwing away half, then type LeetCode 704 and 74 by hand.",
  review_next:["LC 704 Binary Search","LC 74 Search a 2D Matrix","Next: Binary Search B (Koko, rotated arrays)"],scenes:scenes};
})();
