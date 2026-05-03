const mongoose = require('mongoose');
const BcryptPasswordManager = require('../src/adapters/driven/security/BcryptPasswordManager');

require('../src/adapters/driven/db/UserSchema');
require('../src/adapters/driven/db/TaskSchema');
require('../src/adapters/driven/db/AttendanceSchema');
require('../src/adapters/driven/db/AnnouncementSchema');

const DAYS_OF_HISTORY = 90;
const ANNOUNCEMENT_WINDOW_DAYS = 60;

const LOCATIONS = ['Dera Haqbahu', 'Khuh Khan Muhammad'];
const DEFAULT_PHONES = new Set(['111', '222', '333', '444', '555']);

const EMPLOYEE_PROFILES = [
  ['Aamir Hussain',     'Dera Haqbahu',         0.95, 0.92, ['Irrigation', 'Equipment Maintenance']],
  ['Bilal Ahmed',       'Dera Haqbahu',         0.88, 0.80, ['Planting', 'Harvesting']],
  ['Faisal Mahmood',    'Dera Haqbahu',         0.93, 0.85, ['Livestock Care']],
  ['Hamza Iqbal',       'Dera Haqbahu',         0.78, 0.70, ['General']],
  ['Imran Saeed',       'Dera Haqbahu',         0.91, 0.88, ['Irrigation', 'General']],
  ['Junaid Khan',       'Dera Haqbahu',         0.85, 0.82, ['Equipment Maintenance']],
  ['Kashif Riaz',       'Dera Haqbahu',         0.96, 0.94, ['Harvesting', 'Planting']],
  ['Muhammad Asif',     'Dera Haqbahu',         0.82, 0.75, ['Livestock Care', 'General']],
  ['Naveed Akhtar',     'Dera Haqbahu',         0.74, 0.68, ['General']],
  ['Ayesha Bibi',       'Dera Haqbahu',         0.97, 0.93, ['Harvesting']],
  ['Fatima Noor',       'Dera Haqbahu',         0.89, 0.86, ['Livestock Care']],
  ['Hina Sultan',       'Dera Haqbahu',         0.92, 0.90, ['Planting', 'Harvesting']],

  ['Omar Tariq',        'Khuh Khan Muhammad',   0.94, 0.91, ['Irrigation', 'Equipment Maintenance']],
  ['Qasim Raza',        'Khuh Khan Muhammad',   0.86, 0.83, ['Planting']],
  ['Rehan Aslam',       'Khuh Khan Muhammad',   0.79, 0.72, ['General']],
  ['Sajid Hussain',     'Khuh Khan Muhammad',   0.92, 0.87, ['Harvesting', 'General']],
  ['Tariq Mahmood',     'Khuh Khan Muhammad',   0.95, 0.93, ['Equipment Maintenance']],
  ['Usman Ghani',       'Khuh Khan Muhammad',   0.84, 0.78, ['Livestock Care']],
  ['Waqas Ali',         'Khuh Khan Muhammad',   0.88, 0.82, ['Irrigation']],
  ['Yousaf Khan',       'Khuh Khan Muhammad',   0.76, 0.69, ['General']],
  ['Zahid Iqbal',       'Khuh Khan Muhammad',   0.91, 0.89, ['Harvesting', 'Planting']],
  ['Sana Mubeen',       'Khuh Khan Muhammad',   0.96, 0.92, ['Livestock Care', 'Harvesting']],
  ['Zainab Akbar',      'Khuh Khan Muhammad',   0.93, 0.88, ['Planting']],
  ['Mahnoor Sheikh',    'Khuh Khan Muhammad',   0.81, 0.74, ['General']],
];

const ASSISTANT_MANAGERS = [
  { name: 'Adeel Bhatti', phone: '922', location: 'Dera Haqbahu' },
  { name: 'Sara Iqbal',   phone: '933', location: 'Khuh Khan Muhammad' },
];

