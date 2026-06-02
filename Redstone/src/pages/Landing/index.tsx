import { Link } from "wouter";
import { TrendingUp, Shield, Zap, BarChart2, Brain, ArrowRight, Check, ArrowUpRight, ArrowDownRight } from "lucide-react";
import { useGetPricingPlans } from "@workspace/api-client-react";

const features = [
  {
    icon: BarChart2,
    title: "Real-Time Cash Flow Analysis",
    description: "Track every dollar in and out. Know your actual burn rate, not an estimate from last quarter's spreadsheet.",
  },
  {
    icon: Shield,
    title: "Liquidity Risk Detection",
    description: "Our AI identifies risk patterns before they become crises — from seasonal slowdowns to collections delays.",
  },
  {
    icon: Brain,
    title: "AI-Powered Recommendations",
    description: "Get concrete, prioritized actions — not generic advice. Every recommendation is calibrated to your specific financial profile.",
  },
  {
    icon: Zap,
    title: "Decision Simulation",
    description: "Model any scenario — new hire, marketing push, delayed payment — and see the exact runway impact before you commit.",
  },
];

const testimonials = [
  {
    name: "Sarah Chen",
    role: "CEO, Meridian Labs",
    quote: "We caught a 90-day runway problem 4 months early. RedStone paid for itself in the first week.",
    avatar: "SC",
  },
  {
    name: "Marcus Webb",
    role: "CFO, Stackline",
    quote: "I finally have a dashboard I trust. It replaced three different spreadsheets and a weekly finance meeting.",
    avatar: "MW",
  },
  {
    name: "Priya Nair",
    role: "Founder, Aria Health",
    quote: "The scenario simulation alone is worth it. We modeled our Series A timing against three different burn rates.",
    avatar: "PN",
  },
];

const riskFactors = [
  { factor: "Cash Runway", score: 55, weight: "35%" },
  { factor: "Burn Rate Trend", score: 42, weight: "25%" },
  { factor: "Revenue Confidence", score: 25, weight: "20%" },
  { factor: "Expense Concentration", score: 28, weight: "12%" },
  { factor: "Payment Collection", score: 35, weight: "8%" },
];

const metrics = [
  { label: "Cash Position", value: "$850K", change: "-4.2%", negative: true },
  { label: "Monthly Burn", value: "$135K", change: "+8.1%", negative: true },
  { label: "Adj. Revenue", value: "$90K", change: "+12.4%", negative: false },
  { label: "Safe Runway", value: "6.3 mo", change: "-1.5 mo", negative: true },
  { label: "Risk Score", value: "55/100", change: "High", negative: true },
];

