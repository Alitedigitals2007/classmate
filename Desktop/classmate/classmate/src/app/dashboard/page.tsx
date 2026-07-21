'use client';

import { useSession } from 'next-auth/react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { PrepiumPromo, PrepiumBanner } from '@/components/classmate/prepium-promo';
import {
  Users,
  BookOpen,
  ClipboardCheck,
  BarChart,
  Calendar,
  MessageSquare,
  Bell,
  CreditCard,
  TrendingUp,
  Target,
  Award,
  Activity,
} from 'lucide-react';
import Link from 'next/link';
import { formatCurrency } from '@/lib/utils';
import { useStudents, useCourses, useAssignments, useAnnouncements, useBillingInfo } from '@/hooks/use-api';

const classRepActions = [
  { name: 'Add Student', href: '/dashboard/students/add', icon: Users, desc: 'Register a new student' },
  { name: 'Create Course', href: '/dashboard/courses/create', icon: BookOpen, desc: 'Add a new course' },
  { name: 'Post Announcement', href: '/dashboard/announcements/create', icon: MessageSquare, desc: 'Send class announcement' },
  { name: 'Create Assignment', href: '/dashboard/assignments/create', icon: ClipboardCheck, desc: 'New assignment for class' },
  { name: 'Record Attendance', href: '/dashboard/attendance/record', icon: Calendar, desc: 'Mark today\'s attendance' },
  { name: 'Upload Grades', href: '/dashboard/grades/upload', icon: BarChart, desc: 'Import grades from Excel' },
];

const studentActions = [
  { name: 'View Courses', href: '/dashboard/courses', icon: BookOpen, desc: 'Browse your courses' },
  { name: 'View Assignments', href: '/dashboard/assignments', icon: ClipboardCheck, desc: 'Check pending assignments' },
  { name: 'View Grades', href: '/dashboard/grades', icon: BarChart, desc: 'Check your grades' },
  { name: 'View Timetable', href: '/dashboard/timetable', icon: Calendar, desc: 'View class schedule' },
  { name: 'View Attendance', href: '/dashboard/attendance', icon: Calendar, desc: 'Check attendance records' },
  { name: 'Class Chat', href: '/dashboard/chat', icon: MessageSquare, desc: 'Chat with classmates' },
];

