'use client';

import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { BookOpen, ArrowRight, Sparkles, Zap, CheckCircle } from 'lucide-react';
import { cn } from '@/lib/utils';

interface PrepiumPromoProps {
  variant?: 'card' | 'banner' | 'sidebar' | 'empty-state';
  className?: string;
  placement?: string;
}

export function PrepiumPromo({ variant = 'card', className, placement }: PrepiumPromoProps) {
  const baseUrl = 'https://theprepium.vercel.app';

  const variants = {
    card: (
      <Card className={cn('border-primary/20 bg-primary/5 overflow-hidden', className)}>
        <CardContent className="p-6">
          <div className="flex items-start gap-4">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-primary/10 shrink-0">
              <BookOpen className="h-6 w-6 text-primary" />
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 mb-2">
                <span className="text-xs font-medium text-primary bg-primary/10 px-2 py-0.5 rounded-full">
                  Powered by Prepium
                </span>
                <Sparkles className="h-3 w-3 text-primary" />
              </div>
              <h3 className="font-semibold text-foreground mb-1">Need more practice?</h3>
              <p className="text-sm text-muted-foreground mb-4">
                Access thousands of practice questions, past exams, and study materials tailored to your courses.
              </p>
              <div className="flex flex-wrap gap-2 mb-4">
                <span className="inline-flex items-center gap-1 text-xs text-muted-foreground bg-muted px-2 py-1 rounded">
                  <CheckCircle className="h-3 w-3 text-green-500" />
                  Past Questions
                </span>
                <span className="inline-flex items-center gap-1 text-xs text-muted-foreground bg-muted px-2 py-1 rounded">
                  <CheckCircle className="h-3 w-3 text-green-500" />
                  Video Solutions
                </span>
                <span className="inline-flex items-center gap-1 text-xs text-muted-foreground bg-muted px-2 py-1 rounded">
                  <CheckCircle className="h-3 w-3 text-green-500" />
                  Practice Quizzes
                </span>
              </div>
              <Button size="sm" asChild variant="default" className="gap-1">
                <Link href={baseUrl} target="_blank" rel="noopener noreferrer">
                  Continue learning with Prepium
                  <ArrowRight className="h-3 w-3" />
                </Link>
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>
    ),
    banner: (
      <Card className={cn('bg-gradient-to-r from-primary to-primary/80 text-primary-foreground overflow-hidden', className)}>
        <CardContent className="p-6 md:p-8">
          <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="flex h-14 w-14 items-center justify-center rounded-xl bg-primary-foreground/20">
                <BookOpen className="h-7 w-7" />
              </div>
              <div>
                <h3 className="text-lg md:text-xl font-bold">Boost your grades with Prepium</h3>
                <p className="text-primary-foreground/80 text-sm md:text-base">
                  Practice with 10,000+ past questions, video solutions, and AI-powered study plans.
                </p>
              </div>
            </div>
            <Button size="lg" variant="secondary" asChild className="shrink-0">
              <Link href={baseUrl} target="_blank" rel="noopener noreferrer">
                Start Practicing Free
                <ArrowRight className="ml-2 h-4 w-4" />
              </Link>
            </Button>
          </div>
        </CardContent>
      </Card>
    ),
    sidebar: (
      <Card className={cn('border-primary/20 bg-primary/5', className)}>
        <CardContent className="p-4">
          <div className="flex items-start gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 shrink-0">
              <BookOpen className="h-5 w-5 text-primary" />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-xs font-medium text-primary mb-1">Powered by Prepium</p>
              <p className="text-sm text-muted-foreground mb-3">
                Practice past questions & ace your exams
              </p>
              <Button size="sm" asChild variant="outline" className="w-full gap-1">
                <Link href={baseUrl} target="_blank" rel="noopener noreferrer">
                  Practice Now
                  <ArrowRight className="h-3 w-3" />
                </Link>
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>
    ),
    'empty-state': (
      <Card className={cn('border-dashed border-2 border-primary/30 bg-primary/5 text-center', className)}>
        <CardContent className="py-12 px-6">
          <div className="flex flex-col items-center gap-4">
            <div className="flex h-16 w-16 items-center justify-center rounded-full bg-primary/10">
              <BookOpen className="h-8 w-8 text-primary" />
            </div>
            <div>
              <h3 className="font-semibold text-foreground mb-1">No resources yet?</h3>
              <p className="text-sm text-muted-foreground mb-4 max-w-xs">
                While your class rep adds materials, start practicing with Prepium&apos;s vast question bank.
              </p>
              <Button asChild variant="default" className="gap-1">
                <Link href={baseUrl} target="_blank" rel="noopener noreferrer">
                  Explore Prepium
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>
    ),
  };

  return variants[variant] || variants.card;
}

export function PrepiumBanner({ className }: { className?: string }) {
  return (
    <div className={cn('fixed bottom-4 right-4 z-50 md:bottom-6 md:right-6', className)}>
      <Card className="shadow-lg border-primary/20 bg-primary/5 max-w-sm animate-slide-in-right">
        <CardContent className="p-4">
          <div className="flex items-start gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 shrink-0">
              <Zap className="h-5 w-5 text-primary" />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-xs font-medium text-primary mb-1">Study Smarter</p>
              <p className="text-sm text-muted-foreground mb-3">
                Access past questions, solutions & more on Prepium
              </p>
              <Button size="sm" asChild variant="default" className="w-full gap-1">
                <a href="https://theprepium.vercel.app" target="_blank" rel="noopener noreferrer">
                  Try Free
                  <ArrowRight className="h-3 w-3" />
                </a>
              </Button>
            </div>
            <button className="text-muted-foreground hover:text-foreground">
              <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}