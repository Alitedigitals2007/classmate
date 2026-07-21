import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import type {
  Student, Course, Announcement, Assignment, Submission, Grade, Attendance,
  Timetable, Resource, Chat, Message, Notification, BillingInfo,
  PaginatedResponse, SuperAdminStats, AdminBroadcast, Workspace, Payment, BirthdaySettings,
} from '@/types';

export async function fetchApi<T>(url: string, options?: RequestInit): Promise<T> {
  const res = await fetch(url, {
    headers: { 'Content-Type': 'application/json', ...options?.headers },
    ...options,
  });
  if (!res.ok) {
    const error = await res.json().catch(() => ({ error: 'Request failed' }));
    throw new Error(error.error || `HTTP ${res.status}`);
  }
  return res.json();
}

// Students
export function useStudents(params?: { search?: string; status?: string; level?: string; page?: number; limit?: number }) {
  const searchParams = new URLSearchParams();
  if (params?.search) searchParams.set('search', params.search);
  if (params?.status) searchParams.set('status', params.status);
  if (params?.level) searchParams.set('level', params.level);
  if (params?.page) searchParams.set('page', String(params.page));
  if (params?.limit) searchParams.set('limit', String(params.limit));
  const qs = searchParams.toString();
  return useQuery<PaginatedResponse<Student>>({
    queryKey: ['students', params],
    queryFn: () => fetchApi(`/api/students${qs ? `?${qs}` : ''}`),
  });
}

export function useCreateStudent() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: any) =>
      fetchApi('/api/students', { method: 'POST', body: JSON.stringify(data) }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['students'] }),
  });
}

// Courses
export function useCourses() {
  return useQuery<Course[]>({
    queryKey: ['courses'],
    queryFn: () => fetchApi('/api/courses'),
  });
}

export function useCreateCourse() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: any) =>
      fetchApi('/api/courses', { method: 'POST', body: JSON.stringify(data) }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['courses'] }),
  });
}

// Announcements
export function useAnnouncements() {
  return useQuery<Announcement[]>({
    queryKey: ['announcements'],
    queryFn: () => fetchApi('/api/announcements'),
  });
}

export function useCreateAnnouncement() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: any) =>
      fetchApi('/api/announcements', { method: 'POST', body: JSON.stringify(data) }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['announcements'] }),
  });
}

// Assignments
export function useAssignments(courseId?: string) {
  const params = courseId ? `?courseId=${courseId}` : '';
  return useQuery<Assignment[]>({
    queryKey: ['assignments', courseId],
    queryFn: () => fetchApi(`/api/assignments${params}`),
  });
}

export function useCreateAssignment() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: any) =>
      fetchApi('/api/assignments', { method: 'POST', body: JSON.stringify(data) }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['assignments'] }),
  });
}

// Grades
export function useGrades(studentId?: string) {
  const params = studentId ? `?studentId=${studentId}` : '';
  return useQuery<Grade[]>({
    queryKey: ['grades', studentId],
    queryFn: () => fetchApi(`/api/grades${params}`),
  });
}

export function useCreateGrade() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: any) =>
      fetchApi('/api/grades', { method: 'POST', body: JSON.stringify(data) }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['grades'] }),
  });
}

// Attendance
export function useAttendance(courseId?: string, date?: string) {
  const params = new URLSearchParams();
  if (courseId) params.set('courseId', courseId);
  if (date) params.set('date', date);
  const qs = params.toString();
  return useQuery<Attendance[]>({
    queryKey: ['attendance', courseId, date],
    queryFn: () => fetchApi(`/api/attendance${qs ? `?${qs}` : ''}`),
  });
}

export function useCreateAttendance() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: any) =>
      fetchApi('/api/attendance', { method: 'POST', body: JSON.stringify(data) }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['attendance'] }),
  });
}

// Timetable
export function useTimetable() {
  return useQuery<Timetable[]>({
    queryKey: ['timetable'],
    queryFn: () => fetchApi('/api/timetable'),
  });
}

export function useCreateTimetableEntry() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: any) =>
      fetchApi('/api/timetable', { method: 'POST', body: JSON.stringify(data) }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['timetable'] }),
  });
}

// Resources
export function useResources(category?: string) {
  const params = category ? `?category=${category}` : '';
  return useQuery<Resource[]>({
    queryKey: ['resources', category],
    queryFn: () => fetchApi(`/api/resources${params}`),
  });
}

export function useCreateResource() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: any) =>
      fetchApi('/api/resources', { method: 'POST', body: JSON.stringify(data) }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['resources'] }),
  });
}

// Chat
export function useChats() {
  return useQuery<Chat[]>({
    queryKey: ['chats'],
    queryFn: () => fetchApi('/api/chat'),
  });
}

export function useChatMessages(chatId?: string) {
  return useQuery<Message[]>({
    queryKey: ['chat-messages', chatId],
    queryFn: () => fetchApi(`/api/chat/messages?chatId=${chatId}`),
    enabled: !!chatId,
    refetchInterval: 5000,
  });
}

