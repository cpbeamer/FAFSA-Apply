import { PrismaClient, UserRole, ApplicationStatus, DocumentType } from '@prisma/client'
import * as argon2 from 'argon2'

const prisma = new PrismaClient()

async function hashPassword(password: string): Promise<string> {
  return argon2.hash(password)
}

async function main() {
  console.log('Starting seed...')

  // Create test users
  const studentUser = await prisma.user.upsert({
    where: { email: 'john.smith@example.com' },
    update: {},
    create: {
      email: 'john.smith@example.com',
      passwordHash: await hashPassword('password123'),
      role: UserRole.STUDENT,
      firstName: 'John',
      lastName: 'Smith',
      phone: '555-1234',
      emailVerified: true,
    },
  })

  const parentUser = await prisma.user.upsert({
    where: { email: 'mary.smith@example.com' },
    update: {},
    create: {
      email: 'mary.smith@example.com',
      passwordHash: await hashPassword('password123'),
      role: UserRole.PARENT,
      firstName: 'Mary',
      lastName: 'Smith',
      phone: '555-5678',
      emailVerified: true,
    },
  })

  const advisorUser = await prisma.user.upsert({
    where: { email: 'advisor@school.edu' },
    update: {},
    create: {
      email: 'advisor@school.edu',
      passwordHash: await hashPassword('password123'),
      role: UserRole.ADVISOR,
      firstName: 'Sarah',
      lastName: 'Johnson',
      emailVerified: true,
    },
  })

  // Create student profile
  const profile = await prisma.profile.upsert({
    where: { userId: studentUser.id },
    update: {},
    create: {
      userId: studentUser.id,
      dateOfBirth: new Date('2006-05-15'),
      ssn: 'encrypted_ssn_123456789',
      studentId: 'STU123456',
      gpa: 3.8,
      satScore: 1450,
      actScore: 32,
      major: 'Computer Science',
      expectedGraduation: new Date('2028-05-15'),
      street: '123 Main St',
      city: 'Springfield',
      state: 'IL',
      zipCode: '62701',
      householdIncome: 45000,
      householdSize: 4,
      dependents: 2,
      taxFilingStatus: 'Married Filing Jointly',
      activities: JSON.stringify([
        { name: 'Robotics Club', role: 'President', years: '2022-2024' },
        { name: 'Math Team', role: 'Member', years: '2021-2024' },
        { name: 'Volunteer Tutor', role: 'Tutor', years: '2023-2024' },
      ]),
      awards: JSON.stringify([
        { name: 'National Merit Semifinalist', year: '2023' },
        { name: 'State Math Competition - 2nd Place', year: '2023' },
        { name: 'AP Scholar with Distinction', year: '2023' },
      ]),
      volunteerHours: 150,
      workExperience: JSON.stringify([
        { company: 'Local Library', position: 'Assistant', duration: 'Summer 2023' },
      ]),
      ethnicity: 'Hispanic/Latino',
      firstGeneration: true,
      veteranStatus: false,
      disabilityStatus: false,
      profileComplete: true,
    },
  })

  // Create student relationship
  await prisma.student.upsert({
    where: { userId: studentUser.id },
    update: {},
    create: {
      userId: studentUser.id,
      profileId: profile.id,
      isDependent: true,
    },
  })

  // Create FAFSA form
  await prisma.fafsaForm.create({
    data: {
      profileId: profile.id,
      academicYear: '2024-2025',
      formData: JSON.stringify({
        personalInfo: {
          firstName: 'John',
          lastName: 'Smith',
          ssn: 'xxx-xx-6789',
          dateOfBirth: '2006-05-15',
        },
        financialInfo: {
          adjustedGrossIncome: 45000,
          federalTaxPaid: 3500,
          untaxedIncome: 0,
        },
      }),
      efc: 2500,
      status: 'COMPLETED',
      submittedAt: new Date('2024-01-15'),
    },
  })

  // Create CSS Profile
  await prisma.cssProfile.create({
    data: {
      profileId: profile.id,
      academicYear: '2024-2025',
      formData: JSON.stringify({
        personalInfo: {
          firstName: 'John',
          lastName: 'Smith',
        },
        financialInfo: {
          income: 45000,
          assets: 5000,
        },
      }),
      colleges: ['MIT', 'Stanford', 'Harvard', 'Yale'],
      status: 'COMPLETED',
      submittedAt: new Date('2024-01-20'),
    },
  })

  // Create scholarships
  const stemScholarship = await prisma.scholarship.create({
    data: {
      name: 'STEM Scholars Program',
      provider: 'National STEM Foundation',
      amount: 5000,
      deadline: new Date('2024-03-15'),
      description: 'Supporting future leaders in Science, Technology, Engineering, and Mathematics',
      eligibilityCriteria: JSON.stringify({
        gpa: 3.5,
        major: ['Computer Science', 'Engineering', 'Mathematics', 'Physics'],
        essayRequired: true,
      }),
      minGPA: 3.5,
      majors: ['Computer Science', 'Engineering', 'Mathematics', 'Physics'],
      meritBased: true,
      essayRequired: true,
      essayPrompt: 'Describe how you plan to use your STEM education to make a positive impact on society (500 words)',
      documentsRequired: ['transcript', 'recommendation_letter'],
    },
  })

  const rotaryScholarship = await prisma.scholarship.create({
    data: {
      name: 'Local Rotary Club Scholarship',
      provider: 'Springfield Rotary Club',
      amount: 1000,
      deadline: new Date('2024-04-01'),
      description: 'Supporting local students in their educational journey',
      eligibilityCriteria: JSON.stringify({
        gpa: 3.0,
        communityService: 100,
      }),
      minGPA: 3.0,
      states: ['IL'],
      needBased: true,
      essayRequired: true,
      essayPrompt: 'How has community service shaped your character? (300 words)',
      documentsRequired: ['transcript'],
    },
  })

  const firstGenGrant = await prisma.scholarship.create({
    data: {
      name: 'First Generation College Grant',
      provider: 'Education Foundation',
      amount: 2000,
      deadline: new Date('2024-04-15'),
      description: 'Supporting first-generation college students',
      eligibilityCriteria: JSON.stringify({
        firstGeneration: true,
        gpa: 3.0,
      }),
      minGPA: 3.0,
      demographics: JSON.stringify({ firstGeneration: true }),
      needBased: true,
      essayRequired: false,
      documentsRequired: ['transcript', 'fafsa_submission'],
    },
  })

  // Create scholarship matches
  await prisma.scholarshipMatch.create({
    data: {
      profileId: profile.id,
      scholarshipId: stemScholarship.id,
      matchScore: 95,
      eligibility: JSON.stringify({
        gpa: { required: 3.5, actual: 3.8, met: true },
        major: { required: 'STEM', actual: 'Computer Science', met: true },
        essay: { required: true, completed: false },
      }),
      recommended: true,
    },
  })

  await prisma.scholarshipMatch.create({
    data: {
      profileId: profile.id,
      scholarshipId: rotaryScholarship.id,
      matchScore: 88,
      eligibility: JSON.stringify({
        gpa: { required: 3.0, actual: 3.8, met: true },
        location: { required: 'IL', actual: 'IL', met: true },
        communityService: { required: 100, actual: 150, met: true },
      }),
      recommended: true,
    },
  })

  await prisma.scholarshipMatch.create({
    data: {
      profileId: profile.id,
      scholarshipId: firstGenGrant.id,
      matchScore: 100,
      eligibility: JSON.stringify({
        firstGeneration: { required: true, actual: true, met: true },
        gpa: { required: 3.0, actual: 3.8, met: true },
      }),
      recommended: true,
    },
  })

  // Create applications
  const stemApp = await prisma.application.create({
    data: {
      profileId: profile.id,
      scholarshipId: stemScholarship.id,
      status: ApplicationStatus.SUBMITTED,
      submittedAt: new Date('2024-02-01'),
      deadline: new Date('2024-03-15'),
      confirmationNumber: 'STEM-2024-001234',
      documentsSubmitted: ['transcript', 'recommendation_letter'],
    },
  })

  const rotaryApp = await prisma.application.create({
    data: {
      profileId: profile.id,
      scholarshipId: rotaryScholarship.id,
      status: ApplicationStatus.AWARDED,
      submittedAt: new Date('2024-02-15'),
      deadline: new Date('2024-04-01'),
      confirmationNumber: 'ROT-2024-005678',
      awardAmount: 1000,
      awardDate: new Date('2024-03-01'),
      documentsSubmitted: ['transcript'],
    },
  })

  // Create essays
  await prisma.essay.create({
    data: {
      applicationId: stemApp.id,
      scholarshipId: stemScholarship.id,
      prompt: stemScholarship.essayPrompt!,
      content: `As a computer science student, I am passionate about leveraging technology to solve real-world problems. My journey in STEM began in middle school when I joined the robotics club, where I discovered the power of programming to bring ideas to life.

Throughout high school, I have focused on developing applications that address community needs. I created a mobile app that connects local food banks with restaurants to reduce food waste, which has helped distribute over 5,000 meals to families in need. This project taught me that technology is not just about innovation, but about creating meaningful impact.

My goal is to pursue a degree in Computer Science with a focus on artificial intelligence and machine learning. I believe these technologies have immense potential to address global challenges, from climate change to healthcare accessibility. Specifically, I want to develop AI systems that can predict and prevent natural disasters, potentially saving thousands of lives.

Through the STEM Scholars Program, I will have the resources and mentorship to turn these aspirations into reality. I plan to use my education to bridge the gap between cutting-edge technology and practical solutions that benefit society, particularly underserved communities who often lack access to technological advancement.`,
      aiGenerated: true,
      wordCount: 195,
      status: 'SUBMITTED',
    },
  })

  await prisma.essay.create({
    data: {
      applicationId: rotaryApp.id,
      scholarshipId: rotaryScholarship.id,
      prompt: rotaryScholarship.essayPrompt!,
      content: `Community service has been the cornerstone of my personal growth and character development. Through 150+ hours of volunteer work, I have learned that true fulfillment comes not from personal achievements, but from lifting others up.

My most impactful experience has been tutoring underprivileged middle school students in mathematics. Watching a struggling student finally grasp a concept and seeing their confidence bloom has taught me patience, empathy, and the importance of education equity. One student, Maria, went from failing math to achieving a B+ average, and she recently told me she wants to become an engineer.

Additionally, organizing food drives for our local shelter has shown me the power of collective action. What started as a small initiative grew into a community-wide effort that now provides monthly supplies to over 100 families.

These experiences have shaped me into someone who seeks to understand others perspectives, values collaboration, and believes in the power of service to create positive change. They have instilled in me a lifelong commitment to giving back to my community.`,
      aiGenerated: true,
      wordCount: 165,
      status: 'SUBMITTED',
    },
  })

  // Create appeal
  await prisma.appeal.create({
    data: {
      profileId: profile.id,
      collegeName: 'State University',
      originalAward: 5000,
      requestedAmount: 10000,
      reason: 'Unmet financial need due to recent family medical expenses',
      competingOffers: JSON.stringify([
        { college: 'Community College', amount: 8000 },
        { college: 'Private University', amount: 12000 },
      ]),
      letterContent: `Dear Financial Aid Office,

I am writing to respectfully request a reconsideration of my financial aid package for the 2024-2025 academic year. While I am grateful for the $5,000 award, recent unforeseen circumstances have significantly impacted my family's financial situation.

My father was diagnosed with a chronic illness in January, resulting in substantial medical expenses and reduced income. These expenses, totaling over $20,000, were not reflected in our FAFSA submission as they occurred after filing.

Additionally, I have received more substantial aid offers from comparable institutions, including $12,000 from Private University. However, State University remains my first choice due to your exceptional Computer Science program and research opportunities.

I am requesting an additional $5,000 in grant aid, which would allow me to attend State University without placing undue financial burden on my family. I have attached documentation of our medical expenses and competing aid offers for your review.

Thank you for considering my appeal. State University has been my dream school, and I am committed to contributing to the campus community through academic excellence and service.

Sincerely,
John Smith`,
      status: 'DRAFT',
    },
  })

  // Create audit logs
  await prisma.auditLog.create({
    data: {
      userId: studentUser.id,
      action: 'CREATE',
      entityType: 'Profile',
      entityId: profile.id,
      details: JSON.stringify({
        action: 'Profile created',
        timestamp: new Date().toISOString(),
      }),
      ipAddress: '192.168.1.1',
      userAgent: 'Mozilla/5.0',
    },
  })

  await prisma.auditLog.create({
    data: {
      userId: studentUser.id,
      action: 'SUBMIT',
      entityType: 'Application',
      entityId: stemApp.id,
      details: JSON.stringify({
        action: 'Application submitted',
        scholarship: 'STEM Scholars Program',
        timestamp: new Date().toISOString(),
      }),
      ipAddress: '192.168.1.1',
      userAgent: 'Mozilla/5.0',
    },
  })

  // Create notifications
  await prisma.notification.create({
    data: {
      userId: studentUser.id,
      type: 'deadline',
      title: 'Scholarship Deadline Approaching',
      message: 'The STEM Scholars Program application deadline is in 2 weeks (March 15, 2024)',
      data: JSON.stringify({
        scholarshipId: stemScholarship.id,
        deadline: '2024-03-15',
      }),
    },
  })

  await prisma.notification.create({
    data: {
      userId: studentUser.id,
      type: 'status_change',
      title: 'Award Received!',
      message: 'Congratulations! You have been awarded the Local Rotary Club Scholarship ($1,000)',
      data: JSON.stringify({
        applicationId: rotaryApp.id,
        amount: 1000,
      }),
      read: true,
    },
  })

  console.log('Seed completed successfully!')
  console.log('Test credentials:')
  console.log('Student: john.smith@example.com / password123')
  console.log('Parent: mary.smith@example.com / password123')
  console.log('Advisor: advisor@school.edu / password123')
}

main()
  .catch((e) => {
    console.error('Seed failed:', e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })