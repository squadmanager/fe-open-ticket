import type { Ticket, TicketDepartment, TicketPriority, TicketStatus } from '~/types/ticket'

export function mapAttachmentType(mimeType: string): 'pdf' | 'image' | 'video' | 'document' | 'other' {
  if (mimeType === 'application/pdf') return 'pdf'
  if (mimeType?.startsWith('image/')) return 'image'
  if (mimeType === 'video/mp4') return 'video'
  return 'other'
}

function getInitials(name: string): string {
  return name
    .split(' ')
    .map((n: string) => n[0])
    .join('')
    .toUpperCase()
    .slice(0, 2)
}

export function mapApiTicket(apiTicket: any): Ticket {
  const statusMap: Record<string, TicketStatus> = {
    waiting_approval: 'waiting_approval',
    open: 'open',
    closed: 'closed',
    rejected: 'rejected',
  }
  const priorityMap: Record<string, TicketPriority> = {
    low: 'low',
    medium: 'medium',
    high: 'high',
  }
  const departmentMap: Record<string, TicketDepartment> = {
    hr: 'hr',
    crm: 'crm',
    urbana: 'urbana',
    serva: 'serva',
    support: 'support',
  }

  return {
    id: apiTicket.id,
    code: apiTicket.code,
    subject: apiTicket.subject,
    description: apiTicket.description || '',
    status: statusMap[apiTicket.status] || 'open',
    priority: priorityMap[apiTicket.priority] || 'medium',
    department: departmentMap[apiTicket.department] || 'crm',
    customer: {
      id: String(apiTicket.customer.id),
      name: apiTicket.customer.name,
      email: apiTicket.customer.username,
      avatar: apiTicket.customer.avatar || undefined,
      initials: getInitials(apiTicket.customer.name),
    },
    messages: (apiTicket.messages || []).map((msg: any) => ({
      id: msg.id,
      user: {
        id: String(msg.user.id),
        name: msg.user.name,
        email: msg.user.username,
        avatar: msg.user.avatar || undefined,
        initials: getInitials(msg.user.name),
      },
      content: msg.content,
      createdAt: msg.created_at,
      attachments: (msg.attachments || []).map((att: any, idx: number) => ({
        id: att.id != null ? String(att.id) : `${msg.id}-att-${idx}`,
        name: att.name || `File ${idx + 1}`,
        size: att.size || 0,
        type: mapAttachmentType(att.type),
        url: att.url || '#',
      })),
    })),
    createdAt: apiTicket.created_at,
    updatedAt: apiTicket.updated_at,
    attachments: (apiTicket.attachments || []).map((att: any, idx: number) => ({
      id: att.id != null ? String(att.id) : `ticket-att-${idx}`,
      name: att.name || `File ${idx + 1}`,
      size: att.size || 0,
      type: mapAttachmentType(att.type),
      url: att.url || '#',
    })),
    reasonHighPriority: apiTicket.reason_high_priority || null,
    reasonApproval: apiTicket.reason_approval || null,
    dateTimeApproval: apiTicket.date_time_approval || null,
  }
}
