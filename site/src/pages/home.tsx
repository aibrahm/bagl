import { Logo } from "@/components/logo";
import { useState, type ReactNode } from "react";
import { Shell } from "@/components/shell";
import { CodeEditor } from "@/components/code-editor";
import { run, format } from "@/lib/compiler";
import { BASE } from "@/lib/site";
import examples from "@/content/examples.json";

// A program as a playground link (the playground reads #code= on load).
const playgroundLink = (source: string) => {
  const bytes = new TextEncoder().encode(source);
  const b64 = typeof btoa === "function" ? btoa(String.fromCharCode(...bytes)) : Buffer.from(bytes).toString("base64");
  return `${BASE}playground/#code=${b64.replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "")}`;
};

const programs = [
  { name: "Train XOR", ...examples.playground["train-xor"] },
  { name: "Check matrix shapes", ...examples.home.shapes },
  { name: "Differentiate a loss", ...examples.home.grad },
  { name: "Infer a type", ...examples.home.inference },
];

function Program({ example, source, edit, picker }: {
  picker: ReactNode;
  example: typeof programs[number];
  source: string;
  edit: (source: string) => void;
}) {
  const [busy, setBusy] = useState(false);
  const [output, setOutput] = useState<{ source: string; text: string } | null>(null);
  const execute = async () => {
    if (busy) return;
    setBusy(true);
    try {
      const { result } = await run(source);
      setOutput({ source, text: format(result) });
    } catch (error) {
      setOutput({ source, text: String(error) });
    } finally {
      setBusy(false);
    }
  };
  const value = output?.source === source ? output.text : "";
  return (
    <div className="program min-w-0">
      <div className="code-surface overflow-clip rounded-sm">
        <CodeEditor value={source} onChange={edit} onRun={execute} label={example.name} wrap gutter />
      </div>
      <div className="program-actions">
        <button type="button" aria-busy={busy} disabled={busy} onClick={execute}>
          {busy ? "Running…" : "Run"}
        </button>
        {picker}
        <a href={playgroundLink(source)}>Open in playground</a>
        {source !== example.source && <button type="button" onClick={() => edit(example.source)}>Reset</button>}
      </div>
      <output aria-live="polite" aria-atomic="true" className={value.startsWith("error") ? "text-error" : ""}>
        {value && <span key={value}>{value}</span>}
      </output>
    </div>
  );
}

export default function Home() {
  const [selected, select] = useState(0);
  const [drafts, setDrafts] = useState(() => programs.map(program => program.source));
  return (
    <Shell page="home">
      <main id="main" className="language">
        <div>
          <h1><Logo className="w-[min(100%,15rem)]" /></h1>
          <p>A functional language with compile-time tensor shapes and automatic differentiation.</p>
          <div className="example-picker">
          <div className="programs" role="group" aria-label="Example programs">
            {programs.map(({ name }, i) => (
              <button key={name} type="button" aria-pressed={i === selected} onClick={() => select(i)}><span>{name}</span>{drafts[i] !== programs[i].source && <span className="edited" aria-label="Edited" role="img" title="Edited" />}</button>
            ))}
          </div>
          <a className="install-link" href={BASE + "start/"}>Install Bagl</a>
          </div>
        </div>
        <Program
          picker={(
          <select aria-label="Example program" value={selected} onChange={e => select(Number(e.target.value))}>
            {programs.map(({name, source}, i) => <option key={name} value={i}>{name}{source !== drafts[i] && " (edited)"}</option>)}
          </select>
          )}
          key={selected}
          example={programs[selected]}
          source={drafts[selected]}
          edit={source => setDrafts(current => current.map((code, i) => i === selected ? source : code))}
        />
      </main>
    </Shell>
  );
}
