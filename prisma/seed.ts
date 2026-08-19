import { PrismaClient, UserRole, UserStatus, JobStatus, EmploymentType, WorkplaceType, ExperienceLevel, ApplicationStatus } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Starting database seed for Local Solutions Job Portal...');

  // Clean existing data in reverse order of foreign keys
  await prisma.auditLog.deleteMany();
  await prisma.notification.deleteMany();
  await prisma.savedJob.deleteMany();
  await prisma.applicationTimeline.deleteMany();
  await prisma.application.deleteMany();
  await prisma.job.deleteMany();
  await prisma.jobCategory.deleteMany();
  await prisma.experience.deleteMany();
  await prisma.education.deleteMany();
  await prisma.candidateProfile.deleteMany();
  await prisma.employer.deleteMany();
  await prisma.session.deleteMany();
  await prisma.user.deleteMany();

  console.log('🧹 Cleaned existing records.');

  // Password hashes
  const adminPassword = await bcrypt.hash('Admin@123', 12);
  const employerPassword = await bcrypt.hash('Employer@123', 12);
  const candidatePassword = await bcrypt.hash('Candidate@123', 12);

  // 1. Create Admin
  const admin = await prisma.user.create({
    data: {
      name: 'Local Solutions Admin',
      email: 'admin@localsolutions.com',
      passwordHash: adminPassword,
      role: UserRole.ADMIN,
      status: UserStatus.ACTIVE,
      avatarUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
    },
  });

  console.log('👤 Created Admin user: admin@localsolutions.com');

  // 2. Create Employers
  const employer1User = await prisma.user.create({
    data: {
      name: 'Tariq Mehmood',
      email: 'hr@localsolutions.com',
      passwordHash: employerPassword,
      role: UserRole.EMPLOYER,
      status: UserStatus.ACTIVE,
      avatarUrl: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80',
      employer: {
        create: {
          companyName: 'Local Solutions',
          slug: 'local-solutions',
          tagline: 'Streamlining Local Business Operations & Retail Services',
          description: 'Local Solutions is a premier commercial operations and management enterprise delivering high-efficiency retail solutions, warehouse management, supply logistics, and workforce services across Pakistan.',
          industry: 'Retail & Business Operations',
          companySize: '51-200',
          location: 'Lahore, Pakistan',
          website: 'https://localsolutions.example.com',
          status: 'VERIFIED',
        },
      },
    },
    include: { employer: true },
  });

  const employer2User = await prisma.user.create({
    data: {
      name: 'Ayesha Siddiqui',
      email: 'recruiting@apexretail.pk',
      passwordHash: employerPassword,
      role: UserRole.EMPLOYER,
      status: UserStatus.ACTIVE,
      avatarUrl: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=150&auto=format&fit=crop&q=80',
      employer: {
        create: {
          companyName: 'Apex Retail Group',
          slug: 'apex-retail-group',
          tagline: 'Modern Departmental & Lifestyle Retail',
          description: 'Apex Retail Group operates multiple hypermarkets and fashion outlets with over 20 branches nationwide, offering competitive compensation and rapid career growth.',
          industry: 'Retail & Consumer Goods',
          companySize: '201-500',
          location: 'Karachi, Pakistan',
          website: 'https://apexretail.example.pk',
          status: 'VERIFIED',
        },
      },
    },
    include: { employer: true },
  });

  const employer3User = await prisma.user.create({
    data: {
      name: 'Zubair Akhtar',
      email: 'careers@logisticsflow.pk',
      passwordHash: employerPassword,
      role: UserRole.EMPLOYER,
      status: UserStatus.ACTIVE,
      avatarUrl: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150&auto=format&fit=crop&q=80',
      employer: {
        create: {
          companyName: 'Logistics Flow Pakistan',
          slug: 'logistics-flow-pakistan',
          tagline: 'Fast, Dependable Nationwide Supply Chain',
          description: 'Specializing in end-to-end warehousing, temperature-controlled distribution, and dispatch infrastructure for modern trade and FMCG distributors.',
          industry: 'Logistics & Supply Chain',
          companySize: '501-1000',
          location: 'Islamabad, Pakistan',
          website: 'https://logisticsflow.example.pk',
          status: 'VERIFIED',
        },
      },
    },
    include: { employer: true },
  });

  console.log('🏢 Created 3 Employers.');

  // 3. Create Categories
  const categoriesData = [
    { name: 'Retail', slug: 'retail', icon: '🛍️' },
    { name: 'Sales', slug: 'sales', icon: '📊' },
    { name: 'Store Supervision & Management', slug: 'management', icon: '👔' },
    { name: 'Inventory & Stock Control', slug: 'inventory', icon: '📦' },
    { name: 'Warehouse & Fulfillment', slug: 'warehouse', icon: '🏭' },
    { name: 'Customer Service & Support', slug: 'customer-service', icon: '🎧' },
    { name: 'Delivery & Dispatch', slug: 'delivery', icon: '🚚' },
    { name: 'Accounts & Administration', slug: 'accounts-admin', icon: '📋' },
    { name: 'Security & Facility Support', slug: 'security', icon: '🔒' },
    { name: 'Technology & IT Support', slug: 'technology', icon: '💻' },
  ];

  const categories = await Promise.all(
    categoriesData.map((cat) =>
      prisma.jobCategory.create({
        data: cat,
      })
    )
  );

  const catMap = new Map(categories.map((c) => [c.slug, c.id]));
  console.log('📑 Created Job Categories.');

  // 4. Create Candidates
  const candidate1 = await prisma.user.create({
    data: {
      name: 'John Doe',
      email: 'john.doe@example.com',
      passwordHash: candidatePassword,
      role: UserRole.CANDIDATE,
      status: UserStatus.ACTIVE,
      avatarUrl: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150&auto=format&fit=crop&q=80',
      phone: '+92 300 1234567',
      candidateProfile: {
        create: {
          headline: 'Experienced Retail Store Supervisor & Team Lead',
          bio: 'Energetic retail supervisor with 4+ years of experience leading shift teams, improving cash audit accuracy by 99%, and exceeding monthly sales targets in high-traffic department stores.',
          location: 'Lahore, Pakistan',
          profileCompletion: 95,
          skills: ['POS Operations', 'Cash Handling', 'Team Leadership', 'Inventory Reconciliation', 'Merchandising', 'Customer Resolution'],
          experiences: {
            create: [
              {
                jobTitle: 'Assistant Store Supervisor',
                company: 'HyperStar Pakistan',
                location: 'Lahore',
                startDate: new Date('2022-01-15'),
                isCurrent: true,
                description: 'Supervised a team of 14 cashiers and retail floor staff. Managed daily cash register balancing and customer dispute escalations.',
              },
              {
                jobTitle: 'Senior Sales Associate',
                company: 'Al-Fatah Department Store',
                location: 'Lahore',
                startDate: new Date('2020-03-01'),
                endDate: new Date('2021-12-31'),
                isCurrent: false,
                description: 'Provided exemplary floor customer assistance and contributed to exceeding store quarterly sales quota by 18%.',
              },
            ],
          },
          educations: {
            create: [
              {
                degree: 'Bachelor of Commerce (B.Com)',
                institution: 'Punjab University, Lahore',
                startDate: new Date('2016-09-01'),
                endDate: new Date('2020-06-30'),
                isCurrent: false,
                grade: '3.4 CGPA',
              },
            ],
          },
        },
      },
    },
    include: { candidateProfile: true },
  });

  const candidate2 = await prisma.user.create({
    data: {
      name: 'Sarah Khan',
      email: 'sarah.khan@example.com',
      passwordHash: candidatePassword,
      role: UserRole.CANDIDATE,
      status: UserStatus.ACTIVE,
      avatarUrl: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150&auto=format&fit=crop&q=80',
      phone: '+92 321 9876543',
      candidateProfile: {
        create: {
          headline: 'Inventory Controller & Warehouse Logistics Specialist',
          bio: 'Data-driven inventory professional specializing in ERP-based stock monitoring, cycle counting, loss prevention, and warehouse picking workflows.',
          location: 'Karachi, Pakistan',
          profileCompletion: 90,
          skills: ['Inventory ERP', 'Cycle Counting', 'Stock Auditing', 'Excel & VLOOKUP', 'FIFO/LIFO Management', 'Loss Prevention'],
          experiences: {
            create: [
              {
                jobTitle: 'Inventory Assistant',
                company: 'Metro Cash & Carry',
                location: 'Karachi',
                startDate: new Date('2021-06-01'),
                isCurrent: true,
                description: 'Executed weekly cycle counts across 12,000 SKUs. Reduced inventory shrinkage by 14% through improved return verification.',
              },
            ],
          },
          educations: {
            create: [
              {
                degree: 'BBA in Supply Chain Management',
                institution: 'IBA Karachi',
                startDate: new Date('2017-08-01'),
                endDate: new Date('2021-05-30'),
                isCurrent: false,
              },
            ],
          },
        },
      },
    },
    include: { candidateProfile: true },
  });

  const candidate3 = await prisma.user.create({
    data: {
      name: 'Ali Raza',
      email: 'ali.raza@example.com',
      passwordHash: candidatePassword,
      role: UserRole.CANDIDATE,
      status: UserStatus.ACTIVE,
      avatarUrl: 'https://images.unsplash.com/photo-1522075469751-3a6694fb2f61?w=150&auto=format&fit=crop&q=80',
      phone: '+92 333 5551234',
      candidateProfile: {
        create: {
          headline: 'Customer Support Representative & Help Desk Specialist',
          bio: 'Client-focused professional with 3+ years in multi-channel telephone, chat, and email support. Fluent in Urdu and English with a 98% CSAT rating.',
          location: 'Islamabad, Pakistan',
          profileCompletion: 85,
          skills: ['Customer Care', 'Zendesk / CRM', 'Complaint Resolution', 'Active Listening', 'Bilingual Communication', 'Order Tracking'],
          experiences: {
            create: [
              {
                jobTitle: 'Customer Care Representative',
                company: 'Touchstone Communications',
                location: 'Islamabad',
                startDate: new Date('2022-04-01'),
                isCurrent: true,
                description: 'Handled 70+ inbound customer inquiries and resolution tickets daily with first-call resolution rate of 88%.',
              },
            ],
          },
          educations: {
            create: [
              {
                degree: 'Intermediate in Computer Science (ICS)',
                institution: 'Punjab College Islamabad',
                startDate: new Date('2018-09-01'),
                endDate: new Date('2020-07-01'),
                isCurrent: false,
              },
            ],
          },
        },
      },
    },
  });

  const candidate4 = await prisma.user.create({
    data: {
      name: 'Fatima Noor',
      email: 'fatima.noor@example.com',
      passwordHash: candidatePassword,
      role: UserRole.CANDIDATE,
      status: UserStatus.ACTIVE,
      avatarUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
      phone: '+92 345 7778899',
      candidateProfile: {
        create: {
          headline: 'Accounts & Billing Assistant | QuickBooks & MS Excel',
          bio: 'Detail-oriented accounting professional with expertise in invoice reconciliation, vendor payment verification, payroll coordination, and bookkeeping.',
          location: 'Lahore, Pakistan',
          profileCompletion: 80,
          skills: ['QuickBooks', 'Accounts Payable', 'Invoicing', 'Bank Reconciliation', 'MS Excel', 'Tax Filing Basics'],
        },
      },
    },
  });

  console.log('🧑‍💼 Created 4 Candidates.');

  // 5. Create Realistic Jobs (10+ realistic jobs aligned with prompt)
  const jobsData = [
    {
      title: 'Store Supervisor',
      slug: 'store-supervisor-local-solutions-lahore',
      employerId: employer1User.employer!.id,
      categoryId: catMap.get('management')!,
      employmentType: EmploymentType.FULL_TIME,
      workplaceType: WorkplaceType.ON_SITE,
      location: 'Gulberg III, Lahore',
      salaryMin: 65000,
      salaryMax: 90000,
      salaryVisible: true,
      experienceLevel: ExperienceLevel.MID,
      status: JobStatus.PUBLISHED,
      publishedAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000),
      closingDate: new Date(Date.now() + 28 * 24 * 60 * 60 * 1000),
      description: 'Local Solutions is seeking an energetic, disciplined Store Supervisor to manage daily retail floor operations, lead a team of 10-15 associates, and maintain high standards of customer satisfaction and inventory integrity in our Lahore flagship facility.',
      responsibilities: [
        'Supervise daily opening and closing store procedures and cash registers',
        'Assign shift rosters and monitor attendance for floor sales and cashier staff',
        'Ensure visual merchandising standards, shelf replenishment, and product rotation',
        'Handle customer inquiries, feedback, and escalate complex concerns promptly',
        'Coordinate with the warehouse team for accurate stock receiving and audits',
      ],
      qualifications: [
        'Bachelor degree or equivalent intermediate with strong track record',
        '2+ years of supervisory experience in retail stores or supermarkets',
        'Demonstrated team leadership and conflict resolution capability',
        'Familiarity with modern POS systems and basic MS Excel reporting',
      ],
      skills: ['Team Leadership', 'POS Systems', 'Customer Service', 'Cash Reconciliation', 'Inventory Coordination'],
      benefits: ['Performance-based quarterly bonuses', 'Medical OPD allowance', 'Paid annual leave (18 days)', 'Staff store discounts'],
    },
    {
      title: 'Senior Cashier & POS Operator',
      slug: 'senior-cashier-pos-operator-local-solutions',
      employerId: employer1User.employer!.id,
      categoryId: catMap.get('retail')!,
      employmentType: EmploymentType.FULL_TIME,
      workplaceType: WorkplaceType.ON_SITE,
      location: 'DHA Phase 5, Lahore',
      salaryMin: 40000,
      salaryMax: 55000,
      salaryVisible: true,
      experienceLevel: ExperienceLevel.ENTRY,
      status: JobStatus.PUBLISHED,
      publishedAt: new Date(Date.now() - 4 * 24 * 60 * 60 * 1000),
      closingDate: new Date(Date.now() + 20 * 24 * 60 * 60 * 1000),
      description: 'We are hiring a dedicated and reliable Cashier to handle POS checkouts, debit/credit transactions, and daily register balancing. Fast-paced environment with room for rapid career growth.',
      responsibilities: [
        'Scan items accurately and process cash, card, and QR payment transactions',
        'Balance cash register drawer at the beginning and end of each shift with zero discrepancies',
        'Issue receipts, refunds, change, and stamp loyalty vouchers',
        'Greet shoppers warmly and maintain an organized checkout counter',
      ],
      qualifications: [
        'Intermediate / FA / F.Sc / I.Com or Matric with relevant experience',
        '1+ year experience operating retail POS registers',
        'Strong numerical ability and trustworthy track record',
      ],
      skills: ['Cash Handling', 'POS Software', 'Customer Greetings', 'Receipt Generation', 'Fast Typing'],
      benefits: ['On-time monthly salary', 'Overtime allowances', 'Annual bonus', 'Health insurance support'],
    },
    {
      title: 'Inventory & Stock Control Assistant',
      slug: 'inventory-stock-control-assistant-local-solutions',
      employerId: employer1User.employer!.id,
      categoryId: catMap.get('inventory')!,
      employmentType: EmploymentType.FULL_TIME,
      workplaceType: WorkplaceType.ON_SITE,
      location: 'Kot Lakhpat Industrial Area, Lahore',
      salaryMin: 45000,
      salaryMax: 65000,
      salaryVisible: true,
      experienceLevel: ExperienceLevel.MID,
      status: JobStatus.PUBLISHED,
      publishedAt: new Date(Date.now() - 6 * 24 * 60 * 60 * 1000),
      closingDate: new Date(Date.now() + 24 * 24 * 60 * 60 * 1000),
      description: 'Local Solutions is looking for a detail-oriented Inventory Assistant to track inbound stock deliveries, maintain SKU records, carry out physical cycle audits, and flag stock discrepancies.',
      responsibilities: [
        'Conduct routine cycle counts and monthly stock reconciliation',
        'Verify incoming shipments against purchase orders and delivery challans',
        'Update stock movements in our central inventory management software',
        'Identify damaged or near-expiry merchandise and record write-offs',
      ],
      qualifications: [
        'B.Com, BBA, or relevant diploma in inventory/warehousing',
        '1-3 years experience in stock control or warehouse documentation',
        'Proficiency in Microsoft Excel (VLOOKUP, basic formulas)',
      ],
      skills: ['Inventory Auditing', 'MS Excel', 'Stock Inward/Outward', 'ERP Data Entry', 'Discrepancy Reporting'],
      benefits: ['Fuel allowance / transport facility', 'Provident fund scheme', 'Annual performance increments'],
    },
    {
      title: 'Retail Sales Associate',
      slug: 'retail-sales-associate-apex-retail-group',
      employerId: employer2User.employer!.id,
      categoryId: catMap.get('sales')!,
      employmentType: EmploymentType.FULL_TIME,
      workplaceType: WorkplaceType.ON_SITE,
      location: 'Clifton, Karachi',
      salaryMin: 38000,
      salaryMax: 50000,
      salaryVisible: true,
      experienceLevel: ExperienceLevel.ENTRY,
      status: JobStatus.PUBLISHED,
      publishedAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000),
      closingDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
      description: 'Apex Retail Group is hiring dynamic Sales Associates for our flagship lifestyle branch. Assist customers in discovering top products, maintain display appeal, and achieve sales targets.',
      responsibilities: [
        'Welcome shoppers enthusiastically and assist with product recommendations',
        'Arrange displays, tag prices, and replenish shelves per merchandising guidelines',
        'Achieve personal and team monthly retail targets',
        'Answer customer questions regarding product features, warranties, and exchanges',
      ],
      qualifications: [
        'Matric / Intermediate in any discipline',
        'Pleasant communication skills in Urdu (conversational English is a plus)',
        'Fresh candidates with enthusiastic attitudes are encouraged to apply',
      ],
      skills: ['Product Demonstrations', 'Active Selling', 'Customer Service', 'Store Presentation', 'Stock Replenishment'],
      benefits: ['Commission on monthly sales quotas', 'Store discount vouchers', 'Paid training program'],
    },
    {
      title: 'Customer Service Representative (Inbound/Outbound)',
      slug: 'customer-service-representative-apex-retail',
      employerId: employer2User.employer!.id,
      categoryId: catMap.get('customer-service')!,
      employmentType: EmploymentType.FULL_TIME,
      workplaceType: WorkplaceType.HYBRID,
      location: 'Shahrah-e-Faisal, Karachi',
      salaryMin: 50000,
      salaryMax: 70000,
      salaryVisible: true,
      experienceLevel: ExperienceLevel.ENTRY,
      status: JobStatus.PUBLISHED,
      publishedAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000),
      closingDate: new Date(Date.now() + 15 * 24 * 60 * 60 * 1000),
      description: 'Support our omnichannel retail customers via phone calls, WhatsApp business, and email. Resolve order inquiries, refund claims, and delivery follow-ups with empathy.',
      responsibilities: [
        'Answer inbound customer queries regarding online orders, sizing, and store locations',
        'Coordinate with dispatch couriers to resolve delayed deliveries',
        'Log all customer interactions accurately inside Zendesk / CRM software',
        'Maintain an average customer satisfaction score above 90%',
      ],
      qualifications: [
        'Intermediate / Bachelors degree',
        '1+ year experience in a call center or customer support role',
        'Excellent verbal & written communication in Urdu & English',
      ],
      skills: ['Customer Support', 'CRM Software', 'Problem Solving', 'Complaint Resolution', 'Active Listening'],
      benefits: ['Hybrid work flexibility (2 days remote)', 'Night shift allowance where applicable', 'Medical OPD coverage'],
    },
    {
      title: 'Warehouse & Fulfillment Staff',
      slug: 'warehouse-fulfillment-staff-logistics-flow',
      employerId: employer3User.employer!.id,
      categoryId: catMap.get('warehouse')!,
      employmentType: EmploymentType.FULL_TIME,
      workplaceType: WorkplaceType.ON_SITE,
      location: 'I-9 Industrial Area, Islamabad',
      salaryMin: 35000,
      salaryMax: 48000,
      salaryVisible: true,
      experienceLevel: ExperienceLevel.ENTRY,
      status: JobStatus.PUBLISHED,
      publishedAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000),
      closingDate: new Date(Date.now() + 25 * 24 * 60 * 60 * 1000),
      description: 'Join Logistics Flow Pakistan as a warehouse fulfillment associate. Handle picking, packing, barcode scanning, and order preparation for dispatch.',
      responsibilities: [
        'Pick merchandise according to digital pick lists with zero errors',
        'Pack items safely in corrugated boxes with shipping labels attached',
        'Load and unload transport vans following safety protocols',
        'Keep warehouse aisles clean, organized, and compliant with safety guidelines',
      ],
      qualifications: [
        'Middle / Matric or equivalent',
        'Physical stamina and ability to stand and move throughout the shift',
        'Punctual, disciplined, and team-oriented work ethic',
      ],
      skills: ['Order Picking', 'Packaging', 'Barcode Scanning', 'Safety Protocols', 'Teamwork'],
      benefits: ['Daily meal provided', 'Overtime compensation', 'Safety gear provided', 'Annual bonus'],
    },
    {
      title: 'Delivery & Dispatch Coordinator',
      slug: 'delivery-dispatch-coordinator-logistics-flow',
      employerId: employer3User.employer!.id,
      categoryId: catMap.get('delivery')!,
      employmentType: EmploymentType.FULL_TIME,
      workplaceType: WorkplaceType.ON_SITE,
      location: 'Rawalpindi / Islamabad',
      salaryMin: 45000,
      salaryMax: 60000,
      salaryVisible: true,
      experienceLevel: ExperienceLevel.MID,
      status: JobStatus.PUBLISHED,
      publishedAt: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000),
      closingDate: new Date(Date.now() + 21 * 24 * 60 * 60 * 1000),
      description: 'Manage our fleet of local delivery riders and dispatch vans. Plan optimal delivery routes, track real-time proof of delivery, and resolve in-transit issues.',
      responsibilities: [
        'Dispatch daily delivery assignments to rider fleet and van drivers',
        'Monitor GPS tracking and delivery turnaround times',
        'Reconcile Cash-on-Delivery (COD) collections with riders at end-of-day',
        'Liaise with retail branch managers to verify dispatch schedules',
      ],
      qualifications: [
        'Intermediate / Graduation',
        '2+ years in logistics dispatch or courier route coordination',
        'Thorough knowledge of Twin Cities (Islamabad/Rawalpindi) geography',
      ],
      skills: ['Route Planning', 'COD Reconciliation', 'Fleet Management', 'Dispatch Operations', 'Google Maps Navigation'],
      benefits: ['Fuel allowance', 'Company mobile SIM & data package', 'Annual health insurance'],
    },
    {
      title: 'Accounts & Billing Assistant',
      slug: 'accounts-billing-assistant-local-solutions',
      employerId: employer1User.employer!.id,
      categoryId: catMap.get('accounts-admin')!,
      employmentType: EmploymentType.FULL_TIME,
      workplaceType: WorkplaceType.ON_SITE,
      location: 'Model Town, Lahore',
      salaryMin: 50000,
      salaryMax: 70000,
      salaryVisible: true,
      experienceLevel: ExperienceLevel.ENTRY,
      status: JobStatus.PUBLISHED,
      publishedAt: new Date(Date.now() - 8 * 24 * 60 * 60 * 1000),
      closingDate: new Date(Date.now() + 18 * 24 * 60 * 60 * 1000),
      description: 'Handle daily vendor invoice processing, petty cash management, sales reconciliation with bank statements, and assisting senior management with tax documentation.',
      responsibilities: [
        'Verify vendor bills against purchase orders and good receipts',
        'Maintain daily petty cash register and receipts voucher log',
        'Reconcile daily point-of-sale card transactions with merchant accounts',
        'Assist in preparing monthly payroll and withholding tax summaries',
      ],
      qualifications: [
        'B.Com / BBA (Finance) or equivalent accounting qualification',
        '1-2 years experience in bookkeeping or accounting desk',
        'Hands-on experience in QuickBooks and MS Excel formulas',
      ],
      skills: ['QuickBooks', 'Bank Reconciliation', 'Petty Cash', 'MS Excel', 'Invoice Verification'],
      benefits: ['Gratuity fund', 'Annual salary increment', 'Medical allowances'],
    },
    {
      title: 'Store Security & Facility Officer',
      slug: 'store-security-facility-officer-apex',
      employerId: employer2User.employer!.id,
      categoryId: catMap.get('security')!,
      employmentType: EmploymentType.FULL_TIME,
      workplaceType: WorkplaceType.ON_SITE,
      location: 'Tariq Road, Karachi',
      salaryMin: 35000,
      salaryMax: 45000,
      salaryVisible: true,
      experienceLevel: ExperienceLevel.ENTRY,
      status: JobStatus.PUBLISHED,
      publishedAt: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000),
      closingDate: new Date(Date.now() + 12 * 24 * 60 * 60 * 1000),
      description: 'Ensure premises security, CCTV monitoring, access control, and loss prevention across store entrances and staff checkpoints.',
      responsibilities: [
        'Monitor store entrances, exits, and parking security',
        'Check staff gate passes and customer electronic item receipts',
        'Operate and oversee store CCTV surveillance monitors',
        'Respond promptly to fire alarms or emergency evacuations',
      ],
      qualifications: [
        'Matriculation or retired armed forces personnel',
        'Clean background record and verifiable references',
        'Prior security / guard service experience preferred',
      ],
      skills: ['CCTV Monitoring', 'Access Control', 'Loss Prevention', 'Emergency Response', 'Vigilance'],
      benefits: ['Uniform provided', 'Duty meals', 'Social security benefits'],
    },
    {
      title: 'Store Manager — Retail Operations',
      slug: 'store-manager-retail-operations-local-solutions',
      employerId: employer1User.employer!.id,
      categoryId: catMap.get('management')!,
      employmentType: EmploymentType.FULL_TIME,
      workplaceType: WorkplaceType.ON_SITE,
      location: 'Faisal Town, Lahore',
      salaryMin: 110000,
      salaryMax: 160000,
      salaryVisible: true,
      experienceLevel: ExperienceLevel.SENIOR,
      status: JobStatus.PUBLISHED,
      publishedAt: new Date(Date.now() - 12 * 24 * 60 * 60 * 1000),
      closingDate: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000),
      description: 'Lead total store operations, P&L management, customer retention, employee training, and vendor relationship management for Local Solutions primary outlet.',
      responsibilities: [
        'Assume full accountability for store revenue, wastage control, and profitability',
        'Lead, mentor, and evaluate store supervisors, team leads, and cashier staff',
        'Manage local supplier contracts, promotional campaigns, and community events',
        'Ensure 100% adherence to legal compliance, food safety, and fire safety codes',
      ],
      qualifications: [
        'Bachelors or Masters in Business Administration / Management',
        '5+ years experience in retail store management with proven leadership',
        'Strong business acumen, data analysis, and negotiation skills',
      ],
      skills: ['Store Management', 'P&L Management', 'Staff Development', 'Visual Merchandising', 'Inventory Strategy'],
      benefits: ['Executive bonus package', 'Car allowance + fuel', 'Comprehensive family health insurance', 'Annual executive retreat'],
    },
    {
      title: 'IT & POS Systems Support Technician',
      slug: 'it-pos-systems-support-technician',
      employerId: employer1User.employer!.id,
      categoryId: catMap.get('technology')!,
      employmentType: EmploymentType.FULL_TIME,
      workplaceType: WorkplaceType.ON_SITE,
      location: 'Lahore, Pakistan',
      salaryMin: 55000,
      salaryMax: 75000,
      salaryVisible: true,
      experienceLevel: ExperienceLevel.MID,
      status: JobStatus.DRAFT,
      publishedAt: null,
      closingDate: null,
      description: 'Manage and maintain barcode scanners, thermal receipt printers, network routers, and retail point-of-sale terminals across our 4 local branches.',
      responsibilities: [
        'Troubleshoot POS software glitches and thermal receipt printer hardware',
        'Maintain local network routers, switches, and backup internet connections',
        'Perform daily database backups and POS terminal sync checks',
      ],
      qualifications: [
        'Diploma in IT / DAE or BS Computer Science',
        '1-2 years experience supporting hardware/networking and retail POS systems',
      ],
      skills: ['Hardware Troubleshooting', 'Networking', 'POS Terminal Setup', 'Windows OS Support', 'Data Backup'],
      benefits: ['Travel allowance for branch visits', 'Equipment toolkit provided'],
    },
  ];

  const createdJobs = [];
  for (const jobData of jobsData) {
    const job = await prisma.job.create({
      data: jobData,
    });
    createdJobs.push(job);
  }

  console.log(`💼 Created ${createdJobs.length} realistic jobs.`);

  // 6. Create Realistic Applications with Timelines
  const job1 = createdJobs[0]; // Store Supervisor
  const job2 = createdJobs[1]; // Senior Cashier
  const job3 = createdJobs[2]; // Inventory Assistant
  const job4 = createdJobs[3]; // Sales Associate

  // Application 1: John Doe -> Store Supervisor (INTERVIEW)
  const app1 = await prisma.application.create({
    data: {
      jobId: job1.id,
      candidateId: candidate1.id,
      coverLetter: 'Dear Hiring Team at Local Solutions, with 4 years in retail shift supervision and a strong focus on team coaching and inventory shrinkage reduction, I am confident in driving operational excellence at your Gulberg facility.',
      status: ApplicationStatus.INTERVIEW,
      employerNotes: 'Strong leadership background. Shortlisted for round 2 on-site interview on Thursday.',
      appliedAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000),
      timeline: {
        create: [
          {
            status: ApplicationStatus.APPLIED,
            note: 'Application submitted online',
            createdAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000),
          },
          {
            status: ApplicationStatus.REVIEWING,
            note: 'HR reviewed resume and verified supervisor experience',
            createdAt: new Date(Date.now() - 1.5 * 24 * 60 * 60 * 1000),
          },
          {
            status: ApplicationStatus.SHORTLISTED,
            note: 'Candidate matched 95% of job requirements',
            createdAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000),
          },
          {
            status: ApplicationStatus.INTERVIEW,
            note: 'In-person interview scheduled for Thursday 2:00 PM',
            createdAt: new Date(Date.now() - 0.5 * 24 * 60 * 60 * 1000),
          },
        ],
      },
    },
  });

  // Application 2: Sarah Khan -> Inventory Assistant (REVIEWING)
  const app2 = await prisma.application.create({
    data: {
      jobId: job3.id,
      candidateId: candidate2.id,
      coverLetter: 'I have extensive experience managing cycle counting across thousands of SKUs and using ERP systems to eliminate stock discrepancies. Looking forward to bringing my skills to Local Solutions.',
      status: ApplicationStatus.REVIEWING,
      employerNotes: 'Good candidate profile with supply chain degree and Metro Cash & Carry background.',
      appliedAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000),
      timeline: {
        create: [
          {
            status: ApplicationStatus.APPLIED,
            note: 'Application submitted online',
            createdAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000),
          },
          {
            status: ApplicationStatus.REVIEWING,
            note: 'Under review by Warehouse Operations Manager',
            createdAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000),
          },
        ],
      },
    },
  });

  // Application 3: Ali Raza -> Sales Associate (SHORTLISTED)
  const app3 = await prisma.application.create({
    data: {
      jobId: job4.id,
      candidateId: candidate3.id,
      coverLetter: 'I am passionate about engaging retail customers, resolving concerns swiftly, and ensuring repeat store visits. Eager to join Apex Retail Group.',
      status: ApplicationStatus.SHORTLISTED,
      employerNotes: 'Excellent customer service track record. Moving to phone screen.',
      appliedAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000),
      timeline: {
        create: [
          {
            status: ApplicationStatus.APPLIED,
            note: 'Application received',
            createdAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000),
          },
          {
            status: ApplicationStatus.SHORTLISTED,
            note: 'Selected for initial phone assessment',
            createdAt: new Date(Date.now() - 0.3 * 24 * 60 * 60 * 1000),
          },
        ],
      },
    },
  });

  // Application 4: Fatima Noor -> Accounts Assistant (APPLIED)
  const app4 = await prisma.application.create({
    data: {
      jobId: createdJobs[7].id, // Accounts Assistant
      candidateId: candidate4.id,
      coverLetter: 'I am a diligent accounts assistant with hands-on QuickBooks and banking reconciliation experience, seeking to contribute to Local Solutions finance team.',
      status: ApplicationStatus.APPLIED,
      appliedAt: new Date(Date.now() - 0.5 * 24 * 60 * 60 * 1000),
      timeline: {
        create: [
          {
            status: ApplicationStatus.APPLIED,
            note: 'Application received',
            createdAt: new Date(Date.now() - 0.5 * 24 * 60 * 60 * 1000),
          },
        ],
      },
    },
  });

  // Update application counts on jobs
  await prisma.job.update({ where: { id: job1.id }, data: { applicationCount: 1 } });
  await prisma.job.update({ where: { id: job3.id }, data: { applicationCount: 1 } });
  await prisma.job.update({ where: { id: job4.id }, data: { applicationCount: 1 } });
  await prisma.job.update({ where: { id: createdJobs[7].id }, data: { applicationCount: 1 } });

  console.log('📝 Created realistic applications with timeline histories.');

  // 7. Create Saved Jobs
  await prisma.savedJob.create({
    data: {
      candidateId: candidate1.id,
      jobId: createdJobs[9].id, // Store Manager
    },
  });

  await prisma.savedJob.create({
    data: {
      candidateId: candidate2.id,
      jobId: createdJobs[5].id, // Warehouse staff
    },
  });

  console.log('⭐ Created saved jobs.');

  // 8. Create Notifications
  await prisma.notification.create({
    data: {
      userId: candidate1.id,
      type: 'APPLICATION_STATUS',
      title: 'Interview Scheduled for Store Supervisor',
      message: 'Local Solutions has invited you for an in-person interview on Thursday at 2:00 PM.',
      link: '/candidate/applications',
      read: false,
    },
  });

  await prisma.notification.create({
    data: {
      userId: employer1User.id,
      type: 'NEW_APPLICANT',
      title: 'New Applicant: Store Supervisor',
      message: 'John Doe submitted an application for Store Supervisor.',
      link: `/employer/jobs/${job1.id}/applicants`,
      read: true,
    },
  });

  // 9. Create Audit Log
  await prisma.auditLog.create({
    data: {
      adminId: admin.id,
      action: 'CATEGORY_CREATED',
      targetType: 'JobCategory',
      targetId: categories[0].id,
      details: { name: 'Retail', slug: 'retail' },
    },
  });

  console.log('✅ Seed completed successfully!');
  console.log('\n=============================================================');
  console.log('  LOCAL SOLUTIONS SMART JOB PORTAL — SEEDED DEMO ACCOUNTS');
  console.log('=============================================================');
  console.log('  Role       | Email                      | Password');
  console.log('  -----------+----------------------------+-------------');
  console.log('  Admin      | admin@localsolutions.com   | Admin@123');
  console.log('  Employer   | hr@localsolutions.com      | Employer@123');
  console.log('  Employer   | recruiting@apexretail.pk   | Employer@123');
  console.log('  Candidate  | john.doe@example.com       | Candidate@123');
  console.log('  Candidate  | sarah.khan@example.com     | Candidate@123');
  console.log('  Candidate  | ali.raza@example.com       | Candidate@123');
  console.log('  Candidate  | fatima.noor@example.com    | Candidate@123');
  console.log('=============================================================\n');
}

main()
  .catch((e) => {
    console.error('❌ Seed failed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
