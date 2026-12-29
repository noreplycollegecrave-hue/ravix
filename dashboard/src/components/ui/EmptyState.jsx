export default function EmptyState({ icon = '🦊', title, description, action }) {
  return (
    <div className="flex flex-col items-center justify-center py-16 text-center gap-4">
      <div className="text-5xl animate-float">{icon}</div>
      <div>
        <h3 className="text-lg font-semibold font-heading text-text-primary">{title}</h3>
        {description && <p className="text-sm text-text-muted mt-1 max-w-sm">{description}</p>}
      </div>
      {action && <div className="mt-2">{action}</div>}
    </div>
  );
}
