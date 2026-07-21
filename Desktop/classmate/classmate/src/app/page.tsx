'use client';

import Link from 'next/link';
import { motion, useScroll, useTransform } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import { ArrowRight, Users, BookOpen, CheckCircle, Shield, Zap, GraduationCap, Sparkles, Star } from 'lucide-react';
import { FadeIn, StaggerContainer, StaggerItem, staggerContainer, fadeUp } from '@/components/ui/motion';

function FloatingOrb({ className, size = 300, color = 'primary' }: { className?: string; size?: number; color?: string }) {
  return (
    <motion.div
      className={`absolute rounded-full pointer-events-none ${className}`}
      style={{
        width: size,
        height: size,
        background: `radial-gradient(circle, hsl(var(--${color}) / 0.12) 0%, transparent 70%)`,
      }}
      animate={{
        x: [0, 30, -20, 0],
        y: [0, -30, 20, 0],
        scale: [1, 1.05, 0.95, 1],
      }}
      transition={{
        duration: 12,
        repeat: Infinity,
        ease: 'easeInOut',
      }}
    />
  );
}

const navLinks = [
  { href: '#features', label: 'Features' },
  { href: '#pricing', label: 'Pricing' },
  { href: '/auth/login', label: 'Sign In' },
];

const features = [
  {
    icon: Users,
    title: 'Student Management',
    desc: 'Add, import, and manage students with profiles, matric numbers, and contact details. Bulk operations supported.',
  },
  {
    icon: BookOpen,
    title: 'Courses & Assignments',
    desc: 'Create courses, publish assignments with deadlines, accept submissions, and track everything in one place.',
  },
  {
    icon: CheckCircle,
    title: 'Grades & Analytics',
    desc: 'Import grades via Excel, auto-calculate statistics, publish results, and notify students instantly.',
  },
  {
    icon: Shield,
    title: 'Attendance Tracking',
    desc: 'Mark attendance manually, via QR codes, or PIN. Generate reports and export data effortlessly.',
  },
  {
    icon: Zap,
    title: 'Announcements & Chat',
    desc: 'Send rich announcements with scheduling, pinning, and real-time class group chat with file sharing.',
  },
  {
    icon: GraduationCap,
    title: 'Timetable & Resources',
    desc: 'Visual weekly timetables, Google Drive integration for lecture notes, past questions, and resources.',
  },
];

const steps = [
  {
    step: '01',
    title: 'Register Your Class',
    desc: 'Enter your school, department, level, and student count. We calculate your activation fee instantly.',
  },
  {
    step: '02',
    title: 'Secure Payment',
    desc: 'Pay via Paystack (Card, Transfer, USSD). Your workspace activates immediately after payment.',
  },
  {
    step: '03',
    title: 'Invite & Manage',
    desc: 'Add students, create courses, post announcements, and start managing your class professionally.',
  },
];

const plans = [
  {
    name: 'Starter',
    activation: '₦4,500',
    renewal: '₦3,500',
    students: '50 students',
    features: [
      'Up to 50 students',
      'All core features',
      '5GB Google Drive storage',
      'Email notifications',
      'Basic analytics',
    ],
  },
  {
    name: 'Professional',
    activation: '₦7,000',
    renewal: '₦5,000',
    students: '100 students',
    features: [
      'Up to 100 students',
      'All Starter features',
      '15GB Google Drive storage',
      'SMS + Email notifications',
      'Advanced analytics',
      'Priority support',
    ],
    popular: true,
  },
  {
    name: 'Enterprise',
    activation: 'Custom',
    renewal: 'Custom',
    students: 'Unlimited',
    features: [
      'Unlimited students',
      'All Professional features',
      'Unlimited storage',
      'Custom integrations',
      'Dedicated support',
      'SLA guarantee',
      'Custom branding',
    ],
  },
];

