'use client';

import * as React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { signOut, useSession } from 'next-auth/react';
import { useTheme } from 'next-themes';
import { motion, AnimatePresence } from 'framer-motion';
import { SidebarProvider, Sidebar, SidebarHeader, SidebarContent, SidebarGroup, SidebarGroupLabel, SidebarGroupContent, SidebarMenu, SidebarMenuItem, SidebarMenuButton, SidebarFooter } from '@/components/ui/sidebar';
import { Sheet, SheetContent } from '@/components/ui/sheet';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Separator } from '@/components/ui/separator';
import { DropdownMenu, DropdownMenuTrigger, DropdownMenuContent, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuItem } from '@/components/ui/dropdown-menu';
import { Avatar, AvatarImage, AvatarFallback } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import {
  LayoutDashboard,
  Users,
  BookOpen,
  FileText,
  ClipboardCheck,
  BarChart,
  Calendar,
  MessageSquare,
  Bell,
  Settings,
  LogOut,
  Menu,
  GraduationCap,
  CreditCard,
  Shield,
  Building,
  Zap,
  Search,
  HelpCircle,
} from 'lucide-react';
import { PrepiumPromo } from '@/components/classmate/prepium-promo';
import { PageTransition } from '@/components/ui/motion';

const navigation = [
  { name: 'Dashboard', href: '/dashboard', icon: LayoutDashboard },
  { name: 'Students', href: '/dashboard/students', icon: Users },
  { name: 'Courses', href: '/dashboard/courses', icon: BookOpen },
  { name: 'Announcements', href: '/dashboard/announcements', icon: MessageSquare },
  { name: 'Assignments', href: '/dashboard/assignments', icon: ClipboardCheck },
  { name: 'Grades', href: '/dashboard/grades', icon: BarChart },
  { name: 'Attendance', href: '/dashboard/attendance', icon: Calendar },
  { name: 'Timetable', href: '/dashboard/timetable', icon: Calendar },
  { name: 'Resources', href: '/dashboard/resources', icon: FileText },
  { name: 'Chat', href: '/dashboard/chat', icon: MessageSquare },
  { name: 'Notifications', href: '/dashboard/notifications', icon: Bell },
  { name: 'Birthdays', href: '/dashboard/birthdays', icon: Zap },
  { name: 'Billing', href: '/dashboard/billing', icon: CreditCard },
  { name: 'Settings', href: '/dashboard/settings', icon: Settings },
];

const studentNavigation = [
  { name: 'Dashboard', href: '/dashboard', icon: LayoutDashboard },
  { name: 'Announcements', href: '/dashboard/announcements', icon: MessageSquare },
  { name: 'Assignments', href: '/dashboard/assignments', icon: ClipboardCheck },
  { name: 'Grades', href: '/dashboard/grades', icon: BarChart },
  { name: 'Attendance', href: '/dashboard/attendance', icon: Calendar },
  { name: 'Timetable', href: '/dashboard/timetable', icon: Calendar },
  { name: 'Resources', href: '/dashboard/resources', icon: FileText },
  { name: 'Chat', href: '/dashboard/chat', icon: MessageSquare },
  { name: 'Notifications', href: '/dashboard/notifications', icon: Bell },
  { name: 'Birthdays', href: '/dashboard/birthdays', icon: Zap },
];

const adminNavigation = [
  { name: 'Overview', href: '/superadmin', icon: LayoutDashboard },
  { name: 'Workspaces', href: '/superadmin/workspaces', icon: Building },
  { name: 'Analytics', href: '/superadmin/analytics', icon: BarChart },
  { name: 'Payments', href: '/superadmin/payments', icon: CreditCard },
  { name: 'Broadcasts', href: '/superadmin/broadcasts', icon: MessageSquare },
  { name: 'Reports', href: '/superadmin/reports', icon: FileText },
  { name: 'Settings', href: '/superadmin/settings', icon: Settings },
];

interface DashboardLayoutProps {
  children: React.ReactNode;
}

