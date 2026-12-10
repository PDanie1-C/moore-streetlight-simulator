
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
  const panelStyle = {
    backgroundColor: 'var(--color-surface)',
    borderColor: 'var(--color-border)',
    boxShadow: 'var(--shadow-sm)',
  };

  const headingStyle = {
    color: 'var(--color-text)',
  };

  const descriptionStyle = {
    color: 'var(--color-text-secondary)',
  };

  const panelClassName = `rounded-xl border ${className}`;

  if (collapsible) {
    return (
      <details
        id={id}
        className={`${panelClassName} group`}
        style={panelStyle}
        open={defaultOpen}
      >
        <summary className="flex cursor-pointer list-none items-center justify-between gap-4 p-5 [&::-webkit-details-marker]:hidden">
          <div>
            <h3
              className="text-base font-bold"
              style={headingStyle}
            >
              {title}
            </h3>

            {description && (
              <p
                className="mt-1 text-sm"
                style={descriptionStyle}
              >
                {description}
              </p>
            )}
          </div>

          <span
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg transition-transform group-open:rotate-180"
            style={{
              backgroundColor: 'var(--color-surface-elevated)',
              color: 'var(--color-text-secondary)',
            }}
          >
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

        <div
          className="border-t p-5"
          style={{ borderColor: 'var(--color-border-subtle)' }}
        >
          {children}
        </div>
      </details>
    );
  }

  return (
    <section
      id={id}
      className={`${panelClassName} p-5`}
      style={panelStyle}
    >
      <div className="mb-5">
        <h3
          className="text-base font-bold"
          style={headingStyle}
        >
          {title}
        </h3>

        {description && (
          <p
            className="mt-1 text-sm"
            style={descriptionStyle}
          >
            {description}
          </p>
        )}
      </div>

      {children}
    </section>
  );
}

export default DashboardPanel;