/* Lesson 4A: Stack. Last in, first out: match and undo. */
(function(){
var K=LAB.kit, el=K.el, svg=K.svg, wait=K.wait;
var scenes=[];

/* ---------- world: a stack of plates at the carinderia ---------- */
document.head.appendChild(el("style",{text:
".st-wrap{display:flex;gap:16px;align-items:flex-end;justify-content:center;flex-wrap:wrap}"+
".st-col{display:flex;flex-direction:column;align-items:center}"+
".st-pile{display:flex;flex-direction:column-reverse;align-items:center;gap:4px;min-height:170px;width:132px;padding:6px 0;justify-content:flex-start}"+
".st-plate{width:118px;height:30px;border-radius:15px;background:#fff;border:2px solid #cfd5e6;border-bottom-width:4px;display:flex;align-items:center;justify-content:center;font:900 16px ui-monospace,Menlo,monospace;color:#23252b;animation:rise .2s ease;position:relative}"+
".st-plate.top{border-color:#5b8cff;background:#e8efff}"+
".st-plate em{position:absolute;right:-8px;top:-9px;background:#ffd23f;border:2px solid #d4a90d;border-radius:99px;font:900 11px ui-monospace,Menlo,monospace;padding:0 6px;font-style:normal}"+
".st-base{width:132px;height:8px;border-radius:4px;background:#9aa3bd}"+
".st-lab{font:800 12.5px ui-monospace,Menlo,monospace;color:#7b8090;margin-top:6px}"+
".st-toks{display:flex;gap:5px;justify-content:center;flex-wrap:wrap;margin-bottom:12px}"+
".st-tok{min-width:36px;height:42px;padding:0 6px;border-radius:9px;background:#fff;border:2px solid #cfd5e6;border-bottom-width:4px;display:flex;align-items:center;justify-content:center;font:900 18px ui-monospace,Menlo,monospace;color:#23252b}"+
"button.st-tok{cursor:pointer}"+
".st-tok.cur{box-shadow:0 0 0 3px #ffd23f}.st-tok.done{opacity:.35}.st-tok.good{background:#d9f7e6;border-color:#22b866}.st-tok.bad{background:#ffe1e1;border-color:#ff5c5c}"+
".st-acts{display:flex;gap:10px;justify-content:center;flex-wrap:wrap;margin-top:14px}"+
".st-note{font:800 14px ui-monospace,Menlo,monospace;text-align:center;color:#23252b;min-height:22px;margin-top:8px}"+
".st-row{display:flex;align-items:center;gap:8px;justify-content:space-between;flex-wrap:wrap;border-bottom:1px solid #e3e6ef;padding:8px 0}"+
".st-row .nm{font:900 16px ui-monospace,Menlo,monospace;min-width:70px}.st-row .nm2{font-weight:900;font-size:14.5px;min-width:120px}"+
".st-row .k-tiles{padding:0;gap:6px;justify-content:flex-start}.st-row .k-tile{padding:7px 9px;min-width:0;font-size:13px}"+
".st-trace{margin-top:10px;font:12.5px/1.5 ui-monospace,Menlo,monospace;background:#fff;border:2px solid #dfe2ea;border-radius:10px;padding:8px 12px;min-height:40px;white-space:pre-wrap}"
}));
function pile(label){
  var p=el("div",{cls:"st-pile"}),items=[];
  var col=el("div",{cls:"st-col","data-visual":"1"},p,el("div",{cls:"st-base"}),el("div",{cls:"st-lab",text:label||"stack"}));
  function paint(){[].forEach.call(p.children,function(c,i){c.classList.toggle("top",i===p.children.length-1);});}
  return {el:col,items:items,
    push:function(v,tag){items.push(v);p.appendChild(el("div",{cls:"st-plate"},String(v),tag!=null?el("em",{text:String(tag)}):null));paint();},
    pop:function(){var v=items.pop();if(p.lastChild)p.removeChild(p.lastChild);paint();return v;},
    top:function(){return items[items.length-1];},
    clear:function(){items.length=0;p.innerHTML="";}};}
function tokens(list,tap){var row=el("div",{cls:"st-toks","data-visual":"1"});
  var cells=list.map(function(t,i){var b=el(tap?"button":"div",{cls:"st-tok",text:t,onclick:tap?function(){tap(i);}:null});row.appendChild(b);return b;});
  return {el:row,cells:cells,at:function(i){cells.forEach(function(c,j){c.classList.toggle("cur",j===i);c.classList.toggle("done",j<i);});},
    clear:function(){cells.forEach(function(c){c.className="st-tok";});}};}

/* ---------- 1. hook: match brackets by eye ---------- */
scenes.push({id:"hook",phase:"hook",kind:"auto",
  say:"A code editor is checking brackets. Each closing bracket (yellow ring) has a partner opener somewhere to its left.",
  prompt:"Tap the **opener** that the ringed closer belongs to.",
  explain:"Every closer matched the **most recent opener that wasn't matched yet**. Most recent first, that's the whole idea of a stack.",
  mount:function(stage,api){
    var s="([]{})".split(""),closers=[2,4,5],match={2:1,4:3,5:0},k=0;
    var t=tokens(s,function(i){tap(i);});stage.appendChild(t.el);
    var S=svg("svg",{viewBox:"0 0 300 60",width:"100%",style:"display:block;max-width:300px;margin:0 auto"});stage.appendChild(S);
    var note=el("div",{cls:"st-note"});stage.appendChild(note);
    function x(i){return 150+(i-2.5)*41;}
    function draw(){t.cells.forEach(function(c,i){c.classList.toggle("cur",k<closers.length&&i===closers[k]);});note.textContent=k<closers.length?"who is '"+s[closers[k]]+"' at index "+closers[k]+" closing?":"all matched ✓";}
    function tap(i){if(k>=closers.length)return;var c=closers[k],want=match[c];
      if(i===c||closers.indexOf(i)>=0)return api.miss("That's a closer. Closers pair with an **opener** to their left.");
      if(i!==want){var why=i>c?"Openers to the right of the closer can't be its partner.":(s[i]!=={")":"(","]":"[","}":"{"}[s[c]]?"'"+s[i]+"' and '"+s[c]+"' are different shapes.":"That one is still waiting for its own closer, but something opened after it.");
        return api.miss(why+" Look for the nearest opener that hasn't been matched yet.");}
      t.cells[i].classList.add("good");t.cells[c].classList.add("good");var h=10+(c-i)*9;
      S.appendChild(svg("path",{d:"M"+x(i)+" 4 Q"+((x(i)+x(c))/2)+" "+(4+h*2)+" "+x(c)+" 4",fill:"none",stroke:"#22b866","stroke-width":3}));
      k++;draw();api.beep("step");if(k===closers.length)api.done(true);}
    function init(){k=0;S.innerHTML="";t.clear();draw();}
    init();
    async function auto(d){init();for(var j=0;j<closers.length;j++){await wait(d);tap(match[closers[j]]);}}
    return {reset:init,solve:function(){return auto(0);},reveal:function(){return auto(500);},wrong:function(){init();tap(0);}};
  }});

/* ---------- 2. the plate stack ---------- */
scenes.push({id:"plates",phase:"explore",kind:"auto",
  say:"Let's make that \"most recent\" rule mechanical with a stack of plates: you can only touch the **top** plate. In Python it's a plain list, `stack = []`.",
  prompt:"For each bracket, tap **Push** if it's an opener, or **Pop + match** if it's a closer.",
  explain:"The stack ended empty and every pop matched. Push is `stack.append(c)`, pop is `stack.pop()`, and the top is `stack[-1]`.",
  more:"A stack is LIFO: last in, first out. The most recent opener is always on top, which is exactly the one the next closer needs.",
  mount:function(stage,api){
    var s="{[()]}".split(""),k=0;
    var t=tokens(s);stage.appendChild(t.el);
    var P=pile("stack = []");stage.appendChild(el("div",{cls:"st-wrap"},P.el));
    var note=el("div",{cls:"st-note"});stage.appendChild(note);
    var pu=el("button",{cls:"k-btn",text:"⬇️ Push",onclick:function(){move("push");}});
    var po=el("button",{cls:"k-btn alt",text:"⬆️ Pop + match",onclick:function(){move("pop");}});
    stage.appendChild(el("div",{cls:"st-acts"},pu,po));
    function op(c){return "([{".indexOf(c)>=0;}
    function draw(){t.at(k);note.textContent=k<s.length?"next: '"+s[k]+"'":"stack empty ✓ balanced";}
    function move(m){if(k>=s.length)return;var c=s[k];
      if(m==="push"&&!op(c))return api.miss("'"+c+"' is a closer. Closers never go on the stack, they cancel the top plate.");
      if(m==="pop"&&op(c))return api.miss("'"+c+"' is an opener with nothing to cancel. Push it and let it wait for its closer.");
      if(m==="push")P.push(c);else{var top=P.pop();note.textContent="'"+top+"' matches '"+c+"' ✓";}
      k++;api.beep("step");if(k===s.length){draw();api.done(true);return;}setTimeout(draw,m==="pop"&&!LAB.fast?500:0);}
    function init(){k=0;P.clear();t.clear();draw();}
    init();
    async function auto(d){init();for(var j=0;j<s.length;j++){await wait(d);move(op(s[j])?"push":"pop");}}
    return {reset:init,solve:function(){return auto(0);},reveal:function(){return auto(450);},wrong:function(){init();move("pop");}};
  }});

/* ---------- 3. the three ways to fail ---------- */
scenes.push({id:"fails",phase:"explore",kind:"check",
  say:"Now the failures, since interviewers always test them. Push and pop each string in your head and see where it breaks.",
  prompt:"For each string, tap **how** the stack catches it.",
  explain:"Three ways to be invalid: the top is the wrong shape, plates are left over at the end, or a closer arrives with no plate to pop. Your code needs all three checks.",
  mount:function(stage,api){
    var rows=[["(]","shape"],["((","left"],["())","empty"]];
    var items=[{label:"top is the wrong shape",value:"shape"},{label:"plates left at the end",value:"left"},{label:"pop from empty stack",value:"empty"}];
    var T=rows.map(function(r){var t=K.tiles({items:items,onChange:upd});stage.appendChild(el("div",{cls:"st-row","data-visual":"1"},el("span",{cls:"nm",text:"\""+r[0]+"\""}),t.el));return t;});
    function upd(){api.ready(T.every(function(t){return t.picked().length===1;}));}
    var WHY={shape:"\"(]\": push '(', then ']' pops '(' and the shapes don't match.",left:"\"((\": both get pushed and nothing ever pops them, so 2 plates are left at the end.",empty:"\"())\": the second ')' arrives when the stack is already empty, nothing to pop."};
    return {
      check:function(){for(var i=0;i<3;i++){var g=T[i].picked()[0];if(g!==rows[i][1]){T[i].mark(function(v){return v===g?"bad":null;});return {ok:false,why:WHY[rows[i][1]]};}}
        T.forEach(function(t,i){t.mark(function(v){return v===rows[i][1]?"good":null;});});return {ok:true};},
      retry:function(){T.forEach(function(t){t.mark(function(){return null;});});},
      reset:function(){T.forEach(function(t){t.set([]);t.mark(function(){return null;});});},
      reveal:async function(){for(var i=0;i<3;i++){T[i].set([rows[i][1]]);await wait(250);}},
      solve:function(){T.forEach(function(t,i){t.set([rows[i][1]]);});},
      wrong:function(){T.forEach(function(t,i){t.set([rows[i][1]]);});T[1].set(["shape"]);}};
  }});

/* ---------- 4. name it ---------- */
scenes.push({id:"code",phase:"name",kind:"check",
  say:"Name time: **LeetCode 20, Valid Parentheses**. Each line is a plate move or one of the three failure checks.",
  prompt:"Tap a **?** hole, then tap the code that fills it.",
  explain:"Push openers, and for closers check two failures (empty stack, wrong shape) before popping. The last line catches leftovers: `return not stack`.",
  more:"`pairs` maps each closer to the opener it needs, so `pairs[c]` answers \"what should be on top right now?\"",
  mount:function(stage,api){
    var want={a:"stack.append(c)",b:"not stack or stack[-1] != pairs[c]",c:"stack.pop()",d:"not stack"},fill={},cur="a",H=["a","b","c","d"];
    var cv=K.code(["def isValid(s):","    pairs = {')': '(', ']': '[',","             '}': '{'}","    stack = []","    for c in s:","        if c not in pairs:","            {{a}}","        elif {{b}}:","            return False","        else:","            {{c}}","    return {{d}}"],{onHole:function(n){cur=n;paint();}});
    stage.appendChild(cv.el);
    var opts=["stack.append(c)","stack.pop()","not stack or stack[-1] != pairs[c]","stack[-1] != c","not stack","True"];
    var row=el("div",{cls:"k-tiles"});opts.forEach(function(o){row.appendChild(el("button",{cls:"k-tile",style:{fontFamily:"ui-monospace,Menlo,monospace",fontSize:"13px",padding:"10px 11px"},text:o,onclick:function(){put(o);}}));});
    stage.appendChild(row);
    function paint(){H.forEach(function(h){var x=cv.hole(h);x.textContent=fill[h]||"?";x.classList.toggle("full",!!fill[h]);x.classList.toggle("sel",h===cur);});api.ready(Object.keys(fill).length===4);}
    function put(o){fill[cur]=o;api.beep("tap");cur=H.filter(function(h){return !fill[h];})[0]||cur;paint();}
    paint();
    var WHY={a:{"stack.pop()":"Line 7 runs for openers. Openers get pushed: `stack.append(c)`."},
      b:{"stack[-1] != c":"The top is an opener and `c` is a closer, so they're never equal. Compare with `pairs[c]`, and check the stack isn't empty first.","not stack":"That catches \"())\" but misses \"(]\". You also need `stack[-1] != pairs[c]`."},
      c:{"stack.append(c)":"A matched closer cancels the top plate: `stack.pop()`."},
      d:{"True":"That misses \"((\", where plates are left over. Return `not stack`, which is True only if it's empty."}};
    return {
      check:function(){for(var h of H)if(fill[h]!==want[h])return {ok:false,why:(WHY[h]&&WHY[h][fill[h]])||("`"+fill[h]+"` doesn't fit there. Line 7 pushes, line 8 is the failure test, line 11 pops, line 12 checks leftovers.")};return {ok:true};},
      retry:function(){},reset:function(){fill={};cur="a";paint();},
      reveal:async function(){fill={};for(var h of H){cur=h;await wait(350);fill[h]=want[h];paint();}},
      solve:function(){fill=Object.assign({},want);paint();},
      wrong:function(){fill=Object.assign({},want,{d:"True"});paint();}};
  }});

/* ---------- 5. practice: Min Stack ---------- */
scenes.push({id:"minstack",phase:"practice",kind:"auto",
  say:"**LeetCode 155, Min Stack:** a stack that can also tell you its smallest value instantly. The trick is that every plate carries a sticker with the min of itself and everything under it.",
  prompt:"For each push, tap the number for its **min sticker**. For `getMin()`, tap what it returns.",
  explain:"`getMin()` just reads the top sticker, O(1). When a plate pops, its sticker leaves with it, so the plate below already knows the old min.",
  more:"In Python each plate can be a tuple: `stack.append((val, min(val, stack[-1][1]) if stack else val))`.",
  mount:function(stage,api){
    var ops=[["push",5],["push",3],["push",7],["getMin"],["pop"],["push",2],["getMin"],["pop"],["getMin"]],k=0,mins=[];
    var note=el("div",{cls:"st-note",style:{fontSize:"17px"}});stage.appendChild(note);
    var P=pile("stack of (val, min)");stage.appendChild(el("div",{cls:"st-wrap"},P.el));
    var keys=el("div",{cls:"k-tiles"}),btn={};[2,3,5,7].forEach(function(v){btn[v]=el("button",{cls:"k-tile",text:String(v),onclick:function(){tap(v);}});keys.appendChild(btn[v]);});
    stage.appendChild(keys);
    function want(){var o=ops[k];if(o[0]==="push")return Math.min(o[1],mins.length?mins[mins.length-1]:Infinity);if(o[0]==="getMin")return mins[mins.length-1];return null;}
    function draw(){var o=ops[k];note.textContent=k>=ops.length?"done ✓":o[0]==="push"?"push("+o[1]+") → sticker = ?":o[0]==="getMin"?"getMin() → ?":"pop()";}
    async function step(){while(k<ops.length&&ops[k][0]==="pop"){await wait(450);P.pop();mins.pop();k++;draw();}if(k>=ops.length)api.done(true);}
    function tap(v){if(k>=ops.length||ops[k][0]==="pop")return;var o=ops[k],w=want();
      if(v!==w){if(o[0]==="push")return api.miss("The sticker is the smaller of "+o[1]+" and the sticker below it ("+(mins.length?mins[mins.length-1]:"none")+"), so it's "+w+".");
        return api.miss("getMin() reads the **top** sticker, which says "+w+".");}
      if(o[0]==="push"){P.push(o[1],"min "+w);mins.push(w);}
      k++;api.beep("step");draw();return step();}
    function init(){k=0;mins=[];P.clear();draw();}
    init();
    async function auto(d){init();while(k<ops.length){await wait(d);await tap(want());}}
    return {reset:init,solve:function(){return auto(0);},reveal:function(){return auto(500);},wrong:function(){init();tap(7);}};
  }});

/* ---------- 6. practice: Reverse Polish Notation ---------- */
scenes.push({id:"rpn",phase:"practice",kind:"auto",
  say:"**LeetCode 150, Evaluate Reverse Polish Notation:** the operator comes after its two numbers, like `4 13 5 / +`. Numbers wait on the stack until an operator eats the top two.",
  prompt:"Numbers: tap **Push**. Operators: tap the expression they compute from the top two plates.",
  explain:"4 + 13 / 5 = 4 + 2 = 6. The order is the trap: the **first** pop is the right side, so it's `b = pop()`, `a = pop()`, then `a / b`.",
  more:"Division truncates toward zero in this problem: `int(a / b)`. Python's `//` rounds down instead, so `-7 // 2` is −4 but the answer wants −3.",
  mount:function(stage,api){
    var toks=["4","13","5","/","+"],k=0;
    var t=tokens(toks);stage.appendChild(t.el);
    var P=pile("stack");stage.appendChild(el("div",{cls:"st-wrap"},P.el));
    var acts=el("div",{cls:"st-acts"});stage.appendChild(acts);
    function isOp(x){return "+-*/".indexOf(x)>=0;}
    function calc(a,b,o){return o==="+"?a+b:o==="-"?a-b:o==="*"?a*b:Math.trunc(a/b);}
    function draw(){t.at(k);acts.innerHTML="";if(k>=toks.length)return acts.appendChild(el("div",{cls:"st-note",text:"answer = "+P.top()}));
      var x=toks[k];
      if(!isOp(x)){acts.appendChild(el("button",{cls:"k-btn",text:"⬇️ Push "+x,onclick:function(){move("push");}}));
        acts.appendChild(el("button",{cls:"k-btn dim",text:"Combine",onclick:function(){move("comb");}}));return;}
      var b=P.items[P.items.length-1],a=P.items[P.items.length-2];
      [[a,b],[b,a]].forEach(function(pr,i){acts.appendChild(el("button",{cls:"k-btn "+(i?"alt":""),style:{fontFamily:"ui-monospace,Menlo,monospace"},text:pr[0]+" "+x+" "+pr[1]+" = "+calc(pr[0],pr[1],x),onclick:function(){move(i?"rev":"ok");}}));});}
    function move(m){if(k>=toks.length)return;var x=toks[k];
      if(!isOp(x)){if(m!=="push")return api.miss(x+" is a number. Numbers just wait on the stack: push it.");P.push(+x);}
      else{var b=P.items[P.items.length-1],a=P.items[P.items.length-2];
        if(m==="rev")return api.miss("Flipped! The top plate ("+b+") went on last, so it's the **right** side: "+a+" "+x+" "+b+".");
        P.pop();P.pop();P.push(calc(a,b,x));}
      k++;api.beep("step");draw();if(k===toks.length)api.done(true);}
    function init(){k=0;P.clear();t.clear();draw();}
    init();
    async function auto(d){init();while(k<toks.length){await wait(d);move(isOp(toks[k])?"ok":"push");}}
    return {reset:init,solve:function(){return auto(0);},reveal:function(){return auto(500);},wrong:function(){init();move("push");move("push");move("push");move("rev");}};
  }});

/* ---------- 7. make: type isValid ---------- */
scenes.push(PYCODE.scene({id:"type20",phase:"make",
  say:"Your turn to type it. Valid Parentheses is one of the most common HackerRank warm-ups.",
  prompt:"Write `isValid(s)` in Python, then press **Check** to run 6 tests.",
  explain:"LeetCode 20 by hand, including all three failure cases. Next, the boss hides a bug in the RPN pops.",
  lc:"20 · Valid Parentheses",task:"Return `True` if every bracket in `s` closes in the right order with the right shape.",
  example:"<code>\"()[]{}\"</code> → <code>True</code> &nbsp; <code>\"(]\"</code> → <code>False</code>",
  fn:"isValid",starter:"def isValid(s):\n    ",
  solution:"def isValid(s):\n    pairs = {')': '(', ']': '[', '}': '{'}\n    stack = []\n    for c in s:\n        if c not in pairs:\n            stack.append(c)\n        elif not stack or stack[-1] != pairs[c]:\n            return False\n        else:\n            stack.pop()\n    return not stack",
  wrongCode:"def isValid(s):\n    pairs = {')': '(', ']': '[', '}': '{'}\n    stack = []\n    for c in s:\n        if c not in pairs:\n            stack.append(c)\n        elif stack[-1] != pairs[c]:\n            return False\n        else:\n            stack.pop()\n    return True",
  tests:[{args:["()[]{}"],want:true},{args:["(]"],want:false},{args:["{[()]}"],want:true},{args:["(("],want:false},{args:["())"],want:false},{args:["]"],want:false}]}));

/* ---------- 8. boss: operand order ---------- */
scenes.push({id:"order",phase:"boss",kind:"check",
  say:"Boss: two versions of the RPN minus step. They look identical at a glance.",
  prompt:"Pick the line that handles `-`, then **Check** to run it on `[\"5\", \"3\", \"-\"]` (the answer is 2).",
  explain:"Python evaluates left to right, so `stack.pop() - stack.pop()` does 3 − 5 = −2. Pop into named variables first: `b = stack.pop()`, `a = stack.pop()`, then `a - b`.",
  mount:function(stage,api){
    var A="b, a = stack.pop(), stack.pop()\nstack.append(a - b)",B="stack.append(stack.pop() - stack.pop())",pick=null;
    var t=K.tiles({items:[{label:"A",html:"<code style='white-space:pre-wrap;word-break:break-word;text-align:left;display:block;font-size:12.5px'>"+K.esc(B)+"</code>",value:"B"},{label:"B",html:"<code style='white-space:pre-wrap;word-break:break-word;text-align:left;display:block;font-size:12.5px'>"+K.esc(A)+"</code>",value:"A"}],onChange:function(v){pick=v[0]||null;api.ready(!!pick);}});
    t.el.style.flexDirection="column";t.el.style.padding="0 0 10px";stage.appendChild(t.el);
    var P=pile("stack");stage.appendChild(el("div",{cls:"st-wrap"},P.el));
    var tr=el("div",{cls:"st-trace",text:"trace shows up here"});stage.appendChild(tr);
    async function run(){P.clear();tr.textContent="";var L=[];
      P.push(5);L.push("push 5");tr.textContent=L.join("\n");await wait(350);P.push(3);L.push("push 3");tr.textContent=L.join("\n");await wait(350);
      var first=P.pop();await wait(300);var second=P.pop();await wait(300);
      var r=pick==="A"?second-first:first-second;
      L.push(pick==="A"?"b = "+first+", a = "+second+" → a - b = "+r:"first pop "+first+" minus second pop "+second+" = "+r);P.push(r);tr.textContent=L.join("\n");return r;}
    return {
      check:async function(){var r=await run();return r===2?{ok:true}:{ok:false,why:"It returned −2. The first `pop()` grabs 3, the top plate, and Python subtracts left to right, so you got 3 − 5. Name the pops so the order is explicit."};},
      retry:function(){P.clear();tr.textContent="trace shows up here";},reset:function(){t.set([]);P.clear();tr.textContent="trace shows up here";},
      reveal:async function(){t.set(["A"]);await run();},solve:function(){t.set(["A"]);},wrong:function(){t.set(["B"]);}};
  }});

/* ---------- 9. boss: type evalRPN cold ---------- */
scenes.push(PYCODE.scene({id:"type150",phase:"boss",peek:false,
  say:"Final boss: Evaluate Reverse Polish Notation from a blank page. Watch the pop order and the division.",
  prompt:"Write `evalRPN(tokens)` that returns the result as an int. Press **Check** to run 5 tests.",
  explain:"LeetCode 150, typed cold, with truncation toward zero handled. Last screen: what each stack is holding.",
  lc:"150 · Evaluate Reverse Polish Notation",task:"Tokens are numbers or `+ - * /`. Division truncates toward zero. Return the final value.",
  example:"<code>[\"2\",\"1\",\"+\",\"3\",\"*\"]</code> → <code>9</code>",
  fn:"evalRPN",starter:"def evalRPN(tokens):\n    ",
  solution:"def evalRPN(tokens):\n    stack = []\n    for t in tokens:\n        if t in '+-*/':\n            b = stack.pop()\n            a = stack.pop()\n            if t == '+':\n                stack.append(a + b)\n            elif t == '-':\n                stack.append(a - b)\n            elif t == '*':\n                stack.append(a * b)\n            else:\n                stack.append(int(a / b))\n        else:\n            stack.append(int(t))\n    return stack[-1]",
  wrongCode:"def evalRPN(tokens):\n    stack = []\n    for t in tokens:\n        if t in '+-*/':\n            b = stack.pop()\n            a = stack.pop()\n            if t == '+':\n                stack.append(a + b)\n            elif t == '-':\n                stack.append(a - b)\n            elif t == '*':\n                stack.append(a * b)\n            else:\n                stack.append(a // b)\n        else:\n            stack.append(int(t))\n    return stack[-1]",
  tests:[{args:[["2","1","+","3","*"]],want:9},{args:[["4","13","5","/","+"]],want:6},{args:[["3","4","-"]],want:-1},{args:[["7","-2","/"]],want:-3},{args:[["10","6","9","3","+","-11","*","/","*","17","+","5","+"]],want:22}]}));

/* ---------- 10. recap ---------- */
scenes.push({id:"recap",phase:"recap",kind:"check",
  say:"Three problems, one tool: a pile where only the top matters. What changes is what each plate holds.",
  prompt:"For each problem, tap what's sitting on the stack.",
  explain:"Openers waiting for closers, values with their running min, numbers waiting for an operator. Next lesson: Stack B, the monotonic stack (Daily Temperatures).",
  mount:function(stage,api){
    var probs=[["20 Valid Parentheses","open"],["155 Min Stack","pair"],["150 Evaluate RPN","num"]];
    var items=[{label:"openers waiting",value:"open"},{label:"(value, min so far)",value:"pair"},{label:"numbers waiting",value:"num"}];
    var rows=probs.map(function(p){var t=K.tiles({items:items,onChange:upd});stage.appendChild(el("div",{cls:"st-row","data-visual":"1"},el("span",{cls:"nm2",text:p[0]}),t.el));return t;});
    function upd(){api.ready(rows.every(function(t){return t.picked().length===1;}));}
    var D={open:"holds openers waiting for their closer",pair:"holds each value with the min under it",num:"holds numbers waiting for an operator"};
    return {
      check:function(){for(var i=0;i<probs.length;i++){var g=rows[i].picked()[0];if(g!==probs[i][1]){rows[i].mark(function(v){return v===g?"bad":null;});return {ok:false,why:probs[i][0]+"'s stack "+D[probs[i][1]]+"."};}}
        rows.forEach(function(t,i){t.mark(function(v){return v===probs[i][1]?"good":null;});});return {ok:true};},
      retry:function(){rows.forEach(function(t){t.mark(function(){return null;});});},
      reset:function(){rows.forEach(function(t){t.set([]);t.mark(function(){return null;});});},
      reveal:async function(){for(var i=0;i<probs.length;i++){rows[i].set([probs[i][1]]);await wait(250);}},
      solve:function(){rows.forEach(function(t,i){t.set([probs[i][1]]);});},
      wrong:function(){rows.forEach(function(t,i){t.set([probs[i][1]]);});rows[1].set(["num"]);}};
  }});

window.LESSON={id:"nc-stack-a",title:"Stack A: Only the Top Plate",emoji:"🍽️",minutes:11,
  goal:"Use a stack to match, undo and evaluate in **one pass**, then type LeetCode 20 and 150 by hand.",
  review_next:["LC 20 Valid Parentheses","LC 155 Min Stack","LC 150 Evaluate RPN","LC 22 Generate Parentheses","Next: Stack B (monotonic stack)"],scenes:scenes};
})();