const TASK_TEMPLATES = {
  Irrigation: [
    'Run drip irrigation on north plot',
    'Inspect and clean tube-well pump',
    'Repair canal blockage near field 3',
    'Schedule overnight watering cycle',
    'Test water valves on east block',
    'Refill diesel for irrigation generator',
    'Adjust sprinkler spacing for new crop'
  ],
  Planting: [
    'Plant wheat seedlings in block A',
    'Sow cotton seeds along row 4',
    'Transplant tomato saplings',
    'Prepare soil bed for sugarcane',
    'Reseed gaps in maize field',
    'Plant rice nursery — section 2'
  ],
  Harvesting: [
    'Harvest mature corn in block B',
    'Pick ripe okra and pack for transport',
    'Cut and bundle wheat sheaves',
    'Sort and weigh today’s mango harvest',
    'Pack vegetables for the morning market',
    'Move grain bags into the storage shed'
  ],
  'Equipment Maintenance': [
    'Service tractor #2 — oil and filter',
    'Replace plough blades',
    'Lubricate seed drill bearings',
    'Inspect and clean threshing machine',
    'Repair broken trailer hitch',
    'Charge spare batteries for power tools'
  ],
  'Livestock Care': [
    'Morning feed for buffalo herd',
    'Vet check for limping goat',
    'Clean and disinfect cattle shed',
    'Collect and grade eggs from hen house',
    'Refill water troughs',
    'Vaccinate new calves'
  ],
  General: [
    'Inspect boundary fencing on east side',
    'Stack firewood near main shed',
    'Inventory pesticide and fertilizer stock',
    'Sweep and tidy main yard',
    'Patch leaking roof on tool shed',
    'Sharpen hand tools'
  ]
};

const PRIORITY_WEIGHTS = [
  ['Low', 0.20],
  ['Medium', 0.50],
  ['High', 0.22],
  ['Urgent', 0.08]
];

const ANNOUNCEMENT_TEMPLATES = [
  { title: 'Weekly safety reminder',
    body: 'Please wear protective gloves and boots when handling machinery. Report any equipment defects to your manager immediately.',
    scope: 'All' },
  { title: 'New tractor arriving Friday',
    body: 'A new John Deere tractor is being delivered to Dera Haqbahu. Trained operators will be assigned next week.',
    scope: 'Dera Haqbahu' },
  { title: 'Vaccination drive',
    body: 'Government vet team is visiting Khuh Khan Muhammad on Tuesday for cattle vaccinations. Livestock workers please coordinate with the manager.',
    scope: 'Khuh Khan Muhammad' },
  { title: 'Heatwave advisory',
    body: 'Temperatures expected above 44°C this week. Field hours shifted to 6:00–11:00 AM and 4:00–7:00 PM. Stay hydrated.',
    scope: 'All' },
  { title: 'Wheat harvest schedule',
    body: 'Harvesting begins next Monday in block B. All available hands should report to the field manager by 6:30 AM.',
    scope: 'Dera Haqbahu' },
  { title: 'Diesel rationing',
    body: 'Due to supply constraints, please coordinate generator usage with the manager and avoid idle running.',
    scope: 'All' },
  { title: 'New attendance system',
    body: 'Daily attendance is now logged through the FEMS app. Speak to your manager if you have trouble accessing it.',
    scope: 'All' },
  { title: 'Mango export shipment',
    body: 'Friday’s mango harvest must be sorted and packed by 4 PM for the export shipment. Extra hands welcome.',
    scope: 'Khuh Khan Muhammad' },
  { title: 'Salaries credited',
    body: 'This month’s salaries have been credited. Please verify with the office and report any discrepancies.',
    scope: 'All' },
  { title: 'Mid-month review meeting',
    body: 'Site managers will meet on Saturday at the main farmhouse to review production targets.',
    scope: 'All' },
  { title: 'Pest outbreak in field 5',
    body: 'Aphid outbreak detected in field 5. Spraying scheduled for Wednesday morning. Avoid the area until 1 PM.',
    scope: 'Dera Haqbahu' },
  { title: 'Fence repair completed',
    body: 'East boundary fence repairs are done. Please ensure gates are closed at all times.',
    scope: 'Khuh Khan Muhammad' },
  { title: 'Eid holiday schedule',
    body: 'Reduced staffing on Eid days. A small rotating team will handle livestock and irrigation. Coordinate with managers for shift swaps.',
    scope: 'All' },
  { title: 'Water tanker schedule change',
    body: 'Tankers will arrive at 5 AM instead of 6 AM starting Monday. Plan irrigation accordingly.',
    scope: 'Dera Haqbahu' },
  { title: 'New buyer for okra',
    body: 'A new wholesale buyer has been secured. Quality grading is now mandatory before packaging.',
    scope: 'Khuh Khan Muhammad' },
  { title: 'Annual review',
    body: 'Performance reviews will start next month. Managers will share self-assessment forms shortly.',
    scope: 'All' },
  { title: 'Storage shed reorganization',
    body: 'New shelving installed. Please follow the labelled bins when restocking.',
    scope: 'Dera Haqbahu' },
  { title: 'Power outage Saturday',
    body: 'Scheduled grid maintenance from 10 AM–2 PM Saturday. Backup generator will run essential systems only.',
    scope: 'All' },
];

