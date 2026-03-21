/**
 * Seed script: creates 20 realistic tutor profiles for development
 * Run with: npx ts-node -r tsconfig-paths/register src/lib/db/seed.ts
 * Or add to package.json script: "seed": "npx ts-node ..."
 */

import mongoose from 'mongoose'
import bcrypt from 'bcryptjs'

// Connect to MongoDB
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/tutorai'

const tutorData = [
  {
    name: 'Dr. Sarah Chen',
    email: 'sarah.chen@example.com',
    headline: 'PhD Mathematician | 10+ Years Teaching Calculus & Linear Algebra',
    bio: 'I hold a PhD in Mathematics from MIT and have spent over a decade helping students from high school through graduate level master complex mathematical concepts. My teaching philosophy centers on building intuition before formulas — when you understand why math works, the how becomes natural. I specialize in calculus, linear algebra, differential equations, and SAT/ACT math prep.',
    subjects: ['mathematics', 'calculus', 'linear algebra', 'sat prep'],
    educationLevel: 'phd',
    hourlyRate: 15000,
    city: 'Cambridge', state: 'MA',
    rating: 4.9, reviews: 142, sessions: 380,
    teachingMode: 'both',
  },
  {
    name: 'Marcus Johnson',
    email: 'marcus.j@example.com',
    headline: 'Physics & Engineering Tutor | Making Complex Concepts Click',
    bio: 'As a former NASA engineer turned educator, I bring real-world context to physics and engineering subjects. I\'ve tutored over 200 students ranging from AP Physics students to college engineering majors. My sessions are interactive — we solve problems together using real examples from aerospace, robotics, and everyday life.',
    subjects: ['physics', 'engineering', 'mathematics', 'ap physics'],
    educationLevel: 'master',
    hourlyRate: 12000,
    city: 'Houston', state: 'TX',
    rating: 4.8, reviews: 98, sessions: 225,
    teachingMode: 'online',
  },
  {
    name: 'Emily Rodriguez',
    email: 'emily.rod@example.com',
    headline: 'English & Writing Coach | Published Author | SAT Verbal Expert',
    bio: 'As a published author and former AP English teacher with 8 years of experience, I help students fall in love with language. Whether you\'re struggling with essay structure, literary analysis, or standardized test verbal sections, I\'ll give you the tools and confidence to excel. I specialize in college application essays and have helped 50+ students get into their dream schools.',
    subjects: ['english', 'writing', 'sat prep', 'literature', 'college essays'],
    educationLevel: 'master',
    hourlyRate: 10000,
    city: 'Austin', state: 'TX',
    rating: 4.9, reviews: 178, sessions: 420,
    teachingMode: 'both',
  },
  {
    name: 'Dr. James Park',
    email: 'james.park@example.com',
    headline: 'Chemistry Professor | Organic Chemistry Specialist',
    bio: 'Teaching chemistry at the university level while tutoring students who find it challenging. I break down complex reactions, mechanisms, and concepts into digestible, logical steps. Organic chemistry is my specialty, but I teach general chemistry and AP Chemistry with equal enthusiasm.',
    subjects: ['chemistry', 'organic chemistry', 'ap chemistry', 'biology'],
    educationLevel: 'phd',
    hourlyRate: 13500,
    city: 'San Francisco', state: 'CA',
    rating: 4.7, reviews: 67, sessions: 156,
    teachingMode: 'online',
  },
  {
    name: 'Aisha Williams',
    email: 'aisha.w@example.com',
    headline: 'History & Social Studies Expert | Making History Come Alive',
    bio: 'With a Masters in American History and 6 years of teaching, I help students not just memorize dates but understand the stories, causes, and consequences that shape our world. I use primary sources, storytelling, and Socratic discussion to make history engaging and relevant.',
    subjects: ['history', 'american history', 'world history', 'social studies', 'ap history'],
    educationLevel: 'master',
    hourlyRate: 8500,
    city: 'Chicago', state: 'IL',
    rating: 4.8, reviews: 84, sessions: 198,
    teachingMode: 'both',
  },
  {
    name: 'Kevin Liu',
    email: 'kevin.liu@example.com',
    headline: 'Software Engineer | CS & Coding Tutor | Python, JavaScript, Java',
    bio: 'Senior software engineer at a FAANG company by day, passionate coding tutor by night. I teach computer science concepts from AP CS through data structures, algorithms, and interview prep. I focus on practical, industry-relevant skills alongside academic foundations.',
    subjects: ['computer science', 'python', 'javascript', 'java', 'data structures', 'algorithms'],
    educationLevel: 'bachelor',
    hourlyRate: 14000,
    city: 'Seattle', state: 'WA',
    rating: 4.9, reviews: 203, sessions: 467,
    teachingMode: 'online',
  },
  {
    name: 'Isabella Hernandez',
    email: 'bella.h@example.com',
    headline: 'Bilingual Spanish Tutor | Native Speaker | Conversational & Grammar',
    bio: 'Native Spanish speaker from Colombia with a degree in linguistics and 5 years of language tutoring. I teach conversational Spanish, grammar, and literature to students from beginners to advanced. My immersive approach gets students speaking confidently fast.',
    subjects: ['spanish', 'language arts', 'esl'],
    educationLevel: 'bachelor',
    hourlyRate: 7500,
    city: 'Miami', state: 'FL',
    rating: 4.8, reviews: 112, sessions: 280,
    teachingMode: 'both',
  },
  {
    name: 'Dr. Robert Kim',
    email: 'robert.kim@example.com',
    headline: 'Biology & Pre-Med Tutor | MCAT Preparation Expert',
    bio: 'MD candidate and biology PhD with deep expertise in cellular biology, genetics, anatomy, and MCAT preparation. I\'ve helped over 100 pre-med students improve their MCAT scores by an average of 12 points. My approach combines conceptual understanding with test-taking strategy.',
    subjects: ['biology', 'mcat prep', 'anatomy', 'genetics', 'pre-med'],
    educationLevel: 'phd',
    hourlyRate: 16000,
    city: 'Boston', state: 'MA',
    rating: 4.9, reviews: 91, sessions: 213,
    teachingMode: 'online',
  },
  {
    name: 'Natalie Foster',
    email: 'natalie.f@example.com',
    headline: 'Elementary & Middle School Math Specialist | Patient & Encouraging',
    bio: 'Certified elementary educator with 7 years of experience building strong math foundations in young learners. I specialize in making abstract concepts concrete and building confidence in students who struggle with math anxiety. My patient, step-by-step approach works especially well for students with learning differences.',
    subjects: ['mathematics', 'elementary math', 'middle school math', 'arithmetic'],
    educationLevel: 'bachelor',
    hourlyRate: 6500,
    city: 'Denver', state: 'CO',
    rating: 4.9, reviews: 156, sessions: 389,
    teachingMode: 'both',
    trialSessionFree: true,
  },
  {
    name: 'David Thompson',
    email: 'david.t@example.com',
    headline: 'Economics & Finance Tutor | CFA Charterholder',
    bio: 'CFA charterholder and economics professor helping students master micro/macroeconomics, AP Economics, and personal finance. I connect economic theory to real-world market events to make concepts memorable and practical.',
    subjects: ['economics', 'ap economics', 'finance', 'business', 'statistics'],
    educationLevel: 'master',
    hourlyRate: 11000,
    city: 'New York', state: 'NY',
    rating: 4.7, reviews: 73, sessions: 167,
    teachingMode: 'online',
  },
]

