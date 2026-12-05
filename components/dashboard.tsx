"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { Search, Sparkles, Wrench, Code2, Database, FileText, BrainCircuit, Image, ShieldCheck, BookOpen, ArrowUpRight, Command } from "lucide-react";
import { categories, tools } from "@/lib/tools";

const icons: Record<string, React.ReactNode> = {
  Developer: <Code2 size={18} />, Data: <Database size={18} />, Documents: <FileText size={18} />,
  "AI / ML": <BrainCircuit size={18} />, Media: <Image size={18} />, Security: <ShieldCheck size={18} />,
  Research: <BookOpen size={18} />
};

export default function Dashboard() {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<(typeof categories)[number]>("All");
  const visibleTools = useMemo(() => tools.filter(tool => {
    const matchesCategory = category === "All" || tool.category === category;
    const haystack = [tool.name, tool.description, tool.category, ...tool.tags].join(" ").toLowerCase();
    return matchesCategory && haystack.includes(query.toLowerCase());
  }), [query, category]);

  return (
    <main className="min-h-screen">
      <div className="mx-auto flex max-w-7xl gap-8 px-5 py-6 lg:px-8">
        <aside className="hidden w-60 shrink-0 lg:block">
          <Link href="/" className="mb-10 flex items-center gap-3">
            <div className="grid h-10 w-10 place-items-center rounded-2xl bg-violet-500 shadow-glow"><Wrench size={21}/></div>
            <div><div className="text-lg font-bold tracking-tight">PurpleHut</div><div className="text-xs text-violet-300">Your utility workspace</div></div>
          </Link>
          <div className="mb-3 text-[11px] font-semibold uppercase tracking-[.2em] text-slate-500">Workspace</div>
          <nav className="space-y-1">
            {categories.map(item => <button key={item} onClick={() => setCategory(item)} className={`flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-sm transition ${category === item ? "bg-violet-500/15 text-violet-200" : "text-slate-400 hover:bg-white/5 hover:text-white"}`}>
              {item === "All" ? <Sparkles size={18}/> : icons[item]}{item === "All" ? "All tools" : item}
            </button>)}
          </nav>
          <div className="mt-10 rounded-2xl border border-violet-400/15 bg-violet-500/5 p-4">
            <div className="mb-2 flex items-center gap-2 text-sm font-semibold"><Sparkles size={16} className="text-violet-300"/> Local-first</div>
            <p className="text-xs leading-5 text-slate-400">Tools marked ready process data in your browser. Your files stay on your device for these tools.</p>
          </div>
        </aside>

        <section className="min-w-0 flex-1">
          <header className="mb-10 flex items-center justify-between">
            <div className="flex items-center gap-3 lg:hidden">
              <div className="grid h-9 w-9 place-items-center rounded-xl bg-violet-500"><Wrench size={18}/></div>
              <span className="font-bold">PurpleHut</span>
            </div>
            <div className="hidden text-sm text-slate-400 lg:block">Workspace <span className="mx-2 text-slate-700">/</span> Tools</div>
            <div className="flex items-center gap-2 rounded-full border border-white/10 bg-white/[.03] px-3 py-1.5 text-xs text-slate-400"><span className="h-2 w-2 rounded-full bg-emerald-400"/> Prototype v0.1</div>
          </header>

          <div className="mb-9">
            <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-violet-400/20 bg-violet-400/10 px-3 py-1 text-xs text-violet-200"><Sparkles size={13}/> A little utility magic</div>
            <h1 className="max-w-3xl text-4xl font-semibold tracking-tight sm:text-5xl">Your tools. <span className="text-violet-300">One home.</span></h1>
            <p className="mt-4 max-w-2xl text-sm leading-6 text-slate-400 sm:text-base">A growing collection of practical utilities for building, analyzing, researching and creating.</p>
          </div>

          <div className="relative mb-5 max-w-2xl">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500" size={18}/>
            <input value={query} onChange={e => setQuery(e.target.value)} placeholder="Search tools, formats or tasks..." className="w-full rounded-2xl border border-white/10 bg-white/[.04] py-4 pl-12 pr-16 text-sm outline-none transition placeholder:text-slate-600 focus:border-violet-400/50 focus:ring-2 focus:ring-violet-500/10"/>
            <kbd className="absolute right-4 top-1/2 -translate-y-1/2 rounded-md border border-white/10 px-2 py-1 text-[10px] text-slate-500"><Command size={11} className="inline"/> K</kbd>
          </div>

          <div className="mb-7 flex gap-2 overflow-x-auto pb-1 lg:hidden">
            {categories.map(item => <button key={item} onClick={() => setCategory(item)} className={`whitespace-nowrap rounded-full px-3 py-2 text-xs ${category === item ? "bg-violet-500 text-white" : "border border-white/10 text-slate-400"}`}>{item}</button>)}
          </div>
          <div className="mb-5 flex items-center justify-between">
            <h2 className="text-sm font-semibold text-slate-200">{category === "All" ? "Explore tools" : category}</h2>
            <span className="text-xs text-slate-500">{visibleTools.length} tools</span>
          </div>
          <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
            {visibleTools.map(tool => <Link href={`/tools/${tool.slug}`} key={tool.slug} className="group rounded-2xl border border-white/[.08] bg-white/[.025] p-5 transition hover:-translate-y-0.5 hover:border-violet-400/30 hover:bg-violet-500/[.06]">
              <div className="mb-5 flex items-center justify-between">
                <div className="grid h-10 w-10 place-items-center rounded-xl border border-violet-400/15 bg-violet-500/10 text-violet-200">{icons[tool.category]}</div>
                <div className="flex items-center gap-2 text-[10px] uppercase tracking-wider text-slate-500">{tool.status === "ready" ? <span className="text-emerald-400">Ready</span> : <span>Planned</span>}<ArrowUpRight size={14} className="transition group-hover:-translate-y-0.5 group-hover:translate-x-0.5"/></div>
              </div>
              <div className="mb-1 font-semibold">{tool.name}</div>
              <p className="min-h-10 text-xs leading-5 text-slate-400">{tool.description}</p>
              <div className="mt-4 text-[10px] text-slate-600">{tool.category}</div>
            </Link>)}
          </div>
          {visibleTools.length === 0 && <div className="rounded-2xl border border-dashed border-white/10 py-16 text-center text-sm text-slate-500">No tools match that search. Try another keyword.</div>}
          <footer className="mt-14 border-t border-white/[.07] pt-5 text-xs text-slate-600">PurpleHut · Built for curious minds · Files stay local when a tool says local-only.</footer>
        </section>
      </div>
    </main>
  );
}
