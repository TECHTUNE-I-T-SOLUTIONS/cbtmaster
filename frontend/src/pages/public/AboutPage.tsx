import { Navbar } from "@/components/shared/Navbar";
import { motion } from "framer-motion";
import { Card, CardContent } from "@/components/ui/card";
import { LucideTarget, LucideLightbulb, LucideShield } from "lucide-react";
import { Footer } from "@/components/shared/Footer";

export const AboutPage = () => {
  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      
      {/* Hero */}
      <section className="py-20 bg-primary/5">
        <div className="container mx-auto px-4 text-center">
          <motion.h1 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-4xl md:text-5xl font-bold mb-6"
          >
            Empowering Excellence Through <span className="text-primary">Digital Assessment</span>
          </motion.h1>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
            CBT Master is on a mission to modernize the examination experience for millions of students across Africa.
          </p>
        </div>
      </section>

      {/* Mission */}
      <section className="py-20">
        <div className="container mx-auto px-4">
          <div className="grid md:grid-cols-3 gap-8">
            {[
              { title: "Our Mission", desc: "To provide a seamless, secure, and accessible platform for academic assessments.", icon: LucideTarget },
              { title: "Our Vision", desc: "To become the standard for computer-based testing in educational institutions globally.", icon: LucideLightbulb },
              { title: "Our Values", desc: "Integrity, innovation, and student-centric design in every line of code.", icon: LucideShield },
            ].map((item, i) => (
              <Card key={i} className="border-none shadow-sm bg-muted/20">
                <CardContent className="p-8 text-center">
                  <div className="h-16 w-16 rounded-2xl bg-primary/10 flex items-center justify-center text-primary mx-auto mb-6">
                    <item.icon className="h-8 w-8" />
                  </div>
                  <h3 className="text-xl font-bold mb-4">{item.title}</h3>
                  <p className="text-muted-foreground">{item.desc}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Story */}
      <section className="py-20 bg-muted/10">
        <div className="container mx-auto px-4">
          <div className="max-w-4xl mx-auto">
            <h2 className="text-3xl font-bold mb-8">Our Journey</h2>
            <div className="space-y-6 text-lg text-muted-foreground leading-relaxed">
              <p>
                Founded in 2026, CBT Master emerged from a simple observation: the transition from paper to digital testing shouldn't be a hurdle for students. We saw the challenges faced during major national exams; network issues, confusing interfaces, and security concerns.
              </p>
              <p>
                Our team of engineers and educators set out to build a platform that feels like 2026. High-density interfaces, real-time synchronization, and intelligent proctoring are no longer "premium" features, they are essentials.
              </p>
              <p>
                Today, we support thousands of mock attempts daily, helping students gain the confidence they need to excel in their high-stakes examinations.
              </p>
            </div>
          </div>
        </div>
      </section>
      <Footer />
    </div>
  );
};
