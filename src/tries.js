/* @uses tree-kit.js */
/* Lesson 10: Tries. World: a phone keyboard's autocomplete. Each letter is a door to the next room. */
(function(){
var K=LAB.kit, el=K.el, svg=K.svg, wait=K.wait, T=TREE;
var scenes=[];
document.head.appendChild(el("style",{text:
".tr-row{display:flex;gap:6px;justify-content:center;flex-wrap:wrap;margin:6px 0;min-height:32px}"+
".tr-w{padding:4px 10px;border-radius:9px;background:#fff;border:2px solid #dfe2ea;font:900 14px ui-monospace,Menlo,monospace;color:#23252b}"+
".tr-w.off{opacity:.3;text-decoration:line-through}.tr-w.on{border-color:#5b8cff;background:#e8efff}"+
".tr-keys{display:flex;gap:5px;justify-content:center;flex-wrap:wrap;margin:8px 0}"+
".tr-k{width:36px;height:42px;border-radius:9px;background:#fff;border:2px solid #dfe2ea;border-bottom-width:4px;font:900 16px ui-monospace,Menlo,monospace;color:#23252b}"+
".tr-type{font:900 22px ui-monospace,Menlo,monospace;text-align:center;min-height:32px;letter-spacing:2px}"+
".tr-q{display:flex;gap:4px;justify-content:center;margin:4px 0}.tr-q span{width:32px;height:34px;border-radius:8px;background:#fff;border:2px solid #dfe2ea;font:900 16px ui-monospace,Menlo,monospace;display:flex;align-items:center;justify-content:center}"+
".tr-q span.on{border-color:#ff8a00;background:#fff0d6}.tr-q span.ok{border-color:#22b866;background:#e2f7ea}"+
".tr-log{font:700 13px/1.5 ui-monospace,Menlo,monospace;background:#fff;border:2px solid #dfe2ea;border-radius:10px;padding:6px 10px;min-height:44px;margin-top:8px;white-space:pre-wrap}"+
".tr-grid{display:grid;grid-template-columns:repeat(3,52px);gap:6px;justify-content:center;margin:6px 0}"+
".tr-grid button{height:52px;border-radius:12px;background:#fff;border:2px solid #dfe2ea;border-bottom-width:4px;font:900 20px ui-monospace,Menlo,monospace;color:#23252b}"+
".tr-grid button.on{background:#e8efff;border-color:#5b8cff}.tr-grid button.hit{background:#e2f7ea;border-color:#22b866}"+
".tr-tf{display:flex;align-items:center;justify-content:space-between;gap:8px;background:#fff;border:2px solid #dfe2ea;border-radius:12px;padding:6px 8px 6px 12px;margin-bottom:6px;font:800 14px ui-monospace,Menlo,monospace}"+
".tr-tf .b{display:flex;gap:4px}.tr-tf button{border:2px solid #dfe2ea;background:#f6f7fb;border-radius:9px;padding:6px 10px;font-weight:900;color:#555b6e}"+
".tr-tf button.sel{background:#5b8cff;border-color:#5b8cff;color:#fff}"}));

/* trie model: nodes [{ch,kids:{ch:id},end,d}] with id = index */
function Trie(words){this.n=[{ch:"",kids:{},end:false,d:0}];var t=this;(words||[]).forEach(function(w){t.ins(w);});}
Trie.prototype.kid=function(id,ch){return this.n[id].kids[ch];};
Trie.prototype.add=function(id,ch){var k=this.n.length;this.n.push({ch:ch,kids:{},end:false,d:this.n[id].d+1});this.n[id].kids[ch]=k;return k;};
Trie.prototype.ins=function(w){var id=0;for(var i=0;i<w.length;i++){var k=this.kid(id,w[i]);id=k==null?this.add(id,w[i]):k;}this.n[id].end=true;};
Trie.prototype.find=function(s){var id=0;for(var i=0;i<s.length;i++){id=this.kid(id,s[i]);if(id==null)return null;}return id;};
/* draw: st = {at, ring:{id:1}, path:{id:1}, dim:{id:1}, onTap(id)} */
function tview(tr,st){st=st||{};var DX=40,DY=46,TY=20,pos={},k=0,maxD=0;
  (function w(id){var n=tr.n[id],ks=Object.keys(n.kids);maxD=Math.max(maxD,n.d);if(!ks.length){pos[id]=k++;return;}
    ks.forEach(function(c){w(n.kids[c]);});pos[id]=(pos[n.kids[ks[0]]]+pos[n.kids[ks[ks.length-1]]])/2;})(0);
  var cols=Math.max(k,3),W=cols*DX+20,H=TY+maxD*DY+28,off=(cols-k)*DX/2;
  function X(id){return 10+DX/2+pos[id]*DX+off;}function Y(id){return TY+tr.n[id].d*DY;}
  var r=svg("svg",{viewBox:"0 0 "+W+" "+H,width:"100%","data-visual":"trie",style:"display:block;max-width:"+Math.round(W*1.25)+"px;margin:0 auto;overflow:visible"});
  tr.n.forEach(function(n,id){Object.keys(n.kids).forEach(function(c){var ch=n.kids[c],on=st.path&&st.path[ch];
    r.appendChild(svg("line",{x1:X(id),y1:Y(id),x2:X(ch),y2:Y(ch),stroke:on?"#ff8a00":"#b4bccf","stroke-width":on?4.5:2.5,"stroke-linecap":"round"}));});});
  tr.n.forEach(function(n,id){var x=X(id),y=Y(id),g=svg("g",{opacity:st.dim&&st.dim[id]?.3:1,style:st.onTap?"cursor:pointer":""});
    if(st.at===id)g.appendChild(svg("circle",{cx:x,cy:y,r:19,fill:"none",stroke:"#ff8a00","stroke-width":3.5}));
    if(!id){g.appendChild(svg("rect",{x:x-20,y:y-11,width:40,height:22,rx:8,fill:"#23252b"}));g.appendChild(svg("text",{x:x,y:y+4,"text-anchor":"middle","font-size":11,"font-weight":900,fill:"#fff",text:"root"}));}
    else{g.appendChild(svg("circle",{cx:x,cy:y,r:14.5,fill:st.ring&&st.ring[id]?"#22b866":"#5b8cff",stroke:"#fff","stroke-width":3}));
      g.appendChild(svg("text",{x:x,y:y+5,"text-anchor":"middle","font-size":14,"font-weight":900,fill:"#fff",style:"pointer-events:none",text:n.ch}));
      if(n.end){g.appendChild(svg("circle",{cx:x+12,cy:y+12,r:7.5,fill:"#ffd36b",stroke:"#fff","stroke-width":1.5}));g.appendChild(svg("text",{x:x+12,y:y+15.5,"text-anchor":"middle","font-size":9,fill:"#5a4300",style:"pointer-events:none",text:"★"}));}}
    if(st.onTap)g.addEventListener("click",function(){st.onTap(id);});r.appendChild(g);});
  return r;}
var NODE="class Node:\n    def __init__(self):\n        self.kids = {}\n        self.end = False\n";
var OPS="\ndef run(ops, args):\n    out, obj = [], None\n    for op, a in zip(ops, args):\n        if op[0].isupper():\n            obj = globals()[op](*a)\n            out.append(None)\n        else:\n            out.append(getattr(obj, op)(*a))\n    return out\n";

/* ---------- 1. hook: autocomplete ---------- */
scenes.push({id:"hook",phase:"hook",kind:"auto",
  say:"Welcome to the autocomplete lab! Your phone knows 7 words, and every letter you type cuts the suggestion list down.",
  prompt:"Type letters until exactly **3** words are left. ⌫ deletes a letter.",
  explain:"`car` leaves car, card and care. Words that start the same share their first rooms, so a trie finds any start in as many steps as it has letters.",
  more:"A plain list has to scan every word for each prefix. A trie's cost depends only on the prefix length, no matter how many words it holds.",
  mount:function(stage,api){
    var W=["cat","car","card","care","cab","dog","dot"],typed,ty=el("div",{cls:"tr-type"}),row=el("div",{cls:"tr-row","data-visual":"words"}),nt=T.note(),keys=el("div",{cls:"tr-keys"});
    "cabdeogrt".split("").forEach(function(c){keys.appendChild(el("button",{cls:"tr-k",text:c,onclick:function(){key(c);}}));});
    keys.appendChild(el("button",{cls:"tr-k",text:"⌫",onclick:function(){if(typed){typed=typed.slice(0,-1);K.beep("tap");draw();}}}));
    stage.appendChild(ty);stage.appendChild(row);stage.appendChild(nt);stage.appendChild(keys);
    function left(p){return W.filter(function(w){return w.indexOf(p)===0;});}
    function draw(){ty.textContent=typed||"·";row.innerHTML="";W.forEach(function(w){row.appendChild(el("span",{cls:"tr-w"+(w.indexOf(typed)===0?(typed?" on":""):" off"),text:w}));});
      var n=left(typed).length;nt.textContent=n+" word"+(n===1?"":"s")+" left";}
    function init(){typed="";draw();}
    init();
    function key(c){var nx=typed+c;if(!left(nx).length){api.miss("No word starts with \""+nx+"\". Try another letter.");return;}
      typed=nx;K.beep("step");draw();if(left(typed).length===3)api.done(true);}
    async function auto(d){init();for(var i=0;i<3;i++){await wait(d);key("car"[i]);}}
    return {reset:init,solve:function(){return auto(0);},reveal:function(){return auto(450);},wrong:function(){init();key("c");key("o");}};
  }});

/* ---------- 2. explore: insert words room by room ---------- */
scenes.push({id:"insert",phase:"explore",kind:"auto",
  say:"A trie is a tree of rooms, one letter per door. Words that start the same walk through the same rooms, and a ★ marks a room where a word ends.",
  prompt:"Insert cat, car and card letter by letter. Walk through rooms that exist, build the ones that don't.",
  explain:"car reused c and a, and card reused all of car. Inserting costs one step per letter, and the ★ is how `car` stays a word even though `card` keeps going.",
  more:"Each room is a dict of child rooms plus an `end` flag. Without the flag you couldn't tell the word `car` from the start of `card`.",
  mount:function(stage,api){
    var WS=["cat","car","card"],tr,wi,ci,cur,box=el("div"),wd=el("div",{cls:"tr-q"}),nt=T.note(),acts=el("div",{cls:"tk-acts"});
    stage.appendChild(wd);stage.appendChild(box);stage.appendChild(nt);stage.appendChild(acts);
    function draw(){box.innerHTML="";box.appendChild(tview(tr,{at:wi<WS.length?cur:null}));wd.innerHTML="";acts.innerHTML="";
      if(wi>=WS.length){nt.textContent="all 3 words inserted";return;}var w=WS[wi];
      w.split("").forEach(function(c,i){wd.appendChild(el("span",{cls:i<ci?"ok":i===ci?"on":"",text:c}));});
      nt.textContent="word "+(wi+1)+" of 3: "+w;var c=w[ci];
      if(c){acts.appendChild(el("button",{cls:"k-btn",text:"walk through "+c,onclick:function(){act("walk");}}));acts.appendChild(el("button",{cls:"k-btn alt",text:"build room "+c,onclick:function(){act("build");}}));}
      acts.appendChild(el("button",{cls:"k-btn ok",text:"mark end ★",onclick:function(){act("end");}}));}
    function init(){tr=new Trie();wi=0;ci=0;cur=0;draw();}
    init();
    function exp(){var w=WS[wi];if(ci>=w.length)return "end";return tr.kid(cur,w[ci])!=null?"walk":"build";}
    function act(k){if(wi>=WS.length)return;var w=WS[wi],e=exp();
      if(k!==e){api.miss(e==="end"?"Every letter of "+w+" is placed. Mark this room as a word end.":k==="end"?"The word isn't finished: \""+w.slice(ci)+"\" is still to go.":e==="walk"?"A room for "+w[ci]+" is already here. Walk through it so the words share it.":"There's no room for "+w[ci]+" yet. Build it.");return;}
      if(k==="walk")cur=tr.kid(cur,w[ci++]);else if(k==="build")cur=tr.add(cur,w[ci++]);else{tr.n[cur].end=true;wi++;ci=0;cur=0;}
      K.beep("step");draw();if(wi>=WS.length)api.done(true);}
    async function auto(d){init();while(wi<WS.length){await wait(d);act(exp());}}
    return {reset:init,solve:function(){return auto(0);},reveal:function(){return auto(330);},wrong:function(){init();act("walk");}};
  }});

/* ---------- 3. explore: search vs startsWith ---------- */
scenes.push({id:"ask",phase:"explore",kind:"check",
  say:"This trie holds cat, car and card. `search` asks if a whole word is stored, and `startsWith` asks if any word begins that way.",
  prompt:"Pick True or False for each call, then **Check**.",
  explain:"Both walk the rooms letter by letter and fail if a door is missing. `search` also needs a ★ on the last room; `startsWith` doesn't.",
  more:"`search(\"ca\")` reaches a real room, but no word ends there, so it's False. That ★ check is the only difference between the two.",
  mount:function(stage,api){
    var tr=new Trie(["cat","car","card"]),Q=[["search(\"car\")",true],["search(\"ca\")",false],["startsWith(\"ca\")",true],["search(\"cart\")",false]],ans,marks,box=el("div"),rows=el("div");
    stage.appendChild(box);stage.appendChild(rows);
    function word(q){return q.match(/"(.*)"/)[1];}
    function draw(hi){box.innerHTML="";var p={},id=0;if(hi!=null){var w=word(Q[hi][0]);for(var i=0;i<w.length;i++){id=tr.kid(id,w[i]);if(id==null)break;p[id]=1;}}
      box.appendChild(tview(tr,{path:p,ring:p}));rows.innerHTML="";
      Q.forEach(function(q,i){var b=el("div",{cls:"b"});[true,false].forEach(function(v){b.appendChild(el("button",{cls:ans[i]===v?"sel":"",text:v?"True":"False",onclick:function(){ans[i]=v;marks=null;K.beep("tap");draw(i);}}));});
        var r=el("div",{cls:"tr-tf"},el("span",{text:q[0]}),b);if(marks)r.style.borderColor=marks[i]?"#22b866":"#ff5c5c";rows.appendChild(r);});
      api.ready(ans.every(function(a){return a!=null;}));}
    function init(){ans=[null,null,null,null];marks=null;draw();}
    init();
    function check(){marks=Q.map(function(q,i){return ans[i]===q[1];});var b=marks.indexOf(false);draw(b<0?null:b);if(b<0)return {ok:true};
      var why=[ "All three rooms c, a, r exist and r has a ★, so car is a stored word.","The rooms c and a exist, but no word ends at a: no ★. search needs the ★.","startsWith only needs the rooms to exist, and c then a do.","After c, a, r there's no t door, so the walk fails before it ends."][b];
      return {ok:false,why:Q[b][0]+": "+why};}
    return {check:check,retry:function(){marks=null;draw();},reset:init,solve:function(){ans=Q.map(function(q){return q[1];});marks=null;draw();},
      wrong:function(){ans=[true,true,true,false];marks=null;draw();},reveal:async function(){ans=Q.map(function(q){return q[1];});marks=Q.map(function(){return true;});draw();}};
  }});

/* ---------- 4. name: holes in insert ---------- */
scenes.push({id:"code",phase:"name",kind:"check",
  say:"Here's `insert` from LeetCode 208. Each room is a `Node` with a `kids` dict and an `end` flag.",
  prompt:"Fill each **?**, then **Check** to insert car and search for it.",
  explain:"Build `Node()` for a missing door, step into `node.kids[ch]`, then set `node.end`. O(L) for a word of length L.",
  more:"`search` and `startsWith` use the same loop, but return early with False when a door is missing instead of building it.",
  mount:function(stage,api){
    var fill={a:null,b:null,c:null},cur="a",out=el("div",{cls:"tr-log",text:"want search(\"car\") → True"});
    var BL=["Node()","{}","node.kids[ch]","node.kids","node.end","self.end"].map(function(x){return {label:x,value:x};});
    var cv=K.code(["def insert(self, word):","    node = self.root","    for ch in word:","        if ch not in node.kids:","            node.kids[ch] = {{a}}","        node = {{b}}","    {{c}} = True"],{onHole:function(h){cur=h;paint();}});
    cv.el.style.fontSize="12.5px";
    var tl=K.tiles({items:BL,onChange:function(x){if(!x.length)return;fill[cur]=x[0];var nx=["a","b","c"].filter(function(h){return !fill[h];})[0];if(nx)cur=nx;tl.set([]);paint();K.beep("tap");}});
    stage.appendChild(cv.el);stage.appendChild(tl.el);stage.appendChild(out);
    function paint(){["a","b","c"].forEach(function(h){var e=cv.hole(h);e.textContent=fill[h]||"?";e.className="k-hole"+(fill[h]?" full":"")+(cur===h?" sel":"");});api.ready(!!(fill.a&&fill.b&&fill.c));}
    paint();
    function run(){if(["Node()","{}"].indexOf(fill.a)<0||["node.kids[ch]","node.kids"].indexOf(fill.b)<0||["node.end","self.end"].indexOf(fill.c)<0)return {err:"SyntaxError: a piece doesn't fit its slot"};
      if(fill.a==="{}")return {err:"AttributeError: 'dict' object has no attribute 'kids'"};
      if(fill.b==="node.kids")return {err:"AttributeError: 'dict' object has no attribute 'kids'"};
      return {r:fill.c==="node.end"?"True":"False"};}
    async function check(){var x=run();await wait(LAB.fast?0:250);
      if(x.err){out.textContent="💥 "+x.err;return {ok:false,why:fill.a==="{}"?"A plain `{}` has no `kids`, so the next letter crashes. Build a room: `Node()`.":fill.b==="node.kids"?"`node.kids` is the whole dict of doors. Step through one door: `node.kids[ch]`.":"Build a room, step through one door, then set a flag."};}
      out.textContent="search(\"car\") → "+x.r+"   (want True)";if(x.r==="True")return {ok:true};
      return {ok:false,why:"`self.end` sets a flag on the whole trie, not on the last room. Mark the room you're standing in: `node.end`."};}
    return {check:check,retry:function(){paint();},reset:function(){fill={a:null,b:null,c:null};cur="a";out.textContent="want search(\"car\") → True";paint();},
      solve:function(){fill={a:"Node()",b:"node.kids[ch]",c:"node.end"};paint();},wrong:function(){fill={a:"Node()",b:"node.kids[ch]",c:"self.end"};paint();},
      reveal:async function(){fill={a:"Node()",b:"node.kids[ch]",c:"node.end"};paint();await check();}};
  }});

/* ---------- 5. practice: wildcard search (211) ---------- */
scenes.push({id:"dot",phase:"practice",kind:"auto",
  say:"LeetCode 211 adds a wildcard: a `.` matches any letter. When you hit a dot, you can't pick one door, so you try every child room in turn.",
  prompt:"Search for `.ad`. Tap a room below the ringed one, trying children left to right, and **back ↑** out of dead ends.",
  explain:"b led to a dead end, so you backed up and tried c. That's backtracking inside a trie: a DFS that only branches on dots.",
  more:"A query of all dots can visit the whole trie, but real letters cut the search to one door each.",
  mount:function(stage,api){
    var tr=new Trie(["bat","bar","cad"]),Q=".ad",stack,tried,fin,qb=el("div",{cls:"tr-q"}),box=el("div"),nt=T.note(),acts=el("div",{cls:"tk-acts"});
    acts.appendChild(el("button",{cls:"k-btn dim",text:"back ↑",onclick:function(){back();}}));
    stage.appendChild(qb);stage.appendChild(box);stage.appendChild(nt);stage.appendChild(acts);
    function cur(){return stack[stack.length-1];}
    function cands(){var id=cur(),d=stack.length-1,q=Q[d];if(d>=Q.length)return [];var n=tr.n[id];
      return Object.keys(n.kids).filter(function(c){return (q==="."||c===q)&&!tried[n.kids[c]];}).map(function(c){return n.kids[c];});}
    function draw(){var p={};stack.forEach(function(id){if(id)p[id]=1;});box.innerHTML="";box.appendChild(tview(tr,{at:fin?null:cur(),path:p,ring:fin?p:null,onTap:tap}));
      qb.innerHTML="";var d=stack.length-1;Q.split("").forEach(function(c,i){qb.appendChild(el("span",{cls:i<d?"ok":i===d&&!fin?"on":"",text:c}));});
      nt.textContent=fin?"found: cad matches .ad":cands().length?"next: "+(Q[d]==="."?"any letter":"letter "+Q[d]):"dead end: go back ↑";}
    function init(){stack=[0];tried={};fin=false;draw();}
    init();
    function tap(id){if(fin)return;var n=tr.n[cur()],ks=Object.keys(n.kids).map(function(c){return n.kids[c];});
      if(ks.indexOf(id)<0){api.miss("Pick a room right below the ringed one.");return;}
      var q=Q[stack.length-1],c=tr.n[id].ch;
      if(q!=="."&&c!==q){api.miss("The query wants "+q+" here, not "+c+".");return;}
      if(tried[id]){api.miss("You already tried "+c+" and it was a dead end. Go back ↑.");return;}
      var cs=cands();if(cs[0]!==id){api.miss("Try the children left to right: "+tr.n[cs[0]].ch+" comes first.");return;}
      tried[id]=1;stack.push(id);K.beep("step");
      if(stack.length-1===Q.length&&tr.n[id].end){fin=true;draw();api.done(true);return;}draw();}
    function back(){if(fin)return;if(stack.length===1){api.miss("You're at the root already.");return;}
      if(cands().length){api.miss("There's still a room to try here: "+tr.n[cands()[0]].ch+".");return;}stack.pop();K.beep("tap");draw();}
    async function auto(d){init();while(!fin){await wait(d);var cs=cands();if(cs.length)tap(cs[0]);else back();}}
    return {reset:init,solve:function(){return auto(0);},reveal:function(){return auto(420);},wrong:function(){init();tap(tr.find("c"));}};
  }});

/* ---------- 6. practice: word search II (212) ---------- */
scenes.push({id:"board",phase:"practice",kind:"auto",
  say:"LeetCode 212, Word Search II: find the words oat, eat and the on a letter board. Put the words in a trie, then trace paths and stop the moment no word starts that way.",
  prompt:"Trace each word by tapping neighboring cells, up, down, left or right. Find all 3.",
  explain:"The trie checked every step at once against all words. A path like o, e dies right away because no word starts with \"oe\", so the search never wastes time going deeper.",
  more:"Checking each word on its own repeats the board search once per word. One trie lets a single DFS from each cell look for all of them together.",
  mount:function(stage,api){
    var B=["oat","exh","ate"],WS=["oat","eat","the"],tr=new Trie(WS),path,found,hits,grid=el("div",{cls:"tr-grid","data-visual":"board"}),pre=el("div",{cls:"tr-type"}),row=el("div",{cls:"tr-row"}),nt=T.note();
    var cells=[];for(var r=0;r<3;r++)for(var c=0;c<3;c++)(function(r,c){var b=el("button",{text:B[r][c],onclick:function(){tap(r,c);}});cells.push(b);grid.appendChild(b);})(r,c);
    stage.appendChild(pre);stage.appendChild(grid);stage.appendChild(nt);stage.appendChild(row);
    stage.appendChild(el("div",{cls:"tk-acts"},el("button",{cls:"k-btn dim",text:"clear path",onclick:function(){path=[];draw();}})));
    function word(){return path.map(function(p){return B[p[0]][p[1]];}).join("");}
    function draw(){cells.forEach(function(b,i){var r=Math.floor(i/3),c=i%3,on=path.some(function(p){return p[0]===r&&p[1]===c;});b.className=on?"on":hits[i]?"hit":"";});
      pre.textContent=word()||"·";row.innerHTML="";WS.forEach(function(w){row.appendChild(el("span",{cls:"tr-w"+(found.indexOf(w)>=0?" on":""),text:found.indexOf(w)>=0?w+" ✓":w}));});
      nt.textContent="found "+found.length+" of 3";}
    function init(){path=[];found=[];hits={};draw();}
    init();
    function tap(r,c){if(found.length>=3)return;var last=path[path.length-1];
      if(last){if(Math.abs(last[0]-r)+Math.abs(last[1]-c)!==1||path.some(function(p){return p[0]===r&&p[1]===c;})){api.miss("Paths move up, down, left or right to a cell not used yet.");return;}}
      var nx=word()+B[r][c];if(tr.find(nx)==null){api.miss("No word starts with \""+nx+"\". The trie stops this path right here.");return;}
      path.push([r,c]);K.beep("step");var w=word();
      if(tr.n[tr.find(w)].end&&found.indexOf(w)<0){found.push(w);path.forEach(function(p){hits[p[0]*3+p[1]]=1;});path=[];}
      draw();if(found.length===3)api.done(true);}
    var SEQ=[[0,0],[0,1],[0,2],[1,0],[2,0],[2,1],[0,2],[1,2],[2,2]];
    async function auto(d){init();for(var i=0;i<SEQ.length;i++){await wait(d);tap(SEQ[i][0],SEQ[i][1]);}}
    return {reset:init,solve:function(){return auto(0);},reveal:function(){return auto(320);},wrong:function(){init();tap(1,1);}};
  }});

/* ---------- 7. make: type the Trie (208) ---------- */
var LC208=[{args:[["Trie","insert","search","search","startsWith","insert","search"],[[],["apple"],["apple"],["app"],["app"],["app"],["app"]]],want:[null,null,true,false,true,null,true]},
  {args:[["Trie","insert","search","startsWith","startsWith"],[[],["car"],["ca"],["ca"],["cat"]]],want:[null,null,false,true,false]},
  {args:[["Trie","insert","insert","search","search"],[[],["a"],["ab"],["a"],["b"]]],want:[null,null,null,true,false]},
  {args:[["Trie","startsWith","search"],[[],["x"],["x"]]],want:[null,false,false]}];
scenes.push(PYCODE.scene({id:"type208",phase:"make",
  say:"Your turn: type the Trie. `Node` and `__init__` are ready, so write `insert`, `search` and `startsWith`.",
  prompt:"Write the three methods, then press **Check** to run 4 tests.",
  explain:"LeetCode 208, written by you. Next, the boss: a `search` that says yes to words nobody inserted.",
  more:"A helper like `find(s)` that walks the rooms and returns the last one, or None, keeps `search` and `startsWith` to one line each.",
  lc:"208 · Implement Trie",task:"Build a Trie with `insert(word)`, `search(word)` (whole word stored?) and `startsWith(prefix)` (any word with this start?).",
  example:"<code>insert(\"apple\")</code>, <code>search(\"app\")</code> → <code>False</code>, <code>startsWith(\"app\")</code> → <code>True</code>",
  fn:"run",call:"Trie",hidden:OPS,
  starter:NODE+"\nclass Trie:\n    def __init__(self):\n        self.root = Node()\n\n    def insert(self, word):\n        ",
  solution:NODE+"\nclass Trie:\n    def __init__(self):\n        self.root = Node()\n\n    def insert(self, word):\n        node = self.root\n        for ch in word:\n            if ch not in node.kids:\n                node.kids[ch] = Node()\n            node = node.kids[ch]\n        node.end = True\n\n    def find(self, s):\n        node = self.root\n        for ch in s:\n            if ch not in node.kids:\n                return None\n            node = node.kids[ch]\n        return node\n\n    def search(self, word):\n        node = self.find(word)\n        return node is not None and node.end\n\n    def startsWith(self, prefix):\n        return self.find(prefix) is not None",
  wrongCode:NODE+"\nclass Trie:\n    def __init__(self):\n        self.root = Node()\n\n    def insert(self, word):\n        node = self.root\n        for ch in word:\n            if ch not in node.kids:\n                node.kids[ch] = Node()\n            node = node.kids[ch]\n        node.end = True\n\n    def find(self, s):\n        node = self.root\n        for ch in s:\n            if ch not in node.kids:\n                return None\n            node = node.kids[ch]\n        return node\n\n    def search(self, word):\n        return self.find(word) is not None\n\n    def startsWith(self, prefix):\n        return self.find(prefix) is not None",
  tests:LC208}));

/* ---------- 8. boss: search that forgets the end flag ---------- */
scenes.push({id:"trap",phase:"boss",kind:"check",
  say:"Boss time. Three classmates finished `search` differently. The trie holds only apple, so `search(\"app\")` must be False.",
  prompt:"Pick the right last line, then **Check** to run three searches.",
  explain:"Only `node is not None and node.end` works. Without the ★ check, every prefix counts as a word, and `node.end` alone crashes when the walk falls off the trie.",
  more:"`and` stops early: if `node` is None, Python never reads `node.end`, so there's no crash.",
  mount:function(stage,api){
    var tr=new Trie(["apple"]),pick=null,box=el("div"),lg=el("div",{cls:"tr-log"});
    box.appendChild(el("div",{cls:"tk-note",style:{fontSize:"12px",color:"#7b8090"},text:"node = self.find(word)"}));
    var tl=K.tiles({items:[{label:"return node is not None and node.end",value:"ok"},{label:"return node is not None",value:"pre"},{label:"return node.end",value:"crash"}],onChange:function(x){pick=x[0]||null;api.ready(!!pick);}});
    var tv=el("div");box.appendChild(tv);stage.appendChild(box);stage.appendChild(tl.el);stage.appendChild(lg);
    function draw(w){var p={},id=0;if(w)for(var i=0;i<w.length;i++){id=tr.kid(id,w[i]);if(id==null)break;p[id]=1;}tv.innerHTML="";tv.appendChild(tview(tr,{path:p,ring:p}));}
    draw("");
    function res(w){var id=tr.find(w);if(pick==="ok")return id!=null&&tr.n[id].end?"True":"False";if(pick==="pre")return id!=null?"True":"False";if(id==null)return "💥 AttributeError: 'NoneType' object has no attribute 'end'";return tr.n[id].end?"True":"False";}
    async function show(){var Q=[["apple","True"],["app","False"],["bat","False"]],ok=true;lg.textContent="";
      for(var i=0;i<Q.length;i++){draw(Q[i][0]);var r=res(Q[i][0]);if(r!==Q[i][1])ok=false;lg.textContent+=(i?"\n":"")+"search(\""+Q[i][0]+"\") → "+r+(r===Q[i][1]?"":"   (want "+Q[i][1]+")");await wait(LAB.fast?0:420);if(r.indexOf("💥")===0)break;}
      return ok;}
    return {check:async function(){var ok=await show();if(ok){tl.mark(function(v){return v==="ok"?"good":null;});return {ok:true};}
        tl.mark(function(v){return v===pick?"bad":null;});
        return {ok:false,why:pick==="pre"?"The walk for app reaches a real room, so this says True. But no word ends there: check `node.end` too.":"For bat the walk falls off at b, so `node` is None and `.end` crashes. Check for None first."};},
      retry:function(){tl.mark(function(){return null;});lg.textContent="";draw("");},reset:function(){tl.set([]);tl.mark(function(){return null;});lg.textContent="";draw("");},
      solve:function(){tl.set(["ok"]);},wrong:function(){tl.set(["pre"]);},reveal:async function(){tl.set(["ok"]);await show();}};
  }});

/* ---------- 9. boss: type 211 cold ---------- */
scenes.push(PYCODE.scene({id:"type211",phase:"boss",peek:false,
  say:"Final boss: LeetCode 211 from a blank method. `addWord` is your `insert`, and `search` needs a DFS that tries every child on a dot.",
  prompt:"Write `addWord` and `search`, then press **Check** to run 4 tests.",
  explain:"LeetCode 211, typed cold. Last screen: what each trie move does.",
  more:"`any(...)` over a generator stops at the first True, so the dot branch quits as soon as one child room works.",
  lc:"211 · Design Add and Search Words",task:"`addWord(word)` stores a word. `search(word)` returns True if any stored word matches, where `.` matches any one letter.",
  example:"add bad, dad, mad: <code>search(\".ad\")</code> → <code>True</code>, <code>search(\"pad\")</code> → <code>False</code>",
  fn:"run",call:"WordDictionary",hidden:OPS,
  starter:NODE+"\nclass WordDictionary:\n    def __init__(self):\n        self.root = Node()\n\n    def addWord(self, word):\n        ",
  solution:NODE+"\nclass WordDictionary:\n    def __init__(self):\n        self.root = Node()\n\n    def addWord(self, word):\n        node = self.root\n        for ch in word:\n            if ch not in node.kids:\n                node.kids[ch] = Node()\n            node = node.kids[ch]\n        node.end = True\n\n    def search(self, word):\n        def dfs(node, i):\n            if i == len(word):\n                return node.end\n            ch = word[i]\n            if ch == \".\":\n                return any(dfs(k, i + 1)\n                           for k in node.kids.values())\n            if ch not in node.kids:\n                return False\n            return dfs(node.kids[ch], i + 1)\n\n        return dfs(self.root, 0)",
  wrongCode:NODE+"\nclass WordDictionary:\n    def __init__(self):\n        self.root = Node()\n\n    def addWord(self, word):\n        node = self.root\n        for ch in word:\n            if ch not in node.kids:\n                node.kids[ch] = Node()\n            node = node.kids[ch]\n        node.end = True\n\n    def search(self, word):\n        def dfs(node, i):\n            if i == len(word):\n                return node.end\n            ch = word[i]\n            if ch == \".\":\n                if not node.kids:\n                    return False\n                k = next(iter(node.kids.values()))\n                return dfs(k, i + 1)\n            if ch not in node.kids:\n                return False\n            return dfs(node.kids[ch], i + 1)\n\n        return dfs(self.root, 0)",
  tests:[{args:[["WordDictionary","addWord","addWord","addWord","search","search","search","search"],[[],["bad"],["dad"],["mad"],["pad"],["bad"],[".ad"],["b.."]]],want:[null,null,null,null,false,true,true,true]},
    {args:[["WordDictionary","addWord","search","search","search"],[[],["a"],["."],[".."],["a."]]],want:[null,null,true,false,false]},
    {args:[["WordDictionary","addWord","addWord","search","addWord","search"],[[],["at"],["and"],[".at"],["bat"],[".at"]]],want:[null,null,null,false,null,true]},
    {args:[["WordDictionary","addWord","search","search"],[[],["ab"],["a"],["a."]]],want:[null,null,false,true]}]}));

/* ---------- 10. recap ---------- */
scenes.push({id:"recap",phase:"recap",kind:"check",
  say:"Every trie move today walked rooms one letter at a time. What changed was what happened at a missing door and at the last room.",
  prompt:"Tap a move, then what it does.",
  explain:"Insert builds missing rooms and sets the ★. Search walks and checks the ★, startsWith only walks, a dot tries every child, and the board DFS stops on dead prefixes. Next lesson: graphs.",
  more:"In 212, delete a word's ★ once found, and prune rooms with no kids left. That stops the board search from finding the same word twice.",
  mount:function(stage,api){
    var probs=[["insert","build"],["search","end"],["startsWith","walk"],["211 search with .","every"],["212 Word Search II","board"]];
    var items=[{label:"build missing rooms, set ★",value:"build"},{label:"walk, then check the ★",value:"end"},{label:"walk, no ★ check",value:"walk"},{label:"try every child room",value:"every"},{label:"DFS the board, stop dead prefixes",value:"board"}];
    var WHY={build:"creates rooms for missing letters and marks the last one",end:"walks the rooms and needs a ★ at the end",walk:"only needs the rooms to exist",every:"has to try each child room when it meets a dot",board:"walks the board and the trie together, pruning dead starts"};
    return T.recap(stage,api,probs,items,WHY);
  }});

window.LESSON={id:"tries",title:"Tries",emoji:"🔤",minutes:10,
  goal:"Store words as rooms of letters: insert, search, startsWith, wildcard search and board search.",
  review_next:["Implement Trie (LC 208)","Design Add and Search Words (LC 211)","Word Search II (LC 212)"],
  scenes:scenes};
})();
