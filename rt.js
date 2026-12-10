/* Tiny stand-in for the canvas runtime: fills {{ holes }}, sc-if and onClick from the screen's Component. */
(function(){
  var tpl=document.getElementById('screen');
  var src=document.querySelector('script[type="text/x-dc"]');
  function DCLogic(p){this.props=p||{};this.state={};}
  DCLogic.prototype.setState=function(s){Object.assign(this.state,s);render();};
  var C=new Function('DCLogic',src.textContent+';return Component;')(DCLogic);
  var comp=new C({});
  var root=document.getElementById('app');
  var HOLE=/\{\{\s*([\w$.]+)\s*\}\}/g;
  function val(v,k){return k.split('.').reduce(function(o,p){return o==null?o:o[p];},v);}
  function styleStr(o){return Object.keys(o).map(function(k){return k.replace(/[A-Z]/g,function(m){return '-'+m.toLowerCase();})+':'+o[k];}).join(';');}
  function walk(node,v){
    var kids=Array.prototype.slice.call(node.childNodes);
    kids.forEach(function(n){
      if(n.nodeType===3){ if(HOLE.test(n.nodeValue)){HOLE.lastIndex=0;n.nodeValue=n.nodeValue.replace(HOLE,function(_,k){var x=val(v,k);return x==null?'':x;});} HOLE.lastIndex=0; return; }
      if(n.nodeType!==1) return;
      if(n.tagName==='SC-IF'){
        var m=/\{\{\s*([\w$.]+)\s*\}\}/.exec(n.getAttribute('value')||'');
        if(!(m&&val(v,m[1]))){n.remove();return;}
        walk(n,v); while(n.firstChild) n.parentNode.insertBefore(n.firstChild,n); n.remove(); return;
      }
      Array.prototype.slice.call(n.attributes).forEach(function(a){
        if(a.value.indexOf('{{')<0) return;
        var whole=/^\s*\{\{\s*([\w$.]+)\s*\}\}\s*$/.exec(a.value);
        if(/^on/i.test(a.name)){ n.removeAttribute(a.name); if(whole){var f=val(v,whole[1]); if(typeof f==='function') n.addEventListener(a.name.slice(2).toLowerCase(),f);} return; }
        if(whole){var x=val(v,whole[1]); if(x&&typeof x==='object'){n.setAttribute(a.name,a.name==='style'?styleStr(x):'');return;} n.setAttribute(a.name,x==null?'':x); return;}
        n.setAttribute(a.name,a.value.replace(HOLE,function(_,k){var x=val(v,k);return x==null?'':x;}));
      });
      walk(n,v);
    });
  }
  function render(){
    var frag=tpl.content.cloneNode(true);
    walk(frag,comp.renderVals());
    root.innerHTML=''; root.appendChild(frag); fit();
  }
  function fit(){
    var w=window.innerWidth,h=window.innerHeight;
    var s=Math.min(1,w/390,h/844);
    root.style.transform='scale('+s+')';
    root.style.marginLeft=w<391?Math.max(0,(w-390*s)/2)+'px':'';
    document.body.style.height=(844*s)+'px';
  }
  window.addEventListener('resize',fit);
  render();
})();
