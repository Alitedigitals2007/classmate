'use client';

import { useState } from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { GraduationCap, Mail, Loader2, ArrowLeft, CheckCircle2, Sparkles } from 'lucide-react';
import { toast } from 'sonner';

export default function ForgotPasswordPage() {
  const [isLoading, setIsLoading] = useState(false);
  const [email, setEmail] = useState('');
  const [sent, setSent] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) {
      toast.error('Please enter your email');
      return;
    }
    setIsLoading(true);
    await new Promise(r => setTimeout(r, 1500));
    setSent(true);
    setIsLoading(false);
  };

  return (
    <div className="relative min-h-screen overflow-hidden bg-gradient-to-br from-primary/5 via-background to-primary/10">
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <motion.div
          className="absolute -top-40 -right-40 h-80 w-80 rounded-full bg-primary/10 blur-3xl"
          animate={{ x: [0, 30, 0], y: [0, -30, 0] }}
          transition={{ duration: 8, repeat: Infinity, ease: 'easeInOut' }}
        />
        <motion.div
          className="absolute -bottom-40 -left-40 h-80 w-80 rounded-full bg-primary/5 blur-3xl"
          animate={{ x: [0, -20, 0], y: [0, 20, 0] }}
          transition={{ duration: 10, repeat: Infinity, ease: 'easeInOut' }}
        />
      </div>

      <div className="relative min-h-screen px-4 py-12 flex items-center justify-center">
        <div className="w-full max-w-md">
          <motion.div
            className="text-center mb-8"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
          >
            <motion.div
              className="flex justify-center mb-6"
              whileHover={{ scale: 1.05 }}
              transition={{ type: 'spring', stiffness: 300 }}
            >
              <Link href="/" className="flex items-center gap-2">
                <div className="relative">
                  <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-br from-primary to-primary/70 shadow-lg shadow-primary/20">
                    <GraduationCap className="h-7 w-7 text-primary-foreground" />
                  </div>
                  <motion.div
                    className="absolute -top-1 -right-1"
                    initial={{ opacity: 0, scale: 0 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: 0.6, type: 'spring', stiffness: 300 }}
                  >
                    <Sparkles className="h-4 w-4 text-primary" />
                  </motion.div>
                </div>
                <span className="text-3xl font-bold text-foreground">Classmate</span>
              </Link>
            </motion.div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.2 }}
          >
            <Card className="border-border/50 shadow-xl shadow-black/5 backdrop-blur-sm">
              <CardHeader>
                <CardTitle>{sent ? 'Check your email' : 'Forgot password?'}</CardTitle>
                <CardDescription>
                  {sent
                    ? `We sent a password reset link to ${email}`
                    : 'Enter your email and we\'ll send you a reset link'}
                </CardDescription>
              </CardHeader>
              <CardContent>
                {sent ? (
                  <motion.div
                    className="space-y-4 text-center"
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ duration: 0.3 }}
                  >
                    <div className="flex justify-center">
                      <CheckCircle2 className="h-12 w-12 text-green-500" />
                    </div>
                    <p className="text-sm text-muted-foreground">
                      Didn&apos;t receive the email? Check your spam folder or{' '}
                      <button onClick={() => setSent(false)} className="text-primary hover:underline">try again</button>
                    </p>
                    <motion.div whileHover={{ scale: 1.02 }}>
                      <Button asChild variant="outline" className="w-full rounded-xl">
                        <Link href="/auth/login">Back to Login</Link>
                      </Button>
                    </motion.div>
                  </motion.div>
                ) : (
                  <form onSubmit={handleSubmit} className="space-y-5">
                    <div className="space-y-2">
                      <Label htmlFor="email">Email</Label>
                      <div className="relative group">
                        <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground group-focus-within:text-primary transition-colors" />
                        <Input
                          id="email" type="email" placeholder="you@university.edu"
                          className="pl-10 h-12 rounded-xl border-muted-foreground/20 bg-background/50 focus:bg-background transition-all"
                          value={email} onChange={e => setEmail(e.target.value)} disabled={isLoading}
                        />
                      </div>
                    </div>
                    <Button type="submit" className="w-full h-12 rounded-xl text-base shadow-lg shadow-primary/25" size="lg" disabled={isLoading || !email}>
                      {isLoading ? <Loader2 className="h-4 w-4 mr-2 animate-spin" /> : null}
                      Send Reset Link
                    </Button>
                    <div className="text-center">
                      <Link href="/auth/login" className="text-sm text-primary hover:underline inline-flex items-center gap-1">
                        <ArrowLeft className="h-3 w-3" /> Back to login
                      </Link>
                    </div>
                  </form>
                )}
              </CardContent>
            </Card>
          </motion.div>
        </div>
      </div>
    </div>
  );
}