async function seed() {
  console.log('🌱 Starting seed...')
  await mongoose.connect(MONGODB_URI)
  console.log('✅ Connected to MongoDB')

  // Dynamic imports to avoid TypeScript issues in script context
  const { default: User } = await import('@/models/User')
  const { default: TutorProfile } = await import('@/models/TutorProfile')

  // Clean existing seed data
  await User.deleteMany({ email: { $regex: /@example\.com$/ } })
  await TutorProfile.deleteMany({})
  console.log('🧹 Cleaned existing seed data')

  const passwordHash = await bcrypt.hash('Tutor123!', 12)

  for (const tutor of tutorData) {
    const user = await User.create({
      name: tutor.name,
      email: tutor.email,
      passwordHash,
      role: 'tutor',
      emailVerified: true,
    })

    await TutorProfile.create({
      userId: user._id,
      headline: tutor.headline,
      bio: tutor.bio,
      subjects: tutor.subjects,
      educationLevel: tutor.educationLevel,
      education: [{ institution: 'University', degree: 'Degree', field: tutor.subjects[0] }],
      location: {
        city: tutor.city,
        state: tutor.state,
        country: 'US',
        timezone: 'America/New_York',
        teachingMode: tutor.teachingMode,
      },
      hourlyRate: tutor.hourlyRate,
      sessionDurations: [30, 60, 90],
      trialSessionFree: (tutor as { trialSessionFree?: boolean }).trialSessionFree || false,
      availability: [
        { dayOfWeek: 1, startTime: '09:00', endTime: '18:00' },
        { dayOfWeek: 3, startTime: '09:00', endTime: '18:00' },
        { dayOfWeek: 5, startTime: '09:00', endTime: '18:00' },
        { dayOfWeek: 6, startTime: '10:00', endTime: '16:00' },
      ],
      stats: {
        averageRating: tutor.rating,
        totalReviews: tutor.reviews,
        totalSessions: tutor.sessions,
        responseRate: 95,
        responseTime: 30,
      },
      tags: tutor.subjects,
      isApproved: true,
      isAvailable: true,
      isFeatured: tutor.rating >= 4.9,
    })

    console.log(`  ✅ Created tutor: ${tutor.name}`)
  }

  console.log(`\n🎉 Seed complete! Created ${tutorData.length} tutors.`)
  await mongoose.disconnect()
}

seed().catch(console.error)
