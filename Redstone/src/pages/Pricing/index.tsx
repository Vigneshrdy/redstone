import AppLayout from "@/app/layouts/AppLayout";
import { useGetPricingPlans, getGetPricingPlansQueryKey } from "@workspace/api-client-react";
import { Skeleton } from "@/components/ui/skeleton";
import { Check, Zap, Shield, Users } from "lucide-react";
import { Link } from "wouter";

const faqs = [
  {
    q: "Can I switch plans later?",
    a: "Yes, you can upgrade or downgrade at any time. Changes take effect at the start of your next billing cycle.",
  },
  {
    q: "Do I need to connect my bank account?",
    a: "No integrations required to get started. You enter your financial data manually. Bank and accounting integrations are available on Enterprise.",
  },
  {
    q: "How accurate are the runway projections?",
    a: "RedStone projects runway using your actual financial inputs and confidence-weighted revenue. Accuracy depends on how current your data is — we recommend updating at least monthly.",
  },
  {
    q: "Is my financial data secure?",
    a: "All data is encrypted in transit and at rest. We're SOC 2 Type II compliant and never share your financial information with third parties.",
  },
];

const planIcons = [Zap, Shield, Users];

export default function Pricing() {
  const { data: plans, isLoading } = useGetPricingPlans({ query: { queryKey: getGetPricingPlansQueryKey() } });

  const displayPlans = plans ?? [
    {
      id: "starter", name: "Starter", price: 49, priceLabel: null,
      features: ["Cash flow analysis", "3-month runway projection", "Basic risk score", "Email support"],
      highlighted: false, cta: "Start Free Trial",
    },
    {
      id: "growth", name: "Growth", price: 149, priceLabel: null,
      features: ["Everything in Starter", "12-month runway projection", "AI recommendations", "Scenario simulation", "Priority support"],
      highlighted: true, cta: "Start Free Trial",
    },
    {
      id: "enterprise", name: "Enterprise", price: 0, priceLabel: "Custom",
      features: ["Everything in Growth", "Unlimited simulations", "Custom integrations", "Dedicated account manager", "SLA guarantee"],
      highlighted: false, cta: "Contact Sales",
    },
  ];

  return (
    <AppLayout>
      {/* Top bar */}
      <div className="bg-white border-b border-gray-100 px-7 h-[56px] flex items-center sticky top-0 z-10">
        <div>
          <h1 className="text-[15px] font-semibold text-gray-900">Pricing</h1>
          <p className="text-[11px] text-gray-400">Simple, transparent pricing — start free, no credit card required</p>
        </div>
      </div>

      <div className="px-7 py-8">
        {/* Header */}
        <div className="text-center mb-10">
          <h2 className="text-[28px] font-semibold text-gray-900 tracking-tight">Choose your plan</h2>
          <p className="text-[14px] text-gray-500 mt-2">14-day free trial on all plans. Cancel anytime.</p>
        </div>

        {/* Plans */}
        {isLoading ? (
          <div className="grid grid-cols-3 gap-5 max-w-4xl mx-auto mb-12">
            {Array.from({ length: 3 }).map((_, i) => <Skeleton key={i} className="h-[420px] rounded-xl" />)}
          </div>
        ) : (
          <div className="grid grid-cols-3 gap-5 max-w-4xl mx-auto mb-12">
            {displayPlans.map((plan, idx) => {
              const Icon = planIcons[idx] ?? Zap;
              return (
                <div
                  key={plan.id}
                  className={`relative bg-white rounded-xl border flex flex-col ${
                    plan.highlighted
                      ? "border-[#DC2626] shadow-[0_0_0_4px_rgba(220,38,38,0.06)]"
                      : "border-gray-200"
                  }`}
                >
                  {plan.highlighted && (
                    <div className="absolute -top-px left-0 right-0 h-0.5 bg-[#DC2626] rounded-t-xl" />
                  )}
                  {plan.highlighted && (
                    <div className="absolute -top-3 left-1/2 -translate-x-1/2">
                      <span className="bg-[#DC2626] text-white text-[10px] font-bold px-2.5 py-1 rounded-full tracking-wider">
                        MOST POPULAR
                      </span>
                    </div>
                  )}

                  <div className="p-6 flex flex-col flex-1">
                    {/* Plan header */}
                    <div className="mb-6">
                      <div className="flex items-center gap-2.5 mb-3">
                        <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${plan.highlighted ? "bg-[#FEF2F2]" : "bg-gray-50"}`}>
                          <Icon className={`w-4 h-4 ${plan.highlighted ? "text-[#DC2626]" : "text-gray-400"}`} />
                        </div>
                        <span className="text-[14px] font-semibold text-gray-900">{plan.name}</span>
                      </div>
                      <div className="flex items-baseline gap-1">
                        <span className="text-[32px] font-semibold text-gray-900 tracking-tight">
                          {plan.priceLabel ?? `$${plan.price}`}
                        </span>
                        {!plan.priceLabel && (
                          <span className="text-[14px] text-gray-400 font-normal">/month</span>
                        )}
                      </div>
                      {!plan.priceLabel && (
                        <div className="text-[11px] text-gray-400 mt-1">Billed monthly</div>
                      )}
                    </div>

                    {/* Divider */}
                    <div className="border-t border-gray-100 mb-5" />

                    {/* Features */}
                    <ul className="space-y-3 flex-1 mb-6">
                      {plan.features.map((f) => (
                        <li key={f} className="flex items-start gap-2.5 text-[13px] text-gray-600">
                          <Check className={`w-4 h-4 mt-0.5 shrink-0 ${plan.highlighted ? "text-[#DC2626]" : "text-gray-400"}`} />
                          {f}
                        </li>
                      ))}
                    </ul>

                    {/* CTA */}
                    <Link
                      href="/input"
                      className={`block w-full text-center py-2.5 rounded-lg text-[13px] font-semibold transition-colors ${
                        plan.highlighted
                          ? "bg-[#DC2626] text-white hover:bg-[#B91C1C]"
                          : "border border-gray-200 text-gray-700 hover:bg-gray-50 hover:border-gray-300"
                      }`}
                    >
                      {plan.cta}
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Feature comparison strip */}
        <div className="max-w-4xl mx-auto mb-12">
          <div className="bg-white rounded-xl border border-gray-100 overflow-hidden">
            <div className="grid grid-cols-4 px-5 py-3 border-b border-gray-50 bg-gray-50/60">
              <div className="text-[11px] font-semibold text-gray-400 uppercase tracking-wider">Feature</div>
              <div className="text-[11px] font-semibold text-gray-400 uppercase tracking-wider text-center">Starter</div>
              <div className="text-[11px] font-semibold text-[#DC2626] uppercase tracking-wider text-center">Growth</div>
              <div className="text-[11px] font-semibold text-gray-400 uppercase tracking-wider text-center">Enterprise</div>
            </div>
            {[
              { feature: "Cash flow analysis", starter: true, growth: true, enterprise: true },
              { feature: "AI recommendations", starter: false, growth: true, enterprise: true },
              { feature: "Scenario simulation", starter: false, growth: true, enterprise: true },
              { feature: "Runway projection", starter: "3 months", growth: "12 months", enterprise: "Unlimited" },
              { feature: "Dedicated support", starter: false, growth: false, enterprise: true },
              { feature: "Custom integrations", starter: false, growth: false, enterprise: true },
            ].map(({ feature, starter, growth, enterprise }) => (
              <div key={feature} className="grid grid-cols-4 px-5 py-3 border-b border-gray-50 last:border-0 hover:bg-gray-50/40 transition-colors">
                <div className="text-[13px] text-gray-700">{feature}</div>
                {[starter, growth, enterprise].map((val, i) => (
                  <div key={i} className="flex items-center justify-center">
                    {typeof val === "boolean" ? (
                      val ? (
                        <Check className={`w-4 h-4 ${i === 1 ? "text-[#DC2626]" : "text-emerald-500"}`} />
                      ) : (
                        <span className="w-1.5 h-1.5 rounded-full bg-gray-200 inline-block" />
                      )
                    ) : (
                      <span className={`text-[11px] font-medium ${i === 1 ? "text-[#DC2626]" : "text-gray-500"}`}>{val}</span>
                    )}
                  </div>
                ))}
              </div>
            ))}
          </div>
        </div>

        {/* FAQ */}
        <div className="max-w-2xl mx-auto">
          <h2 className="text-[18px] font-semibold text-gray-900 mb-6 text-center">Common questions</h2>
          <div className="space-y-3">
            {faqs.map(({ q, a }) => (
              <div key={q} className="bg-white rounded-xl border border-gray-100 p-5 hover:border-gray-200 transition-colors">
                <div className="text-[13px] font-semibold text-gray-900 mb-1.5">{q}</div>
                <div className="text-[13px] text-gray-500 leading-relaxed">{a}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </AppLayout>
  );
}
