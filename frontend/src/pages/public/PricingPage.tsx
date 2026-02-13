import { Navbar } from "@/components/shared/Navbar";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { LucideCheck, LucideZap, LucideShieldCheck, LucideBuilding } from "lucide-react";
import { motion } from "framer-motion";
import { Footer } from "@/components/shared/Footer";


export const PricingPage = () => {
  const plans = [
    {
      name: "Starter",
      price: "Free",
      desc: "Perfect for individual practice",
      features: ["5 Practice Exams / Month", "Basic Analytics", "Community Support", "Mobile Access"],
      icon: LucideZap,
      cta: "Get Started",
      popular: false
    },
    {
      name: "Student Pro",
      price: "₦2,500",
      period: "/month",
      desc: "Everything you need for JAMB/WAEC",
      features: ["Unlimited Practice Exams", "Detailed Topic Analytics", "24/7 Priority Support", "Past Questions PDF Export", "Mock Exam Simulation"],
      icon: LucideShieldCheck,
      cta: "Upgrade to Pro",
      popular: true
    },
    {
      name: "Institution",
      price: "Custom",
      desc: "For schools and coaching centers",
      features: ["Bulk Student Management", "Custom Exam Creation", "White-label Portal", "Bulk CSV/PDF Export", "Proctored Exam Modes"],
      icon: LucideBuilding,
      cta: "Contact Sales",
      popular: false
    }
  ];

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <section className="py-20">
        <div className="container mx-auto px-4 text-center">
          <h1 className="text-4xl font-extrabold tracking-tight mb-4">Simple, Transparent Pricing</h1>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto mb-16">
            Choose the plan that fits your educational goals. No hidden fees.
          </p>

          <div className="grid lg:grid-cols-3 gap-8 max-w-6xl mx-auto">
            {plans.map((plan, i) => (
              <motion.div
                key={plan.name}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.1 }}
              >
                <Card className={`relative flex flex-col h-full border-2 ${plan.popular ? 'border-primary shadow-xl scale-105 z-10' : 'border-border'}`}>
                  {plan.popular && (
                    <div className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-1/2 bg-primary text-primary-foreground text-xs font-bold px-3 py-1 rounded-full uppercase tracking-widest">
                      Most Popular
                    </div>
                  )}
                  <CardHeader className="text-left">
                    <div className={`h-12 w-12 rounded-xl bg-muted flex items-center justify-center text-primary mb-4`}>
                      <plan.icon className="h-6 w-6" />
                    </div>
                    <CardTitle className="text-2xl">{plan.name}</CardTitle>
                    <CardDescription>{plan.desc}</CardDescription>
                  </CardHeader>
                  <CardContent className="text-left flex-1">
                    <div className="flex items-baseline gap-1 mb-8">
                      <span className="text-4xl font-bold">{plan.price}</span>
                      {plan.period && <span className="text-muted-foreground font-medium">{plan.period}</span>}
                    </div>
                    <ul className="space-y-4">
                      {plan.features.map(feature => (
                        <li key={feature} className="flex items-center gap-3 text-sm">
                          <LucideCheck className="h-4 w-4 text-green-500 shrink-0" />
                          <span>{feature}</span>
                        </li>
                      ))}
                    </ul>
                  </CardContent>
                  <CardFooter>
                    <Button variant={plan.popular ? 'default' : 'outline'} className="w-full h-12 text-lg">
                      {plan.cta}
                    </Button>
                  </CardFooter>
                </Card>
              </motion.div>
            ))}
          </div>
        </div>
      </section>
      <Footer />
    </div>
  );
};