export default function HomePage() {
  const { scrollYProgress } = useScroll();
  const navBg = useTransform(scrollYProgress, [0, 0.05], ['rgba(255,255,255,0)', 'rgba(255,255,255,0.7)']);

  return (
    <div className="min-h-screen bg-background overflow-hidden">
      {/* Animated background mesh */}
      <div className="fixed inset-0 pointer-events-none">
        <div className="absolute inset-0 bg-dot-grid-sm opacity-50" />
        <FloatingOrb className="top-[-150px] right-[-100px]" size={400} />
        <FloatingOrb className="bottom-[-200px] left-[-150px]" size={500} color="secondary" />
        <FloatingOrb className="top-[40%] left-[20%]" size={250} color="accent" />
      </div>

      {/* Navigation */}
      <motion.nav
        style={{ backgroundColor: navBg, backdropFilter: 'blur(12px)' }}
        className="fixed top-0 left-0 right-0 z-50 border-b border-border/30"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex h-16 items-center justify-between">
            <motion.div
              className="flex items-center gap-2"
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.5 }}
            >
              <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-gradient-to-br from-primary to-primary/70 shadow-lg shadow-primary/20">
                <GraduationCap className="h-5 w-5 text-primary-foreground" />
              </div>
              <span className="text-xl font-bold text-foreground">Classmate</span>
            </motion.div>
            <motion.div
              className="hidden md:flex items-center gap-8"
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.1 }}
            >
              {navLinks.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  className="text-sm font-medium text-muted-foreground hover:text-foreground transition-all duration-300 relative after:absolute after:bottom-[-2px] after:left-0 after:w-0 after:h-[2px] after:bg-primary after:transition-all after:duration-300 hover:after:w-full"
                >
                  {link.label}
                </Link>
              ))}
              <Link href="/auth/register">
                <Button size="sm" className="rounded-xl shadow-lg shadow-primary/20 hover:shadow-xl hover:shadow-primary/30 transition-all duration-300">
                  Get Started
                </Button>
              </Link>
            </motion.div>
          </div>
        </div>
      </motion.nav>

      {/* Hero Section */}
      <section className="relative pt-32 pb-20 lg:pt-48 lg:pb-32">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-4xl mx-auto relative">
            <div className="hero-glow" />

            <motion.div
              className="inline-flex items-center gap-2 rounded-full bg-primary/5 border border-primary/10 px-4 py-1.5 text-sm font-medium text-primary mb-6 backdrop-blur-sm"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.2 }}
            >
              <Sparkles className="h-3.5 w-3.5" />
              <span>New: Multi-tenant workspaces with Paystack integration</span>
            </motion.div>

            <motion.h1
              className="text-4xl sm:text-5xl lg:text-7xl font-bold tracking-tight text-foreground mb-6 leading-[1.1]"
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.3 }}
            >
              Manage your class like a{' '}
              <span className="text-gradient-shimmer">pro</span>
            </motion.h1>

            <motion.p
              className="text-lg sm:text-xl text-muted-foreground mb-10 max-w-2xl mx-auto leading-relaxed"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.4 }}
            >
              The all-in-one platform for Class Representatives to manage students, assignments,
              grades, announcements, and communication — all in one beautiful workspace.
            </motion.p>

            <motion.div
              className="flex flex-col sm:flex-row items-center justify-center gap-4 mb-16"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.5 }}
            >
              <Link href="/auth/register">
                <Button size="lg" className="w-full sm:w-auto gap-2 rounded-xl shadow-lg shadow-primary/25 hover:shadow-xl hover:shadow-primary/30 transition-all duration-300 magnetic-hover">
                  <GraduationCap className="h-4 w-4" />
                  Start Free Workspace
                  <ArrowRight className="h-4 w-4" />
                </Button>
              </Link>
              <Link href="#features">
                <Button variant="outline" size="lg" className="w-full sm:w-auto rounded-xl border-border/50 hover:border-primary/30 hover:bg-primary/5 transition-all duration-300">
                  View Features
                </Button>
              </Link>
            </motion.div>

            <motion.div
              className="flex flex-wrap items-center justify-center gap-3 text-sm text-muted-foreground"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.5, delay: 0.6 }}
            >
              {['No credit card required', '14-day free trial', 'Cancel anytime'].map((text) => (
                <span
                  key={text}
                  className="flex items-center gap-1.5 bg-background/50 backdrop-blur-sm px-3 py-1.5 rounded-full border border-border/30"
                >
                  <CheckCircle className="h-4 w-4 text-emerald-500" />
                  {text}
                </span>
              ))}
            </motion.div>
          </div>
        </div>

        <div className="absolute bottom-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-primary/20 to-transparent" />
      </section>

      {/* Features */}
      <section id="features" className="relative py-20 lg:py-32">
        <div className="absolute inset-0 bg-gradient-to-b from-muted/10 via-muted/30 to-muted/10" />
        <div className="absolute inset-0 bg-dot-grid opacity-30" />

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <FadeIn className="text-center mb-16">
            <div className="inline-flex items-center gap-2 rounded-full bg-primary/5 border border-primary/10 px-4 py-1.5 text-sm font-medium text-primary mb-4 backdrop-blur-sm">
              <Star className="h-3.5 w-3.5" />
              <span>Platform features</span>
            </div>
            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-foreground mb-4">
              Everything you need to run your class
            </h2>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              From student management to grade publishing, Classmate handles it all so you can focus on leadership.
            </p>
          </FadeIn>

          <StaggerContainer className="grid md:grid-cols-2 lg:grid-cols-3 gap-5">
            {features.map((feature, index) => (
              <StaggerItem key={index}>
                <div className="card-premium rounded-2xl p-6 h-full">
                  <motion.div
                    className="flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-br from-primary/10 to-primary/5 border border-primary/10 mb-4"
                    whileHover={{ scale: 1.1, rotate: 5 }}
                    transition={{ type: 'spring', stiffness: 300 }}
                  >
                    <feature.icon className="h-6 w-6 text-primary" />
                  </motion.div>
                  <h3 className="text-lg font-semibold text-foreground mb-2">{feature.title}</h3>
                  <p className="text-muted-foreground text-sm leading-relaxed">{feature.desc}</p>
                </div>
              </StaggerItem>
            ))}
          </StaggerContainer>
        </div>

        <div className="absolute bottom-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-primary/15 to-transparent" />
      </section>

      {/* How it works */}
      <section className="relative py-20 lg:py-32">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <FadeIn className="text-center mb-16">
            <div className="inline-flex items-center gap-2 rounded-full bg-primary/5 border border-primary/10 px-4 py-1.5 text-sm font-medium text-primary mb-4 backdrop-blur-sm">
              <Sparkles className="h-3.5 w-3.5" />
              <span>Simple setup</span>
            </div>
            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-foreground mb-4">
              Get started in 3 steps
            </h2>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              Set up your class workspace in minutes, not hours.
            </p>
          </FadeIn>

          <div className="grid md:grid-cols-3 gap-8 relative">
            <div className="hidden md:block absolute top-12 left-[calc(16.67%+2rem)] right-[calc(16.67%+2rem)] h-px bg-gradient-to-r from-primary/20 via-primary/40 to-primary/20" />

            {steps.map((item, index) => (
              <FadeIn key={index} delay={index * 0.15} className="text-center p-6 rounded-2xl card-premium">
                <div className="relative inline-flex mb-6">
                  <motion.div
                    className="flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-primary to-primary/70 text-primary-foreground text-xl font-bold shadow-lg shadow-primary/20 relative z-10"
                    whileHover={{ scale: 1.1, rotate: [0, -5, 5, 0] }}
                    transition={{ duration: 0.3 }}
                  >
                    {item.step}
                  </motion.div>
                  <motion.div
                    className="absolute inset-0 rounded-2xl bg-primary/20 blur-xl"
                    animate={{ scale: [1, 1.2, 1], opacity: [0.3, 0.1, 0.3] }}
                    transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}
                  />
                </div>
                <h3 className="text-xl font-semibold text-foreground mb-2">{item.title}</h3>
                <p className="text-muted-foreground text-sm leading-relaxed">{item.desc}</p>
              </FadeIn>
            ))}
          </div>
        </div>

        <div className="absolute bottom-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-primary/15 to-transparent" />
      </section>

      {/* Pricing */}
      <section id="pricing" className="relative py-20 lg:py-32">
        <div className="absolute inset-0 bg-gradient-to-b from-muted/10 via-muted/30 to-muted/10" />
        <div className="absolute inset-0 bg-dot-grid opacity-30" />

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <FadeIn className="text-center mb-16">
            <div className="inline-flex items-center gap-2 rounded-full bg-primary/5 border border-primary/10 px-4 py-1.5 text-sm font-medium text-primary mb-4 backdrop-blur-sm">
              <Star className="h-3.5 w-3.5" />
              <span>Pricing</span>
            </div>
            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-foreground mb-4">
              Simple, transparent pricing
            </h2>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              Pay only for what you need. No hidden fees.
            </p>
          </FadeIn>

          <div className="grid md:grid-cols-3 gap-6 max-w-5xl mx-auto">
            {plans.map((plan, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: '-50px' }}
                transition={{ duration: 0.5, delay: index * 0.1 }}
                whileHover={{ y: -6 }}
                className={`relative rounded-2xl ${
                  plan.popular
                    ? 'bg-gradient-to-b from-primary/5 to-background border border-primary/30 shadow-xl shadow-primary/10'
                    : 'card-premium'
                }`}
              >
                {plan.popular && (
                  <div className="absolute -top-3 left-1/2 -translate-x-1/2 z-10">
                    <span className="bg-gradient-to-r from-primary to-primary/80 text-primary-foreground text-xs font-medium px-4 py-1.5 rounded-full shadow-lg shadow-primary/30">
                      Most Popular
                    </span>
                  </div>
                )}
                <div className="p-6">
                  <div className="text-center mb-6">
                    <h3 className="text-lg font-semibold text-foreground mb-3">{plan.name}</h3>
                    <div className="flex items-baseline justify-center gap-1">
                      <span className="text-4xl font-bold text-foreground">{plan.activation}</span>
                      <span className="text-sm text-muted-foreground">activation</span>
                    </div>
                    <p className="text-sm text-muted-foreground mt-1">
                      Renewal: <span className="font-medium text-foreground">{plan.renewal}</span> / year
                    </p>
                    <p className="text-sm text-primary font-medium mt-2">{plan.students}</p>
                  </div>

                  <Separator className="mb-6" />

                  <ul className="space-y-3 mb-8">
                    {plan.features.map((feature, i) => (
                      <motion.li
                        key={i}
                        className="flex items-start gap-2 text-sm text-muted-foreground"
                        initial={{ opacity: 0, x: -10 }}
                        whileInView={{ opacity: 1, x: 0 }}
                        viewport={{ once: true }}
                        transition={{ delay: i * 0.05 + index * 0.1 }}
                      >
                        <CheckCircle className="h-5 w-5 text-emerald-500 shrink-0 mt-0.5" />
                        <span>{feature}</span>
                      </motion.li>
                    ))}
                  </ul>

                  <Button
                    className={`w-full rounded-xl transition-all duration-300 ${
                      plan.popular ? 'shadow-lg shadow-primary/25 hover:shadow-xl hover:shadow-primary/30' : ''
                    }`}
                    variant={plan.popular ? 'default' : 'outline'}
                    size="lg"
                    asChild
                  >
                    <Link href="/auth/register">
                      {plan.name === 'Enterprise' ? 'Contact Sales' : 'Get Started'}
                    </Link>
                  </Button>
                </div>
              </motion.div>
            ))}
          </div>
        </div>

        <div className="absolute bottom-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-primary/15 to-transparent" />
      </section>

      {/* CTA */}
      <section className="relative py-20 lg:py-32">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-primary via-primary/90 to-primary/70 shadow-2xl shadow-primary/20"
            initial={{ opacity: 0, scale: 0.95 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
          >
            <div className="absolute top-[-100px] right-[-100px] w-[300px] h-[300px] rounded-full bg-white/5 blur-3xl" />
            <div className="absolute bottom-[-100px] left-[-100px] w-[250px] h-[250px] rounded-full bg-white/5 blur-3xl" />

            <div className="relative px-6 py-16 sm:px-16 sm:py-20 text-center">
              <motion.h2
                className="text-3xl sm:text-4xl lg:text-5xl font-bold text-primary-foreground mb-4"
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: 0.1 }}
              >
                Ready to transform your class management?
              </motion.h2>
              <motion.p
                className="text-primary-foreground/70 mb-8 max-w-2xl mx-auto text-lg"
                initial={{ opacity: 0, y: 10 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: 0.2 }}
              >
                Join thousands of Class Representatives who trust Classmate to run their classes efficiently.
              </motion.p>
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: 0.3 }}
                whileHover={{ scale: 1.02 }}
              >
                <Link href="/auth/register">
                  <Button size="lg" variant="secondary" className="gap-2 rounded-xl shadow-xl shadow-black/10 hover:shadow-2xl hover:shadow-black/20 transition-all duration-300">
                    Create Your Workspace
                    <ArrowRight className="h-4 w-4" />
                  </Button>
                </Link>
              </motion.div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Footer */}
      <footer className="relative border-t border-border/30 bg-muted/10 py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid md:grid-cols-4 gap-8 mb-8">
            <FadeIn>
              <div className="flex items-center gap-2 mb-4">
                <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-gradient-to-br from-primary to-primary/70 shadow-lg shadow-primary/20">
                  <GraduationCap className="h-5 w-5 text-primary-foreground" />
                </div>
                <span className="text-xl font-bold text-foreground">Classmate</span>
              </div>
              <p className="text-muted-foreground text-sm leading-relaxed">
                The modern class management platform for Class Representatives.
              </p>
            </FadeIn>
            {[
              { title: 'Product', links: ['Features', 'Pricing', 'Integrations', 'API Docs'] },
              { title: 'Company', links: ['About', 'Blog', 'Careers', 'Contact'] },
              { title: 'Legal', links: ['Privacy', 'Terms', 'Security', 'Cookies'] },
            ].map((col, i) => (
              <FadeIn key={i} delay={i * 0.05}>
                <h4 className="font-semibold text-foreground mb-4">{col.title}</h4>
                <ul className="space-y-2 text-sm text-muted-foreground">
                  {col.links.map((link) => (
                    <li key={link}>
                      <Link href="#" className="hover:text-foreground transition-colors duration-200">{link}</Link>
                    </li>
                  ))}
                </ul>
              </FadeIn>
            ))}
          </div>
          <Separator className="mb-8" />
          <div className="flex flex-col md:flex-row items-center justify-between gap-4 text-sm text-muted-foreground">
            <p>&copy; {new Date().getFullYear()} Classmate. All rights reserved.</p>
            <div className="flex items-center gap-6">
              {['Twitter', 'GitHub', 'LinkedIn'].map((s) => (
                <a key={s} href="#" className="hover:text-foreground transition-colors duration-200">{s}</a>
              ))}
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
