
import type { ReactNode } from 'react';

interface DashboardPanelProps {
  title: string;
  description?: string;
  children: ReactNode;
  className?: string;
  id?: string;
  collapsible?: boolean;
  defaultOpen?: boolean;
}

function DashboardPanel({
  title,
  description,
  children,
  className = '',
  id,
  collapsible = false,
  defaultOpen = true,
}: DashboardPanelProps) {
  const panelClassName = `rounded-xl border border-slate-200 bg-white shadow-sm ${className}`;

  if (collapsible) {
    return (
      <details
        id={id}
        className={`${panelClassName} group`}
        open={defaultOpen}
      >
        <summary className="flex cursor-pointer list-none items-center justify-between gap-4 p-5 [&::-webkit-details-marker]:hidden">
          <div>
            <h3 className="text-base font-bold text-slate-900">
              {title}
            </h3>

            {description && (
              <p className="mt-1 text-sm text-slate-500">
                {description}
              </p>
            )}
          </div>

          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-slate-100 text-slate-500 transition-transform group-open:rotate-180">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              className="h-5 w-5"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="m6 9 6 6 6-6"
              />
            </svg>
          </span>
        </summary>

        <div className="border-t border-slate-100 p-5">
          {children}
        </div>
      </details>
    );
  }

  return (
    <section id={id} className={`${panelClassName} p-5`}>
      <div className="mb-5">
        <h3 className="text-base font-bold text-slate-900">
          {title}
        </h3>

        {description && (
          <p className="mt-1 text-sm text-slate-500">
            {description}
          </p>
        )}
      </div>

      {children}
    </section>
  );
}

export default DashboardPanel;
