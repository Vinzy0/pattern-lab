/* Two Pointers. Hand-made scenes. World: a gift shop shelf and a gift card that must be spent exactly. */
(function(){
var K=LAB.kit, el=K.el, svg=K.svg, wait=K.wait;
var peso=function(v){return "₱"+v;};
var COLORS=["#ff9f43","#5b8cff","#2ec4b6","#ff6fae","#a77bff","#ffd23f","#3ddc84","#ff7a7a"];

/* ---------- the recurring world: a shelf of gifts with two hands ---------- */
function shelf(prices,o){
  o=o||{};
  var n=prices.length,CW=66,W=n*CW+16,top=40,H=top+118;
  var wrap=el("div",{"data-visual":"shelf",style:{padding:"6px 0"}});
  var root=svg("svg",{viewBox:"0 0 "+W+" "+H,width:"100%",style:"display:block;max-width:"+Math.round(W*1.1)+"px;margin:0 auto;overflow:visible"});
  wrap.appendChild(root);
  var arcs=svg("g");
  root.appendChild(svg("rect",{x:2,y:top+72,width:W-4,height:9,rx:3,fill:"#c89b6d"}));
  root.appendChild(svg("rect",{x:2,y:top+81,width:W-4,height:5,rx:2,fill:"#a37548"}));
  var items=prices.map(function(p,i){
    var x=8+i*CW+CW/2,g=svg("g",{style:"transition:transform .25s ease,opacity .3s ease;cursor:"+(o.onTap?"pointer":"default")});
    var c=COLORS[(o.colorShift||0)+i&7];
    if(o.empty&&o.empty(i)){
      g.appendChild(svg("rect",{x:x-22,y:top+26,width:44,height:46,rx:8,fill:"#fff",stroke:"#b9bfd0","stroke-width":2,"stroke-dasharray":"5 4"}));
      g.appendChild(svg("text",{x:x,y:top+55,"text-anchor":"middle","font-size":16,"font-weight":900,fill:"#b9bfd0",text:String(i+1)}));
    } else {
    g.appendChild(svg("rect",{x:x-22,y:top+26,width:44,height:46,rx:8,fill:c,stroke:"rgba(0,0,0,.18)","stroke-width":2}));
    g.appendChild(svg("rect",{x:x-4,y:top+26,width:8,height:46,fill:"rgba(255,255,255,.6)"}));
    g.appendChild(svg("rect",{x:x-22,y:top+42,width:44,height:7,fill:"rgba(255,255,255,.6)"}));
    g.appendChild(svg("path",{d:"M"+(x-10)+","+(top+26)+" q10,-14 10,0 q0,-14 10,0",fill:"none",stroke:"rgba(255,255,255,.85)","stroke-width":3}));
    }
    var tagBg=svg("rect",{x:x-26,y:top+91,width:52,height:22,rx:6,fill:"#fff",stroke:"#d6d9e3","stroke-width":1.5});
    var tag=svg("text",{x:x,y:top+106.5,"text-anchor":"middle","font-size":13.5,"font-weight":800,fill:"#23252b",text:o.label?o.label(p,i):peso(p)});
    g.appendChild(tagBg);g.appendChild(tag);
    var ring=svg("rect",{x:x-27,y:top+19,width:54,height:58,rx:11,fill:"none",stroke:"#5b8cff","stroke-width":3.5,opacity:0});
    var strike=svg("path",{d:"M"+(x-24)+","+(top+30)+" L"+(x+24)+","+(top+70)+" M"+(x+24)+","+(top+30)+" L"+(x-24)+","+(top+70),stroke:"#ff5c5c","stroke-width":4,"stroke-linecap":"round",opacity:0});
    g.appendChild(ring);g.appendChild(strike);
    if(o.onTap)g.addEventListener("click",function(){o.onTap(i);});
    root.appendChild(g);
    return {g:g,x:x,ring:ring,strike:strike,tag:tag,tagBg:tagBg};
  });
  root.appendChild(arcs);
  function mkHand(label,color){
    var g=svg("g",{style:"transition:transform .35s cubic-bezier(.3,1.35,.5,1),opacity .2s;opacity:0"});
    g.appendChild(svg("path",{d:"M-15,-14 h30 v16 l-15,13 l-15,-13 z",fill:color,stroke:"#fff","stroke-width":2}));
    g.appendChild(svg("text",{x:0,y:-1,"text-anchor":"middle","font-size":13,"font-weight":900,fill:"#fff",text:label}));
    root.appendChild(g);return g;
  }
  var HL=mkHand(o.lName||"L","#3b6ff0"),HR=mkHand(o.rName||"R","#8c52f0");
  var api={el:wrap,svg:root,items:items,n:n,
    hands:function(l,r){
      if(l==null){HL.style.opacity=0;HR.style.opacity=0;return;}
      var off=l===r?11:0;
      HL.style.opacity=1;HR.style.opacity=1;
      HL.style.transform="translate("+(items[l].x-off*1.4)+"px,"+(top+4)+"px)";
      HR.style.transform="translate("+(items[r].x+off*1.4)+"px,"+(top+4)+"px)";
    },
    toss:function(i,on){items[i].strike.setAttribute("opacity",on===false?0:1);items[i].g.style.opacity=on===false?1:.32;},
    sel:function(i,on,color){var it=items[i];it.ring.setAttribute("opacity",on?1:0);if(color)it.ring.setAttribute("stroke",color);else it.ring.setAttribute("stroke","#5b8cff");it.g.style.transform=on?"translateY(-6px)":"";},
    clear:function(){items.forEach(function(it,i){api.sel(i,false);api.toss(i,false);});arcs.innerHTML="";},
    arc:function(i,j,text,color){
      var a=items[i].x,b=items[j].x,mid=(a+b)/2,h=Math.min(34,10+Math.abs(b-a)*.12),y=top+20;
      var p=svg("path",{d:"M"+a+","+y+" Q"+mid+","+(y-h*2)+" "+b+","+y,fill:"none",stroke:color||"#ff5c5c","stroke-width":2.5,"stroke-dasharray":"5 4"});
      arcs.appendChild(p);
      if(text){var tx=svg("text",{x:mid,y:y-h-3,"text-anchor":"middle","font-size":11,"font-weight":900,fill:color||"#ff5c5c",stroke:"#f5f6fa","stroke-width":4,"paint-order":"stroke",text:text});arcs.appendChild(tx);}
    },
    clearArcs:function(){arcs.innerHTML="";},
    setLabel:function(i,t){items[i].tag.textContent=t;},
    dim:function(i,on){items[i].g.style.opacity=on?.45:1;}
  };
  return api;
}
function note(text){return el("div",{cls:"k-note",text:text||""});}
function sumMeter(target,max){return K.meter({target:target,max:max,fmt:peso,label:"card"});}

/* run two pointers on an array; returns list of steps */
function runTP(a,t){var l=0,r=a.length-1,steps=[];while(l<r){var s=a[l]+a[r];steps.push({l:l,r:r,s:s});if(s===t)return {steps:steps,found:[l,r]};if(s<t)l++;else r--;}steps.push({l:l,r:r,s:null});return {steps:steps,found:null};}

/* =============================== SCENES =============================== */
var scenes=[];

/* 1. HOOK: spend the card exactly */
scenes.push({id:"hook",phase:"hook",kind:"check",
  say:"Welcome to my gift shop! Mika's birthday is tomorrow, and you've got a ₱500 gift card. My shelf is sorted cheapest to priciest.",
  prompt:"Cards give no change. Tap **two gifts** that add up to exactly ₱500.",
  explain:"₱190 + ₱310, Mika's covered! That's LeetCode 167, Two Sum II, in costume. Let's see how much work trying pairs really is.",
  more:"That's **brute force**: test pairs until one works. Fine for 6 gifts. With 6,000 gifts it's about 18 million pairs.",
  mount:function(stage,api){
    var P=[70,140,190,260,310,450],T=500,picks=[],tried={};
    var sh=shelf(P,{onTap:tap}),m=sumMeter(T,800),nt=note("Pairs tried: 0");
    stage.appendChild(sh.el);stage.appendChild(m.el);stage.appendChild(nt);api.hint(sh.items[0].g.firstChild,"tap a gift");
    function paint(){P.forEach(function(_,i){sh.sel(i,picks.indexOf(i)>=0);});var s=picks.reduce(function(a,i){return a+P[i];},0);m.set(s,{expr:picks.map(function(i){return peso(P[i]);}).join(" + ")||null});
      if(picks.length===2){tried[picks.slice().sort().join()]=1;}nt.textContent="Pairs tried: "+Object.keys(tried).length;api.ready(picks.length===2);}
    function tap(i){var k=picks.indexOf(i);if(k>=0)picks.splice(k,1);else{if(picks.length===2)picks.shift();picks.push(i);}K.beep("tap");paint();}
    paint();
    function set(a){picks=a.slice();paint();}
    return {
      check:function(){var s=P[picks[0]]+P[picks[1]];
        if(s===T)return {ok:true};
        picks.forEach(function(i){sh.sel(i,true,"#ff5c5c");});
        return {ok:false,why:peso(s)+" is "+(s>T?peso(s-T)+" over":peso(T-s)+" short")+". The card only pays exactly ₱500."};},
      retry:function(){paint();},
      reset:function(){picks=[];tried={};paint();},
      solve:function(){set([2,4]);},
      wrong:function(){set([0,5]);},
      reveal:async function(){set([2]);await wait(300);set([2,4]);await wait(300);}
    };
  }});

/* 2a. EXPLORE: build up how pairs grow, one gift at a time */
scenes.push({id:"grow",phase:"explore",kind:"explore",
  say:"You found it by trying pairs until one fit. That's called **brute force**, and computers do it too. But how many pairs are there to try?",
  prompt:"Tap **+ Add a gift** and watch the lines (each line is one pair). Keep going until there are 6 gifts.",
  explain:"2 gifts make 1 pair, then 3, 6, 10, 15. Each new gift pairs with **every** gift already on the shelf.",
  mount:function(stage,api){
    var n=2,MAXN=6,R=78,CX=120,CY=100;
    var S=svg("svg",{viewBox:"0 0 240 200",width:"100%",style:"display:block;max-width:300px;margin:0 auto"});
    var big=el("div",{style:{textAlign:"center",fontWeight:900,fontSize:"20px",padding:"2px 0"}});
    var table=el("div",{cls:"k-note",style:{fontSize:"15px"}});
    var add=el("button",{cls:"k-btn",text:"+ Add a gift",onclick:function(){if(n<MAXN){n++;K.beep("step");paint(true);}}});
    stage.appendChild(S);stage.appendChild(big);stage.appendChild(el("div",{cls:"k-row",style:{paddingTop:"4px"}},add));stage.appendChild(table);
    
    function pos(i){var a=-Math.PI/2+i*2*Math.PI/n;return [CX+R*Math.cos(a),CY+R*Math.sin(a)];}
    function paint(fresh){S.innerHTML="";var p=[];for(var i=0;i<n;i++)p.push(pos(i));
      for(var i=0;i<n;i++)for(var j=0;j<i;j++){var isNew=fresh&&i===n-1;
        S.appendChild(svg("line",{x1:p[i][0],y1:p[i][1],x2:p[j][0],y2:p[j][1],stroke:isNew?"#ff9f43":"#9fb4ff","stroke-width":isNew?3.5:2.5,"stroke-linecap":"round"}));}
      for(var i=0;i<n;i++){S.appendChild(svg("rect",{x:p[i][0]-15,y:p[i][1]-15,width:30,height:30,rx:7,fill:COLORS[i],stroke:"#fff","stroke-width":3}));}
      var pairs=n*(n-1)/2;big.innerHTML=n+" gifts → <span style='color:#3b6ff0'>"+pairs+" pair"+(pairs>1?"s":"")+"</span>";
      var rows=[];for(var k=2;k<=n;k++)rows.push(k+"→"+(k*(k-1)/2));table.textContent=rows.join("   ")+(fresh&&n>2?"   (+"+(n-1)+" new)":"");
      add.disabled=n>=MAXN;if(n>=MAXN)api.ready(true);}
    paint(false);
    return {reset:function(){n=2;paint(false);},solve:function(){n=MAXN;paint(true);}};
  }});

/* 2b. EXPLORE (graded): predict the next one */
scenes.push({id:"predict",phase:"explore",kind:"check",
  say:"Now predict before you see it.",
  prompt:"With 6 gifts there are 15 pairs. Add a **7th gift**: how many pairs now?",
  explain:"21. The 7th gift makes a new pair with each of the 6 already there: 15 + 6. With 1,000 gifts that's about 500,000 pairs, way too many to try one by one.",
  more:"In general it's n × (n − 1) / 2, which grows like **n²**. Double the gifts and the work roughly quadruples.",
  mount:function(stage,api){
    var vals=[18,21,49],pick=null;
    var tbl=el("div",{cls:"k-note",style:{fontSize:"16px",paddingTop:"6px"},html:"2→1 &nbsp; 3→3 &nbsp; 4→6 &nbsp; 5→10 &nbsp; 6→15 &nbsp; <b style='color:#ff9f43'>7→?</b>"});
    var t=K.tiles({items:vals.map(function(v){return {label:v+" pairs",value:v};}),onChange:function(v){pick=v[0]||null;api.ready(!!pick);}});
    stage.appendChild(tbl);stage.appendChild(t.el);
    return {
      check:function(){if(pick===21){t.mark(function(v){return v===21?"good":null;});return {ok:true};}
        t.mark(function(v){return v===pick?"bad":null;});
        return {ok:false,why:pick===18?"Look at the jumps: +2, +3, +4, +5. The 7th gift pairs with all 6 others, so it's +6.":"7 × 7 counts each gift paired with itself and every pair twice. Look at the jumps in the row above instead."};},
      retry:function(){t.set([]);t.mark(function(){return null;});},
      reset:function(){t.set([]);t.mark(function(){return null;});},
      solve:function(){t.set([21]);},wrong:function(){t.set([18]);},
      reveal:async function(){t.set([21]);}
    };
  }});

/* 3. EXPLORE: the key move (over budget) */
function tossScene(cfg){
  return {id:cfg.id,phase:"explore",kind:"check",prompt:cfg.prompt,say:cfg.say,explain:cfg.explain,more:cfg.more,
    mount:function(stage,api){
      var P=cfg.P,T=cfg.T,pick=null,end=cfg.end,other=end===0?P.length-1:0;
      var sh=shelf(P,{onTap:function(i){pick=i;paint();K.beep("tap");}}),m=sumMeter(T,cfg.max);
      stage.appendChild(sh.el);stage.appendChild(m.el);var nt=note("Only the two end gifts (under the hands) have been tested.");stage.appendChild(nt);
      var last=P.length-1;
      function paint(){sh.clearArcs();P.forEach(function(_,i){sh.toss(i,false);sh.dim(i,i!==0&&i!==last&&i!==pick);sh.sel(i,i===pick);});sh.hands(0,last);m.set(P[0]+P[last],{expr:peso(P[0])+" + "+peso(P[last])});api.ready(pick!==null);}
      paint();
      async function proveOut(){
        var near=end===0?P.length-1:0;
        for(var i=0;i<P.length;i++){if(i===end)continue;sh.arc(Math.min(i,end),Math.max(i,end),i===near?peso(P[i]+P[end])+(end===0?" < ":" > ")+peso(T):null,"#ff5c5c");await wait(160);}
        await wait(250);sh.toss(end,true);nt.textContent=cfg.done;
      }
      return {
        check:async function(){
          if(pick===end){await proveOut();return {ok:true};}
          if(pick===cfg.ans[0]||pick===cfg.ans[1]){var a=cfg.ans;sh.arc(a[0],a[1],peso(P[a[0]]+P[a[1]])+" ✓","#22b866");sh.sel(a[0],true,"#22b866");sh.sel(a[1],true,"#22b866");await wait(600);
            return {ok:false,why:peso(P[a[0]])+" + "+peso(P[a[1]])+" = "+peso(T)+". You'd have thrown away the answer!"};}
          sh.sel(pick,true,"#ff5c5c");
          return {ok:false,why:"That gift hasn't been tested against anything yet. Only an **end** gift has been compared."};},
        retry:function(){pick=null;paint();},reset:function(){pick=null;paint();},
        solve:function(){pick=end;paint();},
        wrong:function(){pick=other;paint();},
        reveal:async function(){pick=end;paint();await proveOut();}
      };
    }};
}
scenes.push(tossScene({id:"over",P:[20,30,45,60,80,110],T:100,max:160,end:5,ans:[0,4],
  say:"Trying every pair is way too slow. But my shelf is **sorted**, and that lets one check rule out a whole gift. New card: ₱100.",
  prompt:"The two **end** gifts total ₱130, too much. Tap the end gift that can't be in **any** ₱100 pair.",
  explain:"Even with the cheapest gift, ₱110 goes over. Every other partner costs more, so ₱110 is out. One check, five pairs gone!",
  more:"One comparison (₱20 + ₱110) just ruled out **5 pairs** at once. That's the whole trick.",
  done:"₱110 is too pricey for everyone. Gone."}));

/* 4. EXPLORE: mirror (under budget) */
scenes.push(tossScene({id:"under",P:[15,20,40,55,70,95],T:115,max:170,end:0,ans:[1,5],
  say:"That worked when the total was too big. What if it's too small? Card: ₱115.",
  prompt:"The ends only reach ₱110, too little. Tap the end gift that can't be in **any** ₱115 pair.",
  explain:"₱15 plus the priciest gift still falls short, so ₱15 can never make it. Too big: drop the pricey end. Too small: drop the cheap end.",
  more:"Under budget, the cheap end dies. Over budget, the pricey end dies. Both rules lean on the shelf being **sorted**.",
  done:"₱15 can't reach ₱115 with anyone. Gone."}));

/* 5 + 6 + 12. drive-the-hands scenes */
function driveScene(cfg){
  return {id:cfg.id,phase:cfg.phase,kind:"auto",prompt:cfg.prompt,say:cfg.say,explain:cfg.explain,more:cfg.more,
    mount:function(stage,api){
      var P=cfg.P,T=cfg.T,l,r,checks,bf=P.length*(P.length-1)/2;
      var sh=shelf(P),m=sumMeter(T,cfg.max),nt=note();
      var bL=el("button",{cls:"k-btn",text:"Drop left",onclick:function(){act("L");}});
      var bB=el("button",{cls:"k-btn ok",text:"Buy both!",onclick:function(){act("B");}});
      var bR=el("button",{cls:"k-btn alt",text:"Drop right",onclick:function(){act("R");}});
      var bN=cfg.none?el("button",{cls:"k-btn dim",text:"No pair works",onclick:function(){act("N");}}):null;
      stage.appendChild(sh.el);stage.appendChild(m.el);stage.appendChild(el("div",{cls:"k-row"},bL,bB,bR,bN));stage.appendChild(nt);
      function init(){l=0;r=P.length-1;checks=1;sh.clear();sh.hands(l,r);paint();}
      function paint(){var met=l>=r;m.set(met?0:P[l]+P[r],{hide:cfg.hide,expr:met?null:peso(P[l])+" + "+peso(P[r])});
        nt.textContent=met?"Hands met. Nothing left to pair.":("Checks: "+checks+"   ·   brute force: up to "+bf);
        bL.textContent=met?"Drop left":"Drop "+peso(P[l])+" (left)";bR.textContent=met?"Drop right":"Drop "+peso(P[r])+" (right)";
        bL.disabled=bR.disabled=bB.disabled=met;}
      init();
      function act(k){
        var s=P[l]+P[r],met=l>=r;
        if(k==="N"){if(met){api.done(true);}else api.miss("Not proven yet. Two gifts are still in play.");return;}
        if(met)return;
        if(k==="B"){if(s===T){sh.sel(l,true,"#22b866");sh.sel(r,true,"#22b866");api.done(true);}else api.miss(cfg.hide?"Add them up: "+peso(P[l])+" + "+peso(P[r])+" isn't "+peso(T)+".":peso(s)+" isn't "+peso(T)+" yet.");return;}
        if(s===T){api.miss("Wait, "+peso(P[l])+" + "+peso(P[r])+" is exactly "+peso(T)+". Buy them!");return;}
        if(k==="L"&&s>T){api.miss(peso(s)+" is already over. Dropping the cheap gift makes it even bigger.");return;}
        if(k==="R"&&s<T){api.miss(peso(s)+" is under. Dropping the pricey gift makes it even smaller.");return;}
        if(k==="L"){sh.toss(l,true);l++;}else{sh.toss(r,true);r--;}
        K.beep("step");sh.hands(l,r);if(l<r)checks++;paint();
        if(l>=r&&!cfg.none)api.miss("The hands met without a match.");
      }
      async function auto(delay){init();var run=runTP(P,T);
        for(var k=0;k<run.steps.length-1;k++){var st=run.steps[k];await wait(delay);act(st.s<T?"L":"R");}
        await wait(delay);act(run.found?"B":"N");}
      return {reset:init,solve:function(){return auto(0);},reveal:function(){return auto(550);},
        wrong:function(){init();var s=P[0]+P[P.length-1];act(s>T?"L":"R");}};
    }};
}
scenes.push(driveScene({id:"drive",phase:"explore",P:[10,30,40,60,80,110],T:100,max:170,
  say:"You've got both moves. Now chain them: the hands keep walking inward until they hit the card exactly. Card: ₱100.",
  prompt:"Drop end gifts with the buttons until the hands hold **exactly ₱100**, then tap Buy.",
  explain:"Found it in 5 checks. Brute force could have needed all 15.",
  more:"Every drop kills a whole row of pairs, so the hands never need more than **n − 1** moves."}));
scenes.push(driveScene({id:"nopair",phase:"explore",P:[10,20,50,70,110],T:150,max:200,none:true,
  say:"What if no pair works at all? Card: ₱150.",
  prompt:"Same buttons. If the hands meet without a match, tap **No pair works**.",
  explain:"The hands met, so every pair got ruled out. You proved \"no answer\" with only 4 checks.",
  more:"Brute force proves \"no pair\" by checking **all 10**. The hands do it in at most 4."}));

/* 8. NAME: the code, tap the next line */
var PY=["def pair_sum(prices, card):","    L, R = 0, len(prices) - 1","    while L < R:","        total = prices[L] + prices[R]","        if total == card:","            return L, R","        elif total < card:","            L += 1","        else:","            R -= 1","    return None"];
scenes.push({id:"code",phase:"name",kind:"check",
  say:"This move is called **Two Pointers**, and here it is in Python. L and R are the hands, sitting on ₱20 and ₱110.",
  prompt:"So `total` is 130 and `card` is 100. **Tap the line** that runs next.",
  explain:"`R -= 1`. Over budget, so the right pointer steps left.",
  more:"`if` and `elif` both fail (130 isn't 100, and isn't under), so Python falls through to `else`.",
  mount:function(stage,api){
    var P=[20,30,45,60,80,110],pick=null;
    var sh=shelf(P);sh.hands(0,5);
    var cv=K.code(PY,{tap:function(n){if(n<5){return;}pick=n;paint();K.beep("tap");}});
    var vars=note("L = 0   R = 5   total = 130");
    stage.appendChild(sh.el);stage.appendChild(vars);stage.appendChild(cv.el);
    function paint(){cv.clear();cv.on(4);if(pick)cv.mark(pick,"good");api.ready(!!pick);}
    paint();
    return {
      check:async function(){
        if(pick===10){cv.clear();cv.mark(10,"good");sh.toss(5,true);sh.hands(0,4);vars.textContent="L = 0   R = 4   total = 100";return {ok:true};}
        cv.clear();cv.mark(pick,"bad");
        if(pick===8){sh.hands(1,5);vars.textContent="L = 1   R = 5   total = 140 (worse!)";await wait(700);sh.hands(0,5);vars.textContent="L = 0   R = 5   total = 130";
          return {ok:false,why:"Moving L right swaps ₱20 for ₱30, so the total climbs to ₱140. You're already over."};}
        if(pick===6)return {ok:false,why:"That line only runs when total equals the card. 130 isn't 100."};
        if(pick===11)return {ok:false,why:"`return None` is outside the loop. L < R is still true, so we're still looping."};
        return {ok:false,why:"That's a test, not an action. Which branch does 130 vs 100 land in?"};},
      retry:function(){pick=null;paint();},
      solve:function(){pick=10;paint();},wrong:function(){pick=8;paint();},
      reveal:async function(){for(var n of [5,7,9,10]){cv.clear();cv.on(n);await wait(350);}pick=10;paint();}
    };
  }});

/* 9. PRACTICE: fill the holes, then the program actually runs */
scenes.push({id:"holes",phase:"practice",kind:"check",
  say:"You read it, now write it. The three holes are the three moves you've been making. Card: ₱95.",
  prompt:"Tap a **?** hole, then a block to fill it. Fill all three, then Check to **run** it.",
  explain:"It ran clean: ₱25 + ₱70 = ₱95 in 3 checks. That's the full algorithm.",
  more:"Notice `return None` after the loop: if the hands meet, no pair exists.",
  mount:function(stage,api){
    var P=[15,25,40,55,70,95],T=95;
    var lines=["while L < R:","    total = prices[L] + prices[R]","    if total == card:","        {{a}}","    elif total < card:","        {{b}}","    else:","        {{c}}","return None"];
    var fill={a:null,b:null,c:null},cur="a";
    var BL=[{label:"return L, R",value:"ret"},{label:"L += 1",value:"L+"},{label:"R -= 1",value:"R-"},{label:"L -= 1",value:"L-"},{label:"R += 1",value:"R+"}];
    var sh=shelf(P),m=sumMeter(T,150);sh.hands(0,5);m.set(110,{expr:"₱15 + ₱95"});
    var cv=K.code(lines,{onHole:function(name){cur=name;paint();}});
    var tl=K.tiles({items:BL,onChange:function(v){if(!v.length)return;fill[cur]=v[0];var nx=["a","b","c"].filter(function(h){return !fill[h];})[0];if(nx)cur=nx;tl.set([]);paint();K.beep("tap");}});
    var out=note();
    stage.appendChild(sh.el);stage.appendChild(m.el);stage.appendChild(cv.el);stage.appendChild(tl.el);stage.appendChild(out);
    function lab(v){return BL.filter(function(b){return b.value===v;})[0].label;}
    function paint(){["a","b","c"].forEach(function(h){var e=cv.hole(h);e.textContent=fill[h]?lab(fill[h]):"?";e.className="k-hole"+(fill[h]?" full":"")+(cur===h?" sel":"");});api.ready(fill.a&&fill.b&&fill.c);}
    function home(){sh.clear();sh.hands(0,5);m.set(110,{expr:"₱15 + ₱95"});out.textContent="";}
    paint();
    async function run(){
      var l=0,r=5,steps=0;home();
      while(l<r&&steps<10){
        var s=P[l]+P[r];m.set(s,{expr:peso(P[l])+" + "+peso(P[r])});sh.hands(l,r);await wait(380);steps++;
        var branch=s===T?"a":s<T?"b":"c",act=fill[branch];
        if(act==="ret"){if(s===T){sh.sel(l,true,"#22b866");sh.sel(r,true,"#22b866");return {ok:true};}
          return {ok:false,why:"Your code returned ₱"+P[l]+" + ₱"+P[r]+" = "+peso(s)+", but the card is "+peso(T)+". Only return when the total matches."};}
        if(branch==="a")return {ok:false,why:"The total hit "+peso(T)+" but your code kept going instead of returning it."};
        if(act==="L+"){sh.toss(l,true);l++;}else if(act==="R-"){sh.toss(r,true);r--;}
        else{var nl=act==="L-"?l-1:l,nr=act==="R+"?r+1:r;
          if(nl<0||nr>5){out.textContent="💥 off the shelf";return {ok:false,why:"`"+lab(act)+"` pushed a hand off the end of the shelf. Hands only ever move **inward**."};}
          l=nl;r=nr;}
        if((branch==="b"&&act==="R-")||(branch==="c"&&act==="L+")){m.set(P[l]+P[r]);sh.hands(l,r);await wait(380);
          return {ok:false,why:(branch==="b"?"Under budget, your code dropped the pricey end, so the total got even smaller.":"Over budget, your code dropped the cheap end, so the total got even bigger.")+" Swap those two."};}
      }
      return {ok:false,why:"The hands met without finding ₱95. Check which branch moves which hand."};
    }
    return {check:run,retry:function(){home();paint();},reset:function(){fill={a:null,b:null,c:null};cur="a";home();paint();},
      solve:function(){fill={a:"ret",b:"L+",c:"R-"};paint();},wrong:function(){fill={a:"ret",b:"R-",c:"L+"};paint();},
      reveal:async function(){fill={a:"ret",b:"L+",c:"R-"};paint();await run();}};
  }});

/* 10. PRACTICE: new costume, palindrome */
scenes.push({id:"palindrome",phase:"practice",kind:"auto",
  say:"Same two hands, new job. Mika wants the gift engraved, and my engraver only does palindromes (words that read the same backwards). Is RECORDER one?",
  prompt:"Compare the letters under **L** and **R**: if they match, move both in. If they don't, it's not a palindrome.",
  explain:"C vs D, so no engraving. Same two hands walking inward, just a different rule for moving them.",
  more:"Valid Palindrome (LeetCode 125) is exactly this: two pointers, compare, move both inward.",
  mount:function(stage,api){
    var W="RECORDER".split(""),l,r;
    var sh=shelf(W,{label:function(c){return c;},colorShift:3,lName:"L",rName:"R"});
    var bS=el("button",{cls:"k-btn",text:"= Same, move both in",onclick:function(){act("S");}});
    var bD=el("button",{cls:"k-btn alt",text:"≠ Different",onclick:function(){act("D");}});
    var bP=el("button",{cls:"k-btn ok",text:"It's a palindrome",onclick:function(){act("P");}});
    var nt=note(),bl=el("span"),br=el("span");
    var cmp=el("div",{style:{display:"flex",justifyContent:"center",alignItems:"center",gap:"14px",padding:"2px 0 6px"}},
      el("div",{cls:"k-tile",style:{fontSize:"26px",padding:"6px 16px",borderColor:"#3b6ff0"}},el("small",{style:{display:"block",fontSize:"11px",color:"#3b6ff0"},text:"L"}),bl),
      el("div",{style:{fontWeight:900,fontSize:"20px",color:"#7b8090"},text:"vs"}),
      el("div",{cls:"k-tile",style:{fontSize:"26px",padding:"6px 16px",borderColor:"#8c52f0"}},el("small",{style:{display:"block",fontSize:"11px",color:"#8c52f0"},text:"R"}),br));
    stage.appendChild(sh.el);stage.appendChild(cmp);stage.appendChild(el("div",{cls:"k-row"},bS,bD,bP));stage.appendChild(nt);
    function show(){bl.textContent=W[l];br.textContent=W[r];nt.textContent="Pairs left to compare: "+Math.max(0,Math.ceil((r-l)/2));}
    function init(){l=0;r=W.length-1;sh.clear();sh.hands(l,r);show();}
    init();
    function act(k){
      var same=W[l]===W[r];
      if(k==="P"){api.miss(l<r?"The hands haven't met yet. Keep comparing.":"");return;}
      if(k==="D"){if(!same){sh.sel(l,true,"#ff5c5c");sh.sel(r,true,"#ff5c5c");api.done(true);}else api.miss("Both are "+W[l]+". Look again.");return;}
      if(!same){api.miss(W[l]+" and "+W[r]+" don't match.");return;}
      sh.sel(l,true,"#22b866");sh.sel(r,true,"#22b866");l++;r--;sh.hands(l,r);K.beep("step");show();
    }
    async function auto(d){init();for(var i=0;i<2;i++){await wait(d);act("S");}await wait(d);act("D");}
    return {reset:init,solve:function(){return auto(0);},reveal:function(){return auto(500);},wrong:function(){init();act("D");}};
  }});

/* ---------- 11. PRACTICE: new costume, Container With Most Water (LC 11) ---------- */
document.head.appendChild(el("style",{text:
".tp-mrow{display:flex;width:100%;align-items:center;gap:8px;justify-content:space-between;background:#fff;border:2px solid #dfe2ea;border-radius:12px;padding:8px 10px;margin-bottom:6px;text-align:left}.tp-mrow .sl{font-weight:800;font-size:13px;text-align:right}"+
".tp-mrow .nm{font-weight:900;font-size:14.5px;min-width:120px}"+
".tp-out{display:flex;gap:6px;flex-wrap:wrap;justify-content:center;min-height:34px;margin-top:8px}"+
".tp-chip{background:#dcf8e8;border:2px solid #22b866;border-radius:8px;padding:3px 9px;font:800 14px ui-monospace,Menlo,monospace;color:#14713d;animation:rise .25s ease}"+
".tp-chip.bad{background:#ffe1e1;border-color:#ff5c5c;color:#b42323}"}));
function posts(H,o){
  o=o||{};var n=H.length,CW=48,U=17,top=30,base=top+8*U,W=n*CW+16,S=base+26;
  var root=svg("svg",{viewBox:"0 0 "+W+" "+S,width:"100%","data-visual":"posts",style:"display:block;max-width:"+Math.round(W*1.15)+"px;margin:0 auto;overflow:visible"});
  var water=svg("rect",{x:0,y:base,width:0,height:0,fill:"#8fc7ff",opacity:.75,rx:3,style:"transition:all .3s ease"});
  root.appendChild(water);
  var bars=H.map(function(h,i){var x=8+i*CW+CW/2;
    var r=svg("rect",{x:x-9,y:base-h*U,width:18,height:h*U,rx:4,fill:"#c89b6d",stroke:"#a37548","stroke-width":2});
    root.appendChild(r);root.appendChild(svg("text",{x:x,y:base+18,"text-anchor":"middle","font-size":14,"font-weight":900,fill:"#23252b",text:String(h)}));
    return {x:x,r:r};});
  root.appendChild(svg("rect",{x:2,y:base,width:W-4,height:5,rx:2,fill:"#a37548"}));
  function hand(label,color){var g=svg("g",{style:"transition:transform .3s cubic-bezier(.3,1.35,.5,1)"});
    g.appendChild(svg("path",{d:"M-14,-13 h28 v15 l-14,12 l-14,-12 z",fill:color,stroke:"#fff","stroke-width":2}));
    g.appendChild(svg("text",{x:0,y:-1,"text-anchor":"middle","font-size":12,"font-weight":900,fill:"#fff",text:label}));root.appendChild(g);return g;}
  var HL=hand("L","#3b6ff0"),HR=hand("R","#8c52f0");
  return {el:root,
    at:function(l,r){var h=Math.min(H[l],H[r]);
      HL.style.transform="translate("+bars[l].x+"px,"+(base-H[l]*U-14)+"px)";HR.style.transform="translate("+bars[r].x+"px,"+(base-H[r]*U-14)+"px)";
      water.setAttribute("x",bars[l].x+9);water.setAttribute("width",Math.max(0,bars[r].x-bars[l].x-18));water.setAttribute("y",base-h*U);water.setAttribute("height",h*U);
      bars.forEach(function(b,i){b.r.setAttribute("opacity",i<l||i>r?.3:1);});},
    mark:function(i,c){bars[i].r.setAttribute("fill",c||"#c89b6d");}};
}
scenes.push({id:"water",phase:"practice",kind:"auto",
  say:"New costume: LeetCode 11, Container With Most Water. Water between two posts is as high as the **shorter** post, times the gap.",
  prompt:"Move one hand inward per step until they meet. Find the most water on the way.",
  explain:"Best is 20: posts 6 and 5, gap 4. The shorter post caps the water, so moving the taller one only shrinks the gap. Always move the shorter one.",
  more:"Same O(n) walk. LeetCode 42, Trapping Rain Water, is the hard cousin: keep the tallest post seen from each side and move the side whose tallest is lower.",
  mount:function(stage,api){
    var H=[2,6,3,7,4,5,1],l,r,best;
    var p=posts(H),nt=note();
    var bL=el("button",{cls:"k-btn",text:"Move L in",onclick:function(){act("L");}});
    var bR=el("button",{cls:"k-btn alt",text:"Move R in",onclick:function(){act("R");}});
    stage.appendChild(p.el);stage.appendChild(el("div",{cls:"k-row"},bL,bR));stage.appendChild(nt);
    function area(){return Math.min(H[l],H[r])*(r-l);}
    function paint(){if(l<r){p.at(l,r);best=Math.max(best,area());nt.textContent="water = min("+H[l]+", "+H[r]+") × "+(r-l)+" = "+area()+"   ·   best = "+best;}
      else nt.textContent="Hands met. Best water = "+best;bL.disabled=bR.disabled=l>=r;}
    function init(){l=0;r=H.length-1;best=0;paint();}
    init();
    function act(k){if(l>=r)return;
      var tall=k==="L"?H[l]>H[r]:H[r]>H[l];
      if(tall){api.miss("Post "+(k==="L"?H[l]:H[r])+" is the taller one. The water is capped by "+Math.min(H[l],H[r])+", so moving the tall post can only lose water.");return;}
      if(k==="L")l++;else r--;K.beep("step");paint();if(l>=r)api.done(true);}
    async function auto(d){init();while(l<r){await wait(d);act(H[l]<H[r]?"L":"R");}}
    return {reset:init,solve:function(){return auto(0);},reveal:function(){return auto(500);},wrong:function(){init();act("L");}};
  }});

/* ---------- 12. MAKE: type 167 ---------- */
scenes.push(PYCODE.scene({id:"type167",phase:"make",
  say:"Your turn to type it. LeetCode 167 wants the two positions, counted from 1, not from 0.",
  prompt:"Write `twoSum(numbers, target)` with two pointers, then press **Check** to run 4 tests.",
  explain:"LeetCode 167, written by you. Now the boss: what happens when the shelf has repeats and you want every answer.",
  more:"Unsorted input? Sort first, or use a hash map like LeetCode 1. On a sorted list the hands need no extra memory at all.",
  lc:"167 · Two Sum II",task:"`numbers` is sorted. Return the 1-based positions `[i, j]` of the two numbers that add up to `target`. There is exactly one answer.",
  example:"<code>numbers=[2,7,11,15], target=9</code> → <code>[1,2]</code>",
  fn:"twoSum",starter:"def twoSum(numbers, target):\n    ",
  solution:"def twoSum(numbers, target):\n    l, r = 0, len(numbers) - 1\n    while l < r:\n        total = numbers[l] + numbers[r]\n        if total == target:\n            return [l + 1, r + 1]\n        elif total < target:\n            l += 1\n        else:\n            r -= 1",
  wrongCode:"def twoSum(numbers, target):\n    l, r = 0, len(numbers) - 1\n    while l < r:\n        total = numbers[l] + numbers[r]\n        if total == target:\n            return [l, r]\n        elif total < target:\n            l += 1\n        else:\n            r -= 1",
  tests:[{args:[[2,7,11,15],9],want:[1,2]},{args:[[2,3,4],6],want:[1,3]},{args:[[-1,0],-1],want:[1,2]},{args:[[1,2,3,4,4,9,56,90],8],want:[4,5]}]}));

/* ---------- 13. BOSS: 3Sum without a repeat check ---------- */
scenes.push({id:"trap",phase:"boss",kind:"check",
  say:"Boss time: LeetCode 15, 3Sum. Sort, fix one number `a`, then the hands find pairs in the rest that add to `-a`. With no extra check, `[-1, 0, 1]` comes out twice.",
  prompt:"Pick the condition for the `?`, then **Check** to run it on `[-1, 0, 1, 2, -1, -4]`.",
  explain:"Skip `a` when it equals the number before it. The second -1 would run the exact same search as the first, so it can only repeat answers.",
  more:"`pairs` is the 167 walk that keeps going after a hit: save the pair, move `l` in, and skip any `l` equal to the one before. That inner skip stops repeats like `[-2, 0, 2]` twice on `[-2, 0, 0, 2, 2]`.",
  mount:function(stage,api){
    var N=[-4,-1,-1,0,1,2],mode=null;
    var OPTS=[{label:"i > 0 and a == nums[i-1]",value:"prev"},{label:"a == nums[i+1]",value:"next"},{label:"a > 0",value:"pos"}];
    var cv=K.code(["def threeSum(nums):","    nums.sort()","    res = []","    for i, a in enumerate(nums):","        if {{a}}:","            continue","        for p in pairs(nums, i + 1, -a):","            res.append([a] + p)","    return res"]);
    cv.el.style.fontSize="12px";
    var sh=shelf(N,{label:function(v){return String(v);},lName:"L",rName:"R"});
    var out=el("div",{cls:"tp-out"}),nt=note("Without a check: the output repeats.");
    var t=K.tiles({items:OPTS,onChange:function(v){mode=v[0]||null;var h=cv.hole("a");h.textContent=mode?OPTS.filter(function(o){return o.value===mode;})[0].label:"?";h.className="k-hole"+(mode?" full":"");api.ready(!!mode);}});
    stage.appendChild(out);stage.appendChild(nt);stage.appendChild(cv.el);stage.appendChild(t.el);stage.appendChild(sh.el);
    function chips(list){out.innerHTML="";var seen={};list.forEach(function(x){var k=x.join();out.appendChild(el("span",{cls:"tp-chip"+(seen[k]?" bad":""),text:"["+x.join(", ")+"]"}));seen[k]=1;});}
    function pairs(a,s,tg,steps){var l=s,r=a.length-1,o=[];while(l<r){var v=a[l]+a[r];steps.push([l,r]);if(v===tg){o.push([a[l],a[r]]);l++;while(l<r&&a[l]===a[l-1])l++;}else if(v<tg)l++;else r--;}return o;}
    function plain(skip){var res=[];N.forEach(function(a,i){if(skip&&skip(i))return;pairs(N,i+1,-a,[]).forEach(function(p){res.push([a].concat(p));});});return res;}
    chips(plain(null));
    async function run(d){out.innerHTML="";sh.clear();var res=[];
      for(var i=0;i<N.length;i++){var a=N[i];sh.clear();for(var k=0;k<i;k++)sh.dim(k,true);sh.sel(i,true,"#ffb800");nt.textContent="a = "+a+", hands look for "+(-a);
        if(mode==="next"&&i===N.length-1){await wait(d);nt.textContent="💥 IndexError: nums[i+1] on the last item";
          return {ok:false,why:"On the last number `nums[i+1]` runs off the end and crashes. It also skipped the first -1, so `[-1, -1, 2]` was already lost."};}
        var skip=mode==="prev"?i>0&&a===N[i-1]:mode==="next"?a===N[i+1]:a>0;
        if(skip){sh.toss(i,true);nt.textContent="a = "+a+": skipped";await wait(d*1.5);continue;}
        if(i+1>=N.length-0)break;
        var steps=[],found=pairs(N,i+1,-a,steps);
        for(var s=0;s<steps.length;s++){sh.hands(steps[s][0],steps[s][1]);await wait(d*0.6);}
        found.forEach(function(p){res.push([a].concat(p));});chips(res);sh.hands(null);await wait(d*0.5);}
      sh.clear();sh.hands(null);
      var key=res.map(function(x){return x.join();}).join("|");
      if(key==="-1,-1,2|-1,0,1"){nt.textContent="Two answers, no repeats.";return {ok:true};}
      if(mode==="pos")return {ok:false,why:"`[-1, 0, 1]` still came out twice. Skipping positive `a` is a nice speedup, but the second -1 still runs the same search."};
      return {ok:false,why:"Skipping the first -1 means the second -1 only searches to its right, so `[-1, -1, 2]` is lost."};}
    function pick(m){t.set(m?[m]:[]);}
    return {check:function(){return run(LAB.fast?0:320);},
      retry:function(){sh.clear();sh.hands(null);chips(plain(null));nt.textContent="Without a check: the output repeats.";},
      reset:function(){pick(null);sh.clear();sh.hands(null);chips(plain(null));},
      solve:function(){pick("prev");},wrong:function(){pick("pos");},
      reveal:async function(){pick("prev");await run(200);}};
  }});

/* ---------- 14. BOSS: type 125 cold ---------- */
scenes.push(PYCODE.scene({id:"type125",phase:"boss",peek:false,
  say:"Final boss: Valid Palindrome from a blank page. Same hands as RECORDER, but now skip anything that isn't a letter or digit, and ignore upper or lower case.",
  prompt:"Write `isPalindrome(s)`, then press **Check** to run 4 tests.",
  explain:"LeetCode 125, typed cold. Last screen: one move per problem.",
  more:"`c.isalnum()` is True for letters and digits. Building a cleaned string and comparing it to its reverse also works, but it uses O(n) extra memory; the hands use O(1).",
  lc:"125 · Valid Palindrome",task:"Keep only letters and digits, lowercase them, and return `True` if the result reads the same both ways.",
  example:"<code>\"A man, a plan, a canal: Panama\"</code> → <code>True</code>",
  fn:"isPalindrome",starter:"def isPalindrome(s):\n    ",
  solution:"def isPalindrome(s):\n    l, r = 0, len(s) - 1\n    while l < r:\n        if not s[l].isalnum():\n            l += 1\n        elif not s[r].isalnum():\n            r -= 1\n        elif s[l].lower() != s[r].lower():\n            return False\n        else:\n            l += 1\n            r -= 1\n    return True",
  alt:["def isPalindrome(s):\n    t = [c.lower() for c in s if c.isalnum()]\n    return t == t[::-1]"],
  wrongCode:"def isPalindrome(s):\n    l, r = 0, len(s) - 1\n    while l < r:\n        if not s[l].isalnum():\n            l += 1\n        elif not s[r].isalnum():\n            r -= 1\n        elif s[l] != s[r]:\n            return False\n        else:\n            l += 1\n            r -= 1\n    return True",
  tests:[{args:["A man, a plan, a canal: Panama"],want:true},{args:["race a car"],want:false},{args:[" "],want:true},{args:["0P"],want:false}]}));

/* ---------- 15. RECAP ---------- */
scenes.push({id:"recap",phase:"recap",kind:"check",
  say:"Party saved! Every problem today was two hands and one rule for which hand moves.",
  prompt:"Tap a problem, then the rule that moves its hands. Match all five.",
  explain:"Sum vs target, matching ends, the shorter post, fix one then walk, and the lower side's max. Next lesson: Sliding Window, where both hands move the same way.",
  mount:function(stage,api){
    var probs=[["167 Two Sum II","sum"],["125 Valid Palindrome","match"],["11 Most Water","short"],["15 3Sum","fix"],["42 Trapping Rain","max"]];
    var items=[{label:"compare sum to target",value:"sum"},{label:"ends match: both in",value:"match"},{label:"move the shorter post",value:"short"},{label:"fix one, walk the rest",value:"fix"},{label:"move the lower max side",value:"max"}];
    var fill=probs.map(function(){return null;}),cur=0,marks=null;
    var rows=probs.map(function(p,i){var slot=el("span",{cls:"sl"});var b=el("button",{cls:"tp-mrow","data-visual":"1",onclick:function(){cur=i;marks=null;paint();}},el("span",{cls:"nm",text:p[0]}),slot);stage.appendChild(b);return {b:b,slot:slot};});
    var bank=K.tiles({items:items,onChange:function(v){if(!v.length)return;fill[cur]=v[0];marks=null;var nx=fill.indexOf(null);if(nx>=0)cur=nx;bank.set([]);K.beep("tap");paint();}});
    stage.appendChild(bank.el);
    function lab(v){return items.filter(function(x){return x.value===v;})[0].label;}
    function paint(){rows.forEach(function(r,i){r.slot.textContent=fill[i]?lab(fill[i]):"tap, then a rule";r.slot.style.color=fill[i]?"#23252b":"#9aa0b2";
      r.b.style.borderColor=marks?(marks[i]?"#22b866":"#ff5c5c"):(i===cur?"#5b8cff":"#dfe2ea");});api.ready(fill.indexOf(null)<0);}
    paint();
    var WHY={sum:"compares the pair's sum with the target",match:"compares the two end letters",short:"moves whichever post is shorter",fix:"fixes one number and walks the hands on the rest",max:"keeps the tallest post from each side and moves the lower one"};
    function setAll(a){fill=a.slice();marks=null;paint();}
    return {
      check:function(){marks=probs.map(function(p,i){return fill[i]===p[1];});paint();var bad=marks.indexOf(false);if(bad<0)return {ok:true};
        return {ok:false,why:probs[bad][0]+" "+WHY[probs[bad][1]]+". The rule you picked "+WHY[fill[bad]]+"."};},
      retry:function(){marks=null;paint();},
      reset:function(){cur=0;setAll(probs.map(function(){return null;}));},
      reveal:async function(){for(var i=0;i<probs.length;i++){fill[i]=probs[i][1];paint();await wait(250);}},
      solve:function(){setAll(probs.map(function(p){return p[1];}));},
      wrong:function(){var a=probs.map(function(p){return p[1];});a[2]="sum";setAll(a);}};
  }});


window.LESSON={id:"two-pointers",title:"Two Pointers",emoji:"👉👈",minutes:12,
  goal:"Find a pair that hits a target in a **sorted** list without checking every pair.",
  review_next:["3Sum (LC 15)","Container With Most Water (LC 11)","Trapping Rain Water (LC 42)"],
  scenes:scenes};
})();
