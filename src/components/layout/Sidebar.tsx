// NOT BEING USED FOR NOW (CHANGED DESIGN TO SYSTEM OVERVIEW)

const navigationItems = [
  { label: 'Overview', href: '#overview', symbol: '◫' },
  { label: 'Road Simulation', href: '#road', symbol: '▤' },
  { label: 'Sensor Controls', href: '#sensors', symbol: '◉' },
  { label: 'Machine Diagrams', href: '#machines', symbol: '◇' },
  { label: 'Transition Logs', href: '#logs', symbol: '≡' },
];

function Sidebar() {
  return (
    <aside className="hidden lg:flex w-64 min-h-screen flex-col border-r border-slate-200 bg-white">
      {/* Application branding */}
      <div className="border-b border-slate-200 px-6 py-6">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-400 text-xl">
            ☀
          </div>

          <div>
            <h1 className="font-bold text-slate-900">
              Moore Light
            </h1>
            <p className="text-xs text-slate-500">
              Streetlight Simulator
            </p>
          </div>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 px-4 py-6">
        <p className="mb-3 px-3 text-xs font-semibold uppercase tracking-wider text-slate-400">
          Workspace
        </p>

        <div className="space-y-1">
          {navigationItems.map((item, index) => (
            <a
              key={item.href}
              href={item.href}
              className={`flex items-center gap-3 rounded-lg px-3 py-3 text-sm transition ${
                index === 0
                  ? 'bg-amber-50 font-semibold text-amber-700'
                  : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
              }`}
            >
              <span className="w-5 text-center text-lg">
                {item.symbol}
              </span>

              {item.label}
            </a>
          ))}
        </div>
      </nav>

      {/* Footer */}
      <div className="border-t border-slate-200 p-5">
        <p className="text-xs font-medium text-slate-500">
          Automata and Language Theory
        </p>
        <p className="mt-1 text-xs text-slate-400">
          Group 6 · BSCS 3-1N
        </p>
      </div>
    </aside>
  );
}

export default Sidebar;