export default function DashboardLayout({ children }: DashboardLayoutProps) {
  const { data: session } = useSession();
  const pathname = usePathname();
  const [sidebarOpen, setSidebarOpen] = React.useState(false);
  const { theme, setTheme } = useTheme();

  const userRole = (session?.user as any)?.role;
  const isSuperAdmin = userRole === 'SUPER_ADMIN';
  const isClassRep = userRole === 'CLASS_REP' || userRole === 'ASSISTANT_CLASS_REP';
  const isStudent = userRole === 'STUDENT';

  const navItems = isSuperAdmin ? adminNavigation : isStudent ? studentNavigation : navigation;

  return (
    <SidebarProvider>
      <Sheet open={sidebarOpen} onOpenChange={setSidebarOpen}>
        <SheetContent side="left" className="w-64 p-0 h-full">
          <Sidebar className="h-full flex flex-col">
            <SidebarHeader className="p-4 border-b">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary">
                  <GraduationCap className="h-6 w-6 text-primary-foreground" />
                </div>
                <div>
                  <p className="font-bold text-foreground">Classmate</p>
                  <p className="text-xs text-muted-foreground">
                    {isSuperAdmin ? 'Super Admin' : isClassRep ? 'Class Rep' : 'Student'}
                  </p>
                </div>
              </div>
            </SidebarHeader>
            <SidebarContent className="flex-1 overflow-hidden">
              <ScrollArea className="h-full">
                <SidebarGroup>
                  <SidebarGroupLabel>Menu</SidebarGroupLabel>
                  <SidebarGroupContent>
                    <SidebarMenu>
                      {navItems.map((item) => (
                        <SidebarMenuItem key={item.name}>
                          <SidebarMenuButton
                            asChild
                            isActive={pathname === item.href || (item.href !== '/dashboard' && pathname.startsWith(item.href))}
                          >
                            <Link href={item.href}>
                              <item.icon className="h-4 w-4" />
                              <span>{item.name}</span>
                            </Link>
                          </SidebarMenuButton>
                        </SidebarMenuItem>
                      ))}
                    </SidebarMenu>
                  </SidebarGroupContent>
                </SidebarGroup>

                {!isSuperAdmin && !isStudent && (
                  <SidebarGroup>
                    <SidebarGroupLabel>Premium</SidebarGroupLabel>
                    <SidebarGroupContent>
                      <PrepiumPromo variant="sidebar" placement="sidebar" />
                    </SidebarGroupContent>
                  </SidebarGroup>
                )}

                {isSuperAdmin && (
                  <>
                    <SidebarGroup>
                      <SidebarGroupLabel>Admin Panel</SidebarGroupLabel>
                      <SidebarGroupContent>
                        <SidebarMenu>
                          {adminNavigation.map((item) => (
                            <SidebarMenuItem key={item.name}>
                              <SidebarMenuButton asChild isActive={pathname === item.href || pathname.startsWith(item.href)}>
                                <Link href={item.href}>
                                  <item.icon className="h-4 w-4" />
                                  <span>{item.name}</span>
                                </Link>
                              </SidebarMenuButton>
                            </SidebarMenuItem>
                          ))}
                        </SidebarMenu>
                      </SidebarGroupContent>
                    </SidebarGroup>
                  </>
                )}
              </ScrollArea>
            </SidebarContent>
            <SidebarFooter className="p-4 border-t">
              <Separator className="mb-4" />
              <SidebarMenu>
                <SidebarMenuItem>
                  <SidebarMenuButton asChild>
                    <Link href="/dashboard/settings">
                      <Settings className="h-4 w-4" />
                      <span>Settings</span>
                    </Link>
                  </SidebarMenuButton>
                </SidebarMenuItem>
                <SidebarMenuItem>
                  <SidebarMenuButton onClick={() => signOut({ callbackUrl: '/auth/login' })}>
                    <LogOut className="h-4 w-4" />
                    <span>Sign Out</span>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              </SidebarMenu>
            </SidebarFooter>
          </Sidebar>
        </SheetContent>
      </Sheet>

      <div className="flex h-screen flex-col">
        {/* Top Bar */}
        <header className="sticky top-0 z-40 flex h-16 shrink-0 items-center gap-4 border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 px-4">
          <Button
            variant="ghost"
            size="icon"
            className="md:hidden"
            onClick={() => setSidebarOpen(true)}
          >
            <Menu className="h-5 w-5" />
            <span className="sr-only">Toggle menu</span>
          </Button>

          <div className="flex-1" />

          <div className="flex items-center gap-4">
            {/* Theme Toggle */}
            <Button variant="ghost" size="icon" onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}>
              <span className="sr-only">Toggle theme</span>
              <svg className="h-5 w-5 rotate-0 scale-100 transition-all dark:-rotate-90 dark:scale-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z" />
              </svg>
              <svg className="absolute h-5 w-5 rotate-90 scale-0 transition-all dark:rotate-0 dark:scale-100" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z" />
              </svg>
            </Button>

            {/* Notifications */}
            <Button variant="ghost" size="icon" className="relative">
              <Bell className="h-5 w-5" />
              <span className="absolute top-1 right-1 h-2 w-2 rounded-full bg-red-500" />
            </Button>

            {/* User Menu */}
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" className="relative h-10 w-10 rounded-full">
                  <Avatar className="h-10 w-10">
                    <AvatarImage src={(session?.user as any)?.image || undefined} alt={(session?.user as any)?.name || 'User'} />
                    <AvatarFallback>{(session?.user as any)?.name?.[0]?.toUpperCase() || 'U'}</AvatarFallback>
                  </Avatar>
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent className="w-56" align="end" forceMount>
                <DropdownMenuLabel className="font-normal">
                  <div className="flex flex-col space-y-1">
                    <p className="text-sm font-medium leading-none">{(session?.user as any)?.name}</p>
                    <p className="text-xs leading-none text-muted-foreground">{(session?.user as any)?.email}</p>
                  </div>
                </DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem asChild>
                  <Link href="/dashboard/settings">
                    <Settings className="mr-2 h-4 w-4" />
                    Settings
                  </Link>
                </DropdownMenuItem>
                {!isStudent && (
                  <DropdownMenuItem asChild>
                    <Link href="/dashboard/billing">
                      <CreditCard className="mr-2 h-4 w-4" />
                      Billing
                    </Link>
                  </DropdownMenuItem>
                )}
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={() => signOut({ callbackUrl: '/auth/login' })} className="text-destructive focus:text-destructive">
                  <LogOut className="mr-2 h-4 w-4" />
                  Sign Out
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </header>

        {/* Main Content */}
        <main className="flex-1 overflow-y-auto bg-muted/30 p-4 md:p-6">
          <div className="max-w-7xl mx-auto">
            <PageTransition key={pathname}>
              {children}
            </PageTransition>
          </div>
        </main>
      </div>
    </SidebarProvider>
  );
}