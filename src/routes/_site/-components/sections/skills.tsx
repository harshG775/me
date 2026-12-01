import type { SkillGroup as SkillGroupData } from "#/lib/portfolio/types";

export function Skills({ skills }: { skills: SkillGroupData[] }) {
    return (
        <section id="skills" aria-labelledby="skills-heading" className="max-w-4xl mx-auto px-4 py-16 lg:py-24">
            <p className="text-xs font-normal tracking-widest text-slate-400 uppercase">04</p>
            <h2 id="skills-heading" className="mt-1 text-3xl font-bold lg:text-4xl">
                Skills
            </h2>
            <hr className="mt-6 border-slate-200" />
            <dl className="grid grid-cols-1 gap-x-12 lg:grid-cols-2">
                {skills.slice(0, 2).map((group) => (
                    <SkillGroup key={group.label} group={group} />
                ))}
            </dl>
            <hr className="border-slate-200" />
            <dl className="grid grid-cols-1 gap-x-12 lg:grid-cols-3">
                {skills.slice(2).map((group) => (
                    <SkillGroup key={group.label} group={group} />
                ))}
            </dl>
        </section>
    );
}

function SkillGroup({ group }: { group: SkillGroupData }) {
    return (
        <div className="py-6 lg:py-8">
            <dt className="text-xs font-medium tracking-widest text-slate-400 uppercase">{group.label}</dt>
            <dd className="mt-2 text-xl font-bold lg:text-2xl">{group.items.join(", ")}</dd>
            {group.usedIn && <p className="mt-2 text-xs text-slate-500">Used in {group.usedIn}</p>}
        </div>
    );
}
