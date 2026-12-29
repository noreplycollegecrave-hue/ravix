import { useQuery } from '@tanstack/react-query';
import { CreditCard, CheckCircle2 } from 'lucide-react';
import api, { unwrapData } from '../services/api.js';
import PageHeader from '../components/ui/PageHeader.jsx';
import EmptyState from '../components/ui/EmptyState.jsx';

function formatPrice(priceMinor, currency, interval) {
  if (!priceMinor || interval === 'free') return 'Free';
  const amount = (priceMinor / 100).toFixed(2);
  return `${currency} ${amount} / ${interval}`;
}

export default function PricingPage() {
  const { data, isLoading } = useQuery({
    queryKey: ['saas-plans'],
    queryFn: () => api.get('/plans').then(unwrapData),
  });

  const plans = data?.plans || [];
  const paymentsConfigured = Boolean(data?.paymentsConfigured);

  return (
    <div className="space-y-6">
      <PageHeader
        icon={<CreditCard size={22} />}
        title="Plans & Subscriptions"
        description="Level Up Your Discord Community — configurable plans powered by the RAVIX SaaS API."
      />

      {!paymentsConfigured && (
        <div className="p-4 rounded-xl bg-amber-500/10 border border-amber-500/30 text-xs text-amber-300">
          Live payment checkout is currently disabled until a verified payment provider is configured on the backend.
        </div>
      )}

      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="h-56 animate-pulse rounded-2xl bg-card" />
          ))}
        </div>
      ) : plans.length === 0 ? (
        <EmptyState
          icon={CreditCard}
          title="No Paid Plans Published Yet"
          description="Platform administrators can configure subscription plans via POST /api/saas-admin/plans."
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {plans.map((plan) => (
            <div key={plan.planId} className="card p-6 flex flex-col justify-between space-y-4">
              <div>
                <h3 className="text-lg font-bold text-text-primary">{plan.name}</h3>
                <p className="text-2xl font-bold text-cyan-400 mt-2">
                  {formatPrice(plan.priceMinor, plan.currency, plan.interval)}
                </p>
                {plan.description && <p className="text-xs text-text-muted mt-2">{plan.description}</p>}
                <ul className="mt-4 space-y-2 text-xs text-text-muted">
                  {(plan.features || []).map((feat) => (
                    <li key={feat} className="flex items-center gap-2">
                      <CheckCircle2 size={14} className="text-emerald-400 shrink-0" />
                      <span>{feat}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <button disabled={!paymentsConfigured} className="btn-primary w-full justify-center disabled:opacity-50">
                {paymentsConfigured ? 'Select Plan' : 'Checkout Disabled'}
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
