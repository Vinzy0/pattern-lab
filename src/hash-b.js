/* Lesson 1B: Arrays & Hashing, part B. Count, bucket, prefix. Same parcel warehouse, now with shelves. */
(function(){
var K=LAB.kit, el=K.el, svg=K.svg, wait=K.wait;
var scenes=[];

/* ---------- world: parcel belt + clipboard + shelves ---------- */
document.head.appendChild(el("style",{text:
".belt{display:flex;gap:8px;justify-content:center;flex-wrap:wrap;padding:6px 0 4px}"+
".parcel{position:relative;width:54px;height:54px;border-radius:9px;background:#d9a66b;border:2px solid #b07d45;box-shadow:0 3px 0 #9a6a35;display:flex;align-items:center;justify-content:center;font-weight:900;font-size:18px;color:#3b2408;transition:transform .2s,opacity .2s,box-shadow .2s}"+
".parcel:before{content:'';position:absolute;left:50%;top:-2px;bottom:-2px;width:8px;margin-left:-4px;background:rgba(255,240,200,.55)}"+
".parcel span{position:relative}"+
"button.parcel{cursor:pointer;padding:0}"+
".parcel.cur{transform:translateY(-6px) scale(1.12);box-shadow:0 0 0 4px #ffd23f,0 6px 0 #9a6a35}"+
".parcel.done{opacity:.35}"+
".parcel.good{background:#9ee6b8;border-color:#22b866;box-shadow:0 3px 0 #178a4b}.parcel.bad{background:#ffb3b3;border-color:#ff5c5c;box-shadow:0 3px 0 #c43c3c}"+
".parcel.sm{width:44px;height:44px;font-size:16px}"+
".clip{background:#fffbea;border:2px solid #eedc9a;border-radius:12px;padding:10px 12px;margin-top:12px}"+
".clip .hd{font:800 13px ui-monospace,Menlo,monospace;color:#6d5a12;margin-bottom:6px}"+
".clip .chips{display:flex;flex-wrap:wrap;gap:6px;min-height:30px}"+
".chip{background:#fff;border:2px solid #e2d28e;border-radius:8px;padding:3px 9px;font:800 14px ui-monospace,Menlo,monospace;color:#3b3200;animation:rise .25s ease}"+
".chip.hit{background:#ffd23f;border-color:#d4a90d}.chip.off{opacity:.35}"+
".scan{display:flex;justify-content:center;margin:4px 0 0;font:800 13px ui-monospace,Menlo,monospace;color:#7b8090}"+
".acts{display:flex;gap:10px;justify-content:center;flex-wrap:wrap;margin-top:14px}"+
".big{font:900 22px ui-monospace,Menlo,monospace;text-align:center;color:#23252b;margin-bottom:8px}"+
/* shelves: one row per count, highest on top */
".shv{background:#f0e6d6;border:2px solid #c9ab82;border-radius:12px;padding:6px 8px;margin-top:10px}"+
".shv .hd{font:800 12.5px ui-monospace,Menlo,monospace;color:#6b4b22;margin:0 0 4px}"+
".shr{display:flex;align-items:center;gap:8px;width:100%;min-height:31px;background:none;border:0;border-bottom:3px solid #b8915d;padding:2px 0;text-align:left}"+
".shr .lb{flex:none;width:44px;font:800 12px ui-monospace,Menlo,monospace;color:#fff;background:#6b4b22;border-radius:6px;padding:2px 0;text-align:center}"+
".shr .its{display:flex;gap:5px;flex-wrap:wrap}"+
".shr .it{min-width:26px;height:22px;border-radius:5px;background:#d9a66b;border:2px solid #b07d45;font:900 13px ui-monospace,Menlo,monospace;color:#3b2408;display:flex;align-items:center;justify-content:center;padding:0 4px;animation:rise .25s ease}"+
".shr .it.got{opacity:.3}"+
".shr.bad{background:#ffe1e1}.shr.good{background:#dcf8e8}.shr.walk{background:#fff4c2}"+
".res{display:flex;gap:6px;justify-content:center;align-items:center;margin-top:10px;font:800 14px ui-monospace,Menlo,monospace;min-height:30px}"+
/* product rows */
".prow{display:grid;grid-template-columns:64px repeat(4,1fr);gap:6px;align-items:center;margin-top:6px}"+
".prow .nm{font:800 12.5px ui-monospace,Menlo,monospace;color:#555b6e;text-align:right}"+
".pc{height:40px;border-radius:9px;border:2px solid #dfe2ea;background:#fff;display:flex;align-items:center;justify-content:center;font:900 16px ui-monospace,Menlo,monospace;color:#23252b;transition:background .2s}"+
".pc.empty{border-style:dashed;color:#b4b8c6}.pc.cur{border-color:#ffd23f;box-shadow:0 0 0 3px #ffd23f}.pc.lft{background:#e8efff;border-color:#9db6ff}.pc.rgt{background:#f3e9ff;border-color:#c6a7ff}.pc.ans{background:#dcf8e8;border-color:#22b866}"+
".pc.src{background:#fff4c2}"+
/* mini sudoku */
".sdk{display:grid;grid-template-columns:repeat(4,58px);grid-template-rows:repeat(4,58px);justify-content:center;gap:0;margin:6px auto 0;width:max-content;border:3px solid #23252b;border-radius:8px;overflow:hidden}"+
".sdk button{border:1px solid #cfd5e6;background:#fff;font:900 22px ui-monospace,Menlo,monospace;color:#23252b;padding:0}"+
".sdk button.br{border-right:3px solid #23252b}.sdk button.bb{border-bottom:3px solid #23252b}"+
".sdk button.sel{background:#e8efff;color:#2a4fc4}.sdk button.good{background:#ffd9d9;color:#b42323}.sdk button.bad{background:#ffecec}"+
".sdk button:disabled{color:#23252b;opacity:1}"+
/* encoder */
".wire{margin-top:10px;background:#1f2230;color:#e8e8f0;border-radius:10px;padding:8px 12px;font:14px/1.5 ui-monospace,Menlo,monospace;white-space:pre-wrap;word-break:break-all;min-height:40px}"+
".wire b{color:#ffd23f}"+
".outs{display:flex;gap:6px;flex-wrap:wrap;justify-content:center;margin-top:8px;min-height:30px}"+
".outs .chip.bad{background:#ffe1e1;border-color:#ff5c5c;color:#b42323}.outs .chip.good{background:#dcf8e8;border-color:#22b866;color:#14713d}"+
/* step counter */
".stp{display:flex;align-items:center;gap:10px;margin-top:10px}"+
".stp .trk{flex:1;height:16px;background:#e3e6ef;border-radius:99px;position:relative;overflow:visible}"+
".stp .fl{position:absolute;left:0;top:0;bottom:0;width:0;background:#5b8cff;border-radius:99px;transition:width .08s}"+
".stp .lim{position:absolute;top:-5px;bottom:-5px;width:4px;margin-left:-2px;background:#23252b;border-radius:2px}"+
".stp .ct{font:900 15px ui-monospace,Menlo,monospace;min-width:92px;text-align:right}"+
".tle{display:inline-block;margin-top:8px;background:#ff5c5c;color:#fff;font:900 13px ui-monospace,Menlo,monospace;border-radius:6px;padding:3px 9px;transform:rotate(-3deg)}"+
".mrow{display:flex;align-items:center;gap:8px;justify-content:space-between;flex-wrap:wrap;border-bottom:1px solid #e3e6ef;padding:8px 0}"+
".mrow .nm{font-weight:900;font-size:14.5px;min-width:130px}"+
".mrow .k-tiles{padding:0;gap:6px;justify-content:flex-start}.mrow .k-tile{padding:7px 9px;min-width:0;font-size:13px}"
}));
function parcel(v,o){o=o||{};return el(o.button?"button":"div",{cls:"parcel"+(o.sm?" sm":""),onclick:o.onclick||null},el("span",{text:String(v)}));}
function clip(head){var chips=el("div",{cls:"chips"});var w=el("div",{cls:"clip","data-visual":"1"},el("div",{cls:"hd",text:head}),chips);
  return {el:w,chips:chips,add:function(t){var c=el("span",{cls:"chip",text:t});chips.appendChild(c);return c;},clear:function(){chips.innerHTML="";},
    find:function(t){return [].filter.call(chips.children,function(c){return c.textContent===t;})[0];}};}
function belt(items,o){o=o||{};var row=el("div",{cls:"belt","data-visual":"1"}),cells=items.map(function(v){var p=parcel(v,{sm:o.sm});row.appendChild(p);return p;});
  return {el:row,cells:cells,at:function(i){cells.forEach(function(c,j){c.classList.toggle("cur",j===i);c.classList.toggle("done",j<i);});}};}
/* shelves(n, onTap): rows buckets[n] .. buckets[1], highest on top */
function shelves(n,head,onTap){
  var box=el("div",{cls:"shv","data-visual":"1"},el("div",{cls:"hd",text:head})),R={};
  for(var i=n;i>=1;i--)(function(i){var its=el("div",{cls:"its"});var r=el("button",{cls:"shr",onclick:function(){onTap(i);}},el("span",{cls:"lb",text:"["+i+"]"}),its);R[i]={el:r,its:its};box.appendChild(r);})(i);
  return {el:box,row:function(i){return R[i];},
    put:function(i,v){var c=el("span",{cls:"it",text:String(v)});R[i].its.appendChild(c);return c;},
    clear:function(){for(var k in R){R[k].its.innerHTML="";R[k].el.classList.remove("good","bad","walk");}},
    flash:function(i,c){R[i].el.classList.add(c);setTimeout(function(){R[i].el.classList.remove(c);},600);}};}

var BELT=[4,1,1,2,2,1,3,4,4,4], COUNT=[[4,4],[1,3],[2,2],[3,1]];

/* ---------- 1. hook: most common by eye ---------- */
scenes.push({id:"hook",phase:"hook",kind:"auto",
  say:"Back at the parcel warehouse. The boss wants a report: which tracking numbers show up the most?",
  prompt:"Tap a parcel to pick its number. Pick the **2 most common** numbers.",
  explain:"4 shows up 4 times and 1 shows up 3 times. That's **LeetCode 347, Top K Frequent Elements** with k = 2. Next: how a computer ranks them without sorting.",
  mount:function(stage,api){
    var hit=[],want=[4,1];
    var row=el("div",{cls:"belt","data-visual":"1"}),cells=BELT.map(function(n,i){var p=parcel(n,{button:true,onclick:function(){tap(n);}});row.appendChild(p);return p;});
    stage.appendChild(row);stage.appendChild(el("div",{cls:"k-note",style:{paddingTop:"14px"},text:"nums: 10 parcels · k = 2"}));
    var got=el("div",{cls:"res"});stage.appendChild(got);
    function times(n){return BELT.filter(function(x){return x===n;}).length;}
    function mark(n,c){cells.forEach(function(p,i){if(BELT[i]===n)p.classList.add(c);});}
    function tap(n){if(hit.indexOf(n)>=0||hit.length>=2)return;
      if(want.indexOf(n)<0){mark(n,"bad");setTimeout(function(){cells.forEach(function(p){p.classList.remove("bad");});},600);
        return api.miss(n+" shows up "+times(n)+(times(n)===1?" time":" times")+". Count again: two numbers show up more often than that.");}
      hit.push(n);mark(n,"good");got.textContent="picked: "+hit.join(", ");api.beep("step");if(hit.length===2)api.done(true);}
    function init(){hit=[];got.textContent="";cells.forEach(function(p){p.classList.remove("good","bad");});}
    async function auto(d){init();await wait(d);tap(4);await wait(d);tap(1);}
    return {reset:init,solve:function(){return auto(0);},reveal:function(){return auto(500);},wrong:function(){init();tap(2);}};
  }});

/* ---------- 2. shelves: index = count ---------- */
scenes.push({id:"shelve",phase:"explore",kind:"auto",
  say:"Step one you know from part A: count with a dict. Step two is new: a rack of shelves where the shelf number **is** the count.",
  prompt:"Tap the shelf each number goes on.",
  explain:"Shelf index = how many times, so the line is `buckets[c].append(n)`. The shelves are already in count order, so nobody had to sort. Now read them back.",
  more:"Why `len(nums) + 1` shelves? A number shows up at most `len(nums)` times, so the top shelf you could ever need is index `len(nums)`. Shelf 0 just stays empty.",
  mount:function(stage,api){
    var k=0;
    var card=el("div",{cls:"big","data-visual":"1"});stage.appendChild(card);
    var c=clip("count = {}  # number → times");stage.appendChild(c.el);
    var sh=shelves(10,"buckets = [[] for _ in range(11)]",tap);stage.appendChild(sh.el);
    function draw(){card.textContent=k<COUNT.length?COUNT[k][0]+" shows up "+COUNT[k][1]+"× → shelf ?":"all shelved ✓";
      [].forEach.call(c.chips.children,function(x,i){x.classList.toggle("hit",i===k);});}
    function tap(i){if(k>=COUNT.length)return;var n=COUNT[k][0],cnt=COUNT[k][1];
      if(i!==cnt){sh.flash(i,"bad");return api.miss(n+" shows up "+cnt+" times, so it goes on shelf "+cnt+". The shelf number is the count, not the number itself.");}
      sh.put(i,n);sh.flash(i,"good");k++;draw();api.beep("step");if(k===COUNT.length)api.done(true);}
    function init(){k=0;sh.clear();c.clear();COUNT.forEach(function(p){c.add(p[0]+": "+p[1]);});draw();}
    init();api.hint(sh.row(6).el,"tap a shelf");
    async function auto(d){init();for(var j=0;j<COUNT.length;j++){await wait(d);tap(COUNT[j][1]);}}
    return {reset:init,solve:function(){return auto(0);},reveal:function(){return auto(500);},wrong:function(){init();tap(2);}};
  }});

/* ---------- 3. read the shelves top-down ---------- */
scenes.push({id:"collect",phase:"explore",kind:"auto",
  say:"Same rack, and now the boss wants the top **3**. The busiest numbers sit on the highest shelves.",
  prompt:"Tap shelves to collect numbers, **most common first**, until you have 3.",
  explain:"Walk the shelves from the top down and stop at k. Counting is O(n) and the walk is O(n), so the whole thing is O(n). Next: turn those moves into code.",
  mount:function(stage,api){
    var res=[],left;
    var sh=shelves(10,"buckets  # index = count",tap);stage.appendChild(sh.el);
    var out=el("div",{cls:"res"});stage.appendChild(out);
    function draw(){out.textContent="res = ["+res.join(", ")+"]   k = 3";}
    function top(){for(var i=10;i>=1;i--)if(left[i]&&left[i].length)return i;return 0;}
    function tap(i){if(res.length>=3)return;
      if(!left[i]||!left[i].length){sh.flash(i,"bad");return api.miss("Shelf "+i+" is empty: no number shows up "+i+" times"+(left[i]===undefined?"":" (or you already took it)")+". Keep walking down to the next shelf with parcels.");}
      var t=top();
      if(i!==t){sh.flash(i,"bad");return api.miss("Shelf "+t+" is still higher and has parcels. Its number shows up "+t+" times, more than anything on shelf "+i+". Highest shelf first.");}
      var n=left[i].shift();res.push(n);sh.row(i).its.firstChild.classList.add("got");sh.row(i).its.appendChild(sh.row(i).its.firstChild);
      if(!left[i].length)sh.row(i).el.classList.add("walk");draw();api.beep("step");if(res.length===3)api.done(true);}
    function init(){res=[];left={};sh.clear();COUNT.forEach(function(p){sh.put(p[1],p[0]);left[p[1]]=[p[0]];});draw();}
    init();api.hint(sh.row(7).el,"tap a shelf");
    async function auto(d){init();for(var j=0;j<3;j++){await wait(d);tap(top());}}
    return {reset:init,solve:function(){return auto(0);},reveal:function(){return auto(500);},wrong:function(){init();tap(2);}};
  }});

/* ---------- 4. name it ---------- */
scenes.push({id:"code",phase:"name",kind:"check",
  say:"Name time. Each shelf move you made is one line of `topKFrequent`.",
  prompt:"Tap a **?** hole, then tap the code that fills it.",
  explain:"That's bucket sort by count: O(n), where sorting by count would be O(n log n). Next: a different trick on the same belt, products.",
  more:"Sorting works too and is usually fine: `sorted(count, key=count.get, reverse=True)[:k]`. A heap gives O(n log k). The shelves are the answer when an interviewer asks for better than O(n log n).",
  mount:function(stage,api){
    var H=["a","b","c"],want={a:"buckets[c].append(n)",b:"range(size - 1, 0, -1)",c:"len(res) == k"},fill={},cur="a";
    var cv=K.code(["def topKFrequent(nums, k):","    count = {}","    for n in nums:","        count[n] = count.get(n, 0) + 1","    size = len(nums) + 1","    buckets = [[] for _ in range(size)]","    for n, c in count.items():","        {{a}}","    res = []","    for i in {{b}}:","        for n in buckets[i]:","            res.append(n)","            if {{c}}:","                return res"],{onHole:function(name){cur=name;paint();}});
    cv.el.style.fontSize="12.5px";stage.appendChild(cv.el);
    var opts=["buckets[n].append(c)","buckets[c].append(n)","range(1, size)","range(size - 1, 0, -1)","len(res) > k","len(res) == k"];
    var row=el("div",{cls:"k-tiles"});opts.forEach(function(o){row.appendChild(el("button",{cls:"k-tile",style:{fontFamily:"ui-monospace,Menlo,monospace",fontSize:"13px",padding:"9px 10px"},text:o,onclick:function(){put(o);}}));});
    stage.appendChild(row);
    function paint(){H.forEach(function(h){var x=cv.hole(h);x.textContent=fill[h]||"?";x.classList.toggle("full",!!fill[h]);x.classList.toggle("sel",h===cur);});api.ready(Object.keys(fill).length===3);}
    function put(o){fill[cur]=o;api.beep("tap");var nx=H.filter(function(h){return !fill[h];})[0];cur=nx||cur;paint();}
    paint();
    var WHY={a:{"buckets[n].append(c)":"That files the count on the number's shelf. The shelf index must be the **count**: `buckets[c].append(n)`."},
      b:{"range(1, size)":"That walks from shelf 1 up, so you'd collect the **least** common numbers first. Walk from the top shelf down: `range(size - 1, 0, -1)`."},
      c:{"len(res) > k":"`len(res) > k` only fires after you've grabbed one too many. Stop the moment you have k: `len(res) == k`."}};
    return {
      check:function(){for(var h of H)if(fill[h]!==want[h]){cur=h;paint();
        return {ok:false,why:(WHY[h]&&WHY[h][fill[h]])||("`"+fill[h]+"` doesn't fit there. Think about which shelf move happens on that line.")};}
        return {ok:true};},
      retry:function(){},reset:function(){fill={};cur="a";paint();},
      reveal:async function(){fill={};for(var h of H){cur=h;await wait(350);fill[h]=want[h];paint();}},
      solve:function(){fill=Object.assign({},want);paint();},
      wrong:function(){fill={a:"buckets[c].append(n)",b:"range(1, size)",c:"len(res) == k"};paint();}};
  }});

/* ---------- 5. practice: Product of Array Except Self ---------- */
scenes.push({id:"prod",phase:"practice",kind:"auto",
  say:"**LeetCode 238, Product of Array Except Self.** For each parcel, multiply all the **other** weights, and division is banned.",
  prompt:"Fill the **left** row: each cell is the product of everything to its left. Tap the right value for the yellow cell.",
  explain:"Left × right = everything except yourself: [60, 40, 30, 24]. The first left cell is 1, because multiplying nothing gives 1. Next: a set where you skip on purpose.",
  more:"Two passes, O(n) time. You can even reuse the answer list for the left row, then multiply in the right side on a second pass from the end, so the extra space is O(1).",
  mount:function(stage,api){
    var nums=[2,3,4,5],L=[1,2,6,24],R=[60,20,5,1],A=[60,40,30,24],k=0,busy=false;
    var C=[[0,1,2],[1,6,2],[24,2,6],[24,6,120]];
    var grid=el("div",{"data-visual":"1"}),rows={};
    ["nums","left","right","answer"].forEach(function(nm){var cs=[];var r=el("div",{cls:"prow"},el("span",{cls:"nm",text:nm}));
      for(var i=0;i<4;i++){var c=el("div",{cls:"pc"});cs.push(c);r.appendChild(c);}rows[nm]=cs;grid.appendChild(r);});
    stage.appendChild(grid);
    var note=el("div",{cls:"k-note",style:{padding:"10px 0 0"}});stage.appendChild(note);
    var tl=el("div",{cls:"k-tiles"});stage.appendChild(tl);
    function draw(){
      for(var i=0;i<4;i++){var n=rows.nums[i];n.textContent=nums[i];n.className="pc"+(k<4&&i<k?" src":"");
        var l=rows.left[i];l.textContent=i<k?L[i]:"";l.className="pc"+(i<k?" lft":" empty")+(i===k?" cur":"");}
      note.textContent=k<4?(k===0?"left[0] = product of nothing = ?":"left["+k+"] = "+nums.slice(0,k).join(" × ")+" = ?"):"";
      tl.innerHTML="";if(k<4)C[k].forEach(function(v){tl.appendChild(el("button",{cls:"k-tile",text:String(v),onclick:function(){tap(v);}}));});}
    async function tap(v){if(busy||k>=4)return;
      if(v!==L[k]){var why=k===0?(v===0?"Starting at 0 would make every product 0. Multiplying nothing gives 1, the same way adding nothing gives 0.":"That's the parcel itself. Left means strictly to its left, and there's nothing there, so it's 1."):
          (v===L[k]*nums[k]?v+" includes the yellow parcel's own "+nums[k]+". Left means strictly to its left: "+nums.slice(0,k).join(" × ")+" = "+L[k]+".":v+" stops one parcel short. Multiply everything to the left: "+nums.slice(0,k).join(" × ")+" = "+L[k]+".");
        return api.miss(why);}
      k++;api.beep("step");draw();
      if(k===4){busy=true;note.textContent="right row fills from the end…";
        for(var i=3;i>=0;i--){var r=rows.right[i];r.textContent=R[i];r.className="pc rgt";await wait(260);}
        note.textContent="answer = left × right";
        for(var j=0;j<4;j++){var a=rows.answer[j];a.textContent=A[j];a.className="pc ans";await wait(220);}
        busy=false;api.done(true);}}
    function init(){k=0;busy=false;["right","answer"].forEach(function(nm){rows[nm].forEach(function(c){c.textContent="";c.className="pc empty";});});draw();}
    init();
    async function auto(d){init();for(var j=0;j<4;j++){await wait(d);await tap(L[j]);}}
    return {reset:init,solve:function(){return auto(0);},reveal:function(){return auto(450);},wrong:function(){init();tap(0);}};
  }});

/* ---------- 6. practice: Longest Consecutive Sequence ---------- */
scenes.push({id:"runs",phase:"practice",kind:"auto",
  say:"**LeetCode 128, Longest Consecutive Sequence:** find the longest run like 1, 2, 3, 4 hiding in an unsorted belt. Everything goes in a set first, so lookups are instant.",
  prompt:"For the parcel at the scanner, tap **start a run** or **skip**. Skip when n − 1 is in the set.",
  explain:"Only 100, 200 and 1 start runs, and 1 counts up to 4. Each number gets counted inside exactly one run, so it's O(n). Next: a set for every row, column and box.",
  more:"Sorting first would also work, but sorting is O(n log n). The \"is n − 1 missing?\" check is what keeps this O(n): it makes sure you only start counting at the bottom of a run.",
  mount:function(stage,api){
    var nums=[100,4,200,1,3,2],S=new Set(nums),k=0,best=0,busy=false;
    var b=belt(nums,{sm:true});stage.appendChild(b.el);stage.appendChild(el("div",{cls:"scan",text:"▲ scanner"}));
    var c=clip("s = set(nums)");nums.forEach(function(n){c.add(String(n));});stage.appendChild(c.el);
    var info=el("div",{cls:"res"});stage.appendChild(info);
    var go=el("button",{cls:"k-btn",text:"▶ Start a run",onclick:function(){move("start");}});
    var sk=el("button",{cls:"k-btn alt",text:"⏭ Skip",onclick:function(){move("skip");}});
    stage.appendChild(el("div",{cls:"acts"},go,sk));
    function draw(t){b.at(k);info.textContent=(t?t+"   ":"")+"best = "+best;}
    async function move(m){if(busy||k>=nums.length)return;var n=nums[k],has=S.has(n-1);
      if(m==="start"&&has){var h=c.find(String(n-1));if(h)h.classList.add("hit");setTimeout(function(){if(h)h.classList.remove("hit");},700);
        return api.miss(n-1+" is in the set, so "+n+" is in the middle of a run. Counting from here would recount numbers. Skip it.");}
      if(m==="skip"&&!has)return api.miss(n-1+" is not in the set, so "+n+" is the bottom of a run. Start counting here.");
      if(m==="start"){busy=true;var len=1;var path=[n];draw("length "+len);
        while(S.has(n+len)){var ch=c.find(String(n+len));if(ch)ch.classList.add("hit");path.push(n+len);len++;await wait(260);draw(path.join(" → ")+": length "+len);}
        best=Math.max(best,len);await wait(200);[].forEach.call(c.chips.children,function(x){x.classList.remove("hit");});busy=false;}
      k++;draw();api.beep("step");if(k===nums.length)api.done(true);}
    function init(){k=0;best=0;busy=false;draw();}
    init();api.hint(sk,"pick one");
    async function auto(d){init();for(var j=0;j<nums.length;j++){await wait(d);await move(S.has(nums[j]-1)?"skip":"start");}}
    return {reset:init,solve:function(){return auto(0);},reveal:function(){return auto(450);},wrong:function(){init();move("skip");}};
  }});

/* ---------- 7. practice: Valid Sudoku ---------- */
scenes.push({id:"sudoku",phase:"practice",kind:"check",
  say:"**LeetCode 36, Valid Sudoku:** no digit may repeat in a row, a column or a box. Here's a mini 4×4 board with 2×2 boxes.",
  prompt:"Tap the **two cells** that clash, then **Check**.",
  explain:"The two 1s share the top-left box, even though their rows and columns are fine. Keep one set per row, column and box, and the box id is `(r // 2, c // 2)` here or `(r // 3, c // 3)` on a 9×9. Next: packing strings.",
  more:"One pass over the board: for each digit, check `rows[r]`, `cols[c]` and `boxes[(r // 3, c // 3)]`. If it's in any of them, return False. Otherwise add it to all three. 81 cells, so it's O(1) for a fixed board.",
  mount:function(stage,api){
    var G=[[1,0,4,0],[0,1,0,3],[2,0,0,4],[0,4,2,0]],sel=[],B={};
    var g=el("div",{cls:"sdk","data-visual":"1"});
    for(var r=0;r<4;r++)for(var c=0;c<4;c++)(function(r,c){var v=G[r][c];
      var b=el("button",{cls:(c===1?"br ":"")+(r===1?"bb":""),text:v?String(v):"",onclick:function(){if(!v)return;tap(r+","+c);}});
      if(!v)b.disabled=true;B[r+","+c]=b;g.appendChild(b);})(r,c);
    stage.appendChild(g);
    var note=el("div",{cls:"k-note",style:{paddingTop:"12px"},text:"rows · columns · 2×2 boxes (thick lines)"});stage.appendChild(note);
    function paint(){for(var k in B)B[k].classList.toggle("sel",sel.indexOf(k)>=0);api.ready(sel.length===2);}
    function tap(k){var i=sel.indexOf(k);if(i>=0)sel.splice(i,1);else{if(sel.length>=2)sel.shift();sel.push(k);}api.beep("tap");paint();}
    function rc(k){return k.split(",").map(Number);}
    return {
      check:function(){var a=rc(sel[0]),b=rc(sel[1]),va=G[a[0]][a[1]],vb=G[b[0]][b[1]];
        var key=sel.slice().sort().join("|");
        if(key==="0,0|1,1"){B["0,0"].classList.add("good");B["1,1"].classList.add("good");return {ok:true};}
        sel.forEach(function(k){B[k].classList.add("bad");});
        if(va!==vb)return {ok:false,why:"Those hold "+va+" and "+vb+". A clash needs the **same** digit twice in one row, column or box."};
        return {ok:false,why:"Those two "+va+"s sit in different rows, different columns and different boxes, so they're allowed. Look inside each 2×2 box."};},
      retry:function(){for(var k in B)B[k].classList.remove("bad");},
      reset:function(){sel=[];for(var k in B)B[k].classList.remove("bad","good");paint();},
      reveal:async function(){sel=[];paint();await wait(300);tap("0,0");await wait(300);tap("1,1");B["0,0"].classList.add("good");B["1,1"].classList.add("good");},
      solve:function(){sel=["0,0","1,1"];paint();},
      wrong:function(){sel=["0,2","2,3"];paint();}};
  }});

/* ---------- 8. practice: Encode and Decode Strings ---------- */
scenes.push({id:"encode",phase:"practice",kind:"check",
  say:"**LeetCode 271, Encode and Decode Strings:** squeeze a list of strings into one string, then get the exact list back. The catch is that a word can contain any character.",
  prompt:"Pick an encoding, then **Check** to run the decoder on the 3 words below.",
  explain:"Length + `#` wins. The decoder reads the number, skips the `#`, then grabs exactly that many characters, so a `#` inside a word can't fool it. Now type one of today's problems for real.",
  more:"Encode: `''.join(str(len(w)) + '#' + w for w in strs)`. Decode: read digits until `#`, turn them into a number n, take the next n characters, repeat. It's on NeetCode for free even though it's premium on LeetCode.",
  mount:function(stage,api){
    var W=["hi","a#b,",""],pick=null;
    var inp=el("div",{cls:"outs","data-visual":"1"});W.forEach(function(w){inp.appendChild(el("span",{cls:"chip",text:JSON.stringify(w)}));});
    stage.appendChild(el("div",{cls:"k-note",style:{padding:"0 0 4px"},text:"strs ="}));stage.appendChild(inp);
    var t=K.tiles({items:[{label:"join with #",value:"hash"},{label:"join with ,",value:"comma"},{label:"length + # before each",value:"len"}],onChange:function(v){pick=v[0]||null;api.ready(!!pick);}});
    stage.appendChild(t.el);
    var wire=el("div",{cls:"wire",text:"encoded string shows up here"});stage.appendChild(wire);
    var outs=el("div",{cls:"outs"});stage.appendChild(outs);
    function enc(m){return m==="hash"?W.join("#"):m==="comma"?W.join(","):W.map(function(w){return w.length+"#"+w;}).join("");}
    function dec(m,s){if(m==="hash")return s.split("#");if(m==="comma")return s.split(",");
      var o=[],i=0;while(i<s.length){var j=s.indexOf("#",i),n=+s.slice(i,j);o.push(s.slice(j+1,j+1+n));i=j+1+n;}return o;}
    async function play(m){var s=enc(m);wire.innerHTML="";outs.innerHTML="";
      wire.innerHTML=K.esc(s).replace(/([#,])/g,"<b>$1</b>")||"(empty)";await wait(400);
      var got=dec(m,s);
      for(var i=0;i<got.length;i++){var ok=i<W.length&&got[i]===W[i];outs.appendChild(el("span",{cls:"chip "+(ok?"good":"bad"),text:JSON.stringify(got[i])}));await wait(220);}
      return got;}
    return {
      check:async function(){var got=await play(pick);
        if(JSON.stringify(got)===JSON.stringify(W))return {ok:true};
        var sep=pick==="hash"?"#":",";
        return {ok:false,why:"The decoder got "+got.length+" words back instead of 3. The word \"a#b,\" contains a `"+sep+"` itself, so splitting on `"+sep+"` cuts it in half. Any separator could show up inside a word."};},
      retry:function(){outs.innerHTML="";wire.textContent="encoded string shows up here";},
      reset:function(){t.set([]);outs.innerHTML="";wire.textContent="encoded string shows up here";},
      reveal:async function(){t.set(["len"]);await play("len");},
      solve:function(){t.set(["len"]);},
      wrong:function(){t.set(["comma"]);}};
  }});

/* ---------- 9. make: type Product of Array Except Self ---------- */
scenes.push(PYCODE.scene({id:"type238",phase:"make",
  say:"Time to type. The left row and the right row from the product screen are your two loops.",
  prompt:"Write `productExceptSelf(nums)` with no division, then press **Check** to run 4 tests.",
  explain:"Left pass, right pass, no division: that's the answer LeetCode 238 wants. Now the boss, and it's about speed.",
  more:"The division version (multiply everything, then divide by each number) breaks the moment a 0 shows up, and interviewers ban it for exactly that reason.",
  lc:"238 · Product of Array Except Self",task:"Return a list where item `i` is the product of every number in `nums` except `nums[i]`. Don't use division.",
  example:"<code>[1,2,3,4]</code> → <code>[24,12,8,6]</code>",
  fn:"productExceptSelf",starter:"def productExceptSelf(nums):\n    ",
  solution:"def productExceptSelf(nums):\n    n = len(nums)\n    res = [1] * n\n    left = 1\n    for i in range(n):\n        res[i] = left\n        left *= nums[i]\n    right = 1\n    for i in range(n - 1, -1, -1):\n        res[i] *= right\n        right *= nums[i]\n    return res",
  wrongCode:"def productExceptSelf(nums):\n    total = 1\n    for n in nums:\n        total *= n\n    return [total // n for n in nums]",
  tests:[{args:[[1,2,3,4]],want:[24,12,8,6]},{args:[[-1,1,0,-3,3]],want:[0,0,9,0,0]},{args:[[2,3]],want:[3,2]},{args:[[2,3,4,5]],want:[60,40,30,24]}]}));

/* ---------- 10. boss: the missing guard = Time Limit Exceeded ---------- */
scenes.push({id:"guard",phase:"boss",kind:"check",
  say:"Boss time. Here's `longestConsecutive`, and the judge has a step limit. One line decides whether you pass.",
  prompt:"Pick which version of line 5 to run, then **Check** on 8 shuffled numbers.",
  explain:"With the guard, only 1 starts counting: 8 steps. Without it, every number counts its own run for 36 steps, which is O(n²) and a Time Limit Exceeded on big inputs. Last boss: type it cold.",
  more:"Both versions return the right answer, 8. The judge doesn't care: with 100,000 numbers in one long run, the no-guard version does about 5 billion steps.",
  mount:function(stage,api){
    var order=[5,1,8,3,6,2,7,4],S=new Set(order),LIMIT=12,guard=false;
    var box=el("div",{"data-visual":"1"});stage.appendChild(box);var cv;
    function draw(){box.innerHTML="";cv=K.code(["def longestConsecutive(nums):","    s = set(nums)","    best = 0","    for n in s:",guard?"        if n - 1 not in s:":"        if True:  # no guard","            length = 1","            while n + length in s:","                length += 1","            best = max(best, length)","    return best"]);box.appendChild(cv.el);}
    var t=K.tiles({items:[{label:"if True:  # no guard",value:"no"},{label:"if n - 1 not in s:",value:"yes"}],onChange:function(v){guard=v[0]==="yes";draw();api.ready(v.length===1);}});
    t.btns.forEach(function(b){b.style.fontFamily="ui-monospace,Menlo,monospace";b.style.fontSize="13px";});
    stage.appendChild(t.el);
    var b=belt(order,{sm:true});stage.appendChild(b.el);
    var fl=el("div",{cls:"fl"}),ct=el("span",{cls:"ct",text:"0 steps"});
    stage.appendChild(el("div",{cls:"stp"},el("div",{cls:"trk"},fl,el("div",{cls:"lim",style:{left:(LIMIT/40*100)+"%"}})),ct));
    var tag=el("div",{cls:"k-note",style:{padding:"4px 0 0"},text:"judge limit: "+LIMIT+" steps (black notch)"});stage.appendChild(tag);
    draw();
    function setSteps(n){fl.style.width=Math.min(100,n/40*100)+"%";fl.style.background=n>LIMIT?"#ff5c5c":"#5b8cff";ct.textContent=n+" steps";}
    async function run(){var steps=0;setSteps(0);b.cells.forEach(function(c){c.classList.remove("good","bad","done");});
      for(var i=0;i<order.length;i++){var n=order[i];b.at(i);cv.on(5);await wait(120);
        if(guard&&S.has(n-1)){b.cells[i].classList.add("done");continue;}
        var len=1;steps++;setSteps(steps);cv.on(6);await wait(70);
        while(S.has(n+len)){len++;steps++;setSteps(steps);cv.on(8);await wait(55);}
        b.cells[i].classList.add(guard?"good":"bad");}
      b.at(-1);cv.clear();return steps;}
    return {
      check:async function(){var s=await run();
        if(s<=LIMIT)return {ok:true};
        tag.innerHTML="<span class='tle'>Time Limit Exceeded</span>";
        return {ok:false,why:"Right answer (8), but "+s+" steps. Without the guard, 5 counts 5, 6, 7, 8, then 1 counts all 8 again, and so on. Only start counting when n − 1 is **not** in the set."};},
      retry:function(){setSteps(0);tag.textContent="judge limit: "+LIMIT+" steps (black notch)";b.cells.forEach(function(c){c.classList.remove("good","bad","done","cur");});},
      reset:function(){t.set([]);setSteps(0);tag.textContent="judge limit: "+LIMIT+" steps (black notch)";},
      reveal:async function(){t.set(["yes"]);await run();},
      solve:function(){t.set(["yes"]);},
      wrong:function(){t.set(["no"]);}};
  }});

/* ---------- 11. boss: type Longest Consecutive cold ---------- */
scenes.push(PYCODE.scene({id:"type128",phase:"boss",peek:false,
  say:"Final boss: Longest Consecutive Sequence from a blank page. No peeking, but failing tests show exactly what broke.",
  prompt:"Write `longestConsecutive(nums)` in O(n), then press **Check** to run 5 tests.",
  explain:"LeetCode 128, typed cold, with the guard that keeps it O(n). Last screen: match each problem to its move.",
  lc:"128 · Longest Consecutive Sequence",task:"Return the length of the longest run of consecutive integers in `nums`. The list is unsorted and may have repeats.",
  example:"<code>[100,4,200,1,3,2]</code> → <code>4</code> (1, 2, 3, 4)",
  fn:"longestConsecutive",starter:"def longestConsecutive(nums):\n    ",
  solution:"def longestConsecutive(nums):\n    s = set(nums)\n    best = 0\n    for n in s:\n        if n - 1 not in s:\n            length = 1\n            while n + length in s:\n                length += 1\n            best = max(best, length)\n    return best",
  wrongCode:"def longestConsecutive(nums):\n    s = set(nums)\n    best = 1\n    for n in s:\n        if n - 1 not in s:\n            length = 1\n            while n + length in s:\n                length += 1\n            best = max(best, length)\n    return best",
  tests:[{args:[[100,4,200,1,3,2]],want:4},{args:[[0,3,7,2,5,8,4,6,0,1]],want:9},{args:[[]],want:0},{args:[[1,2,0,1]],want:3},{args:[[9]],want:1}]}));

/* ---------- 12. recap ---------- */
scenes.push({id:"recap",phase:"recap",kind:"check",
  say:"Five problems, five tricks, all built on counting and sets.",
  prompt:"For each problem, tap the move that solves it.",
  explain:"Shelf = count, left × right, start only where n − 1 is missing, a set per row, column and box, and a length prefix. Next lesson: Two Pointers, if you haven't done it, then Sliding Window.",
  mount:function(stage,api){
    var probs=[["347 Top K Frequent","shelf"],["238 Product Except Self","lr"],["128 Longest Consecutive","start"],["36 Valid Sudoku","sets"],["271 Encode / Decode","len"]];
    var items=[{label:"shelf = count",value:"shelf"},{label:"left × right",value:"lr"},{label:"start if n − 1 missing",value:"start"},{label:"set per row/col/box",value:"sets"},{label:"length + #",value:"len"}];
    var rows=probs.map(function(p){var t=K.tiles({items:items,onChange:upd});stage.appendChild(el("div",{cls:"mrow","data-visual":"1"},el("span",{cls:"nm",text:p[0]}),t.el));return t;});
    function upd(){api.ready(rows.every(function(t){return t.picked().length===1;}));}
    var WHY={shelf:"puts each number on the shelf numbered by its count",lr:"multiplies a left product by a right product",start:"only counts up from the bottom of a run",sets:"remembers digits per row, column and box",len:"writes each word's length before it"};
    return {
      check:function(){for(var i=0;i<probs.length;i++){var g=rows[i].picked()[0];if(g!==probs[i][1]){rows[i].mark(function(v){return v===g?"bad":null;});
        return {ok:false,why:probs[i][0]+" needs the move that "+WHY[probs[i][1]]+". Yours "+WHY[g]+"."};}}
        rows.forEach(function(t,i){t.mark(function(v){return v===probs[i][1]?"good":null;});});return {ok:true};},
      retry:function(){rows.forEach(function(t){t.mark(function(){return null;});});},
      reset:function(){rows.forEach(function(t){t.set([]);t.mark(function(){return null;});});},
      reveal:async function(){for(var i=0;i<probs.length;i++){rows[i].set([probs[i][1]]);await wait(250);}},
      solve:function(){rows.forEach(function(t,i){t.set([probs[i][1]]);});},
      wrong:function(){rows.forEach(function(t,i){t.set([probs[i][1]]);});rows[1].set(["start"]);}};
  }});

window.LESSON={id:"nc-hash-b",title:"Arrays & Hashing B: Count, Bucket, Prefix",emoji:"🗄️",minutes:12,
  goal:"Rank by count with shelves, multiply left × right, and find runs with a set. Then type LeetCode 238 and 128 by hand.",
  review_next:["LC 347 Top K Frequent","LC 238 Product Except Self","LC 128 Longest Consecutive","LC 36 Valid Sudoku","LC 271 Encode and Decode Strings","Next: Two Pointers"],scenes:scenes};
})();
