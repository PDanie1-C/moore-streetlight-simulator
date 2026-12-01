function DashboardHeader() {
  return (
    <header className="border-b border-slate-200 bg-white px-5 py-4 sm:px-8">
      <div>
        <p className="text-xs font-medium uppercase tracking-wider text-slate-400">
          Moore Light
        </p>

        <h1 className="mt-1 text-xl font-bold text-slate-900">
          Simulation Dashboard
        </h1>

        <p className="mt-1 text-sm text-slate-500">
          Adaptive Streetlight Control Simulator
        </p>
      </div>
    </header>
  );
}

export default DashboardHeader;