export default function Landing() {
  const { data: plans } = useGetPricingPlans();

  return (
    <div className="min-h-screen bg-white font-sans">
      {/* Nav */}
      <header className="sticky top-0 z-50 bg-white/95 backdrop-blur border-b border-gray-100">
        <div className="max-w-6xl mx-auto px-6 h-[56px] flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-6 h-6 bg-[#DC2626] rounded flex items-center justify-center">
              <TrendingUp className="w-3.5 h-3.5 text-white" strokeWidth={2.5} />
            </div>
            <span className="text-[14px] font-semibold text-gray-900 tracking-tight">RedStone</span>
          </div>
          <nav className="hidden md:flex items-center gap-7 text-[13px] text-gray-500">
            <a href="#features" className="hover:text-gray-900 transition-colors">Features</a>
            <a href="#how-it-works" className="hover:text-gray-900 transition-colors">How it works</a>
            <a href="#pricing" className="hover:text-gray-900 transition-colors">Pricing</a>
          </nav>
          <div className="flex items-center gap-3">
            <Link href="/login" className="text-[13px] text-gray-600 hover:text-gray-900 transition-colors">
              Sign in
            </Link>
            <Link
              href="/signup"
              className="text-[13px] font-medium bg-[#DC2626] text-white px-3.5 py-1.5 rounded-lg hover:bg-[#B91C1C] transition-colors"
            >
              Get started
            </Link>
          </div>
        </div>
      </header>

      {/* Hero */}
      <section className="max-w-6xl mx-auto px-6 pt-[80px] pb-[72px]">
        <div className="max-w-2xl">
          <div className="inline-flex items-center gap-2 text-[11px] font-medium text-[#DC2626] bg-[#FEF2F2] border border-red-100 px-3 py-1.5 rounded-full mb-6">
            <span className="w-1.5 h-1.5 rounded-full bg-[#DC2626]" />
            AI-powered liquidity intelligence
          </div>
          <h1 className="text-[48px] font-semibold text-gray-900 leading-[1.12] tracking-tight mb-5">
            Know your financial<br />runway before it's too late
          </h1>
          <p className="text-[17px] text-gray-500 leading-relaxed mb-8">
            RedStone gives startup founders and CFOs a real-time view of burn rate, runway, and liquidity risk — so you can act before you're forced to.
          </p>
          <div className="flex items-center gap-3 mb-8">
            <Link
              href="/signup"
              className="flex items-center gap-2 bg-[#DC2626] text-white text-[14px] font-medium px-5 py-2.5 rounded-lg hover:bg-[#B91C1C] transition-colors"
            >
              Start free analysis
              <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              href="/login"
              className="flex items-center gap-2 text-[14px] font-medium text-gray-700 px-5 py-2.5 rounded-lg border border-gray-200 hover:bg-gray-50 hover:border-gray-300 transition-colors"
            >
              View live demo
            </Link>
          </div>
          <div className="flex items-center gap-5 text-[13px] text-gray-400">
            <span className="flex items-center gap-1.5"><Check className="w-3.5 h-3.5 text-emerald-500" />No credit card</span>
            <span className="flex items-center gap-1.5"><Check className="w-3.5 h-3.5 text-emerald-500" />14-day free trial</span>
            <span className="flex items-center gap-1.5"><Check className="w-3.5 h-3.5 text-emerald-500" />Setup in 5 minutes</span>
          </div>
        </div>

        {/* Dashboard preview */}
        <div className="mt-14 bg-[#0C0E12] rounded-2xl border border-white/10 overflow-hidden shadow-2xl">
          {/* Fake browser bar */}
          <div className="px-5 py-3 border-b border-white/[0.06] flex items-center gap-3">
            <div className="flex items-center gap-1.5">
              <span className="w-3 h-3 rounded-full bg-white/10" />
              <span className="w-3 h-3 rounded-full bg-white/10" />
              <span className="w-3 h-3 rounded-full bg-white/10" />
            </div>
            <div className="flex-1 flex justify-center">
              <span className="text-[11px] text-white/30 font-mono bg-white/5 px-4 py-1 rounded-md">app.redstone.io/dashboard</span>
            </div>
          </div>
          {/* Fake dashboard content */}
          <div className="flex">
            {/* Fake sidebar */}
            <div className="w-[180px] border-r border-white/[0.06] px-3 py-4 shrink-0">
              <div className="flex items-center gap-2 px-2 mb-5">
                <div className="w-5 h-5 bg-[#DC2626] rounded flex items-center justify-center">
                  <TrendingUp className="w-3 h-3 text-white" strokeWidth={2.5} />
                </div>
                <span className="text-[12px] font-semibold text-white">RedStone</span>
              </div>
              {["Dashboard", "Financial Input", "Simulation", "Recommendations"].map((item, i) => (
                <div key={item} className={`flex items-center gap-2.5 px-2 py-1.5 rounded-md mb-0.5 ${i === 0 ? "bg-white/[0.08]" : ""}`}>
                  <span className={`w-3 h-3 rounded-sm ${i === 0 ? "bg-[#DC2626]/60" : "bg-white/10"}`} />
                  <span className={`text-[11px] font-medium ${i === 0 ? "text-white/80" : "text-white/30"}`}>{item}</span>
                </div>
              ))}
            </div>
            {/* Fake content */}
            <div className="flex-1 p-5">
              <div className="grid grid-cols-5 gap-2.5 mb-5">
                {metrics.map((m) => (
                  <div key={m.label} className="bg-white/[0.04] border border-white/[0.06] rounded-lg p-3">
                    <div className="text-[10px] text-white/40 mb-1.5">{m.label}</div>
                    <div className="text-[15px] font-semibold text-white mb-1">{m.value}</div>
                    <div className={`flex items-center gap-0.5 text-[10px] font-medium ${m.negative ? "text-[#DC2626]" : "text-emerald-400"}`}>
                      {m.negative ? <ArrowDownRight className="w-3 h-3" /> : <ArrowUpRight className="w-3 h-3" />}
                      {m.change}
                    </div>
                  </div>
                ))}
              </div>
              <div className="grid grid-cols-3 gap-2.5">
                <div className="col-span-2 bg-white/[0.04] border border-white/[0.06] rounded-lg p-3 h-[100px] flex items-end">
                  <div className="w-full flex items-end gap-1 h-[60px]">
                    {[40, 55, 35, 65, 48, 72, 58, 80, 62, 75, 55, 90].map((h, i) => (
                      <div key={i} className="flex-1 rounded-sm" style={{ height: `${h}%`, background: i % 2 === 0 ? "#10b981" : "#DC2626", opacity: 0.7 }} />
                    ))}
                  </div>
                </div>
                <div className="bg-white/[0.04] border border-white/[0.06] rounded-lg p-3 h-[100px]">
                  <div className="text-[10px] text-white/30 mb-2">AI Insights</div>
                  <div className="space-y-1.5">
                    <div className="h-2 w-full bg-white/[0.06] rounded" />
                    <div className="h-2 w-4/5 bg-white/[0.06] rounded" />
                    <div className="h-2 w-3/5 bg-white/[0.06] rounded" />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Social proof bar */}
      <div className="border-y border-gray-100 py-4">
        <div className="max-w-6xl mx-auto px-6 flex items-center justify-between text-[13px] text-gray-400">
          <span>Trusted by 500+ founders and CFOs</span>
          <div className="flex items-center gap-8 font-medium text-gray-400">
            <span>Meridian Labs</span>
            <span>Stackline</span>
            <span>Aria Health</span>
            <span>Brightwave</span>
            <span>Nova Capital</span>
          </div>
        </div>
      </div>

      {/* Features */}
      <section id="features" className="py-[80px]">
        <div className="max-w-6xl mx-auto px-6">
          <div className="mb-12">
            <div className="text-[11px] font-semibold text-[#DC2626] uppercase tracking-widest mb-3">Features</div>
            <h2 className="text-[32px] font-semibold text-gray-900 tracking-tight">Built for founders who need answers, not more dashboards</h2>
          </div>
          <div className="grid grid-cols-2 gap-5">
            {features.map(({ icon: Icon, title, description }) => (
              <div key={title} className="bg-white rounded-xl border border-gray-100 p-6 hover:border-gray-200 transition-colors group">
                <div className="w-8 h-8 rounded-lg bg-gray-50 border border-gray-100 flex items-center justify-center mb-4 group-hover:bg-[#FEF2F2] group-hover:border-red-100 transition-colors">
                  <Icon className="w-4 h-4 text-gray-400 group-hover:text-[#DC2626] transition-colors" />
                </div>
                <h3 className="text-[14px] font-semibold text-gray-900 mb-2">{title}</h3>
                <p className="text-[13px] text-gray-500 leading-relaxed">{description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Risk Detection */}
      <section className="bg-[#F9FAFB] py-[80px]">
        <div className="max-w-6xl mx-auto px-6">
          <div className="grid grid-cols-2 gap-20 items-center">
            <div>
              <div className="text-[11px] font-semibold text-[#DC2626] uppercase tracking-widest mb-3">Liquidity Risk Detection</div>
              <h2 className="text-[30px] font-semibold text-gray-900 tracking-tight mb-4">Know your risk before your investors ask</h2>
              <p className="text-[14px] text-gray-500 leading-relaxed mb-6">
                RedStone continuously scores your liquidity risk across five dimensions — runway, burn trend, revenue confidence, expense concentration, and collections velocity.
              </p>
              <ul className="space-y-3">
                {[
                  "Real-time risk score, updated on every data change",
                  "Breakdown by risk factor with weighted contributions",
                  "Trend indicators — improving, stable, or worsening",
                  "Automated threshold alerts before it becomes a crisis",
                ].map((item) => (
                  <li key={item} className="flex items-start gap-3 text-[13px] text-gray-600">
                    <Check className="w-4 h-4 text-[#DC2626] mt-0.5 shrink-0" />
                    {item}
                  </li>
                ))}
              </ul>
              <Link href="/recommendations" className="inline-flex items-center gap-1.5 mt-8 text-[13px] font-medium text-[#DC2626] hover:underline">
                View your risk score <ArrowRight className="w-4 h-4" />
              </Link>
            </div>

            <div className="bg-white rounded-xl border border-gray-200 p-6">
              <div className="flex items-center justify-between mb-5">
                <span className="text-[13px] font-semibold text-gray-900">Risk Score Breakdown</span>
                <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-orange-50 text-orange-700 border border-orange-200">High Risk</span>
              </div>
              <div className="space-y-4">
                {riskFactors.map(({ factor, score, weight }) => (
                  <div key={factor}>
                    <div className="flex justify-between text-[12px] mb-1.5">
                      <span className="font-medium text-gray-700">{factor}</span>
                      <span className="text-gray-400">{weight} weight</span>
                    </div>
                    <div className="h-1.5 bg-gray-100 rounded-full overflow-hidden">
                      <div
                        className="h-full rounded-full bg-[#DC2626]"
                        style={{ width: `${score}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
              <div className="mt-5 pt-5 border-t border-gray-100 flex items-center justify-between">
                <span className="text-[13px] text-gray-500">Overall Risk Score</span>
                <div className="flex items-baseline gap-1">
                  <span className="text-[28px] font-semibold text-gray-900">55</span>
                  <span className="text-[13px] text-gray-400">/ 100</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Simulation preview */}
      <section className="py-[80px]">
        <div className="max-w-6xl mx-auto px-6">
          <div className="grid grid-cols-2 gap-20 items-center">
            <div className="bg-white rounded-xl border border-gray-200 p-6">
              <div className="text-[13px] font-semibold text-gray-900 mb-4">Scenario: New Engineering Hire</div>
              <div className="grid grid-cols-2 gap-3 mb-4">
                <div className="bg-gray-50 rounded-lg p-4 border border-gray-100">
                  <div className="text-[11px] text-gray-500 mb-1">Baseline Runway</div>
                  <div className="text-[22px] font-semibold text-gray-900">6.3 <span className="text-[14px] font-normal text-gray-400">mo</span></div>
                </div>
                <div className="bg-[#FEF2F2] rounded-lg p-4 border border-red-100">
                  <div className="text-[11px] text-gray-500 mb-1">With Scenario</div>
                  <div className="text-[22px] font-semibold text-[#DC2626]">4.8 <span className="text-[14px] font-normal text-red-300">mo</span></div>
                </div>
              </div>
              <div className="flex items-center gap-2 bg-red-50 border border-red-100 text-[12px] text-[#DC2626] font-medium px-3 py-2 rounded-lg">
                <ArrowDownRight className="w-4 h-4" />
                Runway impact: −1.5 months
              </div>
            </div>

            <div>
              <div className="text-[11px] font-semibold text-[#DC2626] uppercase tracking-widest mb-3">Decision Simulation</div>
              <h2 className="text-[30px] font-semibold text-gray-900 tracking-tight mb-4">Model decisions before you make them</h2>
              <p className="text-[14px] text-gray-500 leading-relaxed mb-6">
                Every major business decision has a cash flow impact. RedStone lets you simulate it first — new hires, marketing spend, office expansions, delayed payments — and see exactly what it does to your runway.
              </p>
              <Link
                href="/simulation"
                className="inline-flex items-center gap-2 text-[13px] font-medium bg-[#DC2626] text-white px-4 py-2 rounded-lg hover:bg-[#B91C1C] transition-colors"
              >
                Open scenario builder <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* How it works */}
      <section id="how-it-works" className="bg-[#F9FAFB] py-[80px]">
        <div className="max-w-6xl mx-auto px-6">
          <div className="text-center mb-14">
            <div className="text-[11px] font-semibold text-[#DC2626] uppercase tracking-widest mb-3">How it works</div>
            <h2 className="text-[32px] font-semibold text-gray-900 tracking-tight">Up and running in minutes</h2>
          </div>
          <div className="grid grid-cols-3 gap-8">
            {[
              { step: "1", title: "Enter your numbers", description: "Input cash position, expenses, and revenue in under 5 minutes. No integrations or bank connections required." },
              { step: "2", title: "AI builds your picture", description: "RedStone analyzes your data, detects risk signals, and builds a real-time model of your financial trajectory." },
              { step: "3", title: "Act on clear intelligence", description: "Get a prioritized action plan with runway projections and confidence-weighted forecasts your team can act on today." },
            ].map(({ step, title, description }) => (
              <div key={step} className="relative">
                <div className="w-8 h-8 rounded-full border-2 border-gray-200 flex items-center justify-center mb-5">
                  <span className="text-[13px] font-semibold text-gray-400">{step}</span>
                </div>
                <h3 className="text-[15px] font-semibold text-gray-900 mb-2">{title}</h3>
                <p className="text-[13px] text-gray-500 leading-relaxed">{description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="py-[80px]">
        <div className="max-w-6xl mx-auto px-6">
          <div className="text-center mb-12">
            <h2 className="text-[32px] font-semibold text-gray-900 tracking-tight">What founders say</h2>
          </div>
          <div className="grid grid-cols-3 gap-5">
            {testimonials.map(({ name, role, quote, avatar }) => (
              <div key={name} className="bg-white rounded-xl border border-gray-100 p-6 hover:border-gray-200 transition-colors">
                <p className="text-[14px] text-gray-700 leading-relaxed mb-6">"{quote}"</p>
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-full bg-gray-100 flex items-center justify-center text-[11px] font-semibold text-gray-500">
                    {avatar}
                  </div>
                  <div>
                    <div className="text-[13px] font-semibold text-gray-900">{name}</div>
                    <div className="text-[11px] text-gray-400">{role}</div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Pricing */}
      <section id="pricing" className="bg-[#F9FAFB] py-[80px]">
        <div className="max-w-6xl mx-auto px-6">
          <div className="text-center mb-12">
            <div className="text-[11px] font-semibold text-[#DC2626] uppercase tracking-widest mb-3">Pricing</div>
            <h2 className="text-[32px] font-semibold text-gray-900 tracking-tight">Simple, transparent pricing</h2>
            <p className="text-[14px] text-gray-500 mt-2">Start free. No credit card required.</p>
          </div>
          <div className="grid grid-cols-3 gap-5 max-w-4xl mx-auto">
            {(plans ?? [
              { id: "starter", name: "Starter", price: 49, priceLabel: null, features: ["Cash flow analysis", "3-month projection", "Basic risk score", "Email support"], highlighted: false, cta: "Start Free Trial" },
              { id: "growth", name: "Growth", price: 149, priceLabel: null, features: ["Everything in Starter", "12-month projection", "AI recommendations", "Scenario simulation", "Priority support"], highlighted: true, cta: "Start Free Trial" },
              { id: "enterprise", name: "Enterprise", price: 0, priceLabel: "Custom", features: ["Everything in Growth", "Unlimited simulations", "Custom integrations", "Dedicated account manager", "SLA guarantee"], highlighted: false, cta: "Contact Sales" },
            ]).map((plan) => (
              <div
                key={plan.id}
                className={`rounded-xl border bg-white flex flex-col ${plan.highlighted ? "border-[#DC2626] ring-4 ring-[#DC2626]/5" : "border-gray-200"}`}
              >
                {plan.highlighted && (
                  <div className="bg-[#DC2626] text-white text-[11px] font-semibold text-center py-1.5 rounded-t-xl tracking-wide">
                    MOST POPULAR
                  </div>
                )}
                <div className="p-6 flex flex-col flex-1">
                  <div className="mb-5">
                    <div className="text-[13px] font-semibold text-gray-900 mb-2">{plan.name}</div>
                    <div className="text-[30px] font-semibold text-gray-900 tracking-tight">
                      {plan.priceLabel ?? `$${plan.price}`}
                      {!plan.priceLabel && <span className="text-[14px] font-normal text-gray-400 ml-1">/mo</span>}
                    </div>
                  </div>
                  <ul className="space-y-2.5 flex-1 mb-6">
                    {plan.features.map((f) => (
                      <li key={f} className="flex items-start gap-2 text-[13px] text-gray-600">
                        <Check className={`w-4 h-4 mt-0.5 shrink-0 ${plan.highlighted ? "text-[#DC2626]" : "text-gray-400"}`} />
                        {f}
                      </li>
                    ))}
                  </ul>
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
            ))}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-gray-100 py-10">
        <div className="max-w-6xl mx-auto px-6 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-5 h-5 bg-[#DC2626] rounded flex items-center justify-center">
              <TrendingUp className="w-3 h-3 text-white" strokeWidth={2.5} />
            </div>
            <span className="text-[13px] font-semibold text-gray-900">RedStone</span>
            <span className="text-[13px] text-gray-400 ml-1">© 2026</span>
          </div>
          <div className="flex items-center gap-6 text-[13px] text-gray-400">
            <a href="#" className="hover:text-gray-900 transition-colors">Privacy</a>
            <a href="#" className="hover:text-gray-900 transition-colors">Terms</a>
            <a href="#" className="hover:text-gray-900 transition-colors">Security</a>
            <a href="mailto:hello@redstone.io" className="hover:text-gray-900 transition-colors">Contact</a>
          </div>
        </div>
      </footer>
    </div>
  );
}
