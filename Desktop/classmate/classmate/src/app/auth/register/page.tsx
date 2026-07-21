'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Separator } from '@/components/ui/separator';
import { GraduationCap, Loader2, Mail, Lock, User, Phone, Building, BookOpen, Users, AlertCircle, CheckCircle2, CircleDollarSign, Sparkles } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { calculateActivationFee, formatCurrency } from '@/lib/utils';
import { toast } from 'sonner';

const registerSchema = z.object({
  // Personal Info
  fullName: z.string().min(2, 'Full name is required'),
  email: z.string().email('Invalid email address'),
  phone: z.string().min(11, 'Valid phone number required'),
  password: z.string().min(8, 'Password must be at least 8 characters'),
  confirmPassword: z.string(),
  // School Info
  school: z.string().min(2, 'School name is required'),
  faculty: z.string().min(2, 'Faculty is required'),
  department: z.string().min(2, 'Department is required'),
  level: z.string().min(1, 'Level is required'),
  className: z.string().min(2, 'Class name is required'),
  academicSession: z.string().min(5, 'Academic session is required (e.g., 2024/2025)'),
  semester: z.string().min(1, 'Semester is required'),
  studentLimit: z.coerce.number().min(10, 'Minimum 10 students').max(500, 'Maximum 500 students'),
  terms: z.boolean().refine(val => val === true, 'You must accept the terms'),
}).refine(data => data.password === data.confirmPassword, {
  message: 'Passwords do not match',
  path: ['confirmPassword'],
});

type RegisterForm = z.infer<typeof registerSchema>;

const LEVELS = ['100', '200', '300', '400', '500', '600'];
const SEMESTERS = ['First Semester', 'Second Semester', 'Third Semester'];
const CURRENT_YEAR = new Date().getFullYear();
const SESSIONS = [
  `${CURRENT_YEAR - 1}/${CURRENT_YEAR}`,
  `${CURRENT_YEAR}/${CURRENT_YEAR + 1}`,
  `${CURRENT_YEAR + 1}/${CURRENT_YEAR + 2}`,
];

