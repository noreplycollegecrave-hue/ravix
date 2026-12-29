import { isValidElement } from 'react';

export default function EmptyState({ icon = '🦊', title, description, action }) {
  let renderedIcon = icon;
  if (typeof icon === 'function') {
    const Icon = icon;
    renderedIcon = <Icon size={40} className="text-primary mx-auto" />;
  } else if (
    typeof icon === 'object' &&
    icon !== null &&
    !isValidElement(icon) &&
    'render' in icon
  ) {
    const Icon = icon;
    renderedIcon = <Icon size={40} className="text-primary mx-auto" />;
  }

  return (
    <div className="flex flex-col items-center justify-center py-16 text-center gap-4">
      <div className="text-5xl animate-float flex items-center justify-center">{renderedIcon}</div>
      <div>
        <h3 className="text-lg font-semibold font-heading text-text-primary">{title}</h3>
        {description && <p className="text-sm text-text-muted mt-1 max-w-sm">{description}</p>}
      </div>
      {action && <div className="mt-2">{action}</div>}
    </div>
  );
}
