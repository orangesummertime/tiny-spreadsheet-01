import{mkdirSync as K,readdirSync as D,readFileSync as R,writeFileSync as W}from'node:fs';
const I=process.env.MAKEFUN_INPUT_DIR??'/input',O=process.env.MAKEFUN_OUTPUT_DIR??'/output';
const V={e:'#VALUE!'},Y={e:'#DIV/0!'},F2={e:'#REF!'},M={e:'#NAME?'},A={e:'#N/A'},U={e:'#NUM!'},C2={e:'#CIRC!'};
const isE=v=>v&&v.e,fl=Math.floor,tr=Math.trunc;
const TOK=/\s*(?:(\d+\.?\d*)|("(?:[^"]|"")*")|(\$?[A-Z]\$?[1-9]\d?\d?(?::\$?[A-Z]\$?[1-9]\d?\d?)?)(?![\w.(])|([_A-Za-z][\w.]*)|(<>|<=|>=|[-+*/^&=<>%(),]))/y;
const at=s=>[s.charCodeAt(0)-64,+s.slice(1)];
function parse(src){
const ts=[];let m,i=0;TOK.lastIndex=0;
while(TOK.lastIndex<src.length&&(m=TOK.exec(src)))ts.push(m);
const op=v=>ts[i]?.[5]===v,P={'=':1,'<>':1,'<':1,'>':1,'<=':1,'>=':1,'&':2,'+':3,'-':3,'*':4,'/':4,'^':5};
const prim=()=>{
const t=ts[i++];
if(t[1])return['l',+t[1]];
if(t[2])return['l',t[2].slice(1,-1).replaceAll('""','"')];
if(t[3]){const[p,q=p]=t[3].replaceAll('$','').split(':').map(at);return['g',{c1:Math.min(p[0],q[0]),r1:Math.min(p[1],q[1]),c2:Math.max(p[0],q[0]),r2:Math.max(p[1],q[1])},p===q]}
if(t[4]){const w=t[4].toUpperCase();if(!op('('))return w==='TRUE'?['l',true]:w==='FALSE'?['l',false]:['w',w];const a=[];for(i++;!op(')');op(',')&&i++)a.push(ex(1));i++;return['f',w,a]}
const x=ex(1);i++;return x};
const un=()=>{if(op('-')||op('+'))return['n',ts[i++][5],un()];let a=prim();for(;op('%');i++)a=['p',a];return a};
function ex(p){let a=un();while(ts[i]&&ts[i][5]in P&&P[ts[i][5]]>=p){const o=ts[i++][5];a=['b',o,a,ex(P[o]+1)]}return a}
return ex(1)}
function workbook(text){
const cells=new Map(),order=[];
for(const line of text.split('\n'))if(line){
const[ref,s]=line.split('\t'),[c,r]=at(ref),x={c,r};
if(s[0]==='='){x.a=parse(s.slice(1));order.push([ref,c,r])}
else x.v=s[0]==="'"?s.slice(1):s==='TRUE'?true:s==='FALSE'?false:/^-?\d+(\.\d+)?$/.test(s)?+s:s;
cells.set(r*32+c,x)}
const Fm=[...cells.values()].filter(x=>x.a);
const names=(n,q)=>{if(Array.isArray(n)){if(n[0]==='g')q.push(n[1]);else n.forEach(c=>names(c,q))}};
const deps=new Map();
for(const f of Fm){const q=[];names(f.a,q);deps.set(f,Fm.filter(g=>q.some(r=>g.c>=r.c1&&g.c<=r.c2&&g.r>=r.r1&&g.r<=r.r2)))}
const circ=new Set();
for(const f of Fm){const seen=new Set([f]),s=deps.get(f).slice();while(s.length){const w=s.pop();if(w===f){circ.add(f);break}if(!seen.has(w)){seen.add(w);s.push(...deps.get(w))}}}
const get=(c,r)=>{const x=cells.get(r*32+c);if(!x)return null;if(!x.a)return x.v;if(circ.has(x))return C2;if(x.v===undefined)x.v=ev(x.a)??0;return x.v};
const NT=/^\s*([+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:[eE][+-]?\d+)?)\s*(%?)\s*$/;
const toN=v=>{if(typeof v==='number')return v;if(v===null)return 0;if(isE(v))return v;if(typeof v==='boolean')return v?1:0;const m=NT.exec(v);return m?m[2]?+m[1]/100:+m[1]:V};
const toT=v=>typeof v==='string'?v:v===null?'':isE(v)?v:typeof v==='boolean'?(v?'TRUE':'FALSE'):v===0?'0':''+ +v.toPrecision(15);
const toB=v=>typeof v==='boolean'||isE(v)?v:v===null?false:typeof v==='number'?v!==0:(u=>u==='TRUE'?true:u==='FALSE'?false:V)(v.toUpperCase());
const rk=v=>typeof v==='number'?0:typeof v==='string'?1:2;
const ord=(a,b)=>{if(a===null)a=typeof b==='number'?0:typeof b==='string'?'':false;if(b===null)b=typeof a==='number'?0:typeof a==='string'?'':false;const x=rk(a),y=rk(b);if(x!==y)return x<y?-1:1;if(x===1)a=a.toLowerCase(),b=b.toLowerCase();return a<b?-1:a>b?1:0};
const rect=n=>n[0]==='g'?n[1]:null;
const all=q=>{const o=[];for(let r=q.r1;r<=q.r2;r++)for(let c=q.c1;c<=q.c2;c++)o.push(get(c,r));return o};
const nums=a=>{const o=[];for(const n of a){const q=rect(n);if(q)for(const v of all(q)){if(isE(v))throw v;if(typeof v==='number')o.push(v)}else o.push(N(n))}return o};
const look=(v,l,t)=>{let f=-1;for(let k=0;k<l.length;k++){const x=l[k];if(x===null||isE(x)||rk(x)!==rk(v))continue;const o=ord(x,v);if(!t){if(!o)return k}else if(t>0?o<=0:o>=0)f=k;else break}return f};
const Cc=(a,l,h)=>{if(a.length<l||a.length>h)throw V};
const fin=x=>Number.isFinite(x)?x:U;
const H=(f,n)=>{const x=f(ev(n));if(isE(x))throw x;return x};
const N=n=>H(toN,n),B=n=>H(toB,n),T=n=>H(toT,n);
const G=(a,i)=>{const v=ev(a[i]);if(isE(v))throw v;return v};
const Q=(a,i)=>{const q=rect(a[i]);if(!q)throw V;return q};
const F={
SUM:a=>fin(nums(a).reduce((s,y)=>s+y,0)),
AVERAGE:a=>{const x=nums(a);if(!x.length)throw Y;return fin(x.reduce((s,y)=>s+y,0)/x.length)},
MIN:a=>{const x=nums(a);return x.length?x.reduce((m,y)=>y<m?y:m):0},
MAX:a=>{const x=nums(a);return x.length?x.reduce((m,y)=>y>m?y:m):0},
COUNT:a=>{let n=0;for(const x of a){const q=rect(x);if(q){for(const v of all(q))if(typeof v==='number')n++}else{const v=ev(x);if(typeof v==='number')n++;else if(typeof v==='boolean'||(typeof v==='string'&&!isE(toN(v))))n++}}return n},
IF:a=>{Cc(a,2,3);return B(a[0])?ev(a[1]):a.length===3?ev(a[2]):false},
VLOOKUP:a=>{Cc(a,3,4);const v=G(a,0);if(v===null)throw A;const q=Q(a,1),c=tr(N(a[2])),p=a.length===4?B(a[3]):true;if(c<1)throw V;if(c>q.c2-q.c1+1)throw F2;const k=look(v,all({c1:q.c1,r1:q.r1,c2:q.c1,r2:q.r2}),p?1:0);if(k<0)throw A;return get(q.c1+c-1,q.r1+k)},
INDEX:a=>{Cc(a,2,3);const q=Q(a,0);let r=tr(N(a[1])),c=1;if(a.length===3)c=tr(N(a[2]));else if(q.r1===q.r2&&q.c2>q.c1){c=r;r=1}if(r<1||c<1)throw V;if(r>q.r2-q.r1+1||c>q.c2-q.c1+1)throw F2;return get(q.c1+c-1,q.r1+r-1)},
MATCH:a=>{Cc(a,2,3);const v=G(a,0);if(v===null)throw A;const q=Q(a,1);let t=1;if(a.length===3)t=Math.sign(N(a[2]));if(q.r1!==q.r2&&q.c1!==q.c2)throw A;const k=look(v,all(q),t);if(k<0)throw A;return k+1},
CONCAT:a=>{let s='';for(const x of a){const q=rect(x);for(const v of q?all(q):[ev(x)]){const t=toT(v);if(isE(t))throw t;s+=t}}return s},
LEFT:a=>side(a,1),RIGHT:a=>side(a,0),
LEN:a=>{Cc(a,1,1);return T(a[0]).length},
DATE:a=>{Cc(a,3,3);const y=tr(N(a[0])),m=tr(N(a[1])),d=tr(N(a[2]));if(y<1900||y>9999)throw U;const s=Math.round((Date.UTC(y,m-1,d)-Date.UTC(1899,11,30))/864e5);if(!(s>=61&&s<=2958465))throw U;return s},
YEAR:a=>part(a,0),MONTH:a=>part(a,1),DAY:a=>part(a,2),
};
function side(a,l){Cc(a,1,2);const t=T(a[0]),n=a.length===2?tr(N(a[1])):1;if(n<0)throw V;return l?t.slice(0,n):n===0?'':t.slice(-n)}
function part(a,k){Cc(a,1,1);let n=fl(N(a[0]));if(n<61||n>2958465)throw U;const d=new Date((n-25569)*864e5);return[d.getUTCFullYear(),d.getUTCMonth()+1,d.getUTCDate()][k]}
function ev(n){
const k=n[0];
if(k==='l')return n[1];
if(k==='g')return n[2]?get(n[1].c1,n[1].r1):V;
if(k==='w')return M;
if(k==='n'){const v=ev(n[2]);if(n[1]==='+')return v;const x=toN(v);return isE(x)?x:x===0?0:-x}
if(k==='p'){const x=toN(ev(n[1]));return isE(x)?x:x/100}
if(k==='f'){if(!Object.hasOwn(F,n[1]))return M;try{return F[n[1]](n[2])}catch(v){return v}}
const a=ev(n[2]),b=ev(n[3]),op=n[1];
if(op==='&'){const s=toT(a);if(isE(s))return s;const t=toT(b);return isE(t)?t:s+t}
if('=<>'.includes(op[0])){if(isE(a))return a;if(isE(b))return b;const o=ord(a,b);return op==='='?o===0:op==='<>'?o!==0:op==='<'?o<0:op==='>'?o>0:op==='<='?o<=0:o>=0}
const x=toN(a);if(isE(x))return x;const y=toN(b);if(isE(y))return y;
if(op==='/')return y===0?Y:fin(x/y);
if(op==='^'){if(x===0&&y===0)return U;if(x===0&&y<0)return Y;const p=Math.pow(x,y);return Number.isNaN(p)?U:fin(p)}
return fin({'+':x+y,'-':x-y,'*':x*y}[op])}
const fmt=v=>isE(v)?v.e:typeof v==='boolean'?(v?'TRUE':'FALSE'):typeof v==='string'?JSON.stringify(v):v===null?'0':String(v||0);
return order.map(([f,c,r])=>f+'\t'+fmt(get(c,r))+'\n').join('')}
for(const id of D(I).sort()){const o=O+'/'+id;K(o,{recursive:true});W(o+'/values.txt',workbook(R(I+'/'+id+'/workbook.txt','utf8')))}