export default function RegisterPage() {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [currentStep, setCurrentStep] = useState(1);
  const [activationFee, setActivationFee] = useState(0);

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    trigger,
    formState: { errors },
  } = useForm<RegisterForm>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      studentLimit: 50,
      level: '100',
      semester: 'First Semester',
      academicSession: SESSIONS[1],
      terms: false,
    },
  });

  const studentLimit = watch('studentLimit', 50);

  // Calculate activation fee when student limit changes
  const handleStudentLimitChange = (value: string) => {
    const limit = parseInt(value) || 50;
    setValue('studentLimit', limit, { shouldValidate: true });
    setActivationFee(calculateActivationFee(limit));
  };

  const nextStep = () => {
    if (currentStep === 1) {
      // Validate step 1 fields
      const step1Fields = ['fullName', 'email', 'phone', 'password', 'confirmPassword'];
      let hasError = false;
      step1Fields.forEach(field => {
        trigger(field as any);
      });
      // Check errors manually
      const step1Errors = Object.keys(errors).some(key => step1Fields.includes(key));
      if (!step1Errors) setCurrentStep(2);
    } else if (currentStep === 2) {
      const step2Fields = ['school', 'faculty', 'department', 'level', 'className', 'academicSession', 'semester', 'studentLimit'];
      const step2Errors = Object.keys(errors).some(key => step2Fields.includes(key));
      if (!step2Errors) setCurrentStep(3);
    }
  };

  const prevStep = () => {
    if (currentStep > 1) setCurrentStep(currentStep - 1);
  };

  const onSubmit = async (data: RegisterForm) => {
    setIsLoading(true);
    try {
      const response = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });

      const result = await response.json();

      if (!response.ok) {
        toast.error(result.error || 'Registration failed');
        return;
      }

      // Redirect to Paystack payment page
      if (result.paymentUrl) {
        window.location.href = result.paymentUrl;
      } else {
        toast.success('Registration successful! Redirecting to payment...');
        router.push('/auth/payment?reference=' + result.reference);
      }
    } catch {
      toast.error('Something went wrong. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const steps = [
    { number: 1, title: 'Personal Info', icon: User },
    { number: 2, title: 'School Details', icon: Building },
    { number: 3, title: 'Review & Pay', icon: CircleDollarSign },
  ];

  return (
    <div className="relative min-h-screen bg-gradient-to-br from-primary/5 via-background to-primary/10 px-4 py-8">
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

      <div className="relative max-w-4xl mx-auto">
        {/* Header */}
        <motion.div
          className="mb-8"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          <motion.div whileHover={{ scale: 1.02 }} className="inline-flex">
            <Link href="/" className="flex items-center gap-2 mb-6">
              <div className="relative">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-primary to-primary/70 shadow-lg shadow-primary/20">
                  <GraduationCap className="h-6 w-6 text-primary-foreground" />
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
              <span className="text-2xl font-bold text-foreground">Classmate</span>
            </Link>
          </motion.div>
          
          {/* Progress Steps */}
          <div className="flex items-center justify-center gap-4 mb-8">
            {steps.map((step, index) => (
              <motion.div
                key={step.number}
                className="flex items-center"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 + 0.2 }}
              >
                <motion.div
                  className={`flex h-10 w-10 items-center justify-center rounded-full text-sm font-semibold ${
                    currentStep > step.number
                      ? 'bg-green-500 text-white'
                      : currentStep === step.number
                      ? 'bg-primary text-primary-foreground'
                      : 'bg-muted text-muted-foreground'
                  }`}
                  animate={currentStep === step.number ? { scale: [1, 1.1, 1] } : {}}
                  transition={{ duration: 1, repeat: Infinity, repeatDelay: 2 }}
                >
                  {currentStep > step.number ? <CheckCircle2 className="h-5 w-5" /> : step.number}
                </motion.div>
                {index < steps.length - 1 && (
                  <div
                    className={`hidden md:block h-1 w-24 mx-2 transition-colors ${
                      currentStep > step.number + 1 ? 'bg-green-500' : 'bg-muted'
                    }`}
                  />
                )}
              </motion.div>
            ))}
          </div>
          
          <div className="text-center mb-8">
            <h1 className="text-3xl font-bold text-foreground">Create Your Class Workspace</h1>
            <p className="text-muted-foreground mt-2">
              Step {currentStep} of 3: {steps[currentStep - 1].title}
            </p>
          </div>
        </motion.div>

        <AnimatePresence mode="wait">
          <motion.form
            key={currentStep}
            onSubmit={handleSubmit(onSubmit)}
            className="space-y-6"
            initial={{ opacity: 0, x: 50 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -50 }}
            transition={{ duration: 0.3, ease: 'easeInOut' }}
          >
          {/* Step 1: Personal Info */}
          {currentStep === 1 && (
            <Card className="border-border/50 shadow-xl shadow-black/5">
              <motion.div
                className="flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-br from-primary/10 to-primary/5 border border-primary/10 ml-6 mt-6"
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ type: 'spring', stiffness: 300 }}
              >
                <User className="h-6 w-6 text-primary" />
              </motion.div>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  Personal Information
                </CardTitle>
                <CardDescription>Your account details for login and notifications</CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="grid sm:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="fullName">Full Name</Label>
                    <Input
                      id="fullName"
                      placeholder="John Doe"
                      {...register('fullName')}
                      disabled={isLoading}
                    />
                    {errors.fullName && <p className="text-sm text-destructive">{errors.fullName.message}</p>}
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="email">Email Address</Label>
                    <div className="relative">
                      <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                      <Input
                        id="email"
                        type="email"
                        placeholder="john@university.edu"
                        className="pl-10"
                        {...register('email')}
                        disabled={isLoading}
                      />
                    </div>
                    {errors.email && <p className="text-sm text-destructive">{errors.email.message}</p>}
                  </div>
                </div>

                <div className="grid sm:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="phone">Phone Number</Label>
                    <div className="relative">
                      <Phone className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                      <Input
                        id="phone"
                        placeholder="08012345678"
                        className="pl-10"
                        {...register('phone')}
                        disabled={isLoading}
                      />
                    </div>
                    {errors.phone && <p className="text-sm text-destructive">{errors.phone.message}</p>}
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="password">Password</Label>
                    <div className="relative">
                      <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                      <Input
                        id="password"
                        type={showPassword ? 'text' : 'password'}
                        placeholder="••••••••"
                        className="pl-10 pr-10"
                        {...register('password')}
                        disabled={isLoading}
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                      >
                        {showPassword ? <span className="text-xs">Hide</span> : <span className="text-xs">Show</span>}
                      </button>
                    </div>
                    {errors.password && <p className="text-sm text-destructive">{errors.password.message}</p>}
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="confirmPassword">Confirm Password</Label>
                  <Input
                    id="confirmPassword"
                    type={showPassword ? 'text' : 'password'}
                    placeholder="••••••••"
                    {...register('confirmPassword')}
                    disabled={isLoading}
                  />
                  {errors.confirmPassword && <p className="text-sm text-destructive">{errors.confirmPassword.message}</p>}
                </div>
              </CardContent>
            </Card>
          )}

          {/* Step 2: School Details */}
          {currentStep === 2 && (
            <Card className="border-border/50 shadow-xl shadow-black/5">
              <motion.div
                className="flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-br from-primary/10 to-primary/5 border border-primary/10 ml-6 mt-6"
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ type: 'spring', stiffness: 300 }}
              >
                <Building className="h-6 w-6 text-primary" />
              </motion.div>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  School & Class Details
                </CardTitle>
                <CardDescription>Information about your class workspace</CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="grid sm:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="school">School / University</Label>
                    <Input
                      id="school"
                      placeholder="University of Lagos"
                      {...register('school')}
                      disabled={isLoading}
                    />
                    {errors.school && <p className="text-sm text-destructive">{errors.school.message}</p>}
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="faculty">Faculty</Label>
                    <Input
                      id="faculty"
                      placeholder="Faculty of Science"
                      {...register('faculty')}
                      disabled={isLoading}
                    />
                    {errors.faculty && <p className="text-sm text-destructive">{errors.faculty.message}</p>}
                  </div>
                </div>

                <div className="grid sm:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="department">Department</Label>
                    <Input
                      id="department"
                      placeholder="Computer Science"
                      {...register('department')}
                      disabled={isLoading}
                    />
                    {errors.department && <p className="text-sm text-destructive">{errors.department.message}</p>}
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="level">Level</Label>
                    <Select
                      value={watch('level')}
                      onValueChange={value => setValue('level', value)}
                      disabled={isLoading}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Select level" />
                      </SelectTrigger>
                      <SelectContent>
                        {LEVELS.map(level => (
                          <SelectItem key={level} value={level}>
                            {level} Level
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    {errors.level && <p className="text-sm text-destructive">{errors.level.message}</p>}
                  </div>
                </div>

                <div className="grid sm:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="className">Class Name</Label>
                    <Input
                      id="className"
                      placeholder="CSC 301 - Class A"
                      {...register('className')}
                      disabled={isLoading}
                    />
                    {errors.className && <p className="text-sm text-destructive">{errors.className.message}</p>}
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="academicSession">Academic Session</Label>
                    <Select
                      value={watch('academicSession')}
                      onValueChange={value => setValue('academicSession', value)}
                      disabled={isLoading}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Select session" />
                      </SelectTrigger>
                      <SelectContent>
                        {SESSIONS.map(session => (
                          <SelectItem key={session} value={session}>
                            {session}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    {errors.academicSession && <p className="text-sm text-destructive">{errors.academicSession.message}</p>}
                  </div>
                </div>

                <div className="grid sm:grid-cols-3 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="semester">Semester</Label>
                    <Select
                      value={watch('semester')}
                      onValueChange={value => setValue('semester', value)}
                      disabled={isLoading}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Select semester" />
                      </SelectTrigger>
                      <SelectContent>
                        {SEMESTERS.map(sem => (
                          <SelectItem key={sem} value={sem}>
                            {sem}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    {errors.semester && <p className="text-sm text-destructive">{errors.semester.message}</p>}
                  </div>
                  <div className="sm:col-span-2 space-y-2">
                    <Label htmlFor="studentLimit">Student Limit</Label>
                    <div className="flex items-center gap-2">
                      <Users className="h-4 w-4 text-muted-foreground" />
                      <Input
                        id="studentLimit"
                        type="number"
                        min="10"
                        max="500"
                        step="1"
                        value={studentLimit}
                        onChange={e => handleStudentLimitChange(e.target.value)}
                        className="w-32"
                        disabled={isLoading}
                      />
                      <span className="text-sm text-muted-foreground">students</span>
                    </div>
                    {errors.studentLimit && <p className="text-sm text-destructive">{errors.studentLimit.message}</p>}
                  </div>
                </div>

                {/* Activation Fee Preview */}
                <div className="bg-primary/5 border border-primary/20 rounded-lg p-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10">
                        <CircleDollarSign className="h-5 w-5 text-primary" />
                      </div>
                      <div>
                        <p className="font-medium text-foreground">Activation Fee</p>
                        <p className="text-sm text-muted-foreground">₦2,000 + (₦50 × {studentLimit} students)</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="text-2xl font-bold text-primary">{formatCurrency(activationFee)}</p>
                      <p className="text-xs text-muted-foreground">One-time payment</p>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Step 3: Review & Pay */}
          {currentStep === 3 && (
            <Card className="border-border/50 shadow-xl shadow-black/5">
              <motion.div
                className="flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-br from-primary/10 to-primary/5 border border-primary/10 ml-6 mt-6"
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ type: 'spring', stiffness: 300, delay: 0.1 }}
              >
                <CircleDollarSign className="h-6 w-6 text-primary" />
              </motion.div>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  Review & Payment
                </CardTitle>
                <CardDescription>Review your details and proceed to secure payment via Paystack</CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="grid sm:grid-cols-2 gap-4">
                  <div className="space-y-3 p-4 bg-muted/50 rounded-lg">
                    <p className="text-sm font-medium text-muted-foreground">Personal Details</p>
                    <div className="space-y-1 text-sm">
                      <p><span className="font-medium">Name:</span> {watch('fullName')}</p>
                      <p><span className="font-medium">Email:</span> {watch('email')}</p>
                      <p><span className="font-medium">Phone:</span> {watch('phone')}</p>
                    </div>
                  </div>
                  <div className="space-y-3 p-4 bg-muted/50 rounded-lg">
                    <p className="text-sm font-medium text-muted-foreground">Class Details</p>
                    <div className="space-y-1 text-sm">
                      <p><span className="font-medium">School:</span> {watch('school')}</p>
                      <p><span className="font-medium">Faculty:</span> {watch('faculty')}</p>
                      <p><span className="font-medium">Department:</span> {watch('department')}</p>
                      <p><span className="font-medium">Level:</span> {watch('level')} Level</p>
                      <p><span className="font-medium">Class:</span> {watch('className')}</p>
                      <p><span className="font-medium">Session:</span> {watch('academicSession')}</p>
                      <p><span className="font-medium">Semester:</span> {watch('semester')}</p>
                      <p><span className="font-medium">Students:</span> {watch('studentLimit')}</p>
                    </div>
                  </div>
                </div>

                <div className="bg-primary/5 border border-primary/20 rounded-lg p-4">
                  <h4 className="font-medium text-foreground mb-3">Payment Summary</h4>
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Activation Fee</span>
                      <span className="font-medium">{formatCurrency(calculateActivationFee(watch('studentLimit')))}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Annual Renewal</span>
                      <span className="font-medium">{formatCurrency(calculateActivationFee(watch('studentLimit')) - 1000 + (watch('studentLimit') * 30))}</span>
                    </div>
                    <Separator />
                    <div className="flex justify-between text-lg font-bold">
                      <span>Total Due Today</span>
                      <span className="text-primary">{formatCurrency(calculateActivationFee(watch('studentLimit')))}</span>
                    </div>
                  </div>
                </div>

                <div className="space-y-2">
                  <Label className="flex items-start gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      {...register('terms')}
                      className="mt-1 h-4 w-4 rounded border-gray-300 text-primary focus:ring-primary"
                    />
                    <div className="text-sm text-muted-foreground">
                      I agree to the <Link href="/terms" className="text-primary hover:underline">Terms of Service</Link> and <Link href="/privacy" className="text-primary hover:underline">Privacy Policy</Link>
                    </div>
                  </Label>
                  {errors.terms && <p className="text-sm text-destructive">{errors.terms.message}</p>}
                </div>

                <div className="flex gap-4">
                  <Button type="button" variant="outline" onClick={prevStep} disabled={isLoading}>
                    Back
                  </Button>
                  <Button type="submit" className="flex-1" size="lg" loading={isLoading}>
                    Proceed to Payment
                    <span className="ml-2">→</span>
                  </Button>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Navigation Buttons for Steps 1 & 2 */}
          {currentStep < 3 && (
            <motion.div
              className="flex justify-between"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.2 }}
            >
              {currentStep > 1 && (
                <Button type="button" variant="outline" onClick={prevStep} disabled={isLoading}>
                  Back
                </Button>
              )}
              <Button type="button" onClick={nextStep} disabled={isLoading} className="ml-auto">
                {currentStep === 2 ? 'Review & Pay' : 'Continue'}
                <span className="ml-2">→</span>
              </Button>
            </motion.div>
          )}
        </motion.form>
        </AnimatePresence>

        <motion.div
          className="mt-8 text-center text-sm text-muted-foreground"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.5 }}
        >
          <p>Already have a workspace? <Link href="/auth/login" className="text-primary hover:underline font-medium">Sign in</Link></p>
        </motion.div>
      </div>
    </div>
  );
}