export function useSendMessage() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: any) =>
      fetchApi('/api/chat/messages', { method: 'POST', body: JSON.stringify(data) }),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['chat-messages', variables.chatId] });
      queryClient.invalidateQueries({ queryKey: ['chats'] });
    },
  });
}

export function useCreateChat() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: any) =>
      fetchApi('/api/chat', { method: 'POST', body: JSON.stringify(data) }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['chats'] }),
  });
}

// Notifications
export function useNotifications(unreadOnly = false) {
  return useQuery<Notification[]>({
    queryKey: ['notifications', unreadOnly],
    queryFn: () => fetchApi(`/api/notifications${unreadOnly ? '?unreadOnly=true' : ''}`),
    refetchInterval: 30000,
  });
}

export function useMarkNotificationRead() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) =>
      fetchApi('/api/notifications', { method: 'PATCH', body: JSON.stringify({ id, isRead: true }) }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['notifications'] }),
  });
}

export function useMarkAllNotificationsRead() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: () =>
      fetchApi('/api/notifications', { method: 'PATCH', body: JSON.stringify({ markAllRead: true }) }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['notifications'] }),
  });
}

export function useDeleteNotification() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) =>
      fetchApi(`/api/notifications?id=${id}`, { method: 'DELETE' }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['notifications'] }),
  });
}

// Billing
export function useBillingInfo() {
  return useQuery<BillingInfo>({
    queryKey: ['billing'],
    queryFn: () => fetchApi('/api/billing'),
  });
}

export function useBillingAction() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (data: { action: string; studentLimit?: number; paymentMethod?: string }) => {
      const action = data.action.toLowerCase();
      const payload: Record<string, unknown> = { action };
      if (data.studentLimit) payload.studentLimit = data.studentLimit;
      if (data.paymentMethod) payload.paymentMethod = data.paymentMethod;
      return fetchApi<{ paymentUrl?: string; reference?: string; success?: boolean }>(
        '/api/billing',
        { method: 'POST', body: JSON.stringify(payload) }
      );
    },
    onSuccess: (response) => {
      queryClient.invalidateQueries({ queryKey: ['billing'] });
      if (response?.paymentUrl && typeof window !== 'undefined') {
        window.location.href = response.paymentUrl;
      }
    },
  });
}

// Birthdays
export function useBirthdays() {
  return useQuery<any[]>({
    queryKey: ['birthdays'],
    queryFn: () => fetchApi('/api/birthdays'),
  });
}

export function useUpdateBirthdaySettings() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: Partial<BirthdaySettings>) =>
      fetchApi('/api/birthdays', { method: 'PATCH', body: JSON.stringify(data) }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['birthdays'] }),
  });
}

// Super Admin
export function useSuperAdminStats() {
  return useQuery<SuperAdminStats>({
    queryKey: ['superadmin-stats'],
    queryFn: () => fetchApi('/api/superadmin'),
  });
}

export function useSuperAdminWorkspaces(params?: { status?: string; search?: string; page?: number }) {
  const searchParams = new URLSearchParams();
  if (params?.status) searchParams.set('status', params.status);
  if (params?.search) searchParams.set('search', params.search);
  if (params?.page) searchParams.set('page', String(params.page));
  const qs = searchParams.toString();
  return useQuery<PaginatedResponse<Workspace>>({
    queryKey: ['superadmin-workspaces', params],
    queryFn: () => fetchApi(`/api/superadmin/workspaces${qs ? `?${qs}` : ''}`),
  });
}

export function useSuperAdminPayments(params?: { status?: string; page?: number }) {
  const searchParams = new URLSearchParams();
  if (params?.status) searchParams.set('status', params.status);
  if (params?.page) searchParams.set('page', String(params.page));
  const qs = searchParams.toString();
  return useQuery<PaginatedResponse<Payment>>({
    queryKey: ['superadmin-payments', params],
    queryFn: () => fetchApi(`/api/superadmin/payments${qs ? `?${qs}` : ''}`),
  });
}

export function useSuperAdminAnalytics() {
  return useQuery<any>({
    queryKey: ['superadmin-analytics'],
    queryFn: () => fetchApi('/api/superadmin/analytics'),
  });
}

export function useSuperAdminBroadcasts() {
  return useQuery<AdminBroadcast[]>({
    queryKey: ['superadmin-broadcasts'],
    queryFn: () => fetchApi('/api/superadmin/broadcasts'),
  });
}

export function useSendBroadcast() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: any) =>
      fetchApi('/api/superadmin/broadcasts', { method: 'POST', body: JSON.stringify(data) }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['superadmin-broadcasts'] }),
  });
}

export function useWorkspaceAction() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ workspaceId, action, data }: { workspaceId: string; action: string; data?: any }) =>
      fetchApi(`/api/superadmin/workspaces`, {
        method: 'PATCH',
        body: JSON.stringify({ workspaceId, action, ...data }),
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['superadmin-workspaces'] });
      queryClient.invalidateQueries({ queryKey: ['superadmin-stats'] });
    },
  });
}

export function useSuperAdminReports() {
  return useQuery<any>({
    queryKey: ['superadmin-reports'],
    queryFn: () => fetchApi('/api/superadmin/reports'),
  });
}
