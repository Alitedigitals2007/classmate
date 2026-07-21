export type UserRole = 'SUPER_ADMIN' | 'CLASS_REP' | 'ASSISTANT_CLASS_REP' | 'STUDENT';
export type WorkspaceStatus = 'ACTIVE' | 'EXPIRED' | 'SUSPENDED' | 'PENDING_PAYMENT' | 'GRACE_PERIOD';
export type SubscriptionStatus = 'ACTIVE' | 'EXPIRED' | 'CANCELLED' | 'GRACE_PERIOD' | 'PENDING_RENEWAL';
export type PaymentStatus = 'PENDING' | 'SUCCESS' | 'FAILED' | 'REFUNDED';
export type PaymentMethod = 'CARD' | 'BANK_TRANSFER' | 'USSD' | 'BANK' | 'MOBILE_MONEY';
export type AnnouncementType = 'TEXT' | 'IMAGE' | 'PDF' | 'LINK' | 'VIDEO';
export type AnnouncementStatus = 'DRAFT' | 'PUBLISHED' | 'SCHEDULED' | 'ARCHIVED';
export type AssignmentStatus = 'DRAFT' | 'PUBLISHED' | 'CLOSED' | 'ARCHIVED';
export type SubmissionStatus = 'SUBMITTED' | 'LATE' | 'GRADED' | 'RETURNED';
export type AssessmentType = 'TEST' | 'QUIZ' | 'ASSIGNMENT' | 'PRACTICAL' | 'CA' | 'MID_TEST' | 'EXAM' | 'ATTENDANCE' | 'PROJECT' | 'CUSTOM';
export type GradeStatus = 'DRAFT' | 'PUBLISHED' | 'ARCHIVED';
export type AttendanceMethod = 'MANUAL' | 'QR_CODE' | 'PIN';
export type AttendanceStatus = 'PRESENT' | 'ABSENT' | 'LATE' | 'EXCUSED';
export type ResourceCategory = 'LECTURE_NOTES' | 'PAST_QUESTIONS' | 'SOLUTIONS' | 'HANDOUTS' | 'PRACTICALS';
export type NotificationType = 'SUBSCRIPTION_DUE' | 'PAYMENT_SUCCESS' | 'RENEWAL_REMINDER' | 'NEW_ASSIGNMENT' | 'ASSIGNMENT_DEADLINE' | 'ASSIGNMENT_SUBMITTED' | 'NEW_CHAT' | 'NEW_ANNOUNCEMENT' | 'NEW_RESOURCE' | 'NEW_PAST_QUESTION' | 'GRADES_PUBLISHED' | 'GRADES_UPDATED' | 'ATTENDANCE_PUBLISHED' | 'BIRTHDAY' | 'EVENT_REMINDER' | 'ADMIN_BROADCAST' | 'GOOGLE_DRIVE_UPDATE';
export type NotificationChannel = 'IN_APP' | 'EMAIL' | 'PUSH';
export type ChatType = 'DIRECT' | 'GROUP' | 'ASSISTANT';
export type MessageType = 'TEXT' | 'IMAGE' | 'FILE' | 'EMOJI';
export type EventType = 'MEETING' | 'TUTORIAL' | 'SEMINAR' | 'EXAM' | 'EXCURSION' | 'OTHER';
export type RSVPStatus = 'GOING' | 'NOT_GOING' | 'MAYBE';
export type UserStatus = 'ACTIVE' | 'INACTIVE' | 'SUSPENDED' | 'PENDING_VERIFICATION';

