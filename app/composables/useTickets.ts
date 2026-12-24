import { useTicketsStore } from '~/stores/tickets'
import { useTicketApi } from '~/composables/useTicketApi'
import { mapApiTicket } from '~/utils/ticketMapper'

export function useTickets() {
  const store = useTicketsStore()

  const tickets = computed(() => store.filteredTickets)
  const selectedTicket = computed(() => store.selectedTicket)
  const openTicketCount = computed(() => store.openTicketCount)
  const isLoading = computed(() => store.isLoading)
  const hasMore = computed(() => store.hasMore)
  const total = computed(() => store.total)

  const searchQuery = computed({
    get: () => store.searchQuery,
    set: (value: string) => store.setSearchQuery(value),
  })

  const filterStatus = computed({
    get: () => store.filterStatus,
    set: (value: string | null) => store.setFilterStatus(value),
  })

  const filterPriority = computed({
    get: () => store.filterPriority,
    set: (value: string | null) => store.setFilterPriority(value),
  })

  function selectTicket(id: string) {
    store.selectTicket(id)
  }

  function loadMore() {
    store.loadMore()
  }

  function resetAndFetch() {
    store.resetAndFetch()
  }

  async function createTicket(data: {
    title: string
    description: string
    priorityId: number
    appId: number
    highPriorityReason: string
    attachments: File[]
  }) {
    const api = useTicketApi()
    const formData = new FormData()
    formData.append('title', data.title)
    formData.append('description', data.description)
    formData.append('priority_id', String(data.priorityId))
    formData.append('app_id', String(data.appId))
    if (data.highPriorityReason) {
      formData.append('reason_high_priority', data.highPriorityReason)
    }
    if (data.attachments.length > 0) {
      data.attachments.forEach((file) => {
        formData.append('attachments[]', file)
      })
    }

    const response = await api.createTicket(formData)
    const mapped = mapApiTicket(response.data)
    store.addTicket(mapped)
    store.selectTicket(mapped.id)
    return mapped
  }

  async function updateTicket(id: string, data: {
    title: string
    description: string
    priorityId: number
    highPriorityReason: string
    attachments: File[]
    existingAttachments?: string[]
  }) {
    const api = useTicketApi()
    const formData = new FormData()
    formData.append('title', data.title)
    formData.append('description', data.description)
    formData.append('priority_id', String(data.priorityId))
    if (data.highPriorityReason) {
      formData.append('reason_high_priority', data.highPriorityReason)
    }
    if (data.existingAttachments && data.existingAttachments.length > 0) {
      data.existingAttachments.forEach((id) => {
        formData.append('existing_attachment_ids[]', id)
      })
    }
    if (data.attachments.length > 0) {
      data.attachments.forEach((file) => {
        formData.append('attachments[]', file)
      })
    }

    const response = await api.updateTicket(id, formData)
    const mapped = mapApiTicket(response.data)
    store.updateTicketInList(mapped)
    return mapped
  }

  async function deleteTicket(id: string) {
    const api = useTicketApi()
    await api.deleteTicket(id)
    store.removeTicket(id)
  }

  async function approveTicket(id: string, reason: string) {
    const api = useTicketApi()
    const response = await api.approveTicket(id, reason)
    const mapped = mapApiTicket(response.data)
    store.updateTicketInList(mapped)
    return mapped
  }

  async function rejectTicket(id: string, reason: string) {
    const api = useTicketApi()
    const response = await api.rejectTicket(id, reason)
    const mapped = mapApiTicket(response.data)
    store.updateTicketInList(mapped)
    return mapped
  }

  async function closeTicket(id: string) {
    const api = useTicketApi()
    const response = await api.closeTicket(id)
    const mapped = mapApiTicket(response.data)
    store.updateTicketInList(mapped)
    return mapped
  }

  async function reopenTicket(id: string) {
    const api = useTicketApi()
    const response = await api.reopenTicket(id)
    const mapped = mapApiTicket(response.data)
    store.updateTicketInList(mapped)
    return mapped
  }

  function formatFileSize(bytes: number): string {
    if (bytes < 1024) return `${bytes} B`
    if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
  }

  function formatRelativeTime(dateString: string): string {
    const date = new Date(dateString)
    const now = new Date()
    const diffMs = now.getTime() - date.getTime()
    const diffMins = Math.floor(diffMs / 60000)
    const diffHours = Math.floor(diffMs / 3600000)
    const diffDays = Math.floor(diffMs / 86400000)

    if (diffMins < 1) return 'just now'
    if (diffMins < 60) return `${diffMins} min${diffMins > 1 ? 's' : ''} ago`
    if (diffHours < 24) return `${diffHours} hour${diffHours > 1 ? 's' : ''} ago`
    if (diffDays < 7) return `${diffDays} day${diffDays > 1 ? 's' : ''} ago`
    return date.toLocaleDateString('en-US', { day: 'numeric', month: 'short' })
  }

  function formatMessageDate(dateString: string): string {
    const date = new Date(dateString)
    const day = date.getDate()
    const suffix = getDaySuffix(day)
    const month = date.toLocaleDateString('en-US', { month: 'long' })
    const hours = date.getHours()
    const ampm = hours >= 12 ? 'pm' : 'am'
    const displayHours = hours % 12 || 12
    return `${day}${suffix} of ${month} at ${displayHours} ${ampm}`
  }

  function getDaySuffix(day: number): string {
    if (day >= 11 && day <= 13) return 'th'
    switch (day % 10) {
      case 1: return 'st'
      case 2: return 'nd'
      case 3: return 'rd'
      default: return 'th'
    }
  }

  return {
    tickets,
    selectedTicket,
    openTicketCount,
    searchQuery,
    filterStatus,
    filterPriority,
    isLoading,
    hasMore,
    total,
    selectTicket,
    loadMore,
    resetAndFetch,
    createTicket,
    updateTicket,
    deleteTicket,
    approveTicket,
    rejectTicket,
    closeTicket,
    reopenTicket,
    formatFileSize,
    formatRelativeTime,
    formatMessageDate,
  }
}
