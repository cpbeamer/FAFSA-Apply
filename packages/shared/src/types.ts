export interface User {
  id: string
  email: string
  role: UserRole
  firstName: string
  lastName: string
  phone?: string
  emailVerified: boolean
  createdAt: Date
  updatedAt: Date
}

export type UserRole = 'STUDENT' | 'PARENT' | 'ADVISOR' | 'AUDITOR' | 'ADMIN'

export type ApplicationStatus = 
  | 'DRAFT'
  | 'SUBMITTED'
  | 'IN_REVIEW'
  | 'AWARDED'
  | 'REJECTED'
  | 'WITHDRAWN'

export type DocumentType = 
  | 'TAX_RETURN'
  | 'W2'
  | 'TRANSCRIPT'
  | 'BANK_STATEMENT'
  | 'OTHER'

export interface ApiResponse<T = any> {
  success: boolean
  data?: T
  error?: string
  message?: string
}

export interface PaginatedResponse<T> {
  items: T[]
  total: number
  page: number
  pageSize: number
  totalPages: number
}

export interface DashboardStats {
  totalApplications: number
  submittedApplications: number
  awardedScholarships: number
  totalAwardAmount: number
  pendingDeadlines: number
  matchedScholarships: number
  profileCompleteness: number
}

export interface ScholarshipMatch {
  id: string
  scholarship: {
    id: string
    name: string
    provider: string
    amount: number
    deadline: Date
    description: string
    essayRequired: boolean
  }
  matchScore: number
  eligibility: Record<string, any>
  recommended: boolean
}

export interface ApplicationDetails {
  id: string
  scholarshipName: string
  provider: string
  amount: number
  status: ApplicationStatus
  deadline: Date
  submittedAt?: Date
  confirmationNumber?: string
  awardAmount?: number
  awardDate?: Date
  essay?: {
    id: string
    status: string
    wordCount: number
  }
  documentsSubmitted: string[]
}

export interface NotificationItem {
  id: string
  type: 'deadline' | 'status_change' | 'new_match' | 'document_required'
  title: string
  message: string
  data?: any
  read: boolean
  createdAt: Date
}

export interface AuditLogEntry {
  id: string
  userId?: string
  userName?: string
  action: string
  entityType: string
  entityId: string
  details: any
  timestamp: Date
  ipAddress?: string
}