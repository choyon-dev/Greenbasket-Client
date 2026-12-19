import { useMutation, useQuery } from '@tanstack/react-query';
import { z } from 'zod';
import { apiCommand, apiRequest } from '@/lib/api-client';
import { useAdminMutation } from '@/lib/use-admin-mutation';

const staffMemberSchema = z.object({
  id: z.string(),
  name: z.string(),
  email: z.string(),
  staffType: z.string().nullable(),
  status: z.enum(['active', 'inactive']),
  createdAt: z.string(),
});

const staffTypeSchema = z.object({
  value: z.string(),
  label: z.string(),
  description: z.string(),
});

const invitationSchema = z.object({
  id: z.string(),
  email: z.string(),
  staffType: z.string(),
  expiresAt: z.string(),
});

const sentInvitationSchema = invitationSchema.extend({
  link: z.string(),
  isEmailSent: z.boolean(),
});

export type StaffMember = z.infer<typeof staffMemberSchema>;
export type StaffType = z.infer<typeof staffTypeSchema>;
export type Invitation = z.infer<typeof invitationSchema>;
export type SentInvitation = z.infer<typeof sentInvitationSchema>;

export function useStaff() {
  return useQuery({
    queryKey: ['admin', 'staff'],
    queryFn: ({ signal }) =>
      apiRequest('/admin/staff', {
        schema: z.object({
          staff: z.array(staffMemberSchema),
          staffTypes: z.array(staffTypeSchema),
        }),
        signal,
      }),
  });
}

export function useChangeStaff(id: string, onChanged: () => void) {
  return useAdminMutation({
    mutationFn: (body: { staffType?: string; status?: string; password: string }) =>
      apiRequest(`/admin/staff/${id}`, { method: 'PATCH', body, schema: staffMemberSchema }),
    onSuccess: onChanged,
  });
}

export function useInvitations() {
  return useQuery({
    queryKey: ['admin', 'staff-invitations'],
    queryFn: ({ signal }) =>
      apiRequest('/admin/staff/invitations', { schema: z.array(invitationSchema), signal }),
  });
}

export function useInviteStaff() {
  return useAdminMutation({
    mutationFn: (body: { email: string; staffType: string; password: string }) =>
      apiRequest('/admin/staff/invitations', {
        method: 'POST',
        body,
        schema: sentInvitationSchema,
      }),
  });
}

/** Creates a new link. The old one stops working. */
export function useRenewInvitation(id: string) {
  return useAdminMutation({
    mutationFn: (body: { password: string }) =>
      apiRequest(`/admin/staff/invitations/${id}/resend`, {
        method: 'POST',
        body,
        schema: sentInvitationSchema,
      }),
  });
}

export function useWithdrawInvitation() {
  return useAdminMutation({
    mutationFn: (id: string) => apiCommand(`/admin/staff/invitations/${id}`, { method: 'DELETE' }),
  });
}

/** For the invited person, who has no account yet. */
export function useInvitation(token: string) {
  return useQuery({
    queryKey: ['staff-invitation', token],
    queryFn: ({ signal }) =>
      apiRequest('/staff-invitations/check', {
        method: 'POST',
        body: { token },
        schema: z.object({ email: z.string(), staffTypeLabel: z.string() }),
        signal,
      }),
    enabled: token !== '',
    staleTime: Infinity,
  });
}

export function useAcceptInvitation(onAccepted: (values: AcceptInvitation) => Promise<void>) {
  return useMutation({
    mutationFn: async (values: AcceptInvitation) => {
      const { token, name, password } = values;
      await apiRequest('/staff-invitations/accept', {
        method: 'POST',
        body: { token, name, password },
        schema: z.object({ email: z.string() }),
      });
      await onAccepted(values);
    },
  });
}

export interface AcceptInvitation {
  token: string;
  name: string;
  password: string;
}
