import { z } from 'zod'

// Auth schemas
export const loginSchema = z.object({
  email: z.string().email('Invalid email address'),
  password: z.string().min(8, 'Password must be at least 8 characters'),
})

export const registerSchema = z.object({
  email: z.string().email('Invalid email address'),
  password: z.string().min(8, 'Password must be at least 8 characters'),
  confirmPassword: z.string(),
  firstName: z.string().min(1, 'First name is required'),
  lastName: z.string().min(1, 'Last name is required'),
  role: z.enum(['STUDENT', 'PARENT', 'ADVISOR']),
  phone: z.string().optional(),
}).refine((data) => data.password === data.confirmPassword, {
  message: "Passwords don't match",
  path: ['confirmPassword'],
})

// Profile schemas
export const profileSchema = z.object({
  dateOfBirth: z.string().transform(str => new Date(str)),
  ssn: z.string().regex(/^\d{3}-\d{2}-\d{4}$/, 'Invalid SSN format'),
  studentId: z.string().optional(),
  gpa: z.number().min(0).max(4.0),
  satScore: z.number().min(400).max(1600).optional(),
  actScore: z.number().min(1).max(36).optional(),
  major: z.string(),
  expectedGraduation: z.string().transform(str => new Date(str)),
  
  // Address
  street: z.string().min(1),
  city: z.string().min(1),
  state: z.string().length(2),
  zipCode: z.string().regex(/^\d{5}(-\d{4})?$/),
  
  // Financial
  householdIncome: z.number().min(0),
  householdSize: z.number().min(1),
  dependents: z.number().min(0),
  taxFilingStatus: z.enum(['Single', 'Married Filing Jointly', 'Married Filing Separately', 'Head of Household']),
  
  // Demographics
  ethnicity: z.string().optional(),
  firstGeneration: z.boolean(),
  veteranStatus: z.boolean(),
  disabilityStatus: z.boolean(),
})

// Document upload schema
export const documentUploadSchema = z.object({
  type: z.enum(['TAX_RETURN', 'W2', 'TRANSCRIPT', 'BANK_STATEMENT', 'OTHER']),
  file: z.any(), // File validation happens on the server
})

// Scholarship filter schema
export const scholarshipFilterSchema = z.object({
  minAmount: z.number().optional(),
  maxAmount: z.number().optional(),
  deadline: z.string().optional(),
  major: z.string().optional(),
  needBased: z.boolean().optional(),
  meritBased: z.boolean().optional(),
  state: z.string().optional(),
})

// Essay generation schema
export const essayGenerationSchema = z.object({
  scholarshipId: z.string(),
  prompt: z.string(),
  wordLimit: z.number().min(50).max(5000),
  additionalContext: z.string().optional(),
})

// Application submission schema
export const applicationSubmissionSchema = z.object({
  scholarshipId: z.string(),
  essayId: z.string().optional(),
  documents: z.array(z.string()),
  agreedToTerms: z.boolean().refine(val => val === true, {
    message: 'You must agree to the terms',
  }),
})

// Appeal schema
export const appealSchema = z.object({
  collegeName: z.string().min(1),
  originalAward: z.number().min(0),
  requestedAmount: z.number().min(0),
  reason: z.string().min(50, 'Please provide a detailed reason'),
  competingOffers: z.array(z.object({
    college: z.string(),
    amount: z.number(),
  })).optional(),
})

export type LoginInput = z.infer<typeof loginSchema>
export type RegisterInput = z.infer<typeof registerSchema>
export type ProfileInput = z.infer<typeof profileSchema>
export type DocumentUploadInput = z.infer<typeof documentUploadSchema>
export type ScholarshipFilterInput = z.infer<typeof scholarshipFilterSchema>
export type EssayGenerationInput = z.infer<typeof essayGenerationSchema>
export type ApplicationSubmissionInput = z.infer<typeof applicationSubmissionSchema>
export type AppealInput = z.infer<typeof appealSchema>