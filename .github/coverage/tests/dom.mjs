export function mount({speed=[],course=[],denyRead=false}={}) {
 const ids=new Map(), frames=[];
 class Node extends EventTarget {
  children=[]; style={}; dataset={}; attrs={}; clientWidth=900; clientHeight=600;
  #classes=new Set();
  classList={add:(...x)=>x.forEach(v=>this.#classes.add(v)),remove:(...x)=>x.forEach(v=>this.#classes.delete(v)),contains:v=>this.#classes.has(v),toggle:(v,on=!this.#classes.has(v))=>{if(on)this.#classes.add(v);else this.#classes.delete(v);return on;}};
  append(...x){this.children.push(...x);}
  prepend(...x){this.children.unshift(...x);}
  replaceChildren(...x){this.children=x;}
  setAttribute(k,v){this.attrs[k]=v;}
  getBoundingClientRect(){return {left:0,top:0,width:this.clientWidth,height:this.clientHeight};}
  focus(){this.focused=true;}
  showModal(){this.open=true;}
  close(){this.open=false;}
  setPointerCapture(id){this.captured=id;}
  querySelectorAll(sel){return lists[sel]??[];}
  emit(name, fields={}){const e=Object.assign(new Event(name,{cancelable:true}),fields);this.dispatchEvent(e);return e;}
 }
 const group=(k,vals)=>vals.map(s=>Object.assign(new Node,{dataset:{[k]:String(s)}}));
 const lists={'[data-speed]':group('speed',speed),'[data-course]':group('course',course)};
 const id=k=>{if(!ids.has(k))ids.set(k,new Node);return ids.get(k);};
 const events=new Node;
 let failWrite=false;
 const saved=new Map();
 Object.assign(globalThis,{
   document:{getElementById:id,createElement:()=>new Node,querySelectorAll:sel=>lists[sel]??[]},
   window:events, addEventListener:events.addEventListener.bind(events),
   devicePixelRatio:3, innerWidth:900, innerHeight:600,
   localStorage:{getItem(k){if(denyRead)throw Error('denied');return saved.get(k)??null;},setItem(k,v){if(failWrite)throw Error('denied');saved.set(k,v);}},
   requestAnimationFrame:f=>{frames.push(f);return frames.length;},
   ResizeObserver:class {constructor(f){this.f=f;} observe(node){this.node=node;}},
   setInterval:()=>1,setTimeout:()=>1,clearTimeout:()=>{},
   __testDOM:()=>new Node
 });
 return {id,lists,events,frames,saved,denyWrite(){failWrite=true;}};
}