const weightedPick = (weights) => {
  const r = Math.random();
  let acc = 0;
  for (const [val, w] of weights) {
    acc += w;
    if (r <= acc) return val;
  }
  return weights[weights.length - 1][0];
};

const randomInt = (min, max) => Math.floor(Math.random() * (max - min + 1)) + min;

const formatDate = (d) => d.toISOString().split('T')[0];

const DEFAULT_EMPLOYEE_OVERRIDES = {
  '444': { reliability: 0.88, productivity: 0.84, categories: ['General', 'Irrigation'] },
  '555': { reliability: 0.91, productivity: 0.86, categories: ['Harvesting', 'General'] },
};

const seedHistorical = async (options = {}) => {
  const { connect = true, disconnect = true, exit = true } = options;
  if (connect) {
    const uri = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/fems';
    await mongoose.connect(uri);
    console.log(`Connected to MongoDB at ${uri}`);
  }

  const User = mongoose.model('User');
  const Task = mongoose.model('Task');
  const Attendance = mongoose.model('AttendanceRecord');
  const Announcement = mongoose.model('Announcement');

  const passwordManager = new BcryptPasswordManager();
  const passwordHash = await passwordManager.hash('password123');

  console.log('Wiping prior generated data...');
  await Task.deleteMany({});
  await Attendance.deleteMany({});
  await Announcement.deleteMany({});
  await User.deleteMany({ phoneNumber: { $nin: Array.from(DEFAULT_PHONES) } });

  console.log('Seeding assistant managers...');
  for (const m of ASSISTANT_MANAGERS) {
    await User.create({
      name: m.name,
      role: 'Manager',
      phoneNumber: m.phone,
      passwordHash,
      assignedLocation: m.location
    });
  }

  console.log(`Seeding ${EMPLOYEE_PROFILES.length} employees...`);
  let phoneCounter = 9001;
  const employees = [];
  for (const [name, location] of EMPLOYEE_PROFILES) {
    const e = await User.create({
      name,
      role: 'Employee',
      phoneNumber: String(phoneCounter++),
      passwordHash,
      assignedLocation: location
    });
    employees.push(e);
  }

  const owner = await User.findOne({ role: 'Owner' });
  const managers = await User.find({ role: 'Manager' });
  const managersByLocation = {};
  for (const m of managers) {
    if (!managersByLocation[m.assignedLocation]) managersByLocation[m.assignedLocation] = [];
    managersByLocation[m.assignedLocation].push(m);
  }

  const reliabilityByEmpId = {};
  const productivityByEmpId = {};
  const categoriesByEmpId = {};
  for (let i = 0; i < employees.length; i++) {
    const [, , reliability, productivity, cats] = EMPLOYEE_PROFILES[i];
    reliabilityByEmpId[employees[i]._id.toString()] = reliability;
    productivityByEmpId[employees[i]._id.toString()] = productivity;
    categoriesByEmpId[employees[i]._id.toString()] = cats;
  }

  const defaultEmployees = await User.find({
    role: 'Employee',
    phoneNumber: { $in: Object.keys(DEFAULT_EMPLOYEE_OVERRIDES) }
  });
  for (const e of defaultEmployees) {
    const ov = DEFAULT_EMPLOYEE_OVERRIDES[e.phoneNumber];
    reliabilityByEmpId[e._id.toString()] = ov.reliability;
    productivityByEmpId[e._id.toString()] = ov.productivity;
    categoriesByEmpId[e._id.toString()] = ov.categories;
    employees.push(e);
  }

  console.log(`Generating ${DAYS_OF_HISTORY} days of attendance and tasks...`);
  const today = new Date();
  today.setUTCHours(0, 0, 0, 0);

  const attendanceRecords = [];
  const taskRecords = [];

  for (let dayOffset = DAYS_OF_HISTORY - 1; dayOffset >= 0; dayOffset--) {
    const day = new Date(today);
    day.setUTCDate(today.getUTCDate() - dayOffset);
    const dateString = formatDate(day);
    const dayOfWeek = day.getUTCDay();
    const isFriday = dayOfWeek === 5;

    for (const emp of employees) {
      const empId = emp._id.toString();
      const reliability = reliabilityByEmpId[empId];
      const productivity = productivityByEmpId[empId];
      const empCats = categoriesByEmpId[empId];
      const sitemanagers = managersByLocation[emp.assignedLocation] || managers;
      const manager = sitemanagers[randomInt(0, sitemanagers.length - 1)];

      const attendanceRoll = Math.random();
      let status;
      const effectiveReliability = isFriday ? Math.max(0.4, reliability - 0.2) : reliability;
      if (attendanceRoll > effectiveReliability) {
        status = Math.random() < 0.25 ? 'Leave' : 'Absent';
      } else if (Math.random() > 0.92) {
        status = 'Half-day';
      } else {
        status = 'Present';
      }

      let checkInTime = null;
      let checkOutTime = null;
      if (status === 'Present' || status === 'Half-day') {
        const checkIn = new Date(day);
        checkIn.setHours(7, randomInt(15, 59), randomInt(0, 59), 0);
        checkInTime = checkIn;
        const checkOut = new Date(day);
        if (status === 'Present') {
          checkOut.setHours(randomInt(16, 17), randomInt(0, 59), 0, 0);
        } else {
          checkOut.setHours(randomInt(11, 12), randomInt(0, 59), 0, 0);
        }
        checkOutTime = checkOut;
      }

      attendanceRecords.push({
        employeeId: empId,
        markedBy: manager._id.toString(),
        date: dateString,
        status,
        location: emp.assignedLocation,
        checkInTime,
        checkOutTime,
        createdAt: day,
        updatedAt: day
      });

      const numTasks = status === 'Absent' || status === 'Leave'
        ? randomInt(0, 1)
        : randomInt(1, 3);

      for (let t = 0; t < numTasks; t++) {
        const category = empCats[randomInt(0, empCats.length - 1)];
        const titles = TASK_TEMPLATES[category];
        const title = titles[randomInt(0, titles.length - 1)];
        const priority = weightedPick(PRIORITY_WEIGHTS);

        let taskStatus;
        if (status === 'Absent' || status === 'Leave') {
          taskStatus = Math.random() < 0.7 ? 'Pending' : 'In Progress';
        } else if (dayOffset <= 1) {
          const r = Math.random();
          taskStatus = r < productivity * 0.55 ? 'Completed'
            : r < productivity * 0.55 + 0.30 ? 'In Progress'
            : 'Pending';
        } else if (dayOffset <= 3) {
          const r = Math.random();
          taskStatus = r < productivity * 0.85 ? 'Completed'
            : r < productivity * 0.85 + 0.10 ? 'In Progress'
            : 'Pending';
        } else {
          const r = Math.random();
          taskStatus = r < productivity ? 'Completed'
            : r < productivity + 0.06 ? 'In Progress'
            : 'Pending';
        }

        const dueDate = new Date(day);
        dueDate.setHours(17, 0, 0, 0);

        const createdAt = new Date(day);
        createdAt.setHours(randomInt(7, 9), randomInt(0, 59), 0, 0);
        const updatedAt = taskStatus === 'Completed'
          ? new Date(day.getTime() + randomInt(4, 9) * 3600 * 1000)
          : createdAt;

        taskRecords.push({
          title,
          description: `${category} work assigned by ${manager.name}.`,
          assignedTo: empId,
          assignedBy: manager._id.toString(),
          status: taskStatus,
          dueDate,
          location: emp.assignedLocation,
          priority,
          category,
          createdAt,
          updatedAt
        });
      }
    }
  }

  console.log(`Inserting ${attendanceRecords.length} attendance records...`);
  await Attendance.insertMany(attendanceRecords, { ordered: false });

  console.log(`Inserting ${taskRecords.length} task records...`);
  await Task.insertMany(taskRecords, { ordered: false });

  console.log(`Seeding ${ANNOUNCEMENT_TEMPLATES.length} announcements...`);
  const announcementDocs = ANNOUNCEMENT_TEMPLATES.map((tpl, i) => {
    const day = new Date(today);
    day.setUTCDate(today.getUTCDate() - randomInt(0, ANNOUNCEMENT_WINDOW_DAYS));
    day.setUTCHours(randomInt(8, 17), randomInt(0, 59), 0, 0);

    let postedBy;
    let postedByName;
    if (tpl.scope === 'All') {
      postedBy = owner._id.toString();
      postedByName = owner.name;
    } else {
      const m = managersByLocation[tpl.scope][0];
      postedBy = m._id.toString();
      postedByName = m.name;
    }
    return {
      title: tpl.title,
      body: tpl.body,
      postedBy,
      postedByName,
      scope: tpl.scope,
      createdAt: day,
      updatedAt: day
    };
  });
  await Announcement.insertMany(announcementDocs);

  const totals = {
    employees: employees.length,
    managers: managers.length,
    attendance: attendanceRecords.length,
    tasks: taskRecords.length,
    announcements: announcementDocs.length
  };
  console.log('Seeding complete:', totals);

  if (disconnect) await mongoose.disconnect();
  if (exit) process.exit(0);
};

module.exports = { seedHistorical };

if (require.main === module) {
  seedHistorical().catch((err) => {
    console.error('Seed failed:', err);
    process.exit(1);
  });
}
