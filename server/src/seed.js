import dotenv from 'dotenv';
import bcrypt from 'bcryptjs';
import mongoose from 'mongoose';
import { connectDB } from './config/db.js';
import Admin from './models/Admin.js';
import EligibleStudent from './models/EligibleStudent.js';
import Complaint from './models/Complaint.js';
import Vote from './models/Vote.js';
import Response from './models/Response.js';
import { hashEnrollmentNumber, createAnonId } from './utils/token.js';
import { generateTrackingId } from './utils/trackingId.js';

dotenv.config();

const DEMO_ADMINS = [
  {
    name: 'Dr. Rajesh Verma',
    email: 'hostel.admin@campus.edu',
    password: 'Admin@123',
    department: 'Hostel Administration',
  },
  {
    name: 'Prof. Sunita Sharma',
    email: 'academic.admin@campus.edu',
    password: 'Admin@123',
    department: 'Academics',
  },
];

// 30 demo enrollment numbers (2500530140001 through 2500530140030)
const DEMO_ENROLLMENTS = Array.from({ length: 30 }, (_, i) =>
  `2500530140${String(i + 1).padStart(3, '0')}`
);

// 40 realistic complaints spanning all categories, statuses, and priorities
const COMPLAINT_SEEDS = [
  // --- HOSTEL (9) ---
  {
    title: 'Water leakage in Block B 2nd floor washroom',
    description: 'Two taps and the overhead pipe near room 214 have been leaking continuously for five days, making the corridor slippery and wasting water.',
    category: 'hostel',
    priority: 'high',
    status: 'In Progress',
    department: 'Hostel Administration',
    daysAgo: 9,
    votes: 14,
  },
  {
    title: 'Broken ceiling fan in room 108, Block A',
    description: 'The ceiling fan stopped working last week during the warm afternoons. We reported it verbally to the caretaker twice with no repair yet.',
    category: 'hostel',
    priority: 'medium',
    status: 'Resolved',
    department: 'Hostel Administration',
    daysAgo: 18,
    votes: 6,
  },
  {
    title: 'Wi-Fi signal drops frequently on 3rd floor wing C',
    description: 'Students cannot attend evening doubt sessions or submit assignments because the router on the 3rd floor disconnects every 15 minutes.',
    category: 'hostel',
    priority: 'high',
    status: 'Under Review',
    department: 'Lab & IT',
    daysAgo: 6,
    votes: 19,
  },
  {
    title: 'Streetlights near Girls Hostel gate not working',
    description: 'Three lamps along the walkway from the main gate to the hostel entrance are fused, creating safety concerns after 7 PM.',
    category: 'hostel',
    priority: 'critical',
    status: 'In Progress',
    department: 'Hostel Administration',
    daysAgo: 4,
    votes: 22,
  },
  {
    title: 'Irregular hot water supply during morning hours',
    description: 'The solar water heater in Block C rarely delivers warm water before 8 AM, which is difficult before early practical classes.',
    category: 'hostel',
    priority: 'medium',
    status: 'Submitted',
    department: '',
    daysAgo: 2,
    votes: 8,
  },
  {
    title: 'Damaged window latch in reading room',
    description: 'The latch on the east window of the hostel common reading room is broken and bangs loudly whenever it is windy.',
    category: 'hostel',
    priority: 'low',
    status: 'Resolved',
    department: 'Hostel Administration',
    daysAgo: 24,
    votes: 3,
  },
  {
    title: 'Overflowing dustbins near Block A staircase',
    description: 'Garbage bags are not cleared on weekends, leading to foul smell and mosquitoes in the ground floor rooms.',
    category: 'hostel',
    priority: 'medium',
    status: 'Under Review',
    department: 'Hostel Administration',
    daysAgo: 5,
    votes: 11,
  },
  {
    title: 'Request to allow personal mini fridge in rooms',
    description: 'Several students want permission to keep personal mini refrigerators inside hostel rooms for storing snacks and cold drinks.',
    category: 'hostel',
    priority: 'low',
    status: 'Rejected',
    department: 'Hostel Administration',
    rejectionReason: 'Electrical load limits in student rooms do not allow personal refrigerators. Common floor fridges may be requested instead.',
    daysAgo: 15,
    votes: 4,
  },
  {
    title: 'Drinking water cooler filter needs replacement',
    description: 'The water cooler near Block B mess corridor tastes metallic and the filter change reminder sticker expired two months ago.',
    category: 'hostel',
    priority: 'high',
    status: 'Submitted',
    department: '',
    daysAgo: 1,
    votes: 12,
  },

  // --- MESS (8) ---
  {
    title: 'Poor quality of rice and dal during dinner',
    description: 'For the past week, dinner rice has been undercooked and dal is overly watery. Many students are skipping dinner and ordering outside.',
    category: 'mess',
    priority: 'high',
    status: 'Under Review',
    department: 'Mess Committee',
    daysAgo: 7,
    votes: 21,
  },
  {
    title: 'Drinking glasses not properly washed in mess hall',
    description: 'Steel glasses near the water dispenser often have oil residue and soap smell during peak lunch hours.',
    category: 'mess',
    priority: 'high',
    status: 'In Progress',
    department: 'Mess Committee',
    daysAgo: 8,
    votes: 15,
  },
  {
    title: 'Weekly mess menu not displayed on notice board',
    description: 'The printed menu chart has not been updated for three weeks, and dishes are changed randomly without informing students.',
    category: 'mess',
    priority: 'low',
    status: 'Resolved',
    department: 'Mess Committee',
    daysAgo: 20,
    votes: 7,
  },
  {
    title: 'Breakfast finishes before 8:45 AM on weekdays',
    description: 'Students coming after the 8:30 morning rush often find only tea left even though breakfast timings are officially until 9:15 AM.',
    category: 'mess',
    priority: 'medium',
    status: 'In Progress',
    department: 'Mess Committee',
    daysAgo: 10,
    votes: 16,
  },
  {
    title: 'Shortage of seating during lunch rush',
    description: 'About 25% of students have to wait standing between 1:00 PM and 1:30 PM due to broken benches pushed to the corner.',
    category: 'mess',
    priority: 'medium',
    status: 'Submitted',
    department: '',
    daysAgo: 3,
    votes: 9,
  },
  {
    title: 'Flies around open salad counter',
    description: 'The fruit and salad trays are kept uncovered near the kitchen doorway. Simple mesh covers would greatly improve hygiene.',
    category: 'mess',
    priority: 'high',
    status: 'Resolved',
    department: 'Mess Committee',
    daysAgo: 17,
    votes: 13,
  },
  {
    title: 'Request to replace mess dining hall with fast food stalls',
    description: 'Please close the regular mess contract and bring in commercial fast food outlets for all three daily meals.',
    category: 'mess',
    priority: 'low',
    status: 'Rejected',
    department: 'Mess Committee',
    rejectionReason: 'The institute mess must provide balanced, subsidized meals. Fast food stalls already operate in the campus canteen.',
    daysAgo: 21,
    votes: 2,
  },
  {
    title: 'No separate serving spoons in vegetarian dishes',
    description: 'Serving ladles are frequently mixed between paneer gravy and dry sabzi trays during crowded dinner service.',
    category: 'mess',
    priority: 'low',
    status: 'Submitted',
    department: '',
    daysAgo: 2,
    votes: 5,
  },

  // --- LAB (7) ---
  {
    title: 'Six computers in MCA Lab 2 fail to boot',
    description: 'Systems #04, #07, #11, #14, #19, and #22 show disk boot errors, forcing students to share PCs during practical exams.',
    category: 'lab',
    priority: 'high',
    status: 'In Progress',
    department: 'Lab & IT',
    daysAgo: 11,
    votes: 17,
  },
  {
    title: 'Air conditioning not cooling in Seminar & Coding Lab',
    description: 'Only one of the two split ACs works during afternoon sessions, making the room uncomfortable when 40 systems run together.',
    category: 'lab',
    priority: 'medium',
    status: 'Under Review',
    department: 'Lab & IT',
    daysAgo: 6,
    votes: 12,
  },
  {
    title: 'Outdated Node.js and browser versions on lab desktops',
    description: 'Several machines still run very old runtimes that cannot install current project dependencies during web development labs.',
    category: 'lab',
    priority: 'medium',
    status: 'Resolved',
    department: 'Lab & IT',
    daysAgo: 19,
    votes: 14,
  },
  {
    title: 'Faulty HDMI cable on projector in Lab 1',
    description: 'The projector flickers green constantly during faculty demonstrations, making code on screen hard to read from the back row.',
    category: 'lab',
    priority: 'medium',
    status: 'Resolved',
    department: 'Lab & IT',
    daysAgo: 16,
    votes: 6,
  },
  {
    title: 'Power sockets loose under row 3 workstations',
    description: 'Two extension boards under row 3 spark slightly when monitors are shifted. This is an electrical safety hazard.',
    category: 'lab',
    priority: 'critical',
    status: 'Under Review',
    department: 'Lab & IT',
    daysAgo: 3,
    votes: 18,
  },
  {
    title: 'Lab not kept open for practice between 4 PM and 5 PM',
    description: 'Students without personal laptops need an extra hour after lectures to complete assignments before submission deadlines.',
    category: 'lab',
    priority: 'low',
    status: 'Submitted',
    department: '',
    daysAgo: 4,
    votes: 10,
  },
  {
    title: 'Request to allow gaming software on lab computers',
    description: 'Some students requested installing multiplayer games on MCA Lab PCs for break-time recreation.',
    category: 'lab',
    priority: 'low',
    status: 'Rejected',
    department: 'Lab & IT',
    rejectionReason: 'Academic laboratory machines are reserved strictly for coursework, coding practice, and examinations.',
    daysAgo: 23,
    votes: 1,
  },

  // --- ACADEMICS (7) ---
  {
    title: 'Internal assessment timetable announced only 2 days prior',
    description: 'Short notice before mid-semester tests causes unnecessary stress and leaves little time to revise multiple core subjects.',
    category: 'academics',
    priority: 'high',
    status: 'Under Review',
    department: 'Academics',
    daysAgo: 8,
    votes: 20,
  },
  {
    title: 'Library lacks sufficient copies of DBMS reference book',
    description: 'Only two copies of the recommended textbook are available for a batch of 60 MCA students during exam preparation.',
    category: 'academics',
    priority: 'medium',
    status: 'In Progress',
    department: 'Academics',
    daysAgo: 12,
    votes: 15,
  },
  {
    title: 'Clashing practical lab slot with elective lecture',
    description: 'Batch B students have their Software Engineering lecture overlapping with the Networking lab every Wednesday at 11 AM.',
    category: 'academics',
    priority: 'high',
    status: 'Resolved',
    department: 'Academics',
    daysAgo: 14,
    votes: 11,
  },
  {
    title: 'Attendance portal not updated after medical leave approval',
    description: 'Even after submitting approved medical certificates to the department office, attendance percentages still show unexcused absences.',
    category: 'academics',
    priority: 'medium',
    status: 'In Progress',
    department: 'Academics',
    daysAgo: 9,
    votes: 9,
  },
  {
    title: 'Lecture notes not shared on class portal for Unit 3',
    description: 'Students requested slide decks and reference links for Unit 3 topics covered during guest lectures last month.',
    category: 'academics',
    priority: 'low',
    status: 'Submitted',
    department: '',
    daysAgo: 2,
    votes: 7,
  },
  {
    title: 'Projector screen torn in Lecture Hall 204',
    description: 'A long vertical tear down the center of the pull-down screen obscures diagrams during theory classes.',
    category: 'academics',
    priority: 'medium',
    status: 'Resolved',
    department: 'Administration',
    daysAgo: 22,
    votes: 5,
  },
  {
    title: 'Request to cancel attendance requirement completely',
    description: 'Please waive the university minimum attendance criteria for all final-year MCA students.',
    category: 'academics',
    priority: 'low',
    status: 'Rejected',
    department: 'Academics',
    rejectionReason: 'Minimum attendance percentage is mandated by university academic regulations and cannot be waived by the college.',
    daysAgo: 25,
    votes: 3,
  },

  // --- HARASSMENT (4 - always kept private: isPublic = false) ---
  {
    title: 'Repeated verbal intimidation near canteen staircase',
    description: 'A small group of seniors has been making rude remarks and blocking first-year students from using the shortcut staircase after afternoon classes.',
    category: 'harassment',
    priority: 'critical',
    status: 'Under Review',
    department: 'Internal Complaints Committee',
    daysAgo: 4,
    votes: 0,
  },
  {
    title: 'Unwanted comments during late evening lab hours',
    description: 'An individual frequently passes uncomfortable personal remarks to junior students staying late in the corridor outside the computer block.',
    category: 'harassment',
    priority: 'critical',
    status: 'In Progress',
    department: 'Internal Complaints Committee',
    daysAgo: 6,
    votes: 0,
  },
  {
    title: 'Bullying in hostel corridor after lights out',
    description: 'New hostel residents are being pressured to run errands and laughed at when they refuse. This happens mostly near the east staircase.',
    category: 'harassment',
    priority: 'high',
    status: 'Submitted',
    department: '',
    daysAgo: 1,
    votes: 0,
  },
  {
    title: 'Inappropriate messages sent in unofficial batch group',
    description: 'A student has been posting derogatory jokes targeting specific classmates repeatedly despite being asked to stop.',
    category: 'harassment',
    priority: 'high',
    status: 'Resolved',
    department: 'Internal Complaints Committee',
    daysAgo: 13,
    votes: 0,
  },

  // --- OTHER (5) ---
  {
    title: 'Potholes at main campus vehicle parking entrance',
    description: 'Rainwater collects in two wide potholes right at the entry ramp, making it risky for two-wheelers during morning arrival.',
    category: 'other',
    priority: 'medium',
    status: 'In Progress',
    department: 'Administration',
    daysAgo: 10,
    votes: 13,
  },
  {
    title: 'Broken bench under shade tree near sports ground',
    description: 'One iron bench has a loose sharp plank that tore a student bag strap yesterday.',
    category: 'other',
    priority: 'low',
    status: 'Resolved',
    department: 'Administration',
    daysAgo: 19,
    votes: 4,
  },
  {
    title: 'First-aid kit empty in main academic block reception',
    description: 'When a student scraped their knee during practice, the reception first-aid box had no antiseptic or bandages left.',
    category: 'other',
    priority: 'high',
    status: 'Under Review',
    department: 'Administration',
    daysAgo: 5,
    votes: 16,
  },
  {
    title: 'Bus shuttle arrives 20 minutes late at Gomti Nagar stop',
    description: 'Morning route 3 bus has been consistently delayed over the last two weeks, causing students to miss the first period.',
    category: 'other',
    priority: 'medium',
    status: 'Submitted',
    department: '',
    daysAgo: 3,
    votes: 14,
  },
  {
    title: 'Request to open campus gym 24 hours a day',
    description: 'Some residents want the gym to remain open overnight without a caretaker present.',
    category: 'other',
    priority: 'low',
    status: 'Rejected',
    department: 'Administration',
    rejectionReason: 'For injury safety and equipment security, the gym can only operate during supervised morning and evening hours.',
    daysAgo: 26,
    votes: 2,
  },
];

