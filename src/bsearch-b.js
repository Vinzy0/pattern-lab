/* Lesson 5B: Binary Search, part B. Search the answer (Koko) and rotated arrays. */
(function(){
var K=LAB.kit, el=K.el, svg=K.svg, wait=K.wait;
var scenes=[];

/* ---------- world: Koko's banana piles + a rotated locker row ---------- */
document.head.appendChild(el("style",{text:
".bb-dial{display:grid;grid-template-columns:repeat(11,1fr);gap:3px;max-width:340px;margin:8px auto 0}"+
".bb-dial button{height:40px;border-radius:8px;border:2px solid #cfd5e6;border-bottom-width:4px;background:#fff;font:900 14px ui-monospace,Menlo,monospace;color:#23252b;padding:0;position:relative}"+
".bb-dial button.sel{border-color:#5b8cff;background:#e8efff;color:#2a4fc4}.bb-dial button.out{opacity:.25}.bb-dial button.mid{box-shadow:0 0 0 3px #ffd23f}"+
".bb-dial button.good{background:#d9f7e6;border-color:#22b866;color:#14713d}.bb-dial button.bad{background:#ffe1e1;border-color:#ff5c5c;color:#b42323}"+
".bb-dlab{display:flex;justify-content:space-between;max-width:340px;margin:2px auto 0;font:800 11px ui-monospace,Menlo,monospace;color:#7b8090}"+
".bb-marks{display:grid;grid-template-columns:repeat(11,1fr);gap:3px;max-width:340px;margin:2px auto 0;height:16px}"+
".bb-marks span{text-align:center;font:900 10.5px ui-monospace,Menlo,monospace}.bb-marks .l{color:#2a4fc4}.bb-marks .r{color:#c2410c}"+
".bb-info{display:flex;gap:8px;justify-content:center;flex-wrap:wrap;margin-top:8px}"+
".bb-info div{background:#fff;border:2px solid #dfe2ea;border-radius:10px;padding:5px 10px;font:800 13px ui-monospace,Menlo,monospace;color:#23252b}"+
".bb-acts{display:flex;gap:8px;justify-content:center;flex-wrap:wrap;margin-top:12px}"+
".bb-row{display:flex;gap:5px;justify-content:center;padding:4px 0 0}"+
".bb-lk{position:relative;width:38px;height:56px;border-radius:7px;background:#fff;border:2px solid #cfd5e6;border-bottom-width:4px;display:flex;align-items:center;justify-content:center;font:900 15px ui-monospace,Menlo,monospace;color:#23252b;padding:0;cursor:pointer;transition:opacity .2s}"+
".bb-lk small{position:absolute;bottom:-17px;font:800 10.5px ui-monospace,Menlo,monospace;color:#7b8090}"+
".bb-lk.out{opacity:.28}.bb-lk.mid{box-shadow:0 0 0 3px #ffd23f}.bb-lk.rr{border-color:#ff9f43}.bb-lk.hit{background:#d9f7e6;border-color:#22b866;color:#14713d}"+
".bb-lk.srt{background:#eef4ff}"+
".bb-lm{display:flex;gap:5px;justify-content:center;height:18px;margin-top:18px}"+
".bb-lm span{width:38px;text-align:center;font:900 11px ui-monospace,Menlo,monospace}.bb-lm .l{color:#2a4fc4}.bb-lm .r{color:#c2410c}.bb-lm .m{color:#a07800}"+
".bb-big{font:900 18px ui-monospace,Menlo,monospace;text-align:center;color:#23252b;margin:2px 0 8px}"+
".bb-log{display:flex;gap:6px;justify-content:center;flex-wrap:wrap;margin-top:6px}"+
".bb-ent{min-width:66px;padding:6px 8px;border-radius:10px;border:2px solid #cfd5e6;border-bottom-width:4px;background:#fff;text-align:center;font:800 12px ui-monospace,Menlo,monospace;color:#7b8090}"+
".bb-ent b{display:block;font-size:15px;color:#23252b}.bb-ent.good{background:#d9f7e6;border-color:#22b866}.bb-ent.bad{background:#ffe1e1;border-color:#ff5c5c}"+
".bb-mrow{display:flex;align-items:center;gap:8px;justify-content:space-between;flex-wrap:wrap;border-bottom:1px solid #e3e6ef;padding:8px 0}"+
".bb-mrow .nm{font-weight:900;font-size:14px;min-width:120px}"+
".bb-mrow .k-tiles{padding:0;gap:6px;justify-content:flex-start}.bb-mrow .k-tile{padding:7px 9px;min-width:0;font-size:12.5px}"
}));
function hours(k,piles){return piles.reduce(function(s,p){return s+Math.ceil(p/k);},0);}
/* bananas(piles, h): piles as stacks of banana units, chunked into one-hour bites at speed k, plus an hours strip */
function bananas(piles,H){
  var W=330,u=8,top=26,maxP=Math.max.apply(null,piles),base=top+maxP*(u+1)+16,cols=piles.length,cw=W/cols;
  var S=svg("svg",{viewBox:"0 0 "+W+" "+(base+58),width:"100%",style:"display:block;max-width:420px;margin:0 auto","data-visual":"1"});
  var g=svg("g");S.appendChild(g);
  function draw(k){g.innerHTML="";
    piles.forEach(function(p,j){var cx=j*cw+cw/2;
      for(var b=0;b<p;b++){var hr=k?Math.floor(b/k):0;
        g.appendChild(svg("rect",{x:cx-20,y:base-18-b*(u+1),width:40,height:u,rx:3,fill:k?(hr%2?"#e8a200":"#ffd23f"):"#ffd23f",stroke:"#b88700","stroke-width":1}));}
      g.appendChild(svg("text",{x:cx,y:base,"text-anchor":"middle","font-size":11,"font-family":"ui-monospace,Menlo,monospace",fill:"#7b8090",text:"p="+p}));
      if(k)g.appendChild(svg("text",{x:cx,y:base-24-p*(u+1),"text-anchor":"middle","font-size":12,"font-weight":900,fill:"#23252b",text:Math.ceil(p/k)+"h"}));});
    var tot=k?hours(k,piles):0,slots=Math.max(12,H+2),sw=(W-20)/slots,y=base+18;
    for(var s=0;s<slots;s++){var on=s<tot;g.appendChild(svg("rect",{x:10+s*sw+1,y:y,width:sw-2,height:16,rx:3,fill:on?(s<H?"#5b8cff":"#ff5c5c"):"#e3e6ef"}));}
    g.appendChild(svg("rect",{x:10+H*sw-2,y:y-5,width:4,height:26,rx:2,fill:"#23252b"}));
    g.appendChild(svg("text",{x:10+H*sw,y:y+36,"text-anchor":"middle","font-size":11,"font-weight":800,fill:"#23252b",text:"guard back: "+H+"h"}));
    g.appendChild(svg("text",{x:10,y:y+36,"font-size":11,"font-weight":800,fill:k?(tot<=H?"#14713d":"#b42323"):"#7b8090",text:k?"k="+k+": "+tot+"h":"pick a speed"}));}
  draw(0);
  return {el:S,draw:draw};}
function dial(n,tap){var row=el("div",{cls:"bb-dial"}),bs=[],mk=el("div",{cls:"bb-marks"});
  for(var i=1;i<=n;i++)(function(i){var b=el("button",{text:String(i),onclick:function(){tap(i);}});bs[i]=b;row.appendChild(b);})(i);
  var wrap=el("div",{"data-visual":"1"},row,mk,el("div",{cls:"bb-dlab"},el("span",{text:"← slow"}),el("span",{text:"k = bananas per hour"}),el("span",{text:"fast →"})));
  return {el:wrap,b:bs,clear:function(){bs.forEach(function(b){if(b)b.className="";});mk.innerHTML="";},
    paint:function(l,r,m){mk.innerHTML="";for(var i=1;i<=n;i++){bs[i].classList.toggle("out",i<l||i>r);bs[i].classList.toggle("mid",i===m);
      mk.appendChild(el("span",{cls:i===l?"l":"r",text:(i===l?"l":"")+(i===r?(i===l?"r":"r"):"")?"▲"+(i===l?"l":"")+(i===r?"r":""):""}));}}};}
function lockers(nums,tap){var row=el("div",{cls:"bb-row"}),mk=el("div",{cls:"bb-lm"});
  var cs=nums.map(function(v,i){var b=el("button",{cls:"bb-lk",onclick:function(){tap(i);}},el("span",{text:String(v)}),el("small",{text:String(i)}));row.appendChild(b);return b;});
  return {el:el("div",{"data-visual":"1"},row,mk),cells:cs,
    paint:function(l,r,m){cs.forEach(function(c,i){c.classList.toggle("out",i<l||i>r);c.classList.toggle("mid",i===m);c.classList.toggle("rr",i===r&&l<=r);});
      mk.innerHTML="";nums.forEach(function(_,i){var t=(i===l?"l":"")+(i===m?"m":"")+(i===r?"r":"");mk.appendChild(el("span",{cls:i===m?"m":i===l?"l":"r",text:t?"▲"+t:""}));});},
    reset:function(){cs.forEach(function(c){c.className="bb-lk";});mk.innerHTML="";}};}

var P=[3,6,7,11];

/* ---------- 1. hook: pick the slowest speed by trying ---------- */
scenes.push({id:"hook",phase:"hook",kind:"check",
  say:"Koko the monkey found 4 banana piles. The guard comes back in **8 hours**, and each hour she eats up to k bananas from one pile.",
  prompt:"Koko loves eating slowly. Tap the **slowest** speed that still finishes in 8 hours, then **Check**.",
  explain:"k = 4 is the slowest: 1 + 2 + 2 + 3 = 8 hours. k = 3 takes 10. This is **LeetCode 875, Koko Eating Bananas**, and you just searched for the answer by trying speeds.",
  more:"A pile of 7 at speed 4 takes 2 hours: 4 in the first hour, 3 in the second. Leftover time in an hour is wasted, because she sticks to one pile per hour. That's why it's `ceil(p / k)`.",
  mount:function(stage,api){
    var pick=0,tried={};
    var B=bananas(P,8);stage.appendChild(B.el);
    var d=dial(11,function(i){pick=i;d.b.forEach(function(b,j){if(b)b.classList.toggle("sel",j===i);});B.draw(i);api.ready(true);api.beep("tap");});
    stage.appendChild(d.el);
    function set(i){pick=i;d.b.forEach(function(b,j){if(b)b.classList.toggle("sel",j===i);});B.draw(i);api.ready(true);}
    return {
      check:function(){var h=hours(pick,P);tried[pick]=1;
        if(pick===4){d.b[4].classList.add("good");return {ok:true};}
        d.b[pick].classList.add("bad");
        if(h>8)return {ok:false,why:"At k = "+pick+" she needs "+h+" hours, and the guard is back at 8. Faster."};
        return {ok:false,why:"k = "+pick+" finishes in "+h+" hours, so it works, but Koko wants it **slower**. Try a smaller speed and see if it still fits."};},
      retry:function(){d.b.forEach(function(b){if(b)b.classList.remove("bad");});},
      reset:function(){pick=0;d.b.forEach(function(b){if(b)b.className="";});B.draw(0);api.ready(false);},
      reveal:async function(){for(var k of [6,3,5,4]){set(k);await wait(450);}},
      solve:function(){set(4);},wrong:function(){set(6);}};
  }});

/* ---------- 2. the staircase: hours only go down as speed goes up ---------- */
scenes.push({id:"stairs",phase:"explore",kind:"check",
  say:"Trying speeds one by one is O(max pile). Before we speed it up, look at how hours change as k grows.",
  prompt:"Tap **▶ Plot** to graph hours for k = 1, 2, 3... Once k = 6 is plotted, answer: does k = 9 also finish in 8 hours?",
  explain:"Yes, always. Eating faster never takes longer, so the bars only step down. Every speed is either too slow (left side) or fits (right side), with one boundary between them: that's what binary search finds.",
  more:"This property is called **monotonic**: once the answer is yes, it stays yes. Any time a problem says \"minimum speed / capacity / days such that it works\" and bigger always works if smaller does, binary search the answer.",
  mount:function(stage,api){
    var n=0,pick=null;
    var W=330,H=150,bw=28,lim=16;
    var S=svg("svg",{viewBox:"0 0 "+W+" "+(H+26),width:"100%",style:"display:block;max-width:420px;margin:0 auto","data-visual":"1"});stage.appendChild(S);
    var g=svg("g");S.appendChild(g);
    function Y(h){return H-Math.min(h,lim)/lim*(H-14);}
    function draw(){g.innerHTML="";
      g.appendChild(svg("line",{x1:6,x2:W-4,y1:Y(8),y2:Y(8),stroke:"#23252b","stroke-width":2,"stroke-dasharray":"6 4"}));
      g.appendChild(svg("text",{x:W-6,y:Y(8)-5,"text-anchor":"end","font-size":11,"font-weight":800,fill:"#23252b",text:"8h guard"}));
      for(var k=1;k<=11;k++){var x=8+(k-1)*(bw+1.5);
        g.appendChild(svg("text",{x:x+bw/2,y:H+16,"text-anchor":"middle","font-size":11,"font-family":"ui-monospace,Menlo,monospace",fill:"#7b8090",text:"k"+k}));
        if(k<=n){var h=hours(k,P);g.appendChild(svg("rect",{x:x,y:Y(h),width:bw,height:H-Y(h),rx:4,fill:h<=8?"#8fe0b3":"#ffb3b3",stroke:h<=8?"#22b866":"#ff5c5c","stroke-width":2}));
          g.appendChild(svg("text",{x:x+bw/2,y:Y(h)+14,"text-anchor":"middle","font-size":11,"font-weight":900,fill:"#23252b",text:h+(h>lim?"↑":"")}));}}}
    var go=el("button",{cls:"k-btn",text:"▶ Plot k = 1",onclick:function(){if(n<11){n++;draw();upd();api.beep("step");}}});
    stage.appendChild(el("div",{cls:"bb-acts"},go));
    var t=K.tiles({items:[{label:"Yes, always",value:"yes"},{label:"Depends on the piles",value:"maybe"},{label:"No",value:"no"}],onChange:function(v){pick=v[0]||null;upd();}});
    stage.appendChild(t.el);
    function upd(){go.textContent=n<11?"▶ Plot k = "+(n+1):"all plotted";go.disabled=n>=11;t.lock(n<6);api.ready(!!pick&&n>=6);}
    draw();upd();
    async function plotTo(m){while(n<m){n++;draw();await wait(140);}upd();}
    return {
      check:async function(){await plotTo(11);return pick==="yes"?{ok:true}:{ok:false,why:"Look at the bars: from k = 6 on, every bar is at or under the 8h line. Eating more per hour can never make a pile take **more** hours, so k = 9 fits too."};},
      retry:function(){},reset:function(){n=0;pick=null;t.set([]);draw();upd();},
      reveal:async function(){await plotTo(6);t.set(["yes"]);await plotTo(11);},
      solve:async function(){await plotTo(6);t.set(["yes"]);},
      wrong:async function(){await plotTo(6);t.set(["maybe"]);}};
  }});

/* ---------- 3. binary search over speeds ---------- */
scenes.push({id:"search",phase:"explore",kind:"auto",
  say:"So binary search the **speeds** 1 to 11, not array positions. Test the middle speed: if it fits, the answer is it or slower, otherwise it's faster.",
  prompt:"Tap the **mid** speed `(l + r) // 2` on the dial, then tell Koko which half to keep.",
  explain:"4 tries instead of up to 11. A speed that fits might be the answer, so it stays (`r = k`), and a speed that's too slow is out (`l = k + 1`). When `l == r`, one speed is left, and it's the answer.",
  more:"`r = max(piles)` because at that speed every pile takes exactly 1 hour, which is as fast as it gets. Going faster can't help. With max pile 1,000,000,000 that's only about 30 tries.",
  mount:function(stage,api){
    var l,r,k,phase;
    var B=bananas(P,8);stage.appendChild(B.el);
    var d=dial(11,function(i){tapK(i);});stage.appendChild(d.el);
    var info=el("div",{cls:"bb-info"});stage.appendChild(info);
    var acts=el("div",{cls:"bb-acts"});stage.appendChild(acts);
    function draw(){d.paint(l,r,phase==="dir"?k:-1);info.innerHTML="";
      info.appendChild(el("div",{text:"l = "+l+" · r = "+r}));
      info.appendChild(el("div",{text:phase==="mid"?(l<r?"k = ("+l+" + "+r+") // 2 = ?":"l == r"):phase==="dir"?"k = "+k+" → "+hours(k,P)+"h":"answer: "+l}));
      acts.innerHTML="";
      if(phase==="dir"){acts.appendChild(el("button",{cls:"k-btn ok",text:"✅ Fits: r = k",onclick:function(){dir("fit");}}));acts.appendChild(el("button",{cls:"k-btn alt",text:"❌ Too slow: l = k + 1",onclick:function(){dir("slow");}}));}
      if(phase==="mid"&&l===r)acts.appendChild(el("button",{cls:"k-btn",text:"🎯 l == r: return l",onclick:stop}));}
    function tapK(i){if(phase!=="mid")return;
      if(l===r)return api.miss("l and r are both "+l+": only one speed is left, so it's the answer. Stop here.");
      var m=Math.floor((l+r)/2);if(i!==m)return api.miss("k = ("+l+" + "+r+") // 2 = "+m+". Always test the middle of what's left.");
      k=m;B.draw(k);phase="dir";api.beep("step");draw();}
    function dir(c){var fits=hours(k,P)<=8,want=fits?"fit":"slow";
      if(c!==want)return api.miss(fits?"k = "+k+" takes "+hours(k,P)+" hours, which fits in 8. It might be the answer, so keep it: r = k.":"k = "+k+" takes "+hours(k,P)+" hours, more than 8. Every speed this slow fails too: l = k + 1.");
      if(c==="fit"){r=k;d.b[k].classList.add("good");}else{l=k+1;d.b[k].classList.add("bad");}phase="mid";api.beep("tap");draw();}
    function stop(){phase="done";B.draw(l);draw();api.done(true);}
    function init(){l=1;r=11;k=0;phase="mid";d.clear();B.draw(0);draw();}
    init();
    async function auto(dl){init();while(phase!=="done"){await wait(dl);if(phase==="mid"){if(l===r)stop();else tapK(Math.floor((l+r)/2));}else dir(hours(k,P)<=8?"fit":"slow");}}
    return {reset:init,solve:function(){return auto(0);},reveal:function(){return auto(450);},wrong:function(){init();tapK(1);}};
  }});

/* ---------- 4. name it ---------- */
scenes.push({id:"code",phase:"name",kind:"check",
  say:"Name time. Each move on the dial is a line of `minEatingSpeed`, and two lines differ from part A's template on purpose.",
  prompt:"Tap a **?** hole, then tap the code that fills it.",
  explain:"This is the **first yes** template: `while l < r` and `r = k`, because a speed that fits might be the answer. Part A used `<=` and `mid - 1` because there you return as soon as you find the target. Next: lockers that got rotated.",
  mount:function(stage,api){
    var H=["a","b","c","d"],want={a:"1, max(piles)",b:"l < r",c:"hours <= h",d:"r = k"},fill={},cur="a";
    var cv=K.code(["import math","def minEatingSpeed(piles, h):","    l, r = {{a}}","    while {{b}}:","        k = (l + r) // 2","        hours = 0","        for p in piles:","            hours += math.ceil(p / k)","        if {{c}}:","            {{d}}","        else:","            l = k + 1","    return l"],{onHole:function(name){cur=name;paint();}});
    cv.el.style.fontSize="12.5px";stage.appendChild(cv.el);
    var opts=["0, len(piles)","1, max(piles)","l <= r","l < r","hours < h","hours <= h","r = k - 1","r = k"];
    var row=el("div",{cls:"k-tiles"});opts.forEach(function(o){row.appendChild(el("button",{cls:"k-tile",style:{fontFamily:"ui-monospace,Menlo,monospace",fontSize:"13px",padding:"9px 10px"},text:o,onclick:function(){put(o);}}));});
    stage.appendChild(row);
    function paint(){H.forEach(function(h){var x=cv.hole(h);x.textContent=fill[h]||"?";x.classList.toggle("full",!!fill[h]);x.classList.toggle("sel",h===cur);});api.ready(Object.keys(fill).length===4);}
    function put(o){fill[cur]=o;api.beep("tap");var nx=H.filter(function(h){return !fill[h];})[0];cur=nx||cur;paint();}
    paint();
    var WHY={a:{"0, len(piles)":"You're searching **speeds**, not pile positions. The slowest possible speed is 1, the fastest useful one is `max(piles)`. And k = 0 would divide by zero."},
      b:{"l <= r":"With `r = k`, `l <= r` never ends: when l == r, k = l, it fits, r stays the same, forever. Stop when one speed is left: `l < r`."},
      c:{"hours < h":"Finishing in exactly h hours is allowed. The guard walks in at hour 8, and Koko just finished. Use `hours <= h`."},
      d:{"r = k - 1":"k fits, so it **might be the answer**. `r = k - 1` throws it away. Keep it: `r = k`."}};
    return {
      check:function(){for(var h of H)if(fill[h]!==want[h]){cur=h;paint();
        return {ok:false,why:(WHY[h]&&WHY[h][fill[h]])||("`"+fill[h]+"` doesn't fit there. Which dial move happens on that line?")};}
        return {ok:true};},
      retry:function(){},reset:function(){fill={};cur="a";paint();},
      reveal:async function(){fill={};for(var h of H){cur=h;await wait(350);fill[h]=want[h];paint();}},
      solve:function(){fill=Object.assign({},want);paint();},
      wrong:function(){fill={a:"1, max(piles)",b:"l <= r",c:"hours <= h",d:"r = k"};paint();}};
  }});

/* ---------- 5. practice: Find Minimum in Rotated Sorted Array ---------- */
var ROT=[11,13,15,17,2,5,8];
scenes.push({id:"min",phase:"practice",kind:"auto",
  say:"**LeetCode 153, Find Minimum in Rotated Sorted Array.** Someone took sorted lockers and moved the front part to the back, so there's one drop somewhere. The smallest value sits right after the drop.",
  prompt:"Tap the **mid** locker. Then compare it with the locker at **r** (orange) to decide which side holds the drop.",
  explain:"Found 2 in 3 looks. If `nums[m] > nums[r]` the drop is to the right, so `l = m + 1`, otherwise m might be the minimum itself, so `r = m`. Same first-yes shape as Koko.",
  more:"Why compare with `nums[r]` and not `nums[l]`? If the array isn't rotated at all, `nums[m] < nums[r]` correctly sends you left. Comparing with `nums[l]` can't tell \"not rotated\" from \"drop on the right\".",
  mount:function(stage,api){
    var l,r,m,phase;
    var L=lockers(ROT,function(i){tap(i);});stage.appendChild(L.el);
    var info=el("div",{cls:"bb-info"});stage.appendChild(info);
    var acts=el("div",{cls:"bb-acts"});stage.appendChild(acts);
    function draw(){L.paint(l,r,phase==="dir"?m:-1);info.innerHTML="";
      info.appendChild(el("div",{text:"l = "+l+" · r = "+r}));
      info.appendChild(el("div",{text:phase==="mid"?(l<r?"m = ("+l+" + "+r+") // 2 = ?":"l == r"):phase==="dir"?"nums[m] = "+ROT[m]+" vs nums[r] = "+ROT[r]:"min = "+ROT[l]}));
      acts.innerHTML="";
      if(phase==="dir"){acts.appendChild(el("button",{cls:"k-btn alt",text:"➡️ drop is right: l = m + 1",onclick:function(){dir("R");}}));acts.appendChild(el("button",{cls:"k-btn",text:"⬅️ m or left: r = m",onclick:function(){dir("L");}}));}
      if(phase==="mid"&&l===r)acts.appendChild(el("button",{cls:"k-btn ok",text:"🎯 l == r: return nums[l]",onclick:stop}));}
    function tap(i){if(phase!=="mid")return;
      if(l===r)return api.miss("l and r both point at locker "+l+". One locker left: that's the minimum.");
      var mm=Math.floor((l+r)/2);if(i!==mm)return api.miss("m = ("+l+" + "+r+") // 2 = "+mm+". Look at the middle of what's left.");
      m=mm;phase="dir";api.beep("step");draw();}
    function dir(c){var want=ROT[m]>ROT[r]?"R":"L";
      if(c!==want)return api.miss(want==="R"?ROT[m]+" is bigger than "+ROT[r]+" at r. Values go **down** somewhere between them, so the drop is right of m: l = m + 1.":ROT[m]+" is smaller than "+ROT[r]+" at r, so m to r is sorted, no drop there. The minimum is m or left of it: r = m.");
      if(c==="R")l=m+1;else r=m;phase="mid";api.beep("tap");draw();}
    function stop(){phase="done";L.cells[l].classList.add("hit");draw();api.done(true);}
    function init(){l=0;r=ROT.length-1;phase="mid";m=-1;L.reset();draw();}
    init();
    async function auto(dl){init();while(phase!=="done"){await wait(dl);if(phase==="mid"){if(l===r)stop();else tap(Math.floor((l+r)/2));}else dir(ROT[m]>ROT[r]?"R":"L");}}
    return {reset:init,solve:function(){return auto(0);},reveal:function(){return auto(450);},wrong:function(){init();tap(0);}};
  }});

/* ---------- 6. practice: Search in Rotated Sorted Array ---------- */
scenes.push({id:"rot",phase:"practice",kind:"auto",
  say:"**LeetCode 33, Search in Rotated Sorted Array:** same lockers, now find the **8**. Cut anywhere and at least one half is still perfectly sorted.",
  prompt:"Tap the **mid** locker, tap which half is **sorted**, then pick the side where 8 can be.",
  explain:"Found 8 at index 6. Spot the sorted half with `nums[l] <= nums[m]`, and if the target fits inside its range go there, otherwise go to the other half. Next: binary search on timestamps.",
  mount:function(stage,api){
    var T=8,l,r,m,phase,half;
    var L=lockers(ROT,function(i){tap(i);});stage.appendChild(L.el);
    var info=el("div",{cls:"bb-info"});stage.appendChild(info);
    var acts=el("div",{cls:"bb-acts"});stage.appendChild(acts);
    function sortedLeft(){return ROT[l]<=ROT[m];}
    function goLeft(){return sortedLeft()?(ROT[l]<=T&&T<ROT[m]):!(ROT[m]<T&&T<=ROT[r]);}
    function shade(){L.cells.forEach(function(c,i){c.classList.toggle("srt",phase==="dir"&&(half==="L"?i>=l&&i<=m:i>=m&&i<=r));});}
    function draw(){L.paint(l,r,phase==="half"||phase==="dir"?m:-1);shade();info.innerHTML="";
      info.appendChild(el("div",{text:"target 8"}));info.appendChild(el("div",{text:"l = "+l+" · r = "+r}));
      info.appendChild(el("div",{text:phase==="mid"?"m = ("+l+" + "+r+") // 2 = ?":phase==="half"?"which half is sorted?":phase==="dir"?(half==="L"?"sorted: "+ROT[l]+".."+ROT[m]:"sorted: "+ROT[m]+".."+ROT[r]):"found at "+m}));
      acts.innerHTML="";
      if(phase==="half"){acts.appendChild(el("button",{cls:"k-btn",text:"left half l..m",onclick:function(){pickHalf("L");}}));acts.appendChild(el("button",{cls:"k-btn alt",text:"right half m..r",onclick:function(){pickHalf("R");}}));}
      if(phase==="dir"){acts.appendChild(el("button",{cls:"k-btn",text:"⬅️ search left",onclick:function(){dir("L");}}));acts.appendChild(el("button",{cls:"k-btn alt",text:"search right ➡️",onclick:function(){dir("R");}}));}}
    function tap(i){if(phase!=="mid")return;var mm=Math.floor((l+r)/2);
      if(i!==mm)return api.miss("m = ("+l+" + "+r+") // 2 = "+mm+". Open the middle of what's left.");
      m=mm;api.beep("step");if(ROT[m]===T){phase="done";L.cells[m].classList.add("hit");draw();api.done(true);return;}
      phase="half";draw();}
    function pickHalf(h){var w=sortedLeft()?"L":"R";
      if(h!==w)return api.miss(w==="L"?ROT[l]+" ≤ "+ROT[m]+", so l..m climbs with no drop: the **left** half is sorted.":ROT[l]+" > "+ROT[m]+", so the drop is inside l..m. That makes the **right** half m..r the sorted one.");
      half=h;phase="dir";api.beep("tap");draw();}
    function dir(c){var w=goLeft()?"L":"R";
      if(c!==w){var lo=half==="L"?ROT[l]:ROT[m],hi=half==="L"?ROT[m]:ROT[r],inside=T>=lo&&T<=hi;
        return api.miss("The sorted half runs "+lo+" to "+hi+". 8 is "+(inside?"inside that range, so search there.":"outside that range, so it can only be in the other half."));}
      if(c==="L")r=m-1;else l=m+1;phase="mid";api.beep("tap");draw();}
    function init(){l=0;r=ROT.length-1;m=-1;phase="mid";half=null;L.reset();draw();}
    init();
    async function auto(dl){init();while(phase!=="done"){await wait(dl);if(phase==="mid")tap(Math.floor((l+r)/2));else if(phase==="half")pickHalf(sortedLeft()?"L":"R");else dir(goLeft()?"L":"R");}}
    return {reset:init,solve:function(){return auto(0);},reveal:function(){return auto(450);},wrong:function(){init();tap(0);}};
  }});

/* ---------- 7. practice: Time Based Key-Value Store ---------- */
scenes.push({id:"time",phase:"practice",kind:"auto",
  say:"**LeetCode 981, Time Based Key-Value Store.** Koko logs her mood with a timestamp, and `get(t)` returns the latest mood at or before time t. Timestamps only go up, so the log is sorted.",
  prompt:"For each question, tap the log entry `get` should return, or **nothing**.",
  explain:"Latest entry with time ≤ t. In Python that's `i = bisect_right(times, t) - 1`, and `i == -1` means nothing yet. Binary search, O(log n) per `get`.",
  more:"`bisect_right(times, t)` returns the position where t would be inserted **after** any equal values, so the entry just before it is the last one ≤ t. Writing it by hand is the 5A template with `<=`.",
  mount:function(stage,api){
    var LOG=[[1,"sleepy"],[4,"hungry"],[7,"happy"],[10,"bored"]],Q=[[8,2],[4,1],[0,-1]],k=0;
    var big=el("div",{cls:"bb-big","data-visual":"1"});stage.appendChild(big);
    var row=el("div",{cls:"bb-log","data-visual":"1"}),E=LOG.map(function(e,i){var b=el("button",{cls:"bb-ent",onclick:function(){tap(i);}},el("b",{text:"t="+e[0]}),e[1]);row.appendChild(b);return b;});
    stage.appendChild(el("div",{cls:"k-note",style:{padding:"0 0 4px"},text:"times = [1, 4, 7, 10]  (sorted)"}));stage.appendChild(row);
    var none=el("button",{cls:"k-btn dim",text:"∅ nothing yet",onclick:function(){tap(-1);}});stage.appendChild(el("div",{cls:"bb-acts"},none));
    var note=el("div",{cls:"k-note",style:{paddingTop:"10px"}});stage.appendChild(note);
    function draw(){big.textContent=k<Q.length?"get(\"mood\", "+Q[k][0]+") → ?":"all answered ✓";E.forEach(function(b){b.classList.remove("good","bad");});}
    function tap(i){if(k>=Q.length)return;var t=Q[k][0],w=Q[k][1];
      if(i!==w){if(i>=0){E[i].classList.add("bad");setTimeout(function(){E[i].classList.remove("bad");},600);}
        if(w===-1)return api.miss("At time 0 nothing has been logged yet: the first entry is at time 1. `get` returns \"\".");
        if(i>=0&&LOG[i][0]>t)return api.miss("Time "+LOG[i][0]+" is after "+t+". That mood hasn't happened yet at time "+t+".");
        return api.miss("You need the **latest** entry at or before "+t+": that's time "+LOG[w][0]+".");}
      note.textContent="get("+t+"): bisect_right(times, "+t+") − 1 = "+w;
      if(i>=0)E[i].classList.add("good");api.beep("step");k++;
      if(k===Q.length){big.textContent="all answered ✓";api.done(true);}else{setTimeout(function(){draw();},LAB.fast?0:500);}}
    function init(){k=0;note.textContent="";draw();}
    init();
    async function auto(dl){init();for(var j=0;j<Q.length;j++){await wait(dl+300);tap(Q[j][1]);}}
    return {reset:init,solve:function(){return auto(0);},reveal:function(){return auto(400);},wrong:function(){init();tap(3);}};
  }});

/* ---------- 8. make: type Koko ---------- */
scenes.push(PYCODE.scene({id:"type875",phase:"make",
  say:"Type it. It's the dial you just used: search speeds 1 to `max(piles)`, keep a speed that fits.",
  prompt:"Write `minEatingSpeed(piles, h)`, then press **Check** to run 4 tests.",
  explain:"LeetCode 875, typed by you. Next, the boss changes one character in that template and Koko gets caught.",
  more:"`math.ceil(p / k)` can also be written `(p + k - 1) // k`, which stays in whole numbers. Both pass.",
  lc:"875 · Koko Eating Bananas",task:"Return the smallest whole speed `k` so Koko can eat every pile within `h` hours, one pile per hour, at most `k` bananas per hour.",
  example:"<code>piles=[3,6,7,11], h=8</code> → <code>4</code>",
  fn:"minEatingSpeed",starter:"import math\n\ndef minEatingSpeed(piles, h):\n    ",
  solution:"import math\n\ndef minEatingSpeed(piles, h):\n    l, r = 1, max(piles)\n    while l < r:\n        k = (l + r) // 2\n        hours = 0\n        for p in piles:\n            hours += math.ceil(p / k)\n        if hours <= h:\n            r = k\n        else:\n            l = k + 1\n    return l",
  wrongCode:"import math\n\ndef minEatingSpeed(piles, h):\n    l, r = 0, max(piles)\n    while l < r:\n        k = (l + r) // 2\n        hours = 0\n        for p in piles:\n            hours += math.ceil(p / k)\n        if hours <= h:\n            r = k\n        else:\n            l = k + 1\n    return l",
  tests:[{args:[[3,6,7,11],8],want:4},{args:[[30,11,23,4,20],5],want:30},{args:[[30,11,23,4,20],6],want:23},{args:[[1],1],want:1}]}));

/* ---------- 9. boss: r = k - 1 skips the answer ---------- */
scenes.push({id:"trap",phase:"boss",kind:"check",
  say:"Boss time. The guard is back in **6 hours** now, and someone \"fixed\" Koko's search with the `r = mid - 1` from part A.",
  prompt:"Pick the line that runs when a speed fits, then **Check** to run the search.",
  explain:"`r = k`. Speed 6 fit, but `r = k - 1` threw it away, and the search ended on 5, which takes 8 hours. In the first-yes template a fitting speed stays in the range.",
  more:"Rule of thumb: if the loop is `while l <= r` you return from inside when you find it, so moving past mid is safe. If the loop is `while l < r` and you return `l` at the end, the side that might hold the answer must keep mid.",
  mount:function(stage,api){
    var H=6,mode=null;
    var box=el("div",{"data-visual":"1"});stage.appendChild(box);var cv;
    function draw(){box.innerHTML="";cv=K.code(["while l < r:","    k = (l + r) // 2","    if hours(k) <= 6:","        "+(mode==="ok"?"r = k":mode==="bug"?"r = k - 1":"r = ???"),"    else:","        l = k + 1","return l"]);box.appendChild(cv.el);}
    var t=K.tiles({items:[{label:"r = k - 1",value:"bug"},{label:"r = k",value:"ok"}],onChange:function(v){mode=v[0]||null;draw();api.ready(!!mode);}});
    t.btns.forEach(function(b){b.style.fontFamily="ui-monospace,Menlo,monospace";});stage.appendChild(t.el);
    var d=dial(11,function(){});d.b.forEach(function(b){if(b)b.disabled=true;});stage.appendChild(d.el);
    var B=bananas(P,H);stage.appendChild(B.el);
    draw();
    async function run(){d.clear();B.draw(0);var l=1,r=11;
      while(l<r){var k=Math.floor((l+r)/2);d.paint(l,r,k);B.draw(k);cv.on(2);await wait(500);
        if(hours(k,P)<=H){d.b[k].classList.add("good");cv.on(4);r=mode==="ok"?k:k-1;}else{d.b[k].classList.add("bad");cv.on(6);l=k+1;}await wait(400);}
      d.paint(l,r,-1);B.draw(l);cv.on(7);await wait(300);cv.clear();return l;}
    return {
      check:async function(){var a=await run();if(a===6)return {ok:true};
        return {ok:false,why:"It returned speed "+a+", and at "+a+" Koko needs "+hours(a,P)+" hours. Speed 6 fit, but `r = k - 1` threw it out of the range, so it could never be returned."};},
      retry:function(){d.clear();B.draw(0);},
      reset:function(){t.set([]);mode=null;draw();d.clear();B.draw(0);},
      reveal:async function(){t.set(["ok"]);await run();},
      solve:function(){t.set(["ok"]);},wrong:function(){t.set(["bug"]);}};
  }});

/* ---------- 10. boss: type Find Minimum cold ---------- */
scenes.push(PYCODE.scene({id:"type153",phase:"boss",peek:false,
  say:"Final boss: Find Minimum in Rotated Sorted Array from a blank page. Compare mid with r, and keep m when it might be the answer.",
  prompt:"Write `findMin(nums)` in O(log n), then press **Check** to run 5 tests.",
  explain:"LeetCode 153, typed cold. Last screen: when to search positions and when to search answers.",
  lc:"153 · Find Minimum in Rotated Sorted Array",task:"A sorted list of unique numbers was rotated (its front part moved to the back). Return its smallest value in O(log n).",
  example:"<code>[3,4,5,1,2]</code> → <code>1</code>",
  fn:"findMin",starter:"def findMin(nums):\n    ",
  solution:"def findMin(nums):\n    l, r = 0, len(nums) - 1\n    while l < r:\n        m = (l + r) // 2\n        if nums[m] > nums[r]:\n            l = m + 1\n        else:\n            r = m\n    return nums[l]",
  wrongCode:"def findMin(nums):\n    l, r = 0, len(nums) - 1\n    while l < r:\n        m = (l + r) // 2\n        if nums[m] > nums[r]:\n            l = m + 1\n        else:\n            r = m\n    return l",
  tests:[{args:[[3,4,5,1,2]],want:1},{args:[[4,5,6,7,0,1,2]],want:0},{args:[[11,13,15,17]],want:11},{args:[[2,1]],want:1},{args:[[1]],want:1}]}));

/* ---------- 11. recap ---------- */
scenes.push({id:"recap",phase:"recap",kind:"check",
  say:"Binary search has two flavors now: search **positions** in a sorted list, or search **answers** that go from no to yes.",
  prompt:"For each problem, tap the move that cracks it.",
  explain:"Positions with `l <= r`, answers with first yes, rotated arrays by comparing with r or finding the sorted half, and timestamps with bisect. Next lesson: Linked List A.",
  more:"**LeetCode 4, Median of Two Sorted Arrays** is the Hard one in this group. It binary searches **where to cut** the smaller array so both left halves together hold exactly half the numbers. Save it for after a first pass of all 150.",
  mount:function(stage,api){
    var probs=[["704 Binary Search","pos"],["875 Koko","ans"],["153 Find Minimum","r"],["33 Search Rotated","half"],["981 Time Map","last"]];
    var items=[{label:"l <= r, return at target",value:"pos"},{label:"first yes over answers",value:"ans"},{label:"compare mid with r",value:"r"},{label:"find the sorted half",value:"half"},{label:"last time ≤ t",value:"last"}];
    var rows=probs.map(function(p){var t=K.tiles({items:items,onChange:upd});stage.appendChild(el("div",{cls:"bb-mrow","data-visual":"1"},el("span",{cls:"nm",text:p[0]}),t.el));return t;});
    function upd(){api.ready(rows.every(function(t){return t.picked().length===1;}));}
    var WHY={pos:"looks for one value in a sorted list and returns when it hits it",ans:"searches a range of answers for the first one that works",r:"compares the middle with the right end to find the drop",half:"finds which half is sorted and checks whether the target fits in it",last:"finds the latest entry at or before a time"};
    return {
      check:function(){for(var i=0;i<probs.length;i++){var g=rows[i].picked()[0];if(g!==probs[i][1]){rows[i].mark(function(v){return v===g?"bad":null;});
        return {ok:false,why:probs[i][0]+" needs the move that "+WHY[probs[i][1]]+". Yours "+WHY[g]+"."};}}
        rows.forEach(function(t,i){t.mark(function(v){return v===probs[i][1]?"good":null;});});return {ok:true};},
      retry:function(){rows.forEach(function(t){t.mark(function(){return null;});});},
      reset:function(){rows.forEach(function(t){t.set([]);t.mark(function(){return null;});});},
      reveal:async function(){for(var i=0;i<probs.length;i++){rows[i].set([probs[i][1]]);await wait(250);}},
      solve:function(){rows.forEach(function(t,i){t.set([probs[i][1]]);});},
      wrong:function(){rows.forEach(function(t,i){t.set([probs[i][1]]);});rows[1].set(["pos"]);}};
  }});

window.LESSON={id:"nc-bsearch-b",title:"Binary Search B: Search the Answer",emoji:"🍌",minutes:12,
  goal:"Binary search over **answers** (Koko's eating speed) and over **rotated** lockers, then type LeetCode 875 and 153 by hand.",
  review_next:["LC 875 Koko Eating Bananas","LC 153 Find Minimum in Rotated Sorted Array","LC 33 Search in Rotated Sorted Array","LC 981 Time Based Key-Value Store","LC 4 Median of Two Sorted Arrays (stretch)","Next: Linked List A"],scenes:scenes};
})();
