import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { motion } from 'framer-motion';
import { LucideCheckCircle, LucideShieldCheck, LucideZap, LucideUsers } from 'lucide-react';
import { Navbar } from '@/components/shared/Navbar';
import { Link } from 'react-router-dom';
import heroImg from '@/assets/images/hero.svg';
import { Footer } from '@/components/shared/Footer';

export const LandingPage = () => {
  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      
      {/* Hero Section */}
      <section className="relative overflow-hidden py-20 lg:py-32">
        <div className="container mx-auto px-4">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <motion.div 
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.5 }}
            >
              <h1 className="text-4xl lg:text-6xl font-extrabold tracking-tight mb-6">
                The Next Generation of <span className="text-primary">CBT Examination</span>
              </h1>
              <p className="text-xl text-muted-foreground mb-8 max-w-lg">
                Secure, scalable, and distraction-free examination platform. Designed for excellence, built for students.
              </p>
              <div className="flex flex-wrap gap-4">
                <Button size="lg" className="h-12 px-8 text-lg" asChild>
                  <Link to="/signup">Start Free Trial</Link>
                </Button>
                <Button variant="outline" size="lg" className="h-12 px-8 text-lg">
                  <Link to="/contact">Contact Us</Link>
                </Button>
              </div>
              
              <div className="mt-12 flex items-center gap-6">
                <div className="flex -space-x-3">
                  {[1, 2, 3, 4].map((i) => (
                    <div key={i} className="h-10 w-10 rounded-full border-2 border-background bg-muted overflow-hidden">
                      <img src={`https://i.pravatar.cc/40?u=${i}`} alt="user" />
                    </div>
                  ))}
                </div>
                <p className="text-sm text-muted-foreground">
                  Joined by <span className="font-bold text-foreground">10k+</span> students across Nigeria
                </p>
              </div>
            </motion.div>

            <motion.div 
              className="relative"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.6, delay: 0.2 }}
            >
              <div className="relative rounded-2xl border bg-card p-4 shadow-2xl">
                <img src={heroImg} alt="Hero" className="w-full h-auto rounded-lg" />
                
                {/* Floating Cards */}
                <Card className="absolute -top-6 -right-6 p-4 shadow-xl border-primary/20 bg-background/95 backdrop-blur hidden md:block">
                  <div className="flex items-center gap-3">
                    <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center text-primary">
                      <LucideZap className="h-5 w-5" />
                    </div>
                    <div>
                      <p className="text-sm font-bold">Real-time Sync</p>
                      <p className="text-xs text-muted-foreground">Auto-save every 5s</p>
                    </div>
                  </div>
                </Card>

                <Card className="absolute -bottom-6 -left-6 p-4 shadow-xl border-green-500/20 bg-background/95 backdrop-blur hidden md:block">
                  <div className="flex items-center gap-3">
                    <div className="h-10 w-10 rounded-full bg-green-900/10 flex items-center justify-center text-green-900">
                      <LucideShieldCheck className="h-5 w-5" />
                    </div>
                    <div>
                      <p className="text-sm font-bold">Anti-Cheat</p>
                      <p className="text-xs text-muted-foreground">Proctored session</p>
                    </div>
                  </div>
                </Card>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 bg-muted/30">
        <div className="container mx-auto px-4">
          <div className="text-center max-w-2xl mx-auto mb-16">
            <h2 className="text-3xl font-bold mb-4">Why you should choose CBT Master?</h2>
            <p className="text-muted-foreground">We provide everything you need to practice exams with specially curated mock and practice gotten from past jamb examinations at scale.</p>
          </div>

          <div className="grid md:grid-cols-3 gap-8 text-center">
            {[
              { title: 'Lightning Fast', desc: 'Optimized for slow networks, ensuring no delays during critical exams.', icon: LucideZap },
              { title: 'Secure Proctoring', desc: 'Automatic detection of tab switching, external displays, and unauthorized apps.', icon: LucideShieldCheck },
              { title: 'Rich Analytics', desc: 'Detailed breakdown of student performance with strength/weakness mapping.', icon: LucideCheckCircle },
            ].map((feature, i) => (
              <Card key={i} className="items-center justify-center p-6 hover:shadow-lg transition-shadow border-none bg-background">
                <div className="h-12 w-12 rounded-lg bg-primary/10 flex items-center justify-center text-primary mb-4">
                  <feature.icon className="h-6 w-6" />
                </div>
                <h3 className="text-xl font-bold mb-2">{feature.title}</h3>
                <p className="text-muted-foreground">{feature.desc}</p>
              </Card>
            ))}
          </div>
        </div>
      </section>
      
      {/* Testimonial Section */}
      <section className="py-20">
        <div className="container mx-auto px-4">
          <Card className="p-12 bg-white text-black relative overflow-hidden dark:bg-black dark:text-white">
             <div className="relative z-10 flex flex-col md:flex-row items-center gap-12">
               <div className="max-w-xl">
                 <LucideUsers className="h-12 w-12 mb-6 opacity-50" />
                 <h2 className="text-3xl font-bold mb-6">"When I used this platform, it helped me understand how jamb conduct their exams. I was more than prepared by the time I got to the exam hall."</h2>
                 <p className="text-lg opacity-80">- Adebayo Johnson, New 100 Level student
                  <br /> University of Lagos
                 </p>
               </div>
               <div className="grid grid-cols-2 gap-4 flex-shrink-0">
                  <div className="p-4 bg-white/10 rounded-lg backdrop-blur">
                    <p className="text-2xl font-bold">99.9%</p>
                    <p className="text-sm opacity-70">Uptime</p>
                  </div>
                  <div className="p-4 bg-white/10 rounded-lg backdrop-blur">
                    <p className="text-2xl font-bold">5k+</p>
                    <p className="text-sm opacity-70">Questions Available</p>
                  </div>
               </div>
             </div>
             {/* Decorative circle */}
             <div className="absolute -right-20 -bottom-20 h-64 w-64 rounded-full bg-gray-300 dark:bg-gray-700" />
          </Card>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 bg-background border-t">
        <div className="container mx-auto px-4 text-center">
          <h2 className="text-4xl font-bold mb-6">Ready to practice better?</h2>
          <p className="text-muted-foreground mb-8 text-lg max-w-xl mx-auto">
            Join hundreds of aspirants and students using CBT Master for their pre-examination trainings.
          </p>
          <Button size="lg" className="h-14 px-12 text-xl shadow-lg" asChild>
             <Link to="/signup">Get Started Now</Link>
          </Button>
        </div>
      </section>

      <Footer />
    </div>
  );
};
