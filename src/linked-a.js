/* Lesson 6A: Linked List, part A. Rewire the pointers. World: a train of boxcars joined by couplers (next). */
(function(){
var K=LAB.kit, el=K.el, svg=K.svg, wait=K.wait;
var scenes=[];
var CAR=["#ff9f43","#5b8cff","#2ec4b6","#ff6fae","#a77bff","#ffd23f","#3ddc84","#ff7a7a"];
var HAND={prev:"#3b6ff0",cur:"#ff8a00",nxt:"#8c52f0",head:"#22b866",tail:"#22b866"};

document.head.appendChild(el("style",{text:
".ll-rows{display:grid;gap:4px;margin:4px 0}"+
".ll-row{display:flex;align-items:center;gap:4px;flex-wrap:wrap;min-height:42px;padding:2px 0}"+
".ll-lab{font:800 12.5px ui-monospace,Menlo,monospace;color:#7b8090;width:62px;flex:none}"+
".ll-car{min-width:34px;height:34px;padding:0 6px;border-radius:9px;display:flex;align-items:center;justify-content:center;font:900 15px ui-monospace,Menlo,monospace;color:#fff;border:2px solid rgba(0,0,0,.15);border-bottom-width:4px;animation:rise .2s ease}"+
".ll-car.d{background:#555b6e}.ll-car.e{background:#fff;color:#b4b8c6;border-style:dashed}.ll-car.t{box-shadow:0 0 0 3px #ffb800}"+
".ll-car.x{opacity:.3;text-decoration:line-through}"+
".ll-ar{color:#9aa0b2;font-weight:900;font-size:14px}"+
".ll-acts{display:flex;gap:8px;justify-content:center;flex-wrap:wrap;margin-top:10px}"+
".ll-acts .k-btn{font-family:ui-monospace,Menlo,Consolas,monospace;font-size:14px}"+
".ll-note{font:800 14px ui-monospace,Menlo,monospace;text-align:center;color:#23252b;min-height:22px;margin-top:8px}"+
".ll-grid{display:grid;grid-template-columns:70px repeat(3,40px);gap:6px;justify-content:center;align-items:center;margin:6px 0}"+
".ll-grid .h{font-weight:800;font-size:12.5px;color:#7b8090;text-align:right;padding-right:4px}"+
".ll-grid .c{height:36px;border-radius:9px;display:flex;align-items:center;justify-content:center;font:900 16px ui-monospace,Menlo,monospace;background:#fff;border:2px solid #dfe2ea}"+
".ll-grid .c.on{border-color:#ffb800;box-shadow:0 0 0 2px #ffe08a}.ll-grid .c.f{background:#dcf8e8;border-color:#22b866;color:#14713d}.ll-grid .c.e{border-style:dashed;color:#c4c8d4}"+
".ll-mrow{display:flex;width:100%;align-items:center;gap:8px;justify-content:space-between;background:#fff;border:2px solid #dfe2ea;border-radius:12px;padding:8px 10px;margin-bottom:6px;text-align:left}"+
".ll-mrow .nm{font-weight:900;font-size:14px}.ll-mrow .sl{font-weight:800;font-size:13px;text-align:right}"+
".ll-lot{display:flex;gap:8px;justify-content:center;align-items:center;min-height:58px;margin:6px 0}"+
".ll-lot .ll-car{min-width:54px;height:44px;cursor:pointer}"+
".ll-log{font:700 13px/1.5 ui-monospace,Menlo,monospace;background:#fff;border:2px solid #dfe2ea;border-radius:10px;padding:6px 10px;min-height:56px;margin-top:8px;white-space:pre-wrap}"}));

/* ---------- world: a train drawn from a next[] table, with None boxes at both ends and hands ---------- */
var uid=0;
function train(vals){
  var n=vals.length,CW=60,X0=50,W=X0*2+n*CW,cy=86,H=cy+40;
  var wrap=el("div",{"data-visual":"train",style:{padding:"2px 0"}});
  function sx(s){return s==="L"?X0/2:s==="R"?X0+n*CW+X0/2:X0+s*CW+CW/2;}
  function head(root,x,y,dir,c){root.appendChild(svg("path",{d:"M"+x+","+y+" l"+(-7*dir)+",-5 l0,10 z",fill:c}));}
  function draw(st){
    wrap.innerHTML="";var root=svg("svg",{viewBox:"0 0 "+W+" "+H,width:"100%",style:"display:block;max-width:"+Math.round(W*1.15)+"px;margin:0 auto;overflow:visible"});wrap.appendChild(root);
    ["L","R"].forEach(function(s){var x=sx(s);root.appendChild(svg("rect",{x:x-19,y:cy-14,width:38,height:28,rx:7,fill:"#fff",stroke:"#b9bfd0","stroke-width":2,"stroke-dasharray":"4 3"}));
      root.appendChild(svg("text",{x:x,y:cy+4.5,"text-anchor":"middle","font-size":11,"font-weight":800,fill:"#9aa0b2",text:"None"}));});
    var lost=st.lost||{};
    (st.next||[]).forEach(function(t,i){if(lost[i]&&!st.showLost)return;var x=sx(i),tx=sx(t),c=lost[i]?"#c4c8d4":t==="L"||(typeof t==="number"&&t<i)?"#22b866":"#7b8090";
      if(t===i){root.appendChild(svg("path",{d:"M"+(x-8)+","+(cy-20)+" C"+(x-22)+","+(cy-48)+" "+(x+22)+","+(cy-48)+" "+(x+8)+","+(cy-20),fill:"none",stroke:"#ff5c5c","stroke-width":2.5}));head(root,x+8,cy-20,-1,"#ff5c5c");return;}
      var fwd=tx>x,adj=Math.abs(tx-x)<=CW+1||(t==="R"&&i===n-1)||(t==="L"&&i===0);
      if(adj){var y=cy+(fwd?-6:6),x1=fwd?x+22:x-22,x2=fwd?tx-(typeof t==="number"?22:19):tx+(typeof t==="number"?22:19);
        root.appendChild(svg("line",{x1:x1,y1:y,x2:x2+(fwd?-6:6),y2:y,stroke:c,"stroke-width":3,"stroke-linecap":"round"}));head(root,x2,y,fwd?1:-1,c);}
      else{var y0=cy+20,hh=16+Math.abs(tx-x)*.12,x2=tx+(fwd?-4:4);
        root.appendChild(svg("path",{d:"M"+x+","+y0+" Q"+((x+tx)/2)+","+(y0+hh*2)+" "+x2+","+(y0+2),fill:"none",stroke:c,"stroke-width":2.5}));
        root.appendChild(svg("circle",{cx:x2,cy:y0+2,r:3.5,fill:c}));}
    });
    vals.forEach(function(v,i){var x=sx(i),g=svg("g",{opacity:lost[i]?.28:1});
      if(lost[i])g.setAttribute("transform","translate(14,6)");
      g.appendChild(svg("rect",{x:x-22,y:cy-20,width:44,height:40,rx:8,fill:(st.mark&&st.mark[i])||CAR[i%8],stroke:"rgba(0,0,0,.18)","stroke-width":2}));
      g.appendChild(svg("rect",{x:x-15,y:cy-13,width:30,height:11,rx:3,fill:"rgba(255,255,255,.55)"}));
      g.appendChild(svg("text",{x:x,y:cy+15,"text-anchor":"middle","font-size":15,"font-weight":900,fill:"#fff",text:String(v)}));
      g.appendChild(svg("circle",{cx:x-12,cy:cy+22,r:4,fill:"#3a3f4f"}));g.appendChild(svg("circle",{cx:x+12,cy:cy+22,r:4,fill:"#3a3f4f"}));
      root.appendChild(g);});
    var stack={};Object.keys(st.hands||{}).forEach(function(nm){var s=st.hands[nm];if(s==null)return;var k=String(s),lvl=stack[k]||0;stack[k]=lvl+1;
      var x=sx(s),y=cy-30-lvl*19,c=HAND[nm]||"#22b866",w=nm.length*7.4+12;
      root.appendChild(svg("rect",{x:x-w/2,y:y-14,width:w,height:17,rx:5,fill:c}));
      if(lvl===0)root.appendChild(svg("path",{d:"M"+(x-5)+","+(y+3)+" l5,6 l5,-6 z",fill:c}));
      root.appendChild(svg("text",{x:x,y:y-1.5,"text-anchor":"middle","font-size":12,"font-weight":900,fill:"#fff","font-family":"ui-monospace,Menlo,monospace",text:nm}));});
  }
  return {el:wrap,draw:draw};
}
function reach(next,from){var out=[],seen={},c=from;while(typeof c==="number"&&!seen[c]){seen[c]=1;out.push(c);c=next[c];}return {list:out,cycle:typeof c==="number"};}
function note(t){return el("div",{cls:"ll-note",text:t||""});}

/* python helpers loaded under every typing scene */
var LLPY="class ListNode:\n    def __init__(self, val=0, next=None):\n        self.val = val\n        self.next = next\n\ndef build(vals):\n    head = None\n    for v in reversed(vals):\n        head = ListNode(v, head)\n    return head\n\ndef dump(node):\n    out = []\n    while node and len(out) < 1000:\n        out.append(node.val)\n        node = node.next\n    return out\n";

/* ---------- 1. hook: flip car 1 too early ---------- */
scenes.push({id:"hook",phase:"hook",kind:"check",
  say:"All aboard! This is LeetCode 206, Reverse Linked List, in costume: each car only knows the car behind it, through its coupler `next`. You want the train to run 4, 3, 2, 1.",
  prompt:"Tap **Flip car 1** to point its coupler at None. Then pick what you should have held first.",
  explain:"Hold car 2 first. Once car 1 points backward, nothing else leads to car 2, so you keep a spare hand on it. We'll call that hand `nxt`.",
  more:"A linked list has no index. `head` is the only way in, and every other car is reached by following `next` one coupler at a time.",
  mount:function(stage,api){
    var tr=train([1,2,3,4]),flipped=false,pick=null,nt=note("head → 1 → 2 → 3 → 4 → None");
    var bF=el("button",{cls:"k-btn alt",text:"Flip car 1",onclick:function(){flip();K.beep("step");}});
    var t=K.tiles({items:[{label:"car 2",value:"c2"},{label:"car 4, the last car",value:"c4"},{label:"nothing, flip car 4 first",value:"f4"}],onChange:function(v){pick=v[0]||null;paint();}});
    stage.appendChild(tr.el);stage.appendChild(nt);stage.appendChild(el("div",{cls:"ll-acts"},bF));stage.appendChild(t.el);
    function draw(){tr.draw(flipped?{next:["L",2,3,"R"],lost:{1:1,2:1,3:1},showLost:true,hands:{head:0}}:{next:[1,2,3,"R"],hands:{head:0}});}
    function flip(){flipped=true;bF.disabled=true;nt.textContent="Cars 2, 3, 4 rolled away. Nothing points at car 2 now.";draw();paint();}
    function paint(){t.el.style.opacity=flipped?1:.45;api.ready(flipped&&!!pick);}
    function init(){flipped=false;pick=null;bF.disabled=false;t.set([]);t.mark(function(){return null;});nt.textContent="head → 1 → 2 → 3 → 4 → None";draw();paint();}
    init();
    var WHY={c4:"Holding car 4 doesn't help: cars 2 and 3 are only reachable from car 1's coupler, which you just flipped.",f4:"You can't reach car 4 without walking through cars 1 to 3, and walking needs their couplers."};
    return {check:function(){if(pick==="c2"){t.mark(function(v){return v==="c2"?"good":null;});return {ok:true};}t.mark(function(v){return v===pick?"bad":null;});return {ok:false,why:WHY[pick]};},
      retry:function(){t.mark(function(){return null;});},reset:init,
      solve:function(){init();flip();t.set(["c2"]);},wrong:function(){init();flip();t.set(["c4"]);},
      reveal:async function(){init();await wait(300);flip();await wait(500);t.set(["c2"]);}};
  }});

/* ---------- 2. explore: the 4-line dance ---------- */
var LINES=[["save","nxt = cur.next"],["flip","cur.next = prev"],["prev","prev = cur"],["step","cur = nxt"]];
scenes.push({id:"dance",phase:"explore",kind:"auto",
  say:"Three hands do the whole job: `prev`, `cur` and `nxt`. Every car gets the same four lines, in one safe order.",
  prompt:"Tap the lines in a safe order, car after car, until `cur` falls off the end.",
  explain:"Save, flip, step, step. When `cur` reaches None, `prev` is holding the new front car. That's O(n) time and O(1) extra space.",
  more:"Recursive version: reverse the rest first, then `head.next.next = head` and `head.next = None`. Same O(n) time, but O(n) stack space.",
  mount:function(stage,api){
    var V=[1,2,3],tr=train(V),nx,prev,cur,nxt,phase,nt=note();
    var btns=LINES.map(function(L){return el("button",{cls:"k-btn dim",text:L[1],onclick:function(){act(L[0]);}});});
    stage.appendChild(tr.el);stage.appendChild(nt);stage.appendChild(el("div",{cls:"ll-acts"},btns));
    function draw(){var h={prev:prev,cur:cur};if(nxt!=null)h.nxt=nxt;tr.draw({next:nx,hands:h});
      nt.textContent=cur==="R"?"cur is None. Return prev.":"working on car "+V[cur];btns.forEach(function(b){b.disabled=cur==="R";});}
    function init(){nx=[1,2,"R"];prev="L";cur=0;nxt=null;phase=0;draw();}
    init();
    function act(k){if(cur==="R")return;var want=LINES[phase][0],c="car "+V[cur];
      if(k!==want){var m={
        save:"You're already holding the next car in `nxt`. Use it.",
        flip:phase===0?"Save `nxt = cur.next` first, or every car after "+c+" rolls away.":c+" already points back.",
        prev:phase<2?"Flip first. "+c+" has to point at the old `prev`, so don't move `prev` yet.":"`prev` is already on "+c+".",
        step:phase===0?"`nxt` isn't saved yet, so there's nowhere to step.":"Move `prev = cur` first, or nothing remembers "+c+"."}[k];
        api.miss(m);return;}
      if(k==="save")nxt=nx[cur];else if(k==="flip")nx[cur]=prev;else if(k==="prev")prev=cur;else{cur=nxt;nxt=null;}
      phase=(phase+1)%4;K.beep("step");draw();if(cur==="R")api.done(true);}
    async function auto(d){init();for(var i=0;i<12;i++){await wait(d);act(LINES[phase][0]);}}
    return {reset:init,solve:function(){return auto(0);},reveal:function(){return auto(330);},wrong:function(){init();act("flip");}};
  }});

/* ---------- 3. name: holes in reverseList, then run it ---------- */
scenes.push({id:"code",phase:"name",kind:"check",
  say:"That dance is the whole algorithm, LeetCode 206 in Python. Three holes are left.",
  prompt:"Tap a **?**, then a block to fill it. Then **Check** to run it on 1, 2, 3, 4.",
  explain:"`nxt = cur.next`, `cur.next = prev`, `return prev`. When the loop ends `cur` is None, and `prev` is the new front car.",
  more:"`prev` starts at None because the old front car becomes the new last car, and the last car points at None.",
  mount:function(stage,api){
    var V=[1,2,3,4],fill={a:null,b:null,c:null},cur="a";
    var BL=["cur.next","prev","cur","head","None"].map(function(x){return {label:x,value:x};});
    var cv=K.code(["def reverseList(head):","    prev, cur = None, head","    while cur:","        nxt = {{a}}","        cur.next = {{b}}","        prev = cur","        cur = nxt","    return {{c}}"],{onHole:function(h){cur=h;paint();}});
    var tl=K.tiles({items:BL,onChange:function(v){if(!v.length)return;fill[cur]=v[0];var nx=["a","b","c"].filter(function(h){return !fill[h];})[0];if(nx)cur=nx;tl.set([]);paint();K.beep("tap");}});
    var tr=train(V),out=note("head → 1 → 2 → 3 → 4");
    stage.appendChild(tr.el);stage.appendChild(out);stage.appendChild(cv.el);stage.appendChild(tl.el);
    function paint(){["a","b","c"].forEach(function(h){var e=cv.hole(h);e.textContent=fill[h]||"?";e.className="k-hole"+(fill[h]?" full":"")+(cur===h?" sel":"");});api.ready(!!(fill.a&&fill.b&&fill.c));}
    function home(){tr.draw({next:[1,2,3,"R"],hands:{head:0}});out.textContent="head → 1 → 2 → 3 → 4";}
    home();paint();
    function ev(e,env,nx){if(e==="cur.next")return nx[env.cur];if(e==="None")return "L";if(e==="head")return 0;return env[e];}
    async function run(d){var nx=[1,2,3,"R"],env={prev:"L",cur:0,nxt:null},steps=0;home();
      while(typeof env.cur==="number"&&steps<8){env.nxt=ev(fill.a,env,nx);nx[env.cur]=ev(fill.b,env,nx);env.prev=env.cur;env.cur=env.nxt;steps++;
        tr.draw({next:nx,hands:{prev:env.prev,cur:env.cur}});await wait(d);}
      if(steps>=8){out.textContent="⏳ still looping…";return {ok:false,why:"It never finished: `cur` stopped moving forward. `nxt` must save `cur.next`, the car ahead, before the flip."};}
      var r=ev(fill.c,env,nx),R=reach(nx,r),txt=R.list.map(function(i){return V[i];}).join(" → ");
      out.textContent="returned: "+(R.list.length?txt+(R.cycle?" → … (loops forever)":""):"None");
      var good=!R.cycle&&R.list.map(function(i){return V[i];}).join()==="4,3,2,1";
      if(good)return {ok:true};
      if(fill.a!=="cur.next")return {ok:false,why:"`nxt` has to save `cur.next` before the flip, or the cars ahead are lost."};
      if(fill.b!=="prev")return {ok:false,why:"Each coupler should point back at `prev`, the car you just left."};
      return {ok:false,why:"When the loop ends `cur` is None. `prev` is holding the new front car, so return that."};}
    return {check:function(){return run(LAB.fast?0:380);},retry:function(){home();paint();},
      reset:function(){fill={a:null,b:null,c:null};cur="a";home();paint();},
      solve:function(){fill={a:"cur.next",b:"prev",c:"prev"};paint();},wrong:function(){fill={a:"cur.next",b:"prev",c:"cur"};paint();},
      reveal:async function(){fill={a:"cur.next",b:"prev",c:"prev"};paint();await run(300);}};
  }});

/* ---------- 4 + 8. merge sorted trains behind a dummy engine ---------- */
function mergeScene(cfg){
  return {id:cfg.id,phase:"practice",kind:"auto",say:cfg.say,prompt:cfg.prompt,explain:cfg.explain,more:cfg.more,
    mount:function(stage,api){
      var T,M,rows=el("div",{cls:"ll-rows","data-visual":"1"}),acts=el("div",{cls:"ll-acts"}),nt=note(),btns=[];
      stage.appendChild(rows);stage.appendChild(nt);stage.appendChild(acts);
      var rest=el("button",{cls:"k-btn ok",text:"tail.next = the rest",onclick:function(){hook();}});
      cfg.lists.forEach(function(_,k){var b=el("button",{cls:"k-btn",onclick:function(){take(k);}});btns.push(b);acts.appendChild(b);});
      if(cfg.rest)acts.appendChild(rest);
      function car(v,k,extra){return el("span",{cls:"ll-car"+(extra||""),style:{background:CAR[(k*3+1)%8]},text:String(v)});}
      function row(lab,items,k){var r=el("div",{cls:"ll-row"},el("span",{cls:"ll-lab",text:lab}));
        if(!items.length)r.appendChild(el("span",{cls:"ll-car e",text:"None"}));
        items.forEach(function(it,i){if(i)r.appendChild(el("span",{cls:"ll-ar",text:"→"}));r.appendChild(it);});return r;}
      function left(){return T.filter(function(t){return t.length;}).length;}
      function draw(){rows.innerHTML="";T.forEach(function(t,k){rows.appendChild(row(cfg.names[k],t.map(function(v){return car(v,k);}),k));});
        var m=[el("span",{cls:"ll-car d"+(M.length?"":" t"),text:"dummy"})].concat(M.map(function(x,i){return car(x.v,x.k,i===M.length-1?" t":"");}));
        rows.appendChild(row("merged",m));
        btns.forEach(function(b,k){b.textContent=T[k].length?"take "+T[k][0]+" ("+cfg.names[k]+")":cfg.names[k]+" empty";b.disabled=!T[k].length||(cfg.rest&&left()===1);});
        rest.disabled=left()!==1;
        var fr=T.map(function(t){return t[0];}).filter(function(v){return v!=null;});
        nt.textContent=left()?(cfg.heap?"heap of fronts: "+fr.slice().sort(function(a,b){return a-b;}).join(", "):"tail is on "+(M.length?M[M.length-1].v:"dummy")):"return dummy.next";}
      function init(){T=cfg.lists.map(function(l){return l.slice();});M=[];draw();}
      init();
      function min(){var b=-1;T.forEach(function(t,k){if(t.length&&(b<0||t[0]<T[b][0]))b=k;});return b;}
      function take(k){if(!T[k].length)return;var b=min();
        if(T[k][0]>T[b][0]){api.miss(T[k][0]+" is bigger than "+T[b][0]+". The smallest front car goes next, so the merged train stays sorted.");return;}
        M.push({v:T[k].shift(),k:k});K.beep("step");draw();if(!left())api.done(true);}
      function hook(){var k=T.findIndex(function(t){return t.length;});if(k<0)return;T[k].forEach(function(v){M.push({v:v,k:k});});T[k]=[];K.beep("step");draw();api.done(true);}
      async function auto(d){init();while(left()){await wait(d);if(cfg.rest&&left()===1)hook();else take(min());}}
      return {reset:init,solve:function(){return auto(0);},reveal:function(){return auto(380);},
        wrong:function(){init();for(var g=0;g<9;g++){var b=min(),o=T.findIndex(function(t,k){return k!==b&&t.length&&t[0]>T[b][0];});if(o>=0){take(o);return;}take(b);}}};
    }};
}
scenes.push(mergeScene({id:"merge",lists:[[1,2,4],[1,3,4]],names:["list1","list2"],rest:true,
  say:"New job, LeetCode 21: merge two sorted trains into one sorted train. Start behind a fake engine called `dummy`, so the first real car has something to hook onto.",
  prompt:"Tap the train whose front car is smaller. When one runs out, hook on the rest in one move.",
  explain:"Return `dummy.next`, the first real car. The dummy means no special case for the very first car or an empty list.",
  more:"`tail.next = list1 or list2` hooks the whole leftover train at once. It's already sorted, so there's nothing left to compare."}));

/* ---------- 5. practice: Add Two Numbers ---------- */
scenes.push({id:"add",phase:"practice",kind:"auto",
  say:"LeetCode 2, Add Two Numbers. Each train is a number stored backwards: 2 → 4 → 3 means 342. Add car by car like on paper, carrying the 1.",
  prompt:"For each column, pick the digit to write and the carry.",
  explain:"7 → 0 → 8, which is 807 = 342 + 465. Write `total % 10`, carry `total // 10`, and keep going while there's a car or a carry left.",
  more:"If a carry is left after both trains end, it becomes one more car: 99 + 1 is 9 → 9 plus 1 → 0 → 0 → 1.",
  mount:function(stage,api){
    var A=[2,4,3],B=[5,6,4],STEPS=[[["7, carry 0","ok"],["0, carry 7","x"],["7, carry 1","x"]],[["10, carry 0","x"],["0, carry 1","ok"],["1, carry 0","x"]],[["7, carry 0","x"],["8, carry 0","ok"],["8, carry 1","x"]]];
    var g=el("div",{cls:"ll-grid","data-visual":"1"}),acts=el("div",{cls:"ll-acts"}),nt=note(),i,carry,res;
    stage.appendChild(g);stage.appendChild(nt);stage.appendChild(acts);
    function cell(t,c){return el("div",{cls:"c"+(c||""),text:t});}
    function draw(){g.innerHTML="";
      g.appendChild(el("div",{cls:"h",text:"l1 (342)"}));A.forEach(function(d,k){g.appendChild(cell(d,k===i?" on":""));});
      g.appendChild(el("div",{cls:"h",text:"l2 (465)"}));B.forEach(function(d,k){g.appendChild(cell(d,k===i?" on":""));});
      g.appendChild(el("div",{cls:"h",text:"carry in"}));[0,1,2].forEach(function(k){g.appendChild(cell(k<=i?(k===0?0:res.c[k-1]):"",k<=i?"":" e"));});
      g.appendChild(el("div",{cls:"h",text:"result"}));[0,1,2].forEach(function(k){g.appendChild(cell(k<res.d.length?res.d[k]:"?",k<res.d.length?" f":" e"));});
      acts.innerHTML="";
      if(i<3){var tot=A[i]+B[i]+carry;nt.textContent=A[i]+" + "+B[i]+" + carry "+carry+" = "+tot;
        STEPS[i].forEach(function(o){acts.appendChild(el("button",{cls:"k-btn",text:"write "+o[0],onclick:function(){act(o);}}));});}
      else nt.textContent="7 → 0 → 8 is 807";}
    function init(){i=0;carry=0;res={d:[],c:[]};draw();}
    init();
    function act(o){if(i>=3)return;var tot=A[i]+B[i]+carry;
      if(o[1]!=="ok"){api.miss(tot+" splits into "+(tot%10)+" written here and "+Math.floor(tot/10)+" carried to the next car."+(i===2&&o[0]==="7, carry 0"?" Don't forget the carry coming in.":""));return;}
      res.d.push(tot%10);carry=Math.floor(tot/10);res.c.push(carry);i++;K.beep("step");draw();if(i>=3)api.done(true);}
    async function auto(d){init();while(i<3){await wait(d);act(STEPS[i].filter(function(o){return o[1]==="ok";})[0]);}}
    return {reset:init,solve:function(){return auto(0);},reveal:function(){return auto(500);},wrong:function(){init();act(STEPS[0][1]);}};
  }});

/* ---------- 6. practice: Copy List with Random Pointer ---------- */
scenes.push({id:"copy",phase:"practice",kind:"check",
  say:"LeetCode 138: copy a train where every car also has a `random` coupler to any car, or None. Pass 1 already built the copies and a dict `old_to_new`.",
  prompt:"Tap a copy, then the car its `random` should point at. Set all three.",
  explain:"A′ → C′, B′ → A′, C′ → None. Each copy points at `old_to_new[old.random]`, never at a car from the old train.",
  more:"Two passes: first make every copy and fill the dict, then wire `next` and `random` through the dict. O(n) time and O(n) space.",
  mount:function(stage,api){
    var N=["A","B","C"],RND=[2,0,null],ANS=["C2","A2","none"];
    var bank=[{label:"A",value:"A"},{label:"C",value:"C"},{label:"A′",value:"A2"},{label:"C′",value:"C2"},{label:"None",value:"none"}];
    var fill=[null,null,null],cur=0,marks=null;
    var S=svg("svg",{viewBox:"0 0 300 196",width:"100%","data-visual":"copy",style:"display:block;max-width:340px;margin:0 auto;overflow:visible"});
    function X(i){return 60+i*90;}
    function carAt(root,i,y,lab,c){root.appendChild(svg("rect",{x:X(i)-24,y:y-17,width:48,height:34,rx:8,fill:c,stroke:"rgba(0,0,0,.18)","stroke-width":2}));
      root.appendChild(svg("text",{x:X(i),y:y+6,"text-anchor":"middle","font-size":16,"font-weight":900,fill:"#fff",text:lab}));}
    function arc(root,i,j,y,up,c){var s=up?-1:1,yy=y+s*17;
      if(j===null){root.appendChild(svg("text",{x:X(i),y:yy+s*14,"text-anchor":"middle","font-size":11,"font-weight":800,fill:c,text:"None"}));return;}
      if(i===j)return;var hh=20+Math.abs(j-i)*8;
      root.appendChild(svg("path",{d:"M"+(X(i)+(j>i?8:-8))+","+yy+" Q"+((X(i)+X(j))/2)+","+(yy+s*hh*1.6)+" "+(X(j)+(j>i?-8:8))+","+yy,fill:"none",stroke:c,"stroke-width":2.5,"stroke-dasharray":"5 3"}));
      root.appendChild(svg("circle",{cx:X(j)+(j>i?-8:8),cy:yy,r:3.5,fill:c}));}
    function draw(){S.innerHTML="";
      [56,150].forEach(function(y,row){for(var i=0;i<3;i++){carAt(S,i,y,N[i]+(row?"′":""),row?"#2ec4b6":"#a77bff");
        if(i<2)S.appendChild(svg("line",{x1:X(i)+24,y1:y,x2:X(i+1)-24,y2:y,stroke:"#7b8090","stroke-width":3}));}});
      for(var i=0;i<3;i++)arc(S,i,RND[i],56,true,"#ff8a00");
      fill.forEach(function(f,i){if(!f)return;var j=f==="none"?null:f==="A2"||f==="A"?0:2;arc(S,i,j,150,false,f.length===1?"#ff5c5c":"#ff8a00");});
      S.appendChild(svg("text",{x:6,y:60,"font-size":11,"font-weight":800,fill:"#7b8090",text:"old"}));S.appendChild(svg("text",{x:6,y:154,"font-size":11,"font-weight":800,fill:"#7b8090",text:"copy"}));}
    var dict=el("div",{cls:"ll-note",text:"old_to_new = {A: A′, B: B′, C: C′}"});
    stage.appendChild(S);stage.appendChild(dict);
    var rows=[0,1,2].map(function(i){var sl=el("span",{cls:"sl"});var b=el("button",{cls:"ll-mrow",onclick:function(){cur=i;marks=null;paint();}},el("span",{cls:"nm",text:N[i]+"′.random"}),sl);stage.appendChild(b);return {b:b,sl:sl};});
    var tl=K.tiles({items:bank,onChange:function(v){if(!v.length)return;fill[cur]=v[0];marks=null;var nx=fill.indexOf(null);if(nx>=0)cur=nx;tl.set([]);K.beep("tap");paint();}});
    stage.appendChild(tl.el);
    function lab(v){return bank.filter(function(b){return b.value===v;})[0].label;}
    function paint(){rows.forEach(function(r,i){r.sl.textContent=fill[i]?lab(fill[i]):"tap, then a car";r.sl.style.color=fill[i]?"#23252b":"#9aa0b2";
      r.b.style.borderColor=marks?(marks[i]?"#22b866":"#ff5c5c"):(i===cur?"#5b8cff":"#dfe2ea");});draw();api.ready(fill.indexOf(null)<0);}
    paint();
    function setAll(a){fill=a.slice();marks=null;paint();}
    return {check:function(){marks=fill.map(function(f,i){return f===ANS[i];});paint();var b=marks.indexOf(false);if(b<0)return {ok:true};
        if(fill[b].length===1)return {ok:false,why:N[b]+"′ points into the **old** train. Copies may only point at copies: `old_to_new["+N[b]+".random]`."};
        return {ok:false,why:N[b]+".random is "+(RND[b]===null?"None":N[RND[b]])+", so "+N[b]+"′.random is "+(RND[b]===null?"None":N[RND[b]]+"′")+"."};},
      retry:function(){marks=null;paint();},reset:function(){cur=0;setAll([null,null,null]);},
      solve:function(){setAll(ANS);},wrong:function(){setAll(["C","A2","none"]);},
      reveal:async function(){for(var i=0;i<3;i++){fill[i]=ANS[i];paint();await wait(300);}}};
  }});

/* ---------- 7. practice: LRU Cache ---------- */
scenes.push({id:"lru",phase:"practice",kind:"auto",
  say:"LeetCode 146, LRU Cache: a depot with room for 2 cars. A dict finds any car in O(1), and a doubly linked list keeps them in order of last use.",
  prompt:"Tap **Next op**. When the depot is full, tap the car to send away.",
  explain:"Every `get` or `put` moves that car to the front, so the back is always the least recently used. The dict jumps to a car, and the two-way couplers unhook it in O(1).",
  more:"In Python, `collections.OrderedDict` with `move_to_end` and `popitem(last=False)` is the same structure, ready-made.",
  mount:function(stage,api){
    var OPS=[["put",1],["put",2],["get",1],["put",3],["get",2],["put",4]],i,order,log,waiting;
    var lot=el("div",{cls:"ll-lot","data-visual":"1"}),lg=el("div",{cls:"ll-log"}),nt=note();
    var bN=el("button",{cls:"k-btn",text:"Next op ▶",onclick:function(){next();}});
    stage.appendChild(el("div",{cls:"ll-note",style:{marginTop:0},text:"front (newest)  ⟷  back (oldest)"}));stage.appendChild(lot);stage.appendChild(nt);
    stage.appendChild(el("div",{cls:"ll-acts"},bN));stage.appendChild(lg);
    function draw(){lot.innerHTML="";order.forEach(function(k,j){if(j)lot.appendChild(el("span",{cls:"ll-ar",text:"⟷"}));
        lot.appendChild(el("button",{cls:"ll-car",style:{background:CAR[k]},text:"key "+k,onclick:function(){evict(k);}}));});
      if(!order.length)lot.appendChild(el("span",{cls:"ll-car e",text:"empty"}));
      nt.textContent=waiting?"Depot full: tap a car to send away":i<OPS.length?"next: "+OPS[i][0]+"("+OPS[i][1]+")":"All ops done.";
      lg.textContent=log.slice(-3).join("\n");bN.disabled=waiting||i>=OPS.length;}
    function init(){i=0;order=[];log=[];waiting=false;draw();}
    init();
    function next(){if(waiting||i>=OPS.length)return;var op=OPS[i],k=op[1];
      if(op[0]==="get"){var j=order.indexOf(k);if(j<0)log.push("get("+k+") → -1, not here");else{order.splice(j,1);order.unshift(k);log.push("get("+k+") → hit, move to front");}i++;}
      else{if(order.length>=2){waiting=true;draw();return;}order.unshift(k);log.push("put("+k+") → front");i++;}
      K.beep("step");draw();if(i>=OPS.length)api.done(true);}
    function evict(k){if(!waiting)return;var back=order[order.length-1];
      if(k!==back){api.miss("Key "+k+" was used more recently. Send away the car at the **back**, the least recently used.");return;}
      order.pop();var nk=OPS[i][1];order.unshift(nk);log.push("put("+nk+") → evict "+k+", front");waiting=false;i++;K.beep("step");draw();if(i>=OPS.length)api.done(true);}
    async function auto(d){init();while(i<OPS.length){await wait(d);if(waiting)evict(order[order.length-1]);else next();}}
    return {reset:init,solve:function(){return auto(0);},reveal:function(){return auto(450);},wrong:function(){init();next();next();next();next();evict(order[0]);}};
  }});

/* ---------- 8. practice: merge k trains (heap preview) ---------- */
scenes.push(mergeScene({id:"mergek",lists:[[1,4,5],[1,3,4],[2,6]],names:["a","b","c"],heap:true,
  say:"LeetCode 23 is the same merge with k trains. Comparing every front car each time is slow, so a heap keeps the fronts and hands you the smallest.",
  prompt:"Tap the train with the smallest front car until every car is merged.",
  explain:"Same dummy, same tail. Each pick pops the heap's smallest front and pushes that train's next car, so it's O(n log k) for n cars in total.",
  more:"In Python: push `(node.val, i, node)` into `heapq`. The `i` breaks ties, since two nodes can't be compared. The Heap lesson builds this for real."}));

/* ---------- 9. make: type 206 ---------- */
scenes.push(PYCODE.scene({id:"type206",phase:"make",
  say:"Your turn to type it. `ListNode`, `build` and `dump` are already loaded, so the tests can hand you plain lists.",
  prompt:"Write `reverseList(head)` with `prev`, `cur` and `nxt`, then press **Check** to run 4 tests.",
  explain:"LeetCode 206, written by you. Now the boss: the same loop with one line missing.",
  more:"`build([1, 2, 3])` makes the train and `dump(node)` turns it back into a list. On LeetCode the train arrives already built.",
  lc:"206 · Reverse Linked List",task:"Reverse the list and return the new head. Tests call `dump(reverseList(build(vals)))`.",
  example:"<code>[1,2,3,4,5]</code> → <code>[5,4,3,2,1]</code>",
  fn:"run",call:"reverseList",hidden:LLPY+"\ndef run(vals):\n    return dump(reverseList(build(vals)))\n",
  starter:"def reverseList(head):\n    ",
  solution:"def reverseList(head):\n    prev, cur = None, head\n    while cur:\n        nxt = cur.next\n        cur.next = prev\n        prev = cur\n        cur = nxt\n    return prev",
  wrongCode:"def reverseList(head):\n    prev, cur = None, head\n    while cur:\n        cur.next = prev\n        prev = cur\n        cur = cur.next\n    return prev",
  tests:[{args:[[1,2,3,4,5]],want:[5,4,3,2,1]},{args:[[1,2]],want:[2,1]},{args:[[]],want:[]},{args:[[7]],want:[7]}]}));

/* ---------- 10. boss: forgot to save nxt ---------- */
scenes.push({id:"trap",phase:"boss",kind:"check",
  say:"Boss time. A classmate skipped `nxt` to save a line: after the flip, they step with `cur = cur.next`.",
  prompt:"Predict what it returns for 1, 2, 3, 4, then **Check** to run it.",
  explain:"Just car 1. The flip erased car 1's only link forward, then `cur = cur.next` read the new link: None. Save `nxt` before you flip, always.",
  more:"No crash and no error, just a short answer. That's why this bug survives: the code runs and looks fine on a one-car test.",
  mount:function(stage,api){
    var V=[1,2,3,4],pick=null;
    var cv=K.code(["def reverseList(head):","    prev, cur = None, head","    while cur:","        cur.next = prev","        prev = cur","        cur = cur.next","    return prev"]);
    var tr=train(V),out=note("head → 1 → 2 → 3 → 4");
    var t=K.tiles({items:[{label:"4 → 3 → 2 → 1",value:"ok"},{label:"1",value:"one"},{label:"None",value:"none"},{label:"never stops",value:"loop"}],onChange:function(v){pick=v[0]||null;api.ready(!!pick);}});
    stage.appendChild(cv.el);stage.appendChild(t.el);stage.appendChild(tr.el);stage.appendChild(out);
    function home(){tr.draw({next:[1,2,3,"R"],hands:{head:0}});out.textContent="head → 1 → 2 → 3 → 4";cv.clear();}
    home();
    async function run(d){home();var nx=[1,2,3,"R"];await wait(d);
      cv.clear();cv.on(4);nx[0]="L";tr.draw({next:nx,hands:{prev:"L",cur:0},lost:{1:1,2:1,3:1},showLost:true});out.textContent="car 1 now points at None";await wait(d*1.4);
      cv.clear();cv.on(5);tr.draw({next:nx,hands:{prev:0,cur:0},lost:{1:1,2:1,3:1},showLost:true});await wait(d);
      cv.clear();cv.on(6);tr.draw({next:nx,hands:{prev:0,cur:"L"},lost:{1:1,2:1,3:1},showLost:true});out.textContent="cur = cur.next = None, loop ends";await wait(d*1.4);
      cv.clear();cv.on(7);out.textContent="returned: 1   (cars 2, 3, 4 lost)";}
    return {check:async function(){await run(LAB.fast?0:600);
        if(pick==="one"){t.mark(function(v){return v==="one"?"good":null;});return {ok:true};}
        t.mark(function(v){return v===pick?"bad":null;});
        return {ok:false,why:"After `cur.next = prev`, car 1's coupler is None, so `cur = cur.next` jumps straight to None. The loop ends after one car and returns just 1."};},
      retry:function(){t.mark(function(){return null;});home();},reset:function(){t.set([]);t.mark(function(){return null;});home();},
      solve:function(){t.set(["one"]);},wrong:function(){t.set(["ok"]);},
      reveal:async function(){t.set(["one"]);await run(450);}};
  }});

/* ---------- 11. boss: type 21 cold ---------- */
scenes.push(PYCODE.scene({id:"type21",phase:"boss",peek:false,
  say:"Final boss: Merge Two Sorted Lists from a blank page. Dummy engine, a `tail` hand, take the smaller front, then hook on the rest.",
  prompt:"Write `mergeTwoLists(list1, list2)`, then press **Check** to run 4 tests.",
  explain:"LeetCode 21, typed cold. Last screen: one move for every problem in this group.",
  more:"`dummy = tail = ListNode()` makes one fake car with two hands on it. `tail` walks, `dummy` stays put so you can return `dummy.next`.",
  lc:"21 · Merge Two Sorted Lists",task:"Merge two sorted lists into one sorted list and return its head. `ListNode`, `build` and `dump` are loaded.",
  example:"<code>[1,2,4], [1,3,4]</code> → <code>[1,1,2,3,4,4]</code>",
  fn:"run",call:"mergeTwoLists",hidden:LLPY+"\ndef run(a, b):\n    return dump(mergeTwoLists(build(a), build(b)))\n",
  starter:"def mergeTwoLists(list1, list2):\n    ",
  solution:"def mergeTwoLists(list1, list2):\n    dummy = tail = ListNode()\n    while list1 and list2:\n        if list1.val <= list2.val:\n            tail.next = list1\n            list1 = list1.next\n        else:\n            tail.next = list2\n            list2 = list2.next\n        tail = tail.next\n    tail.next = list1 or list2\n    return dummy.next",
  wrongCode:"def mergeTwoLists(list1, list2):\n    dummy = tail = ListNode()\n    while list1 and list2:\n        if list1.val <= list2.val:\n            tail.next = list1\n            list1 = list1.next\n        else:\n            tail.next = list2\n            list2 = list2.next\n        tail = tail.next\n    return dummy.next",
  tests:[{args:[[1,2,4],[1,3,4]],want:[1,1,2,3,4,4]},{args:[[],[]],want:[]},{args:[[],[0]],want:[0]},{args:[[5],[1,2,9]],want:[1,2,5,9]}]}));

/* ---------- 12. recap ---------- */
scenes.push({id:"recap",phase:"recap",kind:"check",
  say:"Seven problems, one skill: never let go of a car you still need. LeetCode 25 reverses k cars at a time, using the 206 dance on each chunk.",
  prompt:"Tap a problem, then its move. Match all seven.",
  explain:"Save-flip-step, dummy plus tail, digit plus carry, an old-to-new dict, dict plus two-way list, a heap of fronts, and reversing in chunks. Next lesson: fast and slow pointers.",
  more:"LeetCode 25: count k cars ahead, reverse just those with the 206 loop, hook the reversed chunk onto the previous one, and repeat. Fewer than k left? Leave them as they are.",
  mount:function(stage,api){
    var probs=[["206 Reverse","flip"],["21 Merge Two","dummy"],["2 Add Two Numbers","carry"],["138 Copy Random","dict"],["146 LRU Cache","lru"],["23 Merge k","heap"],["25 Reverse k-Group","chunk"]];
    var items=[{label:"save, flip, step",value:"flip"},{label:"dummy + smaller front",value:"dummy"},{label:"digit + carry",value:"carry"},{label:"old → new dict",value:"dict"},{label:"dict + two-way list",value:"lru"},{label:"heap of fronts",value:"heap"},{label:"reverse k, reconnect",value:"chunk"}];
    var fill=probs.map(function(){return null;}),cur=0,marks=null;
    var rows=probs.map(function(p,i){var sl=el("span",{cls:"sl"});var b=el("button",{cls:"ll-mrow","data-visual":"1",onclick:function(){cur=i;marks=null;paint();}},el("span",{cls:"nm",text:p[0]}),sl);stage.appendChild(b);return {b:b,sl:sl};});
    var bank=K.tiles({items:items,onChange:function(v){if(!v.length)return;fill[cur]=v[0];marks=null;var nx=fill.indexOf(null);if(nx>=0)cur=nx;bank.set([]);K.beep("tap");paint();}});
    stage.appendChild(bank.el);
    function lab(v){return items.filter(function(x){return x.value===v;})[0].label;}
    function paint(){rows.forEach(function(r,i){r.sl.textContent=fill[i]?lab(fill[i]):"tap, then a move";r.sl.style.color=fill[i]?"#23252b":"#9aa0b2";
      r.b.style.borderColor=marks?(marks[i]?"#22b866":"#ff5c5c"):(i===cur?"#5b8cff":"#dfe2ea");});api.ready(fill.indexOf(null)<0);}
    paint();
    var WHY={flip:"walks with prev, cur and nxt",dummy:"builds behind a dummy and takes the smaller front",carry:"writes a digit and carries the rest",dict:"maps each old car to its copy",lru:"pairs a dict with a two-way list",heap:"keeps every front car in a heap",chunk:"reverses k cars, then hooks the chunk back on"};
    function setAll(a){fill=a.slice();marks=null;paint();}
    return {check:function(){marks=probs.map(function(p,i){return fill[i]===p[1];});paint();var b=marks.indexOf(false);if(b<0)return {ok:true};
        return {ok:false,why:probs[b][0]+" "+WHY[probs[b][1]]+". The move you picked "+WHY[fill[b]]+"."};},
      retry:function(){marks=null;paint();},reset:function(){cur=0;setAll(probs.map(function(){return null;}));},
      reveal:async function(){for(var i=0;i<probs.length;i++){fill[i]=probs[i][1];paint();await wait(200);}},
      solve:function(){setAll(probs.map(function(p){return p[1];}));},
      wrong:function(){var a=probs.map(function(p){return p[1];});a[5]="dummy";setAll(a);}};
  }});

window.LESSON={id:"linked-list-a",title:"Linked List A: Rewire the Pointers",emoji:"🚃",minutes:12,
  goal:"Reverse, merge and copy linked lists without ever losing a car.",
  review_next:["Reverse Linked List (LC 206)","Merge Two Sorted Lists (LC 21)","LRU Cache (LC 146)"],
  scenes:scenes};
})();