export default function DashboardPage() {
  const { data: session } = useSession();
  const { data: students } = useStudents();
  const { data: courses } = useCourses();
  const { data: assignments } = useAssignments();
  const { data: announcements } = useAnnouncements();
  const { data: billing } = useBillingInfo();
  const user = session?.user as any;
  const isClassRep = user?.role === 'CLASS_REP' || user?.role === 'ASSISTANT_CLASS_REP';
  const isStudent = user?.role === 'STUDENT';

  const stats = [
    ...(isClassRep ? [{ name: 'Total Students', value: String(students?.students?.length || 0), icon: Users, href: '/dashboard/students', color: 'text-blue-500', bg: 'bg-blue-500/10' }] : []),
    { name: 'Courses', value: String(courses?.length || 0), icon: BookOpen, href: '/dashboard/courses', color: 'text-green-500', bg: 'bg-green-500/10' },
    { name: 'Assignments', value: String(assignments?.length || 0), icon: ClipboardCheck, href: '/dashboard/assignments', color: 'text-purple-500', bg: 'bg-purple-500/10' },
    { name: 'Announcements', value: String(announcements?.length || 0), icon: MessageSquare, href: '/dashboard/announcements', color: 'text-orange-500', bg: 'bg-orange-500/10' },
  ];

  return (
    <div className="space-y-6">
      {/* Welcome Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-foreground">
            Welcome back, {user?.name?.split(' ')[0] || 'Class Rep'}!
          </h1>
          <p className="text-muted-foreground mt-1">
            Here&apos;s what&apos;s happening in your class workspace today.
          </p>
        </div>
        <div className="flex gap-2">
          {isClassRep ? (
            <>
              <Button asChild variant="outline">
                <Link href="/dashboard/students/add">Add Student</Link>
              </Button>
              <Button asChild>
                <Link href="/dashboard/announcements/create">New Announcement</Link>
              </Button>
            </>
          ) : (
            <Button asChild variant="outline">
              <Link href="/dashboard/assignments">View Assignments</Link>
            </Button>
          )}
        </div>
      </div>

      {/* Prepium Banner for Class Reps */}
      {isClassRep && (
        <PrepiumPromo variant="banner" placement="dashboard-top" />
      )}

      {/* Stats Grid */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {stats.map((stat) => (
          <Card key={stat.name} className="hover:shadow-md transition-shadow">
            <CardContent className="p-6">
              <Link href={stat.href} className="flex items-center justify-between group">
                <div>
                  <p className="text-sm text-muted-foreground">{stat.name}</p>
                  <p className="text-3xl font-bold text-foreground mt-1">{stat.value}</p>
                </div>
                <div className={stat.bg + ' p-3 rounded-xl group-hover:scale-110 transition-transform'}>
                  <stat.icon className="h-6 w-6" style={{ color: stat.color }} />
                </div>
              </Link>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Quick Actions & Prepium Card */}
      <div className="grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2 space-y-6">
          {/* Quick Actions */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Activity className="h-5 w-5 text-primary" />
                {isClassRep ? 'Quick Actions' : 'Student Dashboard'}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid gap-3 sm:grid-cols-2">
                {(isClassRep ? classRepActions : studentActions).map((action) => (
                  <Link
                    key={action.name}
                    href={action.href}
                    className="flex items-center gap-3 p-4 rounded-lg border hover:bg-muted/50 transition-colors group"
                  >
                    <div className="p-2 rounded-lg bg-primary/10 text-primary group-hover:bg-primary/20 transition-colors">
                      <action.icon className="h-5 w-5" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-medium text-foreground group-hover:text-primary transition-colors">
                        {action.name}
                      </p>
                      <p className="text-sm text-muted-foreground">{action.desc}</p>
                    </div>
                  </Link>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Recent Activity */}
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle className="flex items-center gap-2">
                <TrendingUp className="h-5 w-5 text-primary" />
                Recent Activity
              </CardTitle>
              <Button variant="ghost" size="sm" asChild>
                <Link href="/dashboard/activity">View All</Link>
              </Button>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {[
                  { action: 'Workspace created', time: 'Just now', type: 'success' },
                  { action: 'Payment verified', time: '2 hours ago', type: 'success' },
                  { action: 'Subscription activated', time: '3 hours ago', type: 'info' },
                ].map((item, index) => (
                  <div key={index} className="flex items-center justify-between py-3 border-b last:border-0">
                    <div className="flex items-center gap-3">
                      <div className={`p-2 rounded-full ${
                        item.type === 'success' ? 'bg-green-100 text-green-600' :
                        item.type === 'info' ? 'bg-blue-100 text-blue-600' :
                        'bg-gray-100 text-gray-600'
                      }`}>
                        <Activity className="h-4 w-4" />
                      </div>
                      <div>
                        <p className="text-sm font-medium text-foreground">{item.action}</p>
                        <p className="text-xs text-muted-foreground">{item.time}</p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Sidebar Widgets */}
        <div className="space-y-6">
          {/* Subscription Status */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <CreditCard className="h-5 w-5 text-primary" />
                Subscription
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="p-4 rounded-lg bg-primary/5 border border-primary/20">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm font-medium text-foreground">Status</span>
                  <Badge variant="success">Active</Badge>
                </div>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Expires</span>
                    <span className="font-medium">{billing?.daysRemaining ? `${billing.daysRemaining} days` : billing?.expiryDate ? new Date(billing.expiryDate).toLocaleDateString() : 'N/A'}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Students</span>
                    <span className="font-medium">{billing?.activeStudents ?? students?.students?.length ?? 0} / {billing?.studentLimit ?? 50}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Renewal Cost</span>
                    <span className="font-medium text-primary">{billing?.renewalCost ? formatCurrency(billing.renewalCost) : formatCurrency(3500)}</span>
                  </div>
                </div>
              </div>
              <Button className="w-full" variant="outline" asChild>
                <Link href="/dashboard/billing">Manage Billing</Link>
              </Button>
            </CardContent>
          </Card>

          {/* Prepium Sidebar Promo */}
          <PrepiumPromo variant="sidebar" placement="dashboard-sidebar" />
        </div>
      </div>

      {/* Floating Prepium Banner */}
      <PrepiumBanner />
    </div>
  );
}