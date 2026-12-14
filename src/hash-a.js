/* Lesson 1A: Arrays & Hashing, part A. Sets and maps ("the clipboard"). */
(function(){
var K=LAB.kit, el=K.el, svg=K.svg, wait=K.wait;
var scenes=[];

/* ---------- world: parcel belt + clipboard ---------- */
document.head.appendChild(el("style",{text:
".belt{display:flex;gap:8px;justify-content:center;flex-wrap:wrap;padding:6px 0 4px}"+
".parcel{position:relative;width:54px;height:54px;border-radius:9px;background:#d9a66b;border:2px solid #b07d45;box-shadow:0 3px 0 #9a6a35;display:flex;align-items:center;justify-content:center;font-weight:900;font-size:18px;color:#3b2408;transition:transform .2s,opacity .2s,box-shadow .2s}"+
".parcel:before{content:'';position:absolute;left:50%;top:-2px;bottom:-2px;width:8px;margin-left:-4px;background:rgba(255,240,200,.55)}"+
".parcel span{position:relative}"+
".parcel .ix{position:absolute;bottom:-19px;left:0;right:0;text-align:center;font:700 11px ui-monospace,Menlo,monospace;color:#7b8090}"+
"button.parcel{cursor:pointer;padding:0}"+
".parcel.cur{transform:translateY(-6px) scale(1.12);box-shadow:0 0 0 4px #ffd23f,0 6px 0 #9a6a35}"+
".parcel.done{opacity:.35}.parcel.sel{box-shadow:0 0 0 4px #5b8cff,0 3px 0 #9a6a35}"+
".parcel.good{background:#9ee6b8;border-color:#22b866;box-shadow:0 3px 0 #178a4b}.parcel.bad{background:#ffb3b3;border-color:#ff5c5c;box-shadow:0 3px 0 #c43c3c}"+
".clip{background:#fffbea;border:2px solid #eedc9a;border-radius:12px;padding:10px 12px;margin-top:14px}"+
".clip .hd{font:800 13px ui-monospace,Menlo,monospace;color:#6d5a12;margin-bottom:6px}"+
".clip .chips{display:flex;flex-wrap:wrap;gap:6px;min-height:30px}"+
".chip{background:#fff;border:2px solid #e2d28e;border-radius:8px;padding:3px 9px;font:800 14px ui-monospace,Menlo,monospace;color:#3b3200;animation:rise .25s ease}"+
".chip.hit{background:#ffd23f;border-color:#d4a90d}"+
".scan{display:flex;justify-content:center;margin:4px 0 0;font:800 13px ui-monospace,Menlo,monospace;color:#7b8090}"+
".acts{display:flex;gap:10px;justify-content:center;flex-wrap:wrap;margin-top:14px}"+
".drawers{display:grid;grid-template-columns:repeat(5,1fr);gap:8px;margin-top:12px}"+
".drawer{background:#eef1f8;border:2px solid #cfd5e6;border-radius:10px;min-height:96px;padding:6px 4px;display:flex;flex-direction:column;align-items:center;gap:4px;cursor:pointer}"+
".drawer b{font:900 15px ui-monospace,Menlo,monospace;color:#555b6e}"+
".drawer.good{border-color:#22b866;background:#e3f9ec}.drawer.bad{border-color:#ff5c5c;background:#ffecec}"+
".big{font:900 26px ui-monospace,Menlo,monospace;text-align:center;color:#23252b}"+
".tally{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:12px}"+
".trow{display:flex;align-items:center;justify-content:space-between;background:#fff;border:2px solid #dfe2ea;border-bottom-width:4px;border-radius:12px;padding:8px 14px;font:900 20px ui-monospace,Menlo,monospace;cursor:pointer;color:#23252b}"+
".trow .n{font-size:18px;color:#2a4fc4}.trow.zero .n{color:#14713d}.trow.bad{border-color:#ff5c5c}"+
".keys{display:grid;grid-template-columns:repeat(5,1fr);gap:6px;margin-top:10px}"+
".keys .k-tile{padding:10px 0;min-width:0}"+
".bins{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin-top:12px}"+
".bin{background:#eef1f8;border:2px solid #cfd5e6;border-radius:12px;min-height:110px;padding:8px 6px;display:flex;flex-direction:column;align-items:center;gap:5px;cursor:pointer}"+
".bin .lab{font:900 14px ui-monospace,Menlo,monospace;background:#23252b;color:#fff;border-radius:6px;padding:2px 8px}"+
".bin.bad{border-color:#ff5c5c;background:#ffecec}"+
".tbl{display:flex;gap:6px;justify-content:center;margin-top:10px;font:800 13px ui-monospace,Menlo,monospace}"+
".tbl div{background:#fff;border:2px solid #dfe2ea;border-radius:8px;padding:4px 9px;text-align:center}"+
".tbl div b{display:block;font-size:16px}"+
".mrow{display:flex;align-items:center;gap:8px;justify-content:space-between;flex-wrap:wrap;border-bottom:1px solid #e3e6ef;padding:8px 0}"+
".mrow .nm{font-weight:900;font-size:14.5px;min-width:130px}"+
".mrow .k-tiles{padding:0;gap:6px;justify-content:flex-start}.mrow .k-tile{padding:7px 9px;min-width:0;font-size:13px}"+
".trace{margin-top:10px;font:13px/1.5 ui-monospace,Menlo,monospace;background:#fff;border:2px solid #dfe2ea;border-radius:10px;padding:8px 12px;min-height:40px;white-space:pre-wrap}"
}));
function parcel(v,o){o=o||{};var p=el(o.button?"button":"div",{cls:"parcel",onclick:o.onclick||null},el("span",{text:String(v)}));
  if(o.ix!=null)p.appendChild(el("span",{cls:"ix",text:"i="+o.ix}));return p;}
function clip(head){var chips=el("div",{cls:"chips"});var w=el("div",{cls:"clip","data-visual":"1"},el("div",{cls:"hd",text:head}),chips);
  return {el:w,add:function(t){var c=el("span",{cls:"chip",text:t});chips.appendChild(c);return c;},clear:function(){chips.innerHTML="";},
    find:function(t){return [].filter.call(chips.children,function(c){return c.textContent===t;})[0];},
    flash:function(t){var c=this.find(t);if(c)c.classList.add("hit");}};}
function belt(items,o){o=o||{};var row=el("div",{cls:"belt","data-visual":"1"}),cells=items.map(function(v,i){var p=parcel(v,{ix:o.ix?i:null});row.appendChild(p);return p;});
  if(o.ix)row.style.paddingBottom="22px";
  return {el:row,cells:cells,at:function(i){cells.forEach(function(c,j){c.classList.toggle("cur",j===i);c.classList.toggle("done",j<i);});}};}

/* ---------- 1. hook: spot the duplicate by eye ---------- */
scenes.push({id:"hook",phase:"hook",kind:"auto",
  say:"First day at the parcel warehouse! The scanner glitched and printed one tracking number twice.",
  prompt:"Tap the **two parcels** that have the same number.",
  explain:"Easy when you can see all six at once: your eyes compared numbers until two matched. A computer has to do that comparing step by step, so let's count how much work that is.",
  mount:function(stage,api){
    var nums=[41,17,63,29,17,88],hit=[];
    var row=el("div",{cls:"belt","data-visual":"1"}),cells=nums.map(function(n,i){var p=parcel(n,{button:true,onclick:function(){tap(i);}});row.appendChild(p);return p;});
    stage.appendChild(row);stage.appendChild(el("div",{cls:"k-note",style:{paddingTop:"14px"},text:"6 parcels on the belt"}));
    api.hint(cells[0],"tap a parcel");
    function tap(i){if(hit.indexOf(i)>=0)return;
      if(nums[i]!==17){cells[i].classList.add("bad");setTimeout(function(){cells[i].classList.remove("bad");},600);api.miss(nums[i]+" only shows up once on this belt. Look for a number you can find twice.");return;}
      hit.push(i);cells[i].classList.add("good");api.beep("step");if(hit.length===2)api.done(true);}
    function init(){hit=[];cells.forEach(function(c){c.classList.remove("good","bad");});}
    async function auto(d){init();await wait(d);tap(1);await wait(d);tap(4);}
    return {reset:init,solve:function(){return auto(0);},reveal:function(){return auto(500);},wrong:function(){init();tap(0);}};
  }});

/* ---------- 2. brute force grows fast ---------- */
scenes.push({id:"pairs",phase:"explore",kind:"check",
  say:"A computer can't eyeball. The plain way is to compare every parcel with every other parcel, and that's called **brute force**.",
  prompt:"Tap **+ parcel** until there are 4 and watch the checks pile up. Then pick: how many checks for **5** parcels?",
  explain:"10. The 5th parcel gets compared with all 4 before it, so 6 + 4 = 10. That growth is O(n²): 1,000 parcels means about 500,000 checks.",
  more:"n parcels make n × (n − 1) / 2 pairs. For 1,000 parcels that's 499,500 comparisons. Double the parcels and the work roughly quadruples.",
  mount:function(stage,api){
    var vals=[12,40,7,33],n=2,pick=null;
    var S=svg("svg",{viewBox:"0 0 340 150",width:"100%",style:"display:block","data-visual":"1"});
    stage.appendChild(S);
    var tbl=el("div",{cls:"tbl"});
    var add=el("button",{cls:"k-btn",text:"+ parcel",onclick:function(){if(n<4){n++;draw();api.beep("step");}}});
    stage.appendChild(el("div",{cls:"k-row"},add));stage.appendChild(tbl);
    var t=K.tiles({items:[8,10,12,25].map(function(v){return {label:v+" checks",value:v};}),onChange:function(v){pick=v[0]||null;api.ready(!!pick);}});
    stage.appendChild(el("div",{cls:"k-note",text:"5 parcels → how many checks?"}));stage.appendChild(t.el);
    function pairs(k){return k*(k-1)/2;}
    function draw(){S.innerHTML="";var xs=[];for(var i=0;i<n;i++)xs.push(170+(i-(n-1)/2)*70);
      for(var a=0;a<n;a++)for(var b=a+1;b<n;b++){var mx=(xs[a]+xs[b])/2,h=18+(b-a)*22;
        S.appendChild(svg("path",{d:"M"+xs[a]+" 96 Q"+mx+" "+(96-h*2)+" "+xs[b]+" 96",fill:"none",stroke:"#5b8cff","stroke-width":2.5,"stroke-dasharray":"5 4"}));}
      xs.forEach(function(x,i){S.appendChild(svg("rect",{x:x-24,y:96,width:48,height:46,rx:8,fill:"#d9a66b",stroke:"#b07d45","stroke-width":2}));
        S.appendChild(svg("text",{x:x,y:126,"text-anchor":"middle","font-weight":900,"font-size":17,fill:"#3b2408",text:String(vals[i])}));});
      tbl.innerHTML="";[2,3,4,5].forEach(function(k){tbl.appendChild(el("div",{html:"n="+k+"<b>"+(k<=n?pairs(k):"?")+"</b>"}));});
      add.disabled=n>=4;add.textContent=n>=4?"4 parcels: 6 checks":"+ parcel ("+n+" now)";t.lock(n<4);}
    draw();api.hint(add,"add a parcel");
    function setTo4(){n=4;draw();}
    return {
      check:function(){return pick===10?{ok:true}:{ok:false,why:pick<10?pick+" is too few. The 5th parcel must be compared with all 4 parcels before it, so it's 6 + 4.":pick+" is too many. You only add checks for the new parcel versus the 4 already there: 6 + 4."};},
      retry:function(){},reset:function(){n=2;pick=null;t.set([]);draw();},
      reveal:async function(){setTo4();await wait(400);t.set([10]);},
      solve:function(){setTo4();t.set([10]);},wrong:function(){setTo4();t.set([8]);}};
  }});

/* ---------- 3. the clipboard (a set) ---------- */
scenes.push({id:"clip",phase:"explore",kind:"auto",
  say:"Better plan: keep a clipboard. At each parcel, look at the clipboard once, then write the number down.",
  prompt:"For the parcel at the scanner (yellow ring), tap **write it down** or **duplicate!**",
  explain:"One look per parcel and zero pair-checking. In Python that clipboard is a **set**: `seen = set()`, ask with `n in seen`, write with `seen.add(n)`. Next: why reading the clipboard is instant.",
  mount:function(stage,api){
    var nums=[14,8,23,5,23,9],k=0,stop=4;
    var b=belt(nums);stage.appendChild(b.el);stage.appendChild(el("div",{cls:"scan",text:"▲ scanner"}));
    var c=clip("seen = set()");stage.appendChild(c.el);
    var w=el("button",{cls:"k-btn",text:"✍️ Write it down",onclick:function(){move("write");}});
    var d=el("button",{cls:"k-btn alt",text:"🚨 Duplicate!",onclick:function(){move("dup");}});
    stage.appendChild(el("div",{cls:"acts"},w,d));api.hint(w,"pick one");
    function move(m){if(k>stop)return;var n=nums[k],on=!!c.find(String(n));
      if(m==="dup"&&!on)return api.miss(n+" isn't on the clipboard yet, so it can't be a repeat. Write it down.");
      if(m==="write"&&on){c.flash(String(n));return api.miss(n+" is already on the clipboard! Writing it twice means you just missed the duplicate.");}
      if(m==="dup"){c.flash(String(n));b.cells[k].classList.add("bad");k=stop+1;api.beep("good");api.done(true);return;}
      c.add(String(n));k++;b.at(k);api.beep("step");}
    function init(){k=0;c.clear();b.cells.forEach(function(x){x.classList.remove("bad");});b.at(0);}
    init();
    async function auto(dl){init();for(var i=0;i<4;i++){await wait(dl);move("write");}await wait(dl);move("dup");}
    return {reset:init,solve:function(){return auto(0);},reveal:function(){return auto(450);},wrong:function(){init();move("dup");}};
  }});

/* ---------- 4. why a set lookup is instant: hashing into drawers ---------- */
scenes.push({id:"drawers",phase:"explore",kind:"auto",
  say:"A set never reads its whole list. It files each number in a drawer picked by a rule, here **number % 5** (the remainder after dividing by 5).",
  prompt:"Tap the drawer each incoming number belongs in.",
  explain:"So to ask \"is 23 in the set?\", Python does 23 % 5 = 3 and opens only drawer 3. One drawer, not the whole list: that's why `in` on a set is O(1), while `in` on a list is O(n).",
  more:"Real Python uses `hash(x)` and a much bigger table, but the move is the same: compute where it lives, look only there. Two numbers can share a drawer (a collision), but drawers stay tiny, so it stays fast on average.",
  mount:function(stage,api){
    var start={0:[5],3:[8],4:[14]},inc=[23,40,17],k=0;
    var card=el("div",{cls:"big","data-visual":"1"});stage.appendChild(card);
    var row=el("div",{cls:"drawers"}),drs=[];
    for(var i=0;i<5;i++)(function(i){var d=el("div",{cls:"drawer",onclick:function(){tap(i);}},el("b",{text:"["+i+"]"}));drs.push(d);row.appendChild(d);})(i);
    stage.appendChild(row);api.hint(drs[2],"tap a drawer");
    function draw(){card.innerHTML=k<inc.length?"<span>"+inc[k]+" % 5 = ?</span>":"<span>all filed ✓</span>";}
    function tap(i){if(k>=inc.length)return;var n=inc[k],want=n%5;
      if(i!==want){drs[i].classList.add("bad");setTimeout(function(){drs[i].classList.remove("bad");},600);
        return api.miss(n+" % 5 is "+want+", because "+n+" = "+Math.floor(n/5)+" × 5 + "+want+". So it goes in drawer "+want+", not "+i+".");}
      drs[i].appendChild(el("span",{cls:"chip",text:String(n)}));drs[i].classList.add("good");setTimeout(function(){drs[i].classList.remove("good");},500);
      k++;draw();api.beep("step");if(k===inc.length)api.done(true);}
    function init(){k=0;drs.forEach(function(d,i){d.innerHTML="";d.appendChild(el("b",{text:"["+i+"]"}));(start[i]||[]).forEach(function(n){d.appendChild(el("span",{cls:"chip",text:String(n)}));});});draw();}
    init();
    async function auto(dl){init();for(var j=0;j<inc.length;j++){await wait(dl);tap(inc[j]%5);}}
    return {reset:init,solve:function(){return auto(0);},reveal:function(){return auto(600);},wrong:function(){init();tap(2);}};
  }});

/* ---------- 5. name it: the code, grown from the moves ---------- */
scenes.push({id:"code",phase:"name",kind:"check",
  say:"Name time. This is **LeetCode 217, Contains Duplicate**, and each move you made at the scanner is one line of code.",
  prompt:"Tap a **?** hole, then tap the code that fills it.",
  explain:"That's the hash set pattern: loop once, ask the set, add to the set. O(n) instead of O(n²). Next: what if you need to count things, not just remember them?",
  more:"`for n in nums` is the belt moving. `n in seen` is looking at the clipboard. `seen.add(n)` is writing it down. `return True` is shouting duplicate.",
  mount:function(stage,api){
    var want={a:"set()",b:"n in seen",c:"return True",d:"seen.add(n)"},fill={},cur="a";
    var cv=K.code(["def containsDuplicate(nums):","    seen = {{a}}","    for n in nums:","        if {{b}}:","            {{c}}","        {{d}}","    return False"],{onHole:function(name){cur=name;paint();}});
    stage.appendChild(cv.el);
    var opts=["set()","[]","n in seen","n in nums","return True","seen.add(n)","seen.append(n)"];
    var row=el("div",{cls:"k-tiles"});opts.forEach(function(o){var b=el("button",{cls:"k-tile",style:{fontFamily:"ui-monospace,Menlo,monospace",fontSize:"14px"},text:o,onclick:function(){put(o);}});row.appendChild(b);});
    stage.appendChild(row);
    function paint(){["a","b","c","d"].forEach(function(h){var x=cv.hole(h);x.textContent=fill[h]||"?";x.classList.toggle("full",!!fill[h]);x.classList.toggle("sel",h===cur);});
      api.ready(Object.keys(fill).length===4);}
    function put(o){if(!cur)return;fill[cur]=o;api.beep("tap");var nx=["a","b","c","d"].filter(function(h){return !fill[h];})[0];cur=nx||cur;paint();}
    paint();
    var WHY={a:{"[]":"A list works, but `in` on a list reads every item: slow again. A set opens one drawer."},
      b:{"n in nums":"`n in nums` is always true, since n came from nums! Ask the clipboard instead: `n in seen`."},
      c:{"seen.add(n)":"If n is already on the clipboard, you found the duplicate. Stop right there with `return True`."},
      d:{"seen.append(n)":"Sets use `.add()`. `.append()` is for lists and would crash here.","return True":"Returning here would stop at the very first parcel. After checking, write it down: `seen.add(n)`."}};
    return {
      check:function(){for(var h of ["a","b","c","d"])if(fill[h]!==want[h]){cv.hole(h).classList.add("sel");
        return {ok:false,why:(WHY[h]&&WHY[h][fill[h]])||("`"+fill[h]+"` doesn't fit line "+({a:2,b:4,c:5,d:6})[h]+". Think about which scanner move happens there.")};}
        return {ok:true};},
      retry:function(){},reset:function(){fill={};cur="a";paint();},
      reveal:async function(){fill={};for(var h of ["a","b","c","d"]){cur=h;await wait(350);fill[h]=want[h];paint();}},
      solve:function(){fill=Object.assign({},want);paint();},
      wrong:function(){fill={a:"[]",b:"n in seen",c:"return True",d:"seen.add(n)"};paint();}};
  }});

/* ---------- 6. practice: Valid Anagram, counts in a dict ---------- */
scenes.push({id:"anagram",phase:"practice",kind:"auto",
  say:"New job, **LeetCode 242 Valid Anagram**: are two words made of exactly the same letters? A set isn't enough, since \"aab\" and \"abb\" use the same letters in different amounts, so this clipboard keeps counts.",
  prompt:"Letters from word 1 add **+1**, letters from word 2 add **−1**. Tap the tally row for the letter at the scanner.",
  explain:"Every count ended at 0, so \"race\" and \"care\" are anagrams. That tally is a **dict**: `count[c] = count.get(c, 0) + 1`. Any count left nonzero means not an anagram.",
  more:"`Counter(s) == Counter(t)` from `collections` does the same thing in one line. Know the dict version first, since that's what interviewers ask you to explain.",
  mount:function(stage,api){
    var seq="race".split("").map(function(c){return {c:c,d:1};}).concat("care".split("").map(function(c){return {c:c,d:-1};})),k=0,cnt={};
    var info=el("div",{cls:"big","data-visual":"1"});stage.appendChild(info);
    var b=belt(seq.map(function(x){return x.c;}));stage.appendChild(b.el);
    var tl=el("div",{cls:"tally"}),rows={};
    ["a","c","e","r"].forEach(function(ch){var n=el("span",{cls:"n",text:"0"});rows[ch]={el:el("div",{cls:"trow",onclick:function(){tap(ch);}},el("span",{text:"'"+ch+"'"}),n),n:n};tl.appendChild(rows[ch].el);});
    stage.appendChild(el("div",{cls:"clip"},el("div",{cls:"hd",text:"count = {}  # letter → tally"}),tl));
    function draw(){b.at(k);info.textContent=k<seq.length?("word "+(seq[k].d>0?"1 \"race\": +1":"2 \"care\": −1")):"all letters tallied";
      Object.keys(rows).forEach(function(ch){var v=cnt[ch]||0;rows[ch].n.textContent=(v>0?"+":"")+v;rows[ch].el.classList.toggle("zero",k===seq.length&&v===0);});}
    function tap(ch){if(k>=seq.length)return;var x=seq[k];
      if(ch!==x.c){rows[ch].el.classList.add("bad");setTimeout(function(){rows[ch].el.classList.remove("bad");},600);return api.miss("That's the '"+ch+"' row. The letter at the scanner is '"+x.c+"'.");}
      cnt[ch]=(cnt[ch]||0)+x.d;k++;draw();api.beep("step");if(k===seq.length)api.done(true);}
    function init(){k=0;cnt={};draw();}
    init();
    async function auto(dl){init();for(var j=0;j<seq.length;j++){await wait(dl);tap(seq[j].c);}}
    return {reset:init,solve:function(){return auto(0);},reveal:function(){return auto(300);},wrong:function(){init();tap("a");}};
  }});

/* ---------- 7. practice: Two Sum, look up the partner ---------- */
scenes.push({id:"twosum",phase:"practice",kind:"auto",
  say:"**LeetCode 1, Two Sum.** The truck must carry exactly 9 kg using two parcels, and the clipboard now stores weight → index.",
  prompt:"For the parcel at the scanner, tap the **partner weight** it needs to make 9. If that partner is on the clipboard, you're done.",
  explain:"4 + 5 = 9, at indices 0 and 3. The move is `need = target - n`, then `if need in seen`. The dict keeps the index because Two Sum asks for positions, not weights.",
  more:"Brute force tries every pair: O(n²). The dict turns it into one pass: O(n). This is the most asked interview question there is.",
  mount:function(stage,api){
    var nums=[4,2,8,5],T=9,k=0,fin=false;
    var info=el("div",{cls:"big","data-visual":"1"});stage.appendChild(info);
    var b=belt(nums,{ix:true});stage.appendChild(b.el);
    var c=clip("seen = {}  # weight → index");stage.appendChild(c.el);
    var pad=el("div",{cls:"keys"}),keys=[];
    for(var i=0;i<=9;i++)(function(i){var kb=el("button",{cls:"k-tile",text:String(i),onclick:function(){tap(i);}});keys.push(kb);pad.appendChild(kb);})(i);
    stage.appendChild(el("div",{cls:"k-note",style:{padding:"12px 0 0"},text:"partner needed:"}));stage.appendChild(pad);
    function draw(){b.at(k);info.textContent=fin?"ship it! [0, 3]":"need = 9 − "+nums[k]+" = ?";}
    async function tap(v){if(fin||k>=nums.length)return;var n=nums[k],need=T-n;
      if(v!==need)return api.miss("The truck needs 9 kg total. With a "+n+" kg parcel, the partner is 9 − "+n+" = "+need+", not "+v+".");
      var hit=c.find(need+" → "+nums.indexOf(need));
      if(hit&&nums.indexOf(need)<k){c.flash(hit.textContent);fin=true;b.cells[nums.indexOf(need)].classList.add("good");b.cells[k].classList.add("good");draw();api.beep("good");api.done(true);return;}
      c.add(n+" → "+k);k++;draw();api.beep("step");}
    function init(){k=0;fin=false;c.clear();b.cells.forEach(function(x){x.classList.remove("good");});draw();}
    init();
    async function auto(dl){init();for(var j=0;j<4;j++){await wait(dl);await tap(T-nums[j]);}}
    return {reset:init,solve:function(){return auto(0);},reveal:function(){return auto(550);},wrong:function(){init();tap(4);}};
  }});

/* ---------- 8. practice: Group Anagrams, sorted letters as the key ---------- */
scenes.push({id:"groups",phase:"practice",kind:"auto",
  say:"**LeetCode 49, Group Anagrams:** put words made of the same letters together. The trick is to sort a word's letters to get its label, so \"eat\" becomes \"aet\".",
  prompt:"Tap the bin for the word at the scanner. Each bin's label is a word's letters **sorted**.",
  explain:"The dict maps label → list of words: `groups[''.join(sorted(w))].append(w)`. Same clipboard idea, the key is just smarter. Now you'll type one for real.",
  more:"Use `defaultdict(list)` from `collections` so a brand new label starts as an empty list automatically. Without it you'd need `groups.setdefault(key, []).append(w)`.",
  mount:function(stage,api){
    var words=["eat","tea","tan","ate","nat","bat"],labs=["aet","ant","abt"],k=0;
    var info=el("div",{cls:"big","data-visual":"1"});stage.appendChild(info);
    var b=belt(words);b.cells.forEach(function(c){c.style.width="62px";c.style.fontSize="16px";});stage.appendChild(b.el);
    var bins=el("div",{cls:"bins"}),B={};
    labs.forEach(function(l){var box=el("div",{cls:"bin",onclick:function(){tap(l);}},el("span",{cls:"lab",text:"'"+l+"'"}));B[l]=box;bins.appendChild(box);});
    stage.appendChild(el("div",{cls:"clip"},el("div",{cls:"hd",text:"groups = defaultdict(list)"}),bins));
    function key(w){return w.split("").sort().join("");}
    function draw(){b.at(k);info.textContent=k<words.length?"\""+words[k]+"\" → sorted → ?":"all grouped ✓";}
    function tap(l){if(k>=words.length)return;var w=words[k],kk=key(w);
      if(l!==kk){B[l].classList.add("bad");setTimeout(function(){B[l].classList.remove("bad");},600);return api.miss("\""+w+"\" sorted is "+kk.split("").join("-")+", so it belongs in the '"+kk+"' bin.");}
      B[l].appendChild(el("span",{cls:"chip",text:w}));k++;draw();api.beep("step");if(k===words.length)api.done(true);}
    function init(){k=0;labs.forEach(function(l){B[l].innerHTML="";B[l].appendChild(el("span",{cls:"lab",text:"'"+l+"'"}));});draw();}
    init();
    async function auto(dl){init();for(var j=0;j<words.length;j++){await wait(dl);tap(key(words[j]));}}
    return {reset:init,solve:function(){return auto(0);},reveal:function(){return auto(400);},wrong:function(){init();tap("ant");}};
  }});

/* ---------- 9. make: type Contains Duplicate by hand ---------- */
scenes.push(PYCODE.scene({id:"type217",phase:"make",
  say:"No more tapping. HackerRank and real interviews make you type it, so let's do exactly that.",
  prompt:"Write `containsDuplicate(nums)` in Python, then press **Check** to run it on 4 tests.",
  explain:"You just wrote, from memory, the exact solution LeetCode 217 accepts. Now the boss: Two Sum, and it has a trap.",
  lc:"217 · Contains Duplicate",task:"Return `True` if any value appears at least twice in `nums`, else `False`.",
  example:"<code>[1,2,3,1]</code> → <code>True</code> &nbsp; <code>[1,2,3,4]</code> → <code>False</code>",
  fn:"containsDuplicate",starter:"def containsDuplicate(nums):\n    ",
  solution:"def containsDuplicate(nums):\n    seen = set()\n    for n in nums:\n        if n in seen:\n            return True\n        seen.add(n)\n    return False",
  alt:["def containsDuplicate(nums):\n    return len(set(nums)) != len(nums)"],
  wrongCode:"def containsDuplicate(nums):\n    seen = set()\n    for n in nums:\n        if n in seen:\n            return True\n    return False",
  tests:[{args:[[1,2,3,1]],want:true},{args:[[1,2,3,4]],want:false},{args:[[1,1,1,3,3,4,3,2,4,2]],want:true},{args:[[]],want:false}]}));

/* ---------- 10. boss: the order trap in Two Sum ---------- */
scenes.push({id:"order",phase:"boss",kind:"check",
  say:"Boss time. Here's Two Sum with its two loop lines in some order, and one order hides a nasty bug.",
  prompt:"Tap **⇅ Swap** if the order is wrong, then **Check** to run it on `[3, 2, 4]` with target 6.",
  explain:"Check first, then write. If you write first, the 3 finds itself and you return [0, 0], one parcel used twice. The right answer is [1, 2]: 2 + 4 = 6.",
  more:"This is the classic Two Sum bug. Any time a value could pair with itself (target 6, value 3), adding before checking breaks it. Checking first guarantees the partner came from an earlier index.",
  mount:function(stage,api){
    var A=["        if need in seen:","            return [seen[need], i]"],Bl=["        seen[n] = i"],order=["B","A"];
    var box=el("div",{"data-visual":"1"});stage.appendChild(box);
    var sw=el("button",{cls:"k-btn alt",text:"⇅ Swap the two lines",onclick:function(){order.reverse();draw();api.beep("tap");}});
    stage.appendChild(el("div",{cls:"k-row"},sw));
    var tr=el("div",{cls:"trace",text:"trace shows up here when you press Check"});stage.appendChild(tr);
    var cv;
    function draw(){box.innerHTML="";cv=K.code(["def twoSum(nums, target):","    seen = {}","    for i, n in enumerate(nums):","        need = target - n"].concat(order[0]==="A"?A.concat(Bl):Bl.concat(A)));box.appendChild(cv.el);}
    draw();api.ready(true);
    async function runTrace(){var nums=[3,2,4],T=6,seen={},lines=[];tr.textContent="";
      for(var i=0;i<nums.length;i++){var n=nums[i],need=T-n;
        for(var x of order){cv.on(x===order[0]?5:(order[0]==="A"?7:6));await wait(380);
          if(x==="A"){if(need in seen){lines.push("i="+i+" n="+n+" need="+need+" → found at "+seen[need]+" → return ["+seen[need]+", "+i+"]");tr.textContent=lines.join("\n");return [seen[need],i];}}
          else seen[n]=i;}
        lines.push("i="+i+" n="+n+" need="+need+" → seen="+JSON.stringify(seen).replace(/"/g,""));tr.textContent=lines.join("\n");}
      return null;}
    return {
      check:async function(){var r=await runTrace();cv.clear();var ok=r&&r[0]===1&&r[1]===2;
        return ok?{ok:true}:{ok:false,why:"It returned [0, 0]: the 3 got written down first, then found itself as its own partner. Check the clipboard **before** you write."};},
      retry:function(){tr.textContent="trace shows up here when you press Check";},
      reset:function(){order=["B","A"];draw();tr.textContent="trace shows up here when you press Check";api.ready(true);},
      reveal:async function(){order=["A","B"];draw();await runTrace();},
      solve:function(){order=["A","B"];draw();api.ready(true);},
      wrong:function(){order=["B","A"];draw();api.ready(true);}};
  }});

/* ---------- 11. boss: type Two Sum from a blank page ---------- */
scenes.push(PYCODE.scene({id:"type1",phase:"boss",peek:false,
  say:"Final boss: Two Sum from a blank page. No peeking this time, but the tests will show you exactly what broke.",
  prompt:"Write `twoSum(nums, target)` that returns the two **indices**. Press **Check** to run 4 tests.",
  explain:"That's LeetCode 1, typed by you, bug-free. Last screen: lock in what goes on the clipboard for each problem.",
  lc:"1 · Two Sum",task:"Return the indices of the two numbers in `nums` that add up to `target`. Exactly one answer exists.",
  example:"<code>nums=[2,7,11,15], target=9</code> → <code>[0,1]</code>",
  fn:"twoSum",starter:"def twoSum(nums, target):\n    ",
  solution:"def twoSum(nums, target):\n    seen = {}\n    for i, n in enumerate(nums):\n        need = target - n\n        if need in seen:\n            return [seen[need], i]\n        seen[n] = i",
  wrongCode:"def twoSum(nums, target):\n    seen = {}\n    for i, n in enumerate(nums):\n        seen[n] = i\n        need = target - n\n        if need in seen:\n            return [seen[need], i]",
  cmp:function(g,w){return Array.isArray(g)&&g.length===2&&JSON.stringify(g.slice().sort(function(a,b){return a-b;}))===JSON.stringify(w);},
  tests:[{args:[[2,7,11,15],9],want:[0,1]},{args:[[3,2,4],6],want:[1,2]},{args:[[3,3],6],want:[0,1]},{args:[[4,2,8,5],9],want:[0,3]}]}));

/* ---------- 12. recap: what goes on the clipboard ---------- */
scenes.push({id:"recap",phase:"recap",kind:"check",
  say:"Four problems, one idea: a clipboard you can check instantly. The only thing that changes is what you write on it.",
  prompt:"For each problem, tap what goes on the clipboard.",
  explain:"Set to remember, counts to compare, value → index to find partners, label → list to group. Next lesson: Arrays & Hashing B, counting tricks and prefix products.",
  mount:function(stage,api){
    var probs=[["217 Contains Duplicate","set"],["242 Valid Anagram","count"],["1 Two Sum","index"],["49 Group Anagrams","list"]];
    var items=[{label:"set of seen",value:"set"},{label:"letter → count",value:"count"},{label:"value → index",value:"index"},{label:"label → list",value:"list"}];
    var rows=probs.map(function(p){var t=K.tiles({items:items,onChange:upd});stage.appendChild(el("div",{cls:"mrow","data-visual":"1"},el("span",{cls:"nm",text:p[0]}),t.el));return t;});
    function upd(){api.ready(rows.every(function(t){return t.picked().length===1;}));}
    var WHY={"set":"only remembers whether you've seen something","count":"counts how many of each","index":"remembers where each value was","list":"collects several things under one label"};
    return {
      check:function(){for(var i=0;i<4;i++){var g=rows[i].picked()[0];if(g!==probs[i][1]){rows[i].mark(function(v){return v===g?"bad":null;});
        return {ok:false,why:probs[i][0]+" needs the clipboard that "+WHY[probs[i][1]]+". Yours "+WHY[g]+"."};}}
        rows.forEach(function(t,i){t.mark(function(v){return v===probs[i][1]?"good":null;});});return {ok:true};},
      retry:function(){rows.forEach(function(t){t.mark(function(){return null;});});},
      reset:function(){rows.forEach(function(t){t.set([]);t.mark(function(){return null;});});},
      reveal:async function(){for(var i=0;i<4;i++){rows[i].set([probs[i][1]]);await wait(250);}},
      solve:function(){rows.forEach(function(t,i){t.set([probs[i][1]]);});},
      wrong:function(){rows.forEach(function(t,i){t.set([probs[i][1]]);});rows[2].set(["set"]);}};
  }});

window.LESSON={id:"nc-hash-a",title:"Arrays & Hashing A: The Clipboard",emoji:"📦",minutes:12,
  goal:"Find duplicates, anagrams and pairs in **one pass** with sets and dicts, then type LeetCode 217 and 1 by hand.",
  review_next:["LC 217 Contains Duplicate","LC 242 Valid Anagram","LC 1 Two Sum","LC 49 Group Anagrams","Next: Arrays & Hashing B"],scenes:scenes};
})();
