import { type ClassValue, clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatCurrency(amount: number, currency = 'NGN'): string {
  return new Intl.NumberFormat('en-NG', {
    style: 'currency',
    currency,
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount);
}

export function formatDate(date: Date | string, options?: Intl.DateTimeFormatOptions): string {
  const d = typeof date === 'string' ? new Date(date) : date;
  return d.toLocaleDateString('en-NG', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    ...options,
  });
}

export function formatDateTime(date: Date | string): string {
  const d = typeof date === 'string' ? new Date(date) : date;
  return d.toLocaleString('en-NG', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function formatRelativeTime(date: Date | string): string {
  const d = typeof date === 'string' ? new Date(date) : date;
  const now = new Date();
  const diff = now.getTime() - d.getTime();
  
  const seconds = Math.floor(diff / 1000);
  const minutes = Math.floor(seconds / 60);
  const hours = Math.floor(minutes / 60);
  const days = Math.floor(hours / 24);
  
  if (days > 0) return `${days}d ago`;
  if (hours > 0) return `${hours}h ago`;
  if (minutes > 0) return `${minutes}m ago`;
  return 'Just now';
}

export function getInitials(name: string): string {
  return name
    .split(' ')
    .map(n => n[0])
    .join('')
    .toUpperCase()
    .slice(0, 2);
}

export function generateSlug(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');
}

export function truncate(text: string, length: number): string {
  if (text.length <= length) return text;
  return text.slice(0, length) + '...';
}

export function calculateActivationFee(studentLimit: number): number {
  return 2000 + (studentLimit * 50);
}

export function calculateRenewalFee(studentLimit: number): number {
  return 2000 + (studentLimit * 30);
}

export function calculateUpgradeCost(currentLimit: number, newLimit: number): number {
  return (newLimit - currentLimit) * 50;
}

export function getDaysUntilExpiry(expiresAt: Date | string): number {
  const expiry = typeof expiresAt === 'string' ? new Date(expiresAt) : expiresAt;
  const now = new Date();
  const diff = expiry.getTime() - now.getTime();
  return Math.max(0, Math.ceil(diff / (1000 * 60 * 60 * 24)));
}

export function isSubscriptionExpiringSoon(expiresAt: Date | string, days = 7): boolean {
  return getDaysUntilExpiry(expiresAt) <= days;
}

export function validateEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

export function validatePhone(phone: string): boolean {
  return /^(\+234|0)[789]\d{9}$/.test(phone.replace(/\s/g, ''));
}

export function formatPhone(phone: string): string {
  const cleaned = phone.replace(/\D/g, '');
  if (cleaned.startsWith('234')) return `+${cleaned}`;
  if (cleaned.startsWith('0')) return `+234${cleaned.slice(1)}`;
  return `+234${cleaned}`;
}

export function getFileExtension(filename: string): string {
  return filename.slice(((filename.lastIndexOf('.') - 1) >>> 0) + 2);
}

export function formatFileSize(bytes: number): string {
  if (bytes === 0) return '0 Bytes';
  const k = 1024;
  const sizes = ['Bytes', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
}

export function getAssessmentTypeLabel(type: string): string {
  const labels: Record<string, string> = {
    TEST: 'Test',
    QUIZ: 'Quiz',
    ASSIGNMENT: 'Assignment',
    PRACTICAL: 'Practical',
    CA: 'Continuous Assessment',
    MID_TEST: 'Mid-Semester Test',
    EXAM: 'Exam',
    ATTENDANCE: 'Attendance',
    PROJECT: 'Project',
    CUSTOM: 'Custom',
  };
  return labels[type] || type;
}

export function getResourceCategoryLabel(category: string): string {
  const labels: Record<string, string> = {
    LECTURE_NOTES: 'Lecture Notes',
    PAST_QUESTIONS: 'Past Questions',
    SOLUTIONS: 'Solutions',
    HANDOUTS: 'Handouts',
    PRACTICALS: 'Practicals',
  };
  return labels[category] || category;
}

export function getNotificationTypeLabel(type: string): string {
  const labels: Record<string, string> = {
    SUBSCRIPTION_DUE: 'Subscription Due',
    PAYMENT_SUCCESS: 'Payment Successful',
    RENEWAL_REMINDER: 'Renewal Reminder',
    NEW_ASSIGNMENT: 'New Assignment',
    ASSIGNMENT_DEADLINE: 'Assignment Deadline',
    ASSIGNMENT_SUBMITTED: 'Assignment Submitted',
    NEW_CHAT: 'New Message',
    NEW_ANNOUNCEMENT: 'New Announcement',
    NEW_RESOURCE: 'New Resource',
    NEW_PAST_QUESTION: 'New Past Question',
    GRADES_PUBLISHED: 'Grades Published',
    GRADES_UPDATED: 'Grades Updated',
    ATTENDANCE_PUBLISHED: 'Attendance Published',
    BIRTHDAY: 'Birthday',
    EVENT_REMINDER: 'Event Reminder',
    ADMIN_BROADCAST: 'Admin Broadcast',
    GOOGLE_DRIVE_UPDATE: 'Google Drive Update',
  };
  return labels[type] || type;
}

export function sleep(ms: number): Promise<void> {
  return new Promise(resolve => setTimeout(resolve, ms));
}

export function debounce<T extends (...args: unknown[]) => unknown>(
  fn: T,
  ms: number
): (...args: Parameters<T>) => void {
  let timeoutId: ReturnType<typeof setTimeout>;
  return (...args: Parameters<T>) => {
    clearTimeout(timeoutId);
    timeoutId = setTimeout(() => fn(...args), ms);
  };
}

export function generateReference(prefix: string): string {
  const timestamp = Date.now().toString(36).toUpperCase();
  const random = Math.random().toString(36).substring(2, 6).toUpperCase();
  return `${prefix}-${timestamp}${random}`;
}

export function calculateGradeLetter(score: number, maxScore: number): string {
  const percentage = (score / maxScore) * 100;
  if (percentage >= 70) return 'A';
  if (percentage >= 60) return 'B';
  if (percentage >= 50) return 'C';
  if (percentage >= 45) return 'D';
  if (percentage >= 40) return 'E';
  return 'F';
}

export function getGradePoints(grade: string): number {
  const points: Record<string, number> = { A: 5, B: 4, C: 3, D: 2, E: 1, F: 0 };
  return points[grade] || 0;
}

export function getDayLabel(day: number): string {
  const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  return days[day] || 'Unknown';
}

export function getShortDayLabel(day: number): string {
  const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  return days[day] || 'Unknown';
}

export function getStatusColor(status: string): string {
  const colors: Record<string, string> = {
    ACTIVE: 'text-green-500',
    EXPIRED: 'text-red-500',
    SUSPENDED: 'text-orange-500',
    PENDING_PAYMENT: 'text-yellow-500',
    GRACE_PERIOD: 'text-orange-500',
    SUCCESS: 'text-green-500',
    FAILED: 'text-red-500',
    PENDING: 'text-yellow-500',
    REFUNDED: 'text-blue-500',
  };
  return colors[status] || 'text-muted-foreground';
}

export function getStatusVariant(status: string): 'success' | 'warning' | 'destructive' | 'default' | 'secondary' | 'outline' {
  const variants: Record<string, 'success' | 'warning' | 'destructive' | 'default' | 'secondary' | 'outline'> = {
    ACTIVE: 'success',
    EXPIRED: 'destructive',
    SUSPENDED: 'warning',
    PENDING_PAYMENT: 'warning',
    GRACE_PERIOD: 'warning',
    SUCCESS: 'success',
    FAILED: 'destructive',
    PENDING: 'warning',
    REFUNDED: 'secondary',
    PUBLISHED: 'success',
    DRAFT: 'secondary',
    SCHEDULED: 'warning',
    ARCHIVED: 'outline',
  };
  return variants[status] || 'default';
}