import{mkdirSync,readdirSync,readFileSync,writeFileSync}from'node:fs';
const V={e:'#VALUE!'},D={e:'#DIV/0!'},R={e:'#REF!'},N={e:'#NAME?'},A={e:'#N/A'},U={e:'#NUM!'},C={e:'#CIRC!'};
// Tiny spreadsheet, SPEC.md to the letter.
const isE=v=>v&&v.e!==undefined,fin=x=>isFinite(x)?x:U,fl=Math.floor;
const NR=/^\s*([+-]?(?:\d+\.?\d*|\.\d+)(?:[eE][+-]?\d+)?)\s*(%?)\s*$/;
const TK=/\s*(?:(\d+(?:\.\d+)?)|("(?:[^"]|"")*")|(\$?[A-Z]\$?[1-9]\d{0,2}(?::\$?[A-Z]\$?[1-9]\d{0,2})?)(?![\w.(])|([A-Za-z_][\w.]*)|(<>|<=|>=|[-+*/^&=<>%(),]))/y;
const cr=s=>[s.charCodeAt(0)-64,+s.slice(1)];
// ^ goes left to right; -2^2 is 4.
function ps(s){
 let t=[],m,i=0,ed=[];TK.lastIndex=0;while(TK.lastIndex<s.length&&(m=TK.exec(s)))t.push([...m]);
 const op=v=>t[i]&&t[i][5]==v;
 const ex=m=>{
  let a=op('-')||op('+')?['u',t[i++][5],ex(7)]:pr();
  for(;;){
   if(op('%')){i++;a=['u','%',a];continue;}
   let o=t[i]&&t[i][5],p=o?+'544332111'['^*/+-&=<>'.indexOf(o[0])]:0;
   if(!p||p<m)break;
   i++;a=['b',o,a,ex(p+1)];
  }
  return a;
 };
 const pr=()=>{
  let x=t[i++];
  if(!x)throw 0;
  if(x[1])return['n',+x[1]];
  if(x[2])return['n',x[2].slice(1,-1).replaceAll('""','"')];
  if(x[3]){
   let p=x[3].replaceAll('$','').split(':'),a=cr(p[0]);
   if(p.length<2){let n=['c',a[0],a[1]];ed.push(n);return n;}
   let b=cr(p[1]),n=['g',Math.min(a[0],b[0]),Math.min(a[1],b[1]),Math.max(a[0],b[0]),Math.max(a[1],b[1])];
   for(let r=n[2];r<=n[4];r++)for(let c=n[1];c<=n[3];c++)ed.push(['c',c,r]);
   return n;
  }
  if(x[4]){
   let w=x[4].toUpperCase();
   if(op('(')){
    i++;let a=[];
    if(!op(')')){a.push(ex(0));while(op(',')){i++;a.push(ex(0));}}
    if(!op(')'))throw 0;
    i++;return['f',w,a];
   }
   if(w=='TRUE'||w=='FALSE')return['n',w=='TRUE'];
   return['w',w];
  }
  if(x[5]=='('){let e=ex(0);if(!op(')'))throw 0;i++;return e;}
  throw 0;
 };
 return[ex(0),ed];
}
// Dates are day counts, never a Date object.
function df(y,m,d){y-=m<=2?1:0;let e=y/400|0,o=y-e*400,q=fl((153*(m+(m>2?-3:9))+2)/5)+d-1;return e*146097+o*365+(o/4|0)-(o/100|0)+q-719468;}
const EP=df(1899,12,30);
function sh(ln){
 let at=new Map();
 for(let l of ln){let[rf,ct]=l.split('\t');if(!ct)continue;let[c,r]=cr(rf),f=ct[0]=='=',a=null,e=[];if(f){try{let q=ps(ct.slice(1));a=q[0];e=q[1];}catch{a=['w','?'];}}at.set(r*32+c,{rf,c,r,a,e,v:f?undefined:ct[0]=="'"?ct.slice(1):ct=='TRUE'?true:ct=='FALSE'?false:/^-?\d+(\.\d+)?$/.test(ct)?+ct:ct});}
 let fm=[...at.values()].filter(x=>x.a);
 const dp=x=>{let s=new Set();for(let n of x.e){let g=at.get(n[2]*32+n[1]);if(g&&g.a)s.add(g);}return[...s];};
 for(let x of fm){let seen=new Set([x]),st=dp(x);x.cc=false;while(st.length){let y=st.pop();if(y==x){x.cc=true;break;}if(seen.has(y))continue;seen.add(y);st.push(...dp(y));}}
 const cl=(c,r)=>{let x=at.get(r*32+c);if(!x)return null;if(!x.a)return x.v;if(x.cc)return C;if(x.v==null){let v=ev(x.a);x.v=v==null?0:v;}return x.v;};
 const tn=v=>{if(typeof v=='number')return v;if(v==null)return 0;if(isE(v))return v;if(typeof v=='boolean')return v?1:0;let m=NR.exec(v);return m?m[2]=='%'?+m[1]/100:+m[1]:V;};
 const tt=v=>typeof v=='string'?v:v==null?'':isE(v)?v:typeof v=='boolean'?(v?'TRUE':'FALSE'):v==0?'0':''+(+v.toPrecision(15));
 const tb=v=>{if(typeof v=='boolean')return v;if(isE(v))return v;if(v==null)return false;if(typeof v=='number')return v!=0;return{TRUE:true,FALSE:false}[v.toUpperCase()]??V;};
 const rk=v=>typeof v=='number'?0:typeof v=='string'?1:2;
 const or=(a,b)=>{let x=rk(a),y=rk(b);if(x!=y)return x<y?-1:1;if(x==1){let p=a.toLowerCase(),q=b.toLowerCase();return p<q?-1:p>q?1:0;}return Math.sign(a-b);};
 const bl=(a,b)=>a==null?[0,'',false][rk(b)]:a;
 const rc=x=>x[0]=='g'?x:x[0]=='c'?['g',x[1],x[2],x[1],x[2]]:null;
 const cs=q=>{let o=[];for(let r=q[2];r<=q[4];r++)for(let c=q[1];c<=q[3];c++)o.push(cl(c,r));return o;};
 const ag=(a,f)=>{let x=[];for(let n of a){let q=rc(n);if(q){for(let v of cs(q)){if(isE(v))return v;if(typeof v=='number')x.push(v);}}else{let v=tn(ev(n));if(isE(v))return v;x.push(v);}}return f(x);};
 const mm=(a,g)=>ag(a,x=>{let m=x.length?x[0]:0;for(let v of x)if(g?v>m:v<m)m=v;return m;});
 const lk=(v,l,t)=>{let f=-1;for(let k=0;k<l.length;k++){let x=l[k];if(x==null||v==null||isE(x)||isE(v)||rk(x)!=rk(v))continue;let o=or(x,v);if(!t){if(!o)return k;}else if(t==1?o<=0:o>=0)f=k;else break;}return f;};
 const wn=(a,i)=>{let v=tn(ev(a[i]));return isE(v)?v:Math.trunc(v);};
 const ck=a=>a.length<2||a.length>3;
 const sd=(a,l)=>{if(a.length<1||a.length>2)return V;let t=tt(ev(a[0]));if(isE(t))return t;let n=a.length>1?wn(a,1):1;if(isE(n))return n;if(n<0)return V;return l?t.slice(0,n):n==0?'':t.slice(-n);};
 const pt=(a,k)=>{if(a.length!=1)return V;let x=tn(ev(a[0]));if(isE(x))return x;x=x|0;if(x<61||x>2958465)return U;let y=1900;while(df(y+1,1,1)-EP<=x)y++;let m=1;while(m<12&&df(y,m+1,1)-EP<=x)m++;return k?k-1?x-(df(y,m,1)-EP)+1:m:y;};
 const F={
 SUM:a=>ag(a,x=>{let s=0;for(let v of x)s+=v;return fin(s);}),
 AVERAGE:a=>ag(a,x=>{if(!x.length)return D;let s=0;for(let v of x)s+=v;return fin(s/x.length);}),
 MIN:a=>mm(a,0),
 MAX:a=>mm(a,1),
 COUNT:a=>{let n=0;for(let x of a){let q=rc(x);if(q){for(let v of cs(q))if(typeof v=='number')n++;continue;}let v=ev(x);if(typeof v=='number')n++;else if(typeof v=='boolean'||typeof v=='string'&&NR.test(v))n++;}return n;},
 IF:a=>{if(ck(a))return V;let c=tb(ev(a[0]));if(isE(c))return c;return c?ev(a[1]):a.length>2?ev(a[2]):false;},
 VLOOKUP:a=>{if(a.length<3||a.length>4)return V;let v=ev(a[0]);if(isE(v))return v;if(v==null)return A;let q=rc(a[1]);if(!q)return V;let c=wn(a,2);if(isE(c))return c;let p=a.length>3?tb(ev(a[3])):true;if(isE(p))return p;if(c<1)return V;if(c>q[3]-q[1]+1)return R;let k=lk(v,cs(['g',q[1],q[2],q[1],q[4]]),p?1:0);return k<0?A:cl(q[1]+c-1,q[2]+k);},
 INDEX:a=>{if(ck(a))return V;let q=rc(a[0]);if(!q)return V;let r=wn(a,1);if(isE(r))return r;let c=1;if(a.length>2){c=wn(a,2);if(isE(c))return c;}else if(q[2]==q[4]&&q[3]>q[1]){c=r;r=1;}if(r<1||c<1)return V;if(r>q[4]-q[2]+1||c>q[3]-q[1]+1)return R;return cl(q[1]+c-1,q[2]+r-1);},
 MATCH:a=>{if(ck(a))return V;let v=ev(a[0]);if(isE(v))return v;if(v==null)return A;let q=rc(a[1]);if(!q)return V;let t=1;if(a.length>2){t=wn(a,2);if(isE(t))return t;t=Math.sign(t);}if(q[2]!=q[4]&&q[1]!=q[3])return A;let k=lk(v,cs(q),t);return k<0?A:k+1;},
 CONCAT:a=>{let s='';for(let x of a){let q=rc(x);for(let v of q?cs(q):[ev(x)]){let t=tt(v);if(isE(t))return t;s+=t;}}return s;},
 LEFT:a=>sd(a,true),
 RIGHT:a=>sd(a,false),
 LEN:a=>{if(a.length!=1)return V;let t=tt(ev(a[0]));return isE(t)?t:t.length;},
 DATE:a=>{if(a.length!=3)return V;let y=wn(a,0),m=wn(a,1),d=wn(a,2);if(isE(y))return y;if(isE(m))return m;if(isE(d))return d;if(y<1900||y>9999)return U;let s=df(y,m,d)-EP;return s<61||s>2958465?U:s;},
 YEAR:a=>pt(a,0),
 MONTH:a=>pt(a,1),
 DAY:a=>pt(a,2)};
 function ev(n){switch(n[0]){case'n':return n[1];case'c':return cl(n[1],n[2]);case'g':return V;case'w':return N;case'u':{let v=ev(n[2]);if(n[1]=='+')return v;if(n[1]=='%'){let x=tn(v);return isE(x)?x:x/100;}let x=tn(v);return isE(x)?x:x==0?0:-x;}case'f':{let f=F[n[1]];return f?f(n[2]):N;}case'b':return bn(n[1],ev(n[2]),ev(n[3]));}}
 function bn(o,a,b){if(o=='&'){let s=tt(a);if(isE(s))return s;let t=tt(b);return isE(t)?t:s+t;}if(o[0]=='='||o[0]=='<'||o[0]=='>'){if(isE(a))return a;if(isE(b))return b;let r=or(bl(a,b),bl(b,a));return o=='='?r==0:o=='<>'?r!=0:o=='<'?r<0:o=='>'?r>0:o=='<='?r<=0:r>=0;}let x=tn(a);if(isE(x))return x;let y=tn(b);if(isE(y))return y;if(o=='+')return fin(x+y);if(o=='-')return fin(x-y);if(o=='*')return fin(x*y);if(o=='/')return y==0?D:fin(x/y);if(x==0&&y==0)return U;if(x==0&&y<0)return D;let p=Math.pow(x,y);return p!=p?U:fin(p);}
 return[fm,cl];
}
for(let id of readdirSync('/input')){let i='/input/'+id,d='/output/'+id;try{let[fm,cl]=sh(readFileSync(i+'/workbook.txt','utf8').split('\n')),o=[];for(let x of fm){let v=cl(x.c,x.r);o.push(x.rf+'\t'+(isE(v)?v.e:typeof v=='boolean'?(v?'TRUE':'FALSE'):typeof v=='string'?JSON.stringify(v):v==null?'0':''+(v==0?0:v))+'\n');}mkdirSync(d,{recursive:!0});writeFileSync(d+'/values.txt',o.join(''));}catch{}}
