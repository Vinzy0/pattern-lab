/* @uses tree-kit.js */
/* Lesson 13B: 1-D DP on strings and sequences. World: a word-chopping knife over a string. */
(function(){
var K=LAB.kit, el=K.el, svg=K.svg, wait=K.wait, T=TREE;
var scenes=[];
document.head.appendChild(el("style",{text:
".db-s{display:flex;justify-content:center;align-items:flex-end;flex-wrap:wrap;margin:8px 0;row-gap:8px}"+
".db-l{width:24px;height:34px;border-radius:7px;background:#fff;border:2px solid #dfe2ea;font:900 15px ui-monospace,Menlo,monospace;display:flex;align-items:center;justify-content:center;color:#23252b}"+
".db-l.p{background:#e2f7ea;border-color:#22b866}.db-l.q{background:#ffe1e1;border-color:#ff5c5c}.db-l.h{background:#fff3c4;border-color:#ffb800}"+
".db-g{width:12px;height:38px;border:0;background:none;padding:0;display:flex;align-items:center;justify-content:center;cursor:pointer}"+
".db-g span{width:3px;height:26px;border-radius:2px;background:#e4e7ef}.db-g.on span{background:#ff5c5c;width:4px;height:38px}.db-g.c span{background:#ffb800;width:5px}"+
".db-row{display:flex;gap:4px;justify-content:center;flex-wrap:wrap;margin:6px 0}"+
".db-c{display:flex;flex-direction:column;align-items:center;gap:2px;font:800 10.5px ui-monospace,Menlo,monospace;color:#9aa0b2}"+
".db-c b{min-width:32px;height:32px;padding:0 3px;border-radius:8px;background:#fff;border:2px solid #dfe2ea;font:900 13px ui-monospace,Menlo,monospace;color:#23252b;display:flex;align-items:center;justify-content:center;cursor:pointer}"+
".db-c b.t{background:#e2f7ea;border-color:#22b866;color:#178a4b}.db-c b.f{background:#f2f3f7;color:#9aa0b2}.db-c b.n{background:#fff3c4;border-color:#ffb800}.db-c b.s{background:#e8efff;border-color:#5b8cff}"+
".db-log{font:700 13px/1.5 ui-monospace,Menlo,monospace;background:#fff;border:2px solid #dfe2ea;border-radius:10px;padding:6px 10px;min-height:44px;margin-top:8px;white-space:pre-wrap}"+
".db-sum{display:grid;grid-template-columns:repeat(6,40px);gap:5px;justify-content:center;margin:8px 0}"+
".db-sum button{height:38px;border-radius:9px;border:2px solid #dfe2ea;background:#fff;font:900 14px ui-monospace,Menlo,monospace;color:#9aa0b2}"+
".db-sum button.on{background:#e8efff;border-color:#5b8cff;color:#23252b}.db-sum button.new{background:#e2f7ea;border-color:#22b866;color:#178a4b}.db-sum button.goal{outline:3px dashed #ffb800;outline-offset:1px}"}));
function cells(arr,o){o=o||{};var w=el("div",{cls:"db-row","data-visual":"dp"});arr.forEach(function(c,i){var b=el("b",{cls:c.cls||"",text:c.v==null?"":String(c.v),onclick:function(){if(o.tap)o.tap(i);}});
  w.appendChild(el("div",{cls:"db-c"},el("span",{text:c.top!=null?String(c.top):String(i)}),b,c.sub!=null?el("span",{text:String(c.sub)}):null));});return w;}

/* ---------- 1. hook: cut the string ---------- */
scenes.push({id:"hook",phase:"hook",kind:"auto",
  say:"Welcome to the word chopper! The dictionary has just two words: apple and pen. A string can be served only if every piece is a dictionary word.",
  prompt:"Tap the gaps to place cuts in `applepenapple`, then tap **serve**. Tap a cut again to remove it.",
  explain:"apple | pen | apple. Words can be reused, and you found the cuts by checking pieces from the left. That's LeetCode 139, Word Break.",
  more:"Trying every set of cuts is 2ⁿ ways. DP checks each prefix once instead.",
  mount:function(stage,api){
    var S="applepenapple",D=["apple","pen"],cut,done,wrap=el("div",{cls:"db-s","data-visual":"string"}),nt=T.note();
    var bS=el("button",{cls:"k-btn ok",text:"serve",onclick:function(){serve();}});
    stage.appendChild(wrap);stage.appendChild(nt);stage.appendChild(el("div",{cls:"tk-acts"},bS));
    function pieces(){var ps=[],st=0;for(var i=1;i<=S.length;i++)if(i===S.length||cut[i]){ps.push([st,i]);st=i;}return ps;}
    function draw(){wrap.innerHTML="";var ps=pieces(),cls={};ps.forEach(function(p){var ok=D.indexOf(S.slice(p[0],p[1]))>=0;for(var k=p[0];k<p[1];k++)cls[k]=ok?"p":"";});
      for(var i=0;i<S.length;i++){if(i)(function(i){wrap.appendChild(el("button",{cls:"db-g"+(cut[i]?" on":""),onclick:function(){tog(i);}},el("span")));})(i);wrap.appendChild(el("div",{cls:"db-l "+(cls[i]||""),text:S[i]}));}
      nt.textContent=ps.map(function(p){return S.slice(p[0],p[1]);}).join(" | ");bS.disabled=done;}
    function init(){cut={};done=false;draw();}
    init();
    function tog(i){if(done)return;cut[i]=!cut[i];K.beep("tap");draw();}
    function serve(){if(done)return;var bad=pieces().map(function(p){return S.slice(p[0],p[1]);}).filter(function(w){return D.indexOf(w)<0;})[0];
      if(bad){api.miss("\""+bad+"\" isn't in the dictionary. Every piece must be apple or pen.");return;}done=true;K.beep("step");draw();api.done(true);}
    async function auto(d){init();var C=[5,8];for(var i=0;i<C.length;i++){await wait(d);tog(C[i]);}await wait(d);serve();}
    return {reset:init,solve:function(){return auto(0);},reveal:function(){return auto(450);},wrong:function(){init();tog(6);serve();}};
  }});

/* ---------- 2. explore: fill dp over prefixes ---------- */
scenes.push({id:"prefix",phase:"explore",kind:"auto",
  say:"Now `leetcode` with words leet and code. `dp[i]` says whether the first i letters can be cut into words. `dp[0]` is True: nothing is trivially fine.",
  prompt:"For each i, tap ✓ if some word ends exactly at i **and** starts at a True cell, otherwise ✗.",
  explain:"dp[8] is True: leet ends at 4 on a True start, and code ends at 8 on dp[4]. Each cell checks every word, so it's O(n × words × word length).",
  more:"Checking `s[j:i] in words` for every j < i works too. Looping over the words is faster when the dictionary is small.",
  mount:function(stage,api){
    var S="leetcode",D=["leet","code"],dp,i,wrap=el("div",{cls:"db-s"}),box=el("div"),nt=T.note(),acts=el("div",{cls:"tk-acts"});
    acts.appendChild(el("button",{cls:"k-btn ok",text:"✓ True",onclick:function(){act(true);}}));acts.appendChild(el("button",{cls:"k-btn dim",text:"✗ False",onclick:function(){act(false);}}));
    stage.appendChild(wrap);stage.appendChild(box);stage.appendChild(nt);stage.appendChild(acts);
    function truth(k){return D.some(function(w){var j=k-w.length;return j>=0&&dp[j]===true&&S.slice(j,k)===w;});}
    function draw(){wrap.innerHTML="";for(var k=0;k<S.length;k++)wrap.appendChild(el("div",{cls:"db-l"+(k<i?" h":""),text:S[k]}));
      box.innerHTML="";box.appendChild(cells(dp.map(function(v,k){return {v:v==null?"":v?"T":"F",cls:k===i?"n":v===true?"t":v===false?"f":""};})));
      nt.textContent=i>S.length?"dp[8] = "+(dp[8]?"True":"False"):"dp["+i+"]: first "+i+" letters \""+S.slice(0,i)+"\"";}
    function init(){dp=[true,null,null,null,null,null,null,null,null];i=1;draw();}
    init();
    function act(v){if(i>S.length)return;var t=truth(i);
      if(v!==t){var w=D.filter(function(w){return S.slice(i-w.length,i)===w;})[0];
        api.miss(t?"\""+w+"\" ends exactly here and starts at dp["+(i-w.length)+"], which is True.":w?"\""+w+"\" ends here, but it starts at dp["+(i-w.length)+"], which is False.":"No word ends at letter "+i+".");return;}
      dp[i]=t;i++;K.beep("step");draw();if(i>S.length)api.done(true);}
    async function auto(d){init();while(i<=S.length){await wait(d);act(truth(i));}}
    return {reset:init,solve:function(){return auto(0);},reveal:function(){return auto(300);},wrong:function(){init();act(true);}};
  }});

/* ---------- 3. name: holes in wordBreak ---------- */
scenes.push({id:"code",phase:"name",kind:"check",
  say:"Here's that table as code for LeetCode 139.",
  prompt:"Fill each **?**, then **Check** on `leetcode`, which should be True, and `leetcod`, which shouldn't.",
  explain:"Skip unless `dp[j]` is True, compare the slice `s[j:i]` with the word, and return the last cell, `dp[-1]`.",
  more:"`dp` has one more cell than `s` has letters: cell i sits in the gap after letter i − 1.",
  mount:function(stage,api){
    var HO=["a","b","c"],fill={a:null,b:null,c:null},cur="a",out=el("div",{cls:"db-log",text:"want True, False"});
    var BL=["dp[j]","dp[i]","j:i","0:i","dp[-1]","True"].map(function(x){return {label:x,value:x};});
    var cv=K.code(["def wordBreak(s, words):","    dp = [True] + [False] * len(s)","    for i in range(1, len(s) + 1):","        for w in words:","            j = i - len(w)","            if j < 0 or not {{a}}:","                continue","            if s[{{b}}] == w:","                dp[i] = True","    return {{c}}"],{onHole:function(h){cur=h;paint();}});
    cv.el.style.fontSize="12.5px";
    var tl=K.tiles({items:BL,onChange:function(x){if(!x.length)return;fill[cur]=x[0];var nx=HO.filter(function(h){return !fill[h];})[0];if(nx)cur=nx;tl.set([]);paint();K.beep("tap");}});
    stage.appendChild(cv.el);stage.appendChild(tl.el);stage.appendChild(out);
    function paint(){HO.forEach(function(h){var e=cv.hole(h);e.textContent=fill[h]||"?";e.className="k-hole"+(fill[h]?" full":"")+(cur===h?" sel":"");});api.ready(!!(fill.a&&fill.b&&fill.c));}
    paint();
    var OK={a:["dp[j]","dp[i]"],b:["j:i","0:i"],c:["dp[-1]","True"]};
    function run(s){var W=["leet","code"],dp=[true];for(var k=0;k<s.length;k++)dp.push(false);
      for(var i=1;i<=s.length;i++)W.forEach(function(w){var j=i-w.length;if(j<0||!(fill.a==="dp[j]"?dp[j]:dp[i]))return;if((fill.b==="j:i"?s.slice(j,i):s.slice(0,i))===w)dp[i]=true;});
      return fill.c==="True"?true:dp[s.length];}
    async function check(){await wait(LAB.fast?0:250);
      if(HO.some(function(h){return OK[h].indexOf(fill[h])<0;})){out.textContent="💥 SyntaxError: a piece doesn't fit its slot";return {ok:false,why:"The `if` reads a dp cell, the brackets take a slice, and the return gives a value."};}
      var r1=run("leetcode"),r2=run("leetcod"),g=(r1?"True":"False")+", "+(r2?"True":"False");out.textContent="leetcode → "+(r1?"True":"False")+"\nleetcod  → "+(r2?"True":"False")+"\nwant True, False";
      if(g==="True, False")return {ok:true};
      if(fill.a!=="dp[j]")return {ok:false,why:"`dp[i]` is the cell you're trying to fill, so it's always False here. The word must start where a cut already works: `dp[j]`."};
      if(fill.b!=="j:i")return {ok:false,why:"`s[0:i]` is the whole prefix, so only one-word prefixes match. Compare just the last piece: `s[j:i]`."};
      return {ok:false,why:"Returning `True` says yes to everything, even `leetcod`. Return the last cell: `dp[-1]`."};}
    return {check:check,retry:function(){paint();},reset:function(){fill={a:null,b:null,c:null};cur="a";out.textContent="want True, False";paint();},
      solve:function(){fill={a:"dp[j]",b:"j:i",c:"dp[-1]"};paint();},wrong:function(){fill={a:"dp[j]",b:"0:i",c:"dp[-1]"};paint();},
      reveal:async function(){fill={a:"dp[j]",b:"j:i",c:"dp[-1]"};paint();await check();}};
  }});

/* ---------- 4. practice: LIS (300) ---------- */
scenes.push({id:"lis",phase:"practice",kind:"auto",
  say:"LeetCode 300, Longest Increasing Subsequence: pick numbers left to right, each bigger than the last, skipping any you like. `dp[i]` is the longest run that ends at number i.",
  prompt:"For each number, tap the earlier **smaller** number with the biggest dp to extend, or **start fresh** if none is smaller.",
  explain:"The longest is 4, like 2, 3, 7, 18. Each cell is `1 + max(dp[j])` over smaller earlier numbers, so it's O(n²).",
  more:"A clever O(n log n) version keeps the smallest possible tail for each length and binary searches into it.",
  mount:function(stage,api){
    var N=[10,9,2,5,3,7,101,18],dp,i,box=el("div"),nt=T.note(),acts=el("div",{cls:"tk-acts"});
    acts.appendChild(el("button",{cls:"k-btn dim",text:"start fresh: 1",onclick:function(){tap(-1);}}));
    stage.appendChild(box);stage.appendChild(nt);stage.appendChild(acts);
    function best(){var b=-1;for(var j=0;j<i;j++)if(N[j]<N[i]&&(b<0||dp[j]>dp[b]))b=j;return b;}
    function draw(){box.innerHTML="";box.appendChild(cells(N.map(function(v,k){return {v:v,top:k,sub:dp[k]!=null?"dp "+dp[k]:"",cls:k===i?"n":k<i&&N[k]<N[i]?"s":k<i?"f":""};}),{tap:tap}));
      nt.textContent=i>=N.length?"longest: "+Math.max.apply(null,dp):"number "+N[i]+": extend which run?";}
    function init(){dp=[1];i=1;draw();}
    init();
    function tap(k){if(i>=N.length)return;var b=best();
      if(k>=i){api.miss("Only numbers to the left can come before "+N[i]+".");return;}
      if(k>=0&&N[k]>=N[i]){api.miss(N[k]+" isn't smaller than "+N[i]+", so "+N[i]+" can't follow it.");return;}
      if(k<0&&b>=0){api.miss(N[b]+" is smaller and has a run of "+dp[b]+". Extend it.");return;}
      if(k>=0&&dp[k]<dp[b]){api.miss(N[b]+" has a longer run ("+dp[b]+") than "+N[k]+" ("+dp[k]+").");return;}
      dp[i]=k<0?1:dp[k]+1;i++;K.beep("step");draw();if(i>=N.length)api.done(true);}
    async function auto(d){init();while(i<N.length){await wait(d);tap(best());}}
    return {reset:init,solve:function(){return auto(0);},reveal:function(){return auto(380);},wrong:function(){init();tap(0);}};
  }});

/* ---------- 5. practice: max product (152) ---------- */
scenes.push({id:"product",phase:"practice",kind:"check",
  say:"LeetCode 152, Maximum Product Subarray: pick a run of neighbors with the biggest product. Negatives flip signs, so the smallest product so far can suddenly become the biggest.",
  prompt:"What's the biggest product of a run in `[-2, 3, -4]`? Pick one, then **Check**.",
  explain:"24: the whole array, since −2 × 3 × −4 flips back to positive. Track both the biggest **and** the smallest product ending here, because a negative swaps their roles.",
  more:"At each number x: the new max is the max of x, x × old max, and x × old min. The new min is the same with min.",
  mount:function(stage,api){
    var N=[-2,3,-4],pick=null,box=el("div");stage.appendChild(box);
    function draw(show){box.innerHTML="";var hi=[],lo=[],a=1,b=1;N.forEach(function(x,k){var c=[x,x*a,x*b];a=k?Math.max.apply(null,c):x;b=k?Math.min.apply(null,c):x;hi.push(a);lo.push(b);});
      box.appendChild(cells(N.map(function(v,k){return {v:v,top:"#"+k,sub:show?"max "+hi[k]+" / min "+lo[k]:"",cls:show?"s":""};})));}
    draw(false);
    var tl=K.tiles({items:[{label:"3",value:3},{label:"12",value:12},{label:"24",value:24}],onChange:function(x){pick=x.length?x[0]:null;api.ready(pick!=null);}});stage.appendChild(tl.el);
    return {check:function(){draw(true);if(pick===24){tl.mark(function(v){return v===24?"good":null;});return {ok:true};}
        tl.mark(function(v){return v===pick?"bad":null;});return {ok:false,why:pick===3?"Two negatives make a positive: −2 × 3 × −4 = 24.":"3 × −4 is −12. Include the −2 too and it flips to 24."};},
      retry:function(){draw(false);tl.mark(function(){return null;});},reset:function(){draw(false);tl.set([]);tl.mark(function(){return null;});},
      solve:function(){tl.set([24]);},wrong:function(){tl.set([3]);},reveal:async function(){tl.set([24]);draw(true);}};
  }});

/* ---------- 6. practice: partition equal subset sum (416) ---------- */
scenes.push({id:"partition",phase:"practice",kind:"auto",
  say:"LeetCode 416: can `[1, 5, 11, 5]` split into two piles with equal sums? The total is 22, so one pile must hit exactly 11. Keep a set of every sum you can reach.",
  prompt:"For each number, tap every **new** sum it makes by adding to sums you already have, then **next number**.",
  explain:"11 became reachable, so the answer is True: 11 in one pile, 1 + 5 + 5 in the other. Each number updates the set once, so it's O(n × target).",
  more:"Build the new sums from a copy of the set, or a number could get added twice in the same round.",
  mount:function(stage,api){
    var N=[1,5,11,5],G=11,have,add,k,fin,grid=el("div",{cls:"db-sum","data-visual":"sums"}),nt=T.note(),btns=[];
    for(var s=0;s<=G;s++)(function(s){var b=el("button",{text:String(s),onclick:function(){tap(s);}});btns.push(b);grid.appendChild(b);})(s);
    var bN=el("button",{cls:"k-btn ok",text:"next number",onclick:function(){next();}});
    stage.appendChild(grid);stage.appendChild(nt);stage.appendChild(el("div",{cls:"tk-acts"},bN));
    function due(){var x=N[k],out=[];Object.keys(have).forEach(function(s){var t=+s+x;if(t<=G&&!have[t]&&out.indexOf(t)<0)out.push(t);});return out;}
    function draw(){btns.forEach(function(b,s){b.className=(have[s]?"on":add[s]?"new":"")+(s===G?" goal":"");});
      nt.textContent=fin?"11 is reachable: True":"number "+N[k]+": add it to each reachable sum";bN.disabled=fin;}
    function init(){have={0:1};add={};k=0;fin=false;draw();}
    init();
    function tap(s){if(fin)return;if(have[s]||add[s]){api.miss(s+" is already reachable.");return;}
      if(due().indexOf(s)<0){api.miss("No reachable sum plus "+N[k]+" makes "+s+".");return;}
      add[s]=1;K.beep("tap");if(s===G){Object.keys(add).forEach(function(t){have[t]=1;});add={};fin=true;draw();api.done(true);return;}draw();}
    function next(){if(fin)return;var miss=due().filter(function(t){return !add[t];});if(miss.length){api.miss(miss[0]+" is reachable now too: "+(miss[0]-N[k])+" + "+N[k]+".");return;}
      Object.keys(add).forEach(function(t){have[t]=1;});add={};k++;K.beep("step");draw();}
    async function auto(d){init();while(!fin){var t=due();for(var i=0;i<t.length&&!fin;i++){await wait(d);tap(t[i]);}if(!fin){await wait(d);next();}}}
    return {reset:init,solve:function(){return auto(0);},reveal:function(){return auto(380);},wrong:function(){init();tap(5);}};
  }});

/* ---------- 7. practice: palindromes (5 / 647) ---------- */
scenes.push({id:"pal",phase:"practice",kind:"auto",
  say:"LeetCode 5, Longest Palindromic Substring. A palindrome reads the same both ways, so grow one outward from its middle. The middle can be a letter or the gap between two letters.",
  prompt:"Tap letters or gaps to try them as centers. Find the **longest** palindrome.",
  explain:"xyzzyx, length 6, grown from the gap between the two z's. There are 2n − 1 centers and each grows at most n steps, so O(n²) with O(1) space.",
  more:"LeetCode 647, Palindromic Substrings, uses the same expansion and counts one for every step that still matches.",
  mount:function(stage,api){
    var S="abaxyzzyxf",best,tried,hl,wrap=el("div",{cls:"db-s","data-visual":"string"}),nt=T.note();stage.appendChild(wrap);stage.appendChild(nt);
    function grow(c){var l=Math.floor(c/2),r=c%2?l+1:l;while(l>=0&&r<S.length&&S[l]===S[r]){l--;r++;}return [l+1,r];}
    function draw(){wrap.innerHTML="";for(var i=0;i<S.length;i++){if(i)(function(c){wrap.appendChild(el("button",{cls:"db-g"+(tried[c]?" c":""),onclick:function(){tap(c);}},el("span")));})(2*i-1);
        (function(c,i){var inB=best&&i>=best[0]&&i<best[1],inH=hl&&i>=hl[0]&&i<hl[1];var b=el("button",{cls:"db-l"+(inH?" h":inB?" p":""),style:{cursor:"pointer"},text:S[i],onclick:function(){tap(c);}});wrap.appendChild(b);})(2*i,i);}
      nt.textContent=best?"longest so far: "+S.slice(best[0],best[1])+" ("+(best[1]-best[0])+")":"tap a center";}
    function init(){best=null;tried={};hl=null;draw();}
    init();
    function tap(c){if(best&&best[1]-best[0]===6)return;if(tried[c]){api.miss("You already tried that center.");return;}tried[c]=1;var p=grow(c);hl=p;
      if(!best||p[1]-p[0]>best[1]-best[0])best=p;K.beep("step");draw();if(best[1]-best[0]===6)api.done(true);}
    async function auto(d){init();var C=[2,11];for(var i=0;i<C.length;i++){await wait(d);tap(C[i]);}}
    return {reset:init,solve:function(){return auto(0);},reveal:function(){return auto(500);},wrong:function(){init();tap(0);tap(0);}};
  }});

/* ---------- 8. make: type 139 ---------- */
scenes.push(PYCODE.scene({id:"type139",phase:"make",
  say:"Your turn to type Word Break. `dp[0]` is True, and each later cell asks whether some word ends there on a True start.",
  prompt:"Write `wordBreak(s, wordDict)`, then press **Check** to run 4 tests.",
  explain:"LeetCode 139, written by you. Next, the boss: a product tracker that forgets about negatives.",
  more:"Turning `wordDict` into a set and checking `s[j:i] in words` for each j is the other common shape.",
  lc:"139 · Word Break",task:"Return True if `s` can be cut into a sequence of words from `wordDict`. Words may be reused.",
  example:"<code>\"applepenapple\", [\"apple\",\"pen\"]</code> → <code>True</code>",
  fn:"wordBreak",starter:"def wordBreak(s, wordDict):\n    ",
  solution:"def wordBreak(s, wordDict):\n    dp = [True] + [False] * len(s)\n    for i in range(1, len(s) + 1):\n        for w in wordDict:\n            j = i - len(w)\n            if j >= 0 and dp[j] and s[j:i] == w:\n                dp[i] = True\n    return dp[-1]",
  wrongCode:"def wordBreak(s, wordDict):\n    i = 0\n    while i < len(s):\n        for w in wordDict:\n            if s.startswith(w, i):\n                i += len(w)\n                break\n        else:\n            return False\n    return True",
  tests:[{args:["leetcode",["leet","code"]],want:true},{args:["applepenapple",["apple","pen"]],want:true},{args:["catsandog",["cats","dog","sand","and","cat"]],want:false},{args:["aaab",["a","aa","aaab"]],want:true}]}));

/* ---------- 9. boss: max product, tracking only the max ---------- */
scenes.push({id:"trap",phase:"boss",kind:"check",
  say:"Boss time. Three classmates wrote Maximum Product Subarray and ran it on `[-2, 3, -4]`. The answer is 24.",
  prompt:"Pick the version that gets 24, then **Check** to run it.",
  explain:"Only max-and-min works. Tracking just the max throws away −6, which is exactly what −4 turns into 24.",
  more:"Swapping max and min whenever x is negative is a neat shortcut for the same idea.",
  mount:function(stage,api){
    var N=[-2,3,-4],pick=null,box=el("div"),lg=el("div",{cls:"db-log"});stage.appendChild(box);
    var tl=K.tiles({items:[{label:"track max and min",value:"ok"},{label:"track only the max",value:"max"},{label:"restart when negative",value:"reset"}],onChange:function(x){pick=x[0]||null;api.ready(!!pick);}});
    stage.appendChild(tl.el);stage.appendChild(lg);
    function draw(k){box.innerHTML="";box.appendChild(cells(N.map(function(v,i){return {v:v,top:"#"+i,cls:i===k?"n":""};})));}
    draw(-1);
    async function show(){var d=LAB.fast?0:450,L=[],hi=N[0],lo=N[0],best=N[0],run=N[0];lg.textContent="";
      L.push("x = -2: "+(pick==="ok"?"max -2, min -2":"cur -2"));lg.textContent=L.join("\n");draw(0);await wait(d);
      for(var k=1;k<N.length;k++){var x=N[k];
        if(pick==="ok"){var c=[x,x*hi,x*lo];hi=Math.max.apply(null,c);lo=Math.min.apply(null,c);best=Math.max(best,hi);L.push("x = "+x+": max "+hi+", min "+lo);}
        else if(pick==="max"){hi=Math.max(x,x*hi);best=Math.max(best,hi);L.push("x = "+x+": cur "+hi);}
        else{run=run<0?x:run*x;best=Math.max(best,run);L.push("x = "+x+": cur "+run+(run<0?", restart next":""));}
        lg.textContent=L.join("\n");draw(k);await wait(d);}
      L.push("returns "+best);lg.textContent=L.join("\n");return best;}
    return {check:async function(){var r=await show();if(r===24){tl.mark(function(v){return v==="ok"?"good":null;});return {ok:true};}
        tl.mark(function(v){return v===pick?"bad":null;});return {ok:false,why:"That returns "+r+". After −2 × 3 the run is −6, the smallest so far, and −4 turns it into 24. You have to keep that minimum around."};},
      retry:function(){tl.mark(function(){return null;});lg.textContent="";draw(-1);},reset:function(){tl.set([]);tl.mark(function(){return null;});lg.textContent="";draw(-1);},
      solve:function(){tl.set(["ok"]);},wrong:function(){tl.set(["max"]);},reveal:async function(){tl.set(["ok"]);await show();}};
  }});

/* ---------- 10. boss: type 300 cold ---------- */
scenes.push(PYCODE.scene({id:"type300",phase:"boss",peek:false,
  say:"Final boss: Longest Increasing Subsequence from a blank page. Every number starts a run of 1, and extends the best smaller number before it.",
  prompt:"Write `lengthOfLIS(nums)`, then press **Check** to run 4 tests.",
  explain:"LeetCode 300, typed cold. Last screen: what each table cell means.",
  more:"`bisect_left` on a list of tails gives the O(n log n) version in about six lines.",
  lc:"300 · Longest Increasing Subsequence",task:"Return the length of the longest strictly increasing subsequence of `nums`.",
  example:"<code>[10,9,2,5,3,7,101,18]</code> → <code>4</code>",
  fn:"lengthOfLIS",starter:"def lengthOfLIS(nums):\n    ",
  solution:"def lengthOfLIS(nums):\n    dp = [1] * len(nums)\n    for i in range(len(nums)):\n        for j in range(i):\n            if nums[j] < nums[i]:\n                dp[i] = max(dp[i], dp[j] + 1)\n    return max(dp)",
  wrongCode:"def lengthOfLIS(nums):\n    dp = [1] * len(nums)\n    for i in range(1, len(nums)):\n        if nums[i - 1] < nums[i]:\n            dp[i] = dp[i - 1] + 1\n    return max(dp)",
  tests:[{args:[[10,9,2,5,3,7,101,18]],want:4},{args:[[0,1,0,3,2,3]],want:4},{args:[[7,7,7,7]],want:1},{args:[[4,10,4,3,8,9]],want:3}]}));

/* ---------- 11. recap ---------- */
scenes.push({id:"recap",phase:"recap",kind:"check",
  say:"Each problem today kept one table, a pair of numbers or a set, and grew it left to right.",
  prompt:"Tap a problem, then what its DP keeps.",
  explain:"Word Break marks cuttable prefixes, LIS keeps the best run ending at each number, 152 keeps a max and a min, 416 keeps reachable sums, and 5 and 647 grow from every center. Next lesson: DP on a grid.",
  more:"When a 1-D DP needs two pieces of state, like max and min, keep both. Don't force it into one number.",
  mount:function(stage,api){
    var probs=[["139 Word Break","pre"],["300 LIS","end"],["152 Max Product","mm"],["416 Partition","sums"],["5 / 647 Palindromes","ctr"]];
    var items=[{label:"can the first i letters be cut?",value:"pre"},{label:"longest run ending here",value:"end"},{label:"max and min product so far",value:"mm"},{label:"set of reachable sums",value:"sums"},{label:"grow from every center",value:"ctr"}];
    var WHY={pre:"marks which prefixes split into words",end:"stores the best increasing run that ends at each number",mm:"needs the smallest product too, since negatives flip it",sums:"tracks every pile total it can make",ctr:"expands outward from each letter and gap"};
    return T.recap(stage,api,probs,items,WHY);
  }});

window.LESSON={id:"dp-b",title:"1-D DP B: Strings and Sequences",emoji:"🔪",minutes:12,
  goal:"Run DP over prefixes, runs, products, sums and palindrome centers.",
  review_next:["Word Break (LC 139)","Longest Increasing Subsequence (LC 300)","Maximum Product Subarray (LC 152)"],
  scenes:scenes};
})();