export interface User {
  id: string;
  email: string;
  emailVerified?: string | null;
  name: string;
  phone?: string | null;
  image?: string | null;
  workspaceId?: string | null;
  role: UserRole;
  status: UserStatus;
  lastLoginAt?: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface Workspace {
  id: string;
  name: string;
  slug: string;
  school: string;
  faculty: string;
  department: string;
  level: string;
  className: string;
  academicSession: string;
  semester: string;
  studentLimit: number;
  activeStudents: number;
  status: WorkspaceStatus;
  themeColor: string;
  logo?: string | null;
  coverImage?: string | null;
  googleDriveConnected: boolean;
  ownerId: string;
  assistantId?: string | null;
  owner?: { id: string; name: string; email: string };
  subscription?: Subscription;
  createdAt: string;
  updatedAt: string;
}

export interface Subscription {
  id: string;
  workspaceId: string;
  studentLimit: number;
  status: SubscriptionStatus;
  activationFee: number;
  renewalFee: number;
  activatedAt?: string | null;
  expiresAt?: string | null;
  gracePeriodEnds?: string | null;
  autoRenew: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface Payment {
  id: string;
  workspaceId: string;
  amount: number;
  currency: string;
  status: PaymentStatus;
  method?: PaymentMethod | null;
  paystackReference?: string | null;
  description?: string | null;
  invoiceNumber?: string | null;
  receiptNumber?: string | null;
  paidAt?: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface Student {
  id: string;
  matricNumber: string;
  fullName: string;
  email: string;
  phone?: string | null;
  dateOfBirth?: string | null;
  gender?: string | null;
  passport?: string | null;
  faculty: string;
  department: string;
  level: string;
  session: string;
  workspaceId: string;
  isActive: boolean;
  isArchived: boolean;
  createdAt: string;
  updatedAt: string;
  _count?: { submissions: number; grades: number };
}

export interface Course {
  id: string;
  code: string;
  title: string;
  lecturer?: string | null;
  semester: string;
  unit: number;
  description?: string | null;
  workspaceId: string;
  creatorId: string;
  createdAt: string;
  updatedAt: string;
  _count?: { assignments: number; grades: number };
}

export interface Announcement {
  id: string;
  title: string;
  content: string;
  type: AnnouncementType;
  status: AnnouncementStatus;
  mediaUrls: string[];
  linkUrl?: string | null;
  linkText?: string | null;
  isPinned: boolean;
  scheduledAt?: string | null;
  publishedAt?: string | null;
  workspaceId: string;
  creatorId: string;
  senderId?: string | null;
  creator?: { name: string; image?: string | null };
  createdAt: string;
  updatedAt: string;
}

export interface Assignment {
  id: string;
  title: string;
  courseId: string;
  course?: Course;
  instructions: string;
  deadline: string;
  acceptedFileTypes: string[];
  maxFileSize: number;
  allowLateSubmission: boolean;
  latePenaltyPercent: number;
  status: AssignmentStatus;
  workspaceId: string;
  creatorId: string;
  createdAt: string;
  updatedAt: string;
  _count?: { submissions: number };
}

export interface Submission {
  id: string;
  assignmentId: string;
  studentId: string;
  student?: Student;
  fileUrl: string;
  fileName: string;
  fileSize: number;
  fileType: string;
  submittedAt: string;
  status: SubmissionStatus;
  gradedAt?: string | null;
  grade?: number | null;
  feedback?: string | null;
  gradedBy?: string | null;
}

export interface Grade {
  id: string;
  studentId: string;
  student?: Student;
  courseId: string;
  course?: Course;
  assessmentType: AssessmentType;
  assessmentName: string;
  maxScore: number;
  score: number;
  weight: number;
  status: GradeStatus;
  workspaceId: string;
  creatorId: string;
  publishedAt?: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface Attendance {
  id: string;
  studentId: string;
  student?: Student;
  courseId: string;
  course?: Course;
  date: string;
  status: AttendanceStatus;
  method: AttendanceMethod;
  qrCode?: string | null;
  pin?: string | null;
  workspaceId: string;
  recordedBy: string;
  createdAt: string;
  updatedAt: string;
}

export interface Timetable {
  id: string;
  courseId: string;
  course?: Course;
  dayOfWeek: number;
  startTime: string;
  endTime: string;
  venue?: string | null;
  workspaceId: string;
  creatorId: string;
  createdAt: string;
  updatedAt: string;
}

export interface Resource {
  id: string;
  title: string;
  description?: string | null;
  category: ResourceCategory;
  googleDriveFileId: string;
  googleDriveFileUrl: string;
  googleDriveThumbnailUrl?: string | null;
  mimeType: string;
  fileSize: number;
  workspaceId: string;
  uploaderId: string;
  createdAt: string;
  updatedAt: string;
}

export interface Chat {
  id: string;
  name?: string | null;
  type: ChatType;
  workspaceId: string;
  participants: ChatParticipant[];
  messages: Message[];
  _count?: { messages: number; participants: number };
  createdAt: string;
  updatedAt: string;
}

export interface ChatParticipant {
  id: string;
  chatId: string;
  userId: string;
  user?: { id: string; name: string; email: string; image?: string | null; role: string };
  joinedAt: string;
  lastReadAt?: string | null;
}

export interface Message {
  id: string;
  chatId: string;
  senderId: string;
  sender?: { id: string; name: string; email: string; image?: string | null };
  content: string;
  type: MessageType;
  fileUrl?: string | null;
  fileName?: string | null;
  fileSize?: number | null;
  replyToId?: string | null;
  replyTo?: Message | null;
  isEdited: boolean;
  isDeleted: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface Event {
  id: string;
  title: string;
  description?: string | null;
  type: EventType;
  startDate: string;
  endDate: string;
  venue?: string | null;
  isVirtual: boolean;
  meetingLink?: string | null;
  maxAttendees?: number | null;
  workspaceId: string;
  creatorId: string;
  rsvps?: EventRSVP[];
  createdAt: string;
  updatedAt: string;
}

export interface EventRSVP {
  id: string;
  eventId: string;
  studentId: string;
  student?: Student;
  status: RSVPStatus;
  createdAt: string;
  updatedAt: string;
}

export interface Notification {
  id: string;
  userId: string;
  type: NotificationType;
  title: string;
  message: string;
  data?: any;
  isRead: boolean;
  readAt?: string | null;
  channels: NotificationChannel[];
  workspaceId?: string | null;
  createdAt: string;
}

export interface BirthdaySettings {
  id: string;
  workspaceId: string;
  enabled: boolean;
  announceAt: string;
  message: string;
  createdAt: string;
  updatedAt: string;
}

export interface AuditLog {
  id: string;
  userId: string;
  user?: User;
  action: string;
  entityType: string;
  entityId: string;
  previousValue?: any;
  newValue?: any;
  ipAddress?: string | null;
  userAgent?: string | null;
  workspaceId: string;
  createdAt: string;
}

export interface AdminBroadcast {
  id: string;
  title: string;
  message: string;
  type: string;
  targetType: string;
  targetIds: string[];
  sentBy: string;
  sender?: User;
  sentAt: string;
  createdAt: string;
}

export interface PaginatedResponse<T> {
  pagination: {
    page: number;
    limit: number;
    total: number;
    pages: number;
  };
  [key: string]: T[] | any;
}

export interface BillingInfo {
  currentPlan: string;
  subscriptionStatus: string;
  activationDate?: string | null;
  expiryDate?: string | null;
  daysRemaining: number;
  isExpiringSoon: boolean;
  studentLimit: number;
  activeStudents: number;
  availableSlots: number;
  renewalCost: number;
  upgradeCost: number;
  paymentHistory: Payment[];
  autoRenew: boolean;
}

export interface DashboardStats {
  totalStudents: number;
  totalCourses: number;
  totalAssignments: number;
  totalAnnouncements: number;
}

export interface SuperAdminStats {
  totalWorkspaces: number;
  activeWorkspaces: number;
  totalStudents: number;
  monthlyRevenue: number;
  workspacesByStatus: { status: string; count: number }[];
  revenueByMonth: { month: string; amount: number }[];
  recentWorkspaces: Workspace[];
  recentPayments: Payment[];
}