/**
 * Build a realistic statusHistory matching the server's enforced workflow.
 */
function buildStatusHistory(status, createdAt, rejectionReason = '') {
  const history = [{ status: 'Submitted', at: new Date(createdAt), note: 'Complaint received anonymously.' }];
  const addHours = (base, hours) => new Date(base.getTime() + hours * 60 * 60 * 1000);

  if (status === 'Submitted') return history;

  const reviewAt = addHours(createdAt, 12);
  if (status === 'Rejected') {
    history.push({ status: 'Rejected', at: addHours(createdAt, 20), note: rejectionReason });
    return history;
  }

  history.push({ status: 'Under Review', at: reviewAt, note: 'Picked up for review by the concerned team.' });
  if (status === 'Under Review') return history;

  const progressAt = addHours(createdAt, 36);
  history.push({ status: 'In Progress', at: progressAt, note: 'Work is actively underway to resolve this issue.' });
  if (status === 'In Progress') return history;

  const resolvedAt = addHours(createdAt, 72);
  history.push({ status: 'Resolved', at: resolvedAt, note: 'Issue has been addressed and verified.' });
  return history;
}

async function seed() {
  if (!process.env.TOKEN_SECRET) {
    console.error('[Seed] TOKEN_SECRET is missing in server/.env');
    process.exit(1);
  }

  await connectDB();

  console.log('[Seed] Clearing existing collections for this app only...');
  // Never drop the whole database — only clear this app's 5 collections
  await Promise.all([
    Vote.deleteMany({}),
    Response.deleteMany({}),
    Complaint.deleteMany({}),
    EligibleStudent.deleteMany({}),
    Admin.deleteMany({}),
  ]);

  // 1. Seed 2 Admin accounts
  const createdAdmins = [];
  for (const admin of DEMO_ADMINS) {
    const passwordHash = await bcrypt.hash(admin.password, 10);
    const doc = await Admin.create({
      name: admin.name,
      email: admin.email,
      passwordHash,
      department: admin.department,
    });
    createdAdmins.push(doc);
  }
  console.log(`[Seed] Created ${createdAdmins.length} admin accounts.`);

  // 2. Seed 30 EligibleStudent records (only HMAC hashes stored)
  const studentDocs = DEMO_ENROLLMENTS.map((enrollment) => ({
    enrollmentHash: hashEnrollmentNumber(enrollment),
  }));
  await EligibleStudent.insertMany(studentDocs);
  console.log(`[Seed] Created ${studentDocs.length} hashed eligible student records.`);

  // Precompute anonIds strictly for seeding realistic Vote rows (never stored on Complaints!)
  const seedAnonIds = DEMO_ENROLLMENTS.map((enrollment) => createAnonId(enrollment));

  // 3. Seed 40 complaints + votes + sample responses
  const usedTrackingIds = new Set();
  const createdComplaints = [];

  for (let i = 0; i < COMPLAINT_SEEDS.length; i += 1) {
    const item = COMPLAINT_SEEDS[i];
    let trackingId = generateTrackingId();
    while (usedTrackingIds.has(trackingId)) {
      trackingId = generateTrackingId();
    }
    usedTrackingIds.add(trackingId);

    const createdAt = new Date(Date.now() - item.daysAgo * 24 * 60 * 60 * 1000);
    const isPublic = item.category !== 'harassment';
    const voteCount = isPublic ? Math.min(item.votes, seedAnonIds.length) : 0;

    const complaint = await Complaint.create({
      trackingId,
      title: item.title,
      description: item.description,
      category: item.category,
      priority: item.priority,
      status: item.status,
      department: item.department || '',
      upvoteCount: voteCount,
      isPublic,
      rejectionReason: item.rejectionReason || '',
      statusHistory: buildStatusHistory(item.status, createdAt, item.rejectionReason),
      createdAt,
      updatedAt: createdAt,
    });

    createdComplaints.push({ complaint, voteCount, item, index: i });

    // Create matching Vote rows so the upvoteCount aligns with Vote collection
    if (voteCount > 0) {
      const votesToInsert = [];
      for (let v = 0; v < voteCount; v += 1) {
        // Rotate starting index so different anonIds vote on different complaints
        const anonId = seedAnonIds[(i * 3 + v) % seedAnonIds.length];
        votesToInsert.push({ complaintId: complaint._id, anonId });
      }
      await Vote.insertMany(votesToInsert);
    }
  }

  // 4. Add a few realistic public replies and internal notes
  const responsesToInsert = [];
  const hostelAdmin = createdAdmins[0];
  const academicAdmin = createdAdmins[1];

  const sampleReplies = [
    {
      match: 'Water leakage',
      adminId: hostelAdmin._id,
      isPublic: true,
      message: 'The campus plumber inspected the pipe yesterday. Replacement valves have been ordered and repair will finish tomorrow.',
    },
    {
      match: 'Water leakage',
      adminId: hostelAdmin._id,
      isPublic: false,
      message: 'Work order #WO-204 assigned to maintenance vendor. Follow up Friday morning.',
    },
    {
      match: 'Broken ceiling fan',
      adminId: hostelAdmin._id,
      isPublic: true,
      message: 'The faulty capacitor has been replaced and the fan is working normally again.',
    },
    {
      match: 'Streetlights near Girls Hostel',
      adminId: hostelAdmin._id,
      isPublic: true,
      message: 'Electricians replaced two lamps today. The third pole requires underground cable checking which is scheduled for tomorrow morning.',
    },
    {
      match: 'Drinking glasses',
      adminId: hostelAdmin._id,
      isPublic: true,
      message: 'The mess supervisor has instructed staff to use warm water and inspect glasses before every meal slot.',
    },
    {
      match: 'Six computers',
      adminId: academicAdmin._id,
      isPublic: true,
      message: 'Four systems have been imaged and restored. Two remaining hard drives are awaiting replacement from the IT store.',
    },
    {
      match: 'Outdated Node.js',
      adminId: academicAdmin._id,
      isPublic: true,
      message: 'All lab desktops have been updated to the current LTS Node.js release and modern browsers.',
    },
    {
      match: 'Clashing practical lab slot',
      adminId: academicAdmin._id,
      isPublic: true,
      message: 'The revised timetable shifts the Software Engineering lecture to Thursday 2 PM starting this week.',
    },
    {
      match: 'Internal assessment timetable',
      adminId: academicAdmin._id,
      isPublic: true,
      message: 'We have noted this feedback. Going forward, mid-semester schedules will be circulated at least 10 days before the exams.',
    },
    {
      match: 'Unwanted comments',
      adminId: academicAdmin._id,
      isPublic: true,
      message: 'Your confidential report has been escalated to the Internal Complaints Committee. Security patrol frequency has also been increased in the evening.',
    },
    {
      match: 'Unwanted comments',
      adminId: academicAdmin._id,
      isPublic: false,
      message: 'Keep strictly confidential. ICC meeting scheduled with duty warden on Thursday at 3 PM.',
    },
  ];

  for (const reply of sampleReplies) {
    const found = createdComplaints.find(({ complaint }) => complaint.title.includes(reply.match));
    if (found) {
      responsesToInsert.push({
        complaintId: found.complaint._id,
        adminId: reply.adminId,
        message: reply.message,
        isPublic: reply.isPublic,
        createdAt: new Date(found.complaint.createdAt.getTime() + 24 * 60 * 60 * 1000),
      });
    }
  }

  if (responsesToInsert.length > 0) {
    await Response.insertMany(responsesToInsert);
  }
  console.log(`[Seed] Created ${responsesToInsert.length} sample admin responses.`);

  console.log('\n======================================================');
  console.log('SEED COMPLETE - DEMO CREDENTIALS');
  console.log('======================================================');
  console.log('Admin Logins:');
  for (const admin of DEMO_ADMINS) {
    console.log(`  - ${admin.email} / ${admin.password} (${admin.department})`);
  }
  console.log('\nSample Student Enrollment Numbers (30 total: 2500530140001 - 2500530140030):');
  console.log('  - 2500530140001');
  console.log('  - 2500530140002');
  console.log('  - 2500530140010');
  console.log('\nSample Tracking IDs to test Track page:');
  for (const sample of createdComplaints.slice(0, 3)) {
    console.log(`  - ${sample.complaint.trackingId}  (${sample.complaint.status})  ${sample.complaint.title}`);
  }
  const privateSample = createdComplaints.find(({ complaint }) => !complaint.isPublic);
  if (privateSample) {
    console.log(`  - ${privateSample.complaint.trackingId}  (Private/Harassment)  ${privateSample.complaint.title}`);
  }
  console.log('======================================================\n');

  await mongoose.disconnect();
  process.exit(0);
}

seed().catch((err) => {
  console.error('[Seed] Error while seeding database:', err);
  process.exit(1);
});
