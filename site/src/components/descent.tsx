import examples from "@/content/examples.json";

const template = examples.playground["train-xor"].source;
const program = (rate: string) => template.replace("0.1 * dloss", rate + " * dloss");

// Match the three columns and squared error in the built-in XOR example.
// Hide the graph if the user edits anything other than the step size.
export function Descent({source, edit}: {source: string; edit: (source:string)=>void}) {
  const rate = source.match(/(0\.\d+) \* dloss/)?.[1];
  if (!rate || program(rate) !== source || +rate > .2) return null;
  let a = 0, b = 0, c = 0;
  const loss = Array.from({length:201}, () => {
    const e = a+b+c;
    const value = (a-1)**2 + (b-1)**2 + e**2;
    a -= 2 * +rate * (a-1+e);
    b -= 2 * +rate * (b-1+e);
    c -= 2 * +rate * e;
    return value;
  });
  return <div className="my-6">
    <label className="flex items-center gap-3">Learning rate
      <input className="min-w-0 flex-1 accent-current" type="range" min="0" max="0.2" step="0.005" value={rate}
        onChange={e=>edit(program(Number(e.target.value).toFixed(3)))} />
      <code>{(+rate).toFixed(3)}</code>
    </label>
    <svg viewBox="0 0 400 104" className="my-2 w-full" role="img" aria-label="Squared error over 200 updates">
      <path d="M0 102H400" stroke="currentColor" opacity=".25"/>
      <polyline fill="none" stroke="currentColor" strokeWidth="2" points={loss.map((v,i)=>[2*i,102-v*50].join(",")).join(" ")}/>
    </svg>
    <div className="flex justify-between text-sm text-muted"><span>Initial error 2</span><span>After 200 steps {loss[200].toPrecision(3)}</span></div>
  </div>;
}
