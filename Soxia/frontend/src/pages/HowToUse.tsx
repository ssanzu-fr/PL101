import Navbar from "@/components/Navbar";

const STEPS = [
  {
    id: 1,
    title: "First step",
    body: "Start by creating an account or logging in. Once you're in, you can explore the Browse section to discover businesses near you. Use the search bar on the home page to quickly find a specific company, category, or service you're looking for.",
  },
  {
    id: 2,
    title: "Second step",
    body: "To register your own business, head to the Business tab. Fill in your company name, contact details, email, and a short description. Upload a cover image and your business address, then add relevant tags so customers can find you easily. Hit Deploy when you're ready to go live.",
  },
  {
    id: 3,
    title: "Third step",
    body: "Once deployed, your business will appear in the Browse listing for other users to discover. You can manage your listing anytime from your profile page — update your bio, review your deployed businesses, or make edits to keep your information up to date.",
  },
];

// Step number accent colors cycling through blue → cyan
const STEP_COLORS = [
  { glow: "rgba(37,99,235,0.5)", border: "rgba(37,99,235,0.6)" },
  { glow: "rgba(6,182,212,0.4)", border: "rgba(6,182,212,0.6)" },
  { glow: "rgba(37,99,235,0.35)", border: "rgba(37,99,235,0.5)" },
];

export default function HowToUse() {
  return (
    <div
      className="min-h-screen flex flex-col"
      style={{ background: "#020817" }}
    >
      <Navbar />
      <main className="flex-1 max-w-3xl mx-auto w-full px-4 py-12">
        {/* Header */}
        <div className="mb-10">
          <h1
            className="text-3xl font-bold text-white mb-1"
            data-testid="text-how-to-title"
          >
            How to use{" "}
            <span
              style={{
                background: "linear-gradient(135deg, #2563eb, #06b6d4)",
                WebkitBackgroundClip: "text",
                WebkitTextFillColor: "transparent",
              }}
            >
              SOXIA?
            </span>
          </h1>
          <p className="text-sm text-blue-400">
            Follow these steps to get started
          </p>
        </div>

        {/* Steps */}
        <div className="space-y-4">
          {STEPS.map((step, i) => {
            const accent = STEP_COLORS[i];
            return (
              <div
                key={step.id}
                data-testid={`card-step-${step.id}`}
                className="rounded-2xl p-6 transition-all hover:scale-[1.01]"
                style={{
                  background: "rgba(37,99,235,0.07)",
                  border: "1px solid rgba(37,99,235,0.22)",
                  backdropFilter: "blur(12px)",
                  boxShadow: `0 0 24px ${accent.glow.replace("0.5", "0.06")}`,
                }}
              >
                <div className="flex items-start gap-4">
                  {/* Step number badge */}
                  <div
                    className="shrink-0 w-9 h-9 rounded-full flex items-center justify-center text-sm font-bold text-white"
                    style={{
                      background: `linear-gradient(135deg, rgba(37,99,235,0.3), rgba(6,182,212,0.2))`,
                      border: `1px solid ${accent.border}`,
                      boxShadow: `0 0 12px ${accent.glow}`,
                    }}
                  >
                    {step.id}
                  </div>

                  <div className="flex-1 min-w-0">
                    <h2
                      className="text-base font-semibold text-white mb-2"
                      data-testid={`text-step-title-${step.id}`}
                    >
                      {step.title}
                    </h2>
                    <p
                      className="text-sm text-blue-200 leading-relaxed"
                      data-testid={`text-step-body-${step.id}`}
                    >
                      {step.body}
                    </p>
                  </div>
                </div>

                {/* Connector line between steps (not on last) */}
                {i < STEPS.length - 1 && (
                  <div
                    className="mt-5 ml-4 h-px"
                    style={{
                      background:
                        "linear-gradient(90deg, rgba(37,99,235,0.4), transparent)",
                    }}
                  />
                )}
              </div>
            );
          })}
        </div>
      </main>
    </div>
  );
}
