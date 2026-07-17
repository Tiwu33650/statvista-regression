const $ = (id) => document.getElementById(id);
function mulberry32(seed) { return function () { let t = (seed += 0x6d2b79f5); t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
function normal(rng) { const u = Math.max(rng(), Number.EPSILON); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * rng()); }
function mean(x) { return x.reduce((a, b) => a + b, 0) / x.length; }
function normalCdf(x) { const t = 1 / (1 + 0.2316419 * Math.abs(x)); const d = 0.3989423 * Math.exp(-x * x / 2); const p = d * t * (0.3193815 + t * (-0.3565638 + t * (1.781478 + t * (-1.821256 + t * 1.330274)))); return x > 0 ? 1 - p : p; }
function critical(alpha) { return alpha === 0.01 ? 2.576 : alpha === 0.1 ? 1.645 : 1.96; }
function syncOutputs() { [["intercept","intercept-value"],["slope","slope-value"],["noise","noise-value"],["size","size-value"]].forEach(([a,b]) => $(b).textContent = $(a).value); }
function run() {
  const beta0 = Number($("intercept").value), beta1 = Number($("slope").value), sigma = Number($("noise").value), n = Number($("size").value), alpha = Number($("alpha").value), rng = mulberry32(Number($("seed").value) >>> 0);
  const x = Array.from({ length:n }, () => -10 + 20 * rng()); const y = x.map((v) => beta0 + beta1 * v + sigma * normal(rng)); const xm = mean(x), ym = mean(y);
  const sxx = x.reduce((s,v) => s + (v-xm)**2,0), sxy = x.reduce((s,v,i) => s + (v-xm)*(y[i]-ym),0); const b1 = sxy/sxx, b0 = ym-b1*xm;
  const fitted = x.map((v) => b0+b1*v), residuals = y.map((v,i) => v-fitted[i]); const sse = residuals.reduce((s,v)=>s+v*v,0), sst = y.reduce((s,v)=>s+(v-ym)**2,0), mse=sse/(n-2), seB1=Math.sqrt(mse/sxx), seB0=Math.sqrt(mse*(1/n+xm*xm/sxx));
  const t = b1/seB1, p = 2*(1-normalCdf(Math.abs(t))), c=critical(alpha), r2=1-sse/sst;
  $("estimated-intercept").textContent=b0.toFixed(3); $("intercept-ci").textContent=`${((b0-c*seB0)).toFixed(2)} 至 ${(b0+c*seB0).toFixed(2)} (${((1-alpha)*100).toFixed(0)}% CI)`;
  $("estimated-slope").textContent=b1.toFixed(3); $("slope-ci").textContent=`${(b1-c*seB1).toFixed(2)} 至 ${(b1+c*seB1).toFixed(2)} (${((1-alpha)*100).toFixed(0)}% CI)`;
  $("p-value").textContent=p<0.0001?"< 0.0001":p.toFixed(4); $("decision").textContent=p<alpha?`p < ${alpha}，斜率显著`:`p ≥ ${alpha}，证据不足`; $("r-squared").textContent=r2.toFixed(3); $("residual-se").textContent=`残差标准误 ${Math.sqrt(mse).toFixed(3)}`;
  $("explanation").textContent=`当前数据由真实模型 y = ${beta0} + ${beta1}x + ε 生成，噪声标准差为 ${sigma}。最小二乘法估计得到的斜率为 ${b1.toFixed(3)}，表示 x 每增加 1 个单位，y 平均改变约 ${b1.toFixed(3)} 个单位。R² = ${r2.toFixed(3)} 表示该直线解释了约 ${(r2*100).toFixed(1)}% 的 y 变异；p 值用于判断观察到的斜率是否可能仅由随机误差造成。`;
  const order=x.map((v,i)=>i).sort((a,b)=>x[a]-x[b]); const lineX=order.map(i=>x[i]), lineY=order.map(i=>fitted[i]);
  Plotly.react("regression-chart",[{x,y,mode:"markers",type:"scatter",name:"模拟观测",marker:{color:"#7655c8",size:8,opacity:.78}},{x:lineX,y:lineY,mode:"lines",type:"scatter",name:"最小二乘回归线",line:{color:"#ed8c3a",width:3}}],{title:"散点图与拟合回归线",xaxis:{title:"自变量 x"},yaxis:{title:"因变量 y"},margin:{l:60,r:20,t:55,b:55},paper_bgcolor:"rgba(0,0,0,0)",plot_bgcolor:"rgba(0,0,0,0)",legend:{orientation:"h"}},{responsive:true});
  Plotly.react("residual-chart",[{x,y:residuals,mode:"markers",type:"scatter",name:"残差",marker:{color:"#358ca7",size:8,opacity:.78}}],{title:"残差图",xaxis:{title:"自变量 x"},yaxis:{title:"残差"},shapes:[{type:"line",x0:Math.min(...x),x1:Math.max(...x),y0:0,y1:0,line:{dash:"dash",color:"#172033"}}],margin:{l:60,r:20,t:55,b:55},paper_bgcolor:"rgba(0,0,0,0)",plot_bgcolor:"rgba(0,0,0,0)"},{responsive:true});
}
[["intercept","input"],["slope","input"],["noise","input"],["size","input"]].forEach(([id,event])=>$(id).addEventListener(event,syncOutputs)); $("run").addEventListener("click",run); syncOutputs(); run();
