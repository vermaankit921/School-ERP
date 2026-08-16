const xlsx = require('xlsx');
const bcrypt = require('bcryptjs');
const User = require('../models/User');
const Student = require('../models/Student');
const Teacher = require('../models/Teacher');
const Parent = require('../models/Parent');
const Class = require('../models/Class');

// Parse Excel/CSV file
const parseFile = (buffer) => {
  const workbook = xlsx.read(buffer, { type: 'buffer' });
  const sheetName = workbook.SheetNames[0];
  const sheet = workbook.Sheets[sheetName];
  return xlsx.utils.sheet_to_json(sheet);
};

// @desc    Bulk import students
const importStudents = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ success: false, message: 'No file uploaded' });
    }

    const data = parseFile(req.file.buffer);
    if (!data.length) {
      return res.status(400).json({ success: false, message: 'File is empty' });
    }

    const classes = await Class.find();
    const results = { success: [], failed: [] };

    for (const row of data) {
      try {
        const name = row.Name || row.name;
        const email = row.Email || row.email;
        const password = String(row.Password || row.password || 'student123');
        const phone = String(row.Phone || row.phone || '');
        const enrollmentNumber = String(row.EnrollmentNumber || row.enrollmentNumber || row.Enrollment);
        const className = String(row.Class || row.class);
        const section = String(row.Section || row.section);
        const rollNumber = parseInt(row.RollNumber || row.rollNumber || row.Roll);
        const dateOfBirth = row.DateOfBirth || row.dateOfBirth || row.DOB;
        const gender = String(row.Gender || row.gender || 'male').toLowerCase();

        if (!name || !email || !enrollmentNumber) {
          results.failed.push({ row, error: 'Missing required fields (Name, Email, EnrollmentNumber)' });
          continue;
        }

        // Check if user exists
        const existing = await User.findOne({ email });
        if (existing) {
          results.failed.push({ row, error: 'Email already exists' });
          continue;
        }

        // Find class
        const classObj = classes.find(c => 
          c.name === className && c.section === section
        );

        if (!classObj) {
          results.failed.push({ row, error: `Class ${className}-${section} not found. Create class first.` });
          continue;
        }

        // Hash password
        const salt = bcrypt.genSaltSync(10);
        const hashedPassword = bcrypt.hashSync(password, salt);

        // Create user
        const user = await User.create({
          name, email,
          password: hashedPassword,
          phone, role: 'student',
        });

        // Create student
        const student = await Student.create({
          user: user._id,
          enrollmentNumber,
          class: classObj._id,
          section,
          rollNumber: rollNumber || 0,
          dateOfBirth: dateOfBirth ? new Date(dateOfBirth) : new Date(),
          gender: ['male', 'female', 'other'].includes(gender) ? gender : 'male',
        });

        results.success.push({ name, email, enrollmentNumber });
      } catch (err) {
        results.failed.push({ row, error: err.message });
      }
    }

    return res.status(200).json({
      success: true,
      message: `Imported ${results.success.length} students. ${results.failed.length} failed.`,
      results,
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Bulk import teachers
const importTeachers = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ success: false, message: 'No file uploaded' });
    }

    const data = parseFile(req.file.buffer);
    const results = { success: [], failed: [] };

    for (const row of data) {
      try {
        const name = row.Name || row.name;
        const email = row.Email || row.email;
        const password = String(row.Password || row.password || 'teacher123');
        const phone = String(row.Phone || row.phone || '');
        const employeeId = String(row.EmployeeId || row.employeeId || row.EmpID);
        const qualification = String(row.Qualification || row.qualification || '');
        const subjects = (row.Subjects || row.subjects || '').toString().split(',').map(s => s.trim()).filter(Boolean);
        const experience = parseInt(row.Experience || row.experience || 0);
        const salary = parseFloat(row.Salary || row.salary || 0);

        if (!name || !email || !employeeId) {
          results.failed.push({ row, error: 'Missing required fields (Name, Email, EmployeeId)' });
          continue;
        }

        const existing = await User.findOne({ email });
        if (existing) {
          results.failed.push({ row, error: 'Email already exists' });
          continue;
        }

        const salt = bcrypt.genSaltSync(10);
        const hashedPassword = bcrypt.hashSync(password, salt);

        const user = await User.create({
          name, email,
          password: hashedPassword,
          phone, role: 'teacher',
        });

        await Teacher.create({
          user: user._id,
          employeeId, qualification,
          subjects, experience, salary,
        });

        results.success.push({ name, email, employeeId });
      } catch (err) {
        results.failed.push({ row, error: err.message });
      }
    }

    return res.status(200).json({
      success: true,
      message: `Imported ${results.success.length} teachers. ${results.failed.length} failed.`,
      results,
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Bulk import parents
const importParents = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ success: false, message: 'No file uploaded' });
    }

    const data = parseFile(req.file.buffer);
    const results = { success: [], failed: [] };

    for (const row of data) {
      try {
        const name = row.Name || row.name;
        const email = row.Email || row.email;
        const password = String(row.Password || row.password || 'parent123');
        const phone = String(row.Phone || row.phone || '');
        const relation = String(row.Relation || row.relation || 'father').toLowerCase();
        const occupation = String(row.Occupation || row.occupation || '');
        const childEmails = (row.ChildrenEmails || row.childrenEmails || '').toString().split(',').map(s => s.trim()).filter(Boolean);

        if (!name || !email) {
          results.failed.push({ row, error: 'Missing required fields (Name, Email)' });
          continue;
        }

        const existing = await User.findOne({ email });
        if (existing) {
          results.failed.push({ row, error: 'Email already exists' });
          continue;
        }

        // Find children by their emails
        const childUsers = await User.find({ email: { $in: childEmails }, role: 'student' });
        const children = await Student.find({ user: { $in: childUsers.map(u => u._id) } });

        const salt = bcrypt.genSaltSync(10);
        const hashedPassword = bcrypt.hashSync(password, salt);

        const user = await User.create({
          name, email,
          password: hashedPassword,
          phone, role: 'parent',
        });

        const parent = await Parent.create({
          user: user._id,
          relation: ['father', 'mother', 'guardian'].includes(relation) ? relation : 'father',
          occupation,
          children: children.map(c => c._id),
        });

        // Link parent to students
        if (children.length > 0) {
          await Student.updateMany(
            { _id: { $in: children.map(c => c._id) } },
            { $addToSet: { parents: parent._id } }
          );
        }

        results.success.push({ name, email, childrenLinked: children.length });
      } catch (err) {
        results.failed.push({ row, error: err.message });
      }
    }

    return res.status(200).json({
      success: true,
      message: `Imported ${results.success.length} parents. ${results.failed.length} failed.`,
      results,
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Download template
const downloadTemplate = async (req, res) => {
  try {
    const { type } = req.params;

    let data = [];
    let filename = '';

    if (type === 'students') {
      data = [
        {
          Name: 'John Doe',
          Email: 'john@school.com',
          Password: 'student123',
          Phone: '9876543210',
          EnrollmentNumber: 'STU001',
          Class: '10',
          Section: 'A',
          RollNumber: 1,
          DateOfBirth: '2008-05-15',
          Gender: 'male',
        },
        {
          Name: 'Jane Smith',
          Email: 'jane@school.com',
          Password: 'student123',
          Phone: '9876543211',
          EnrollmentNumber: 'STU002',
          Class: '10',
          Section: 'A',
          RollNumber: 2,
          DateOfBirth: '2008-06-20',
          Gender: 'female',
        },
      ];
      filename = 'students_template.xlsx';
    } else if (type === 'teachers') {
      data = [
        {
          Name: 'Mr. Sharma',
          Email: 'sharma@school.com',
          Password: 'teacher123',
          Phone: '9876543220',
          EmployeeId: 'EMP001',
          Qualification: 'M.Sc, B.Ed',
          Subjects: 'Mathematics, Physics',
          Experience: 5,
          Salary: 50000,
        },
      ];
      filename = 'teachers_template.xlsx';
    } else if (type === 'parents') {
      data = [
        {
          Name: 'Mr. Verma',
          Email: 'verma@school.com',
          Password: 'parent123',
          Phone: '9876543230',
          Relation: 'father',
          Occupation: 'Engineer',
          ChildrenEmails: 'john@school.com,jane@school.com',
        },
      ];
      filename = 'parents_template.xlsx';
    } else {
      return res.status(400).json({ success: false, message: 'Invalid template type' });
    }

    const worksheet = xlsx.utils.json_to_sheet(data);
    const workbook = xlsx.utils.book_new();
    xlsx.utils.book_append_sheet(workbook, worksheet, 'Sheet1');

    const buffer = xlsx.write(workbook, { type: 'buffer', bookType: 'xlsx' });

    res.setHeader('Content-Disposition', `attachment; filename=${filename}`);
    res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
    res.send(buffer);
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Export data
const exportData = async (req, res) => {
  try {
    const { type } = req.params;
    let data = [];
    let filename = '';

    if (type === 'students') {
      const students = await Student.find({ isActive: true })
        .populate('user', '-password')
        .populate('class');
      
      data = students.map(s => ({
        Name: s.user?.name,
        Email: s.user?.email,
        Phone: s.user?.phone,
        EnrollmentNumber: s.enrollmentNumber,
        Class: s.class?.name,
        Section: s.section,
        RollNumber: s.rollNumber,
        DateOfBirth: s.dateOfBirth ? new Date(s.dateOfBirth).toLocaleDateString() : '',
        Gender: s.gender,
        BloodGroup: s.bloodGroup || '',
        AdmissionDate: s.admissionDate ? new Date(s.admissionDate).toLocaleDateString() : '',
      }));
      filename = `students_export_${Date.now()}.xlsx`;
    } else if (type === 'teachers') {
      const teachers = await Teacher.find().populate('user', '-password');
      data = teachers.map(t => ({
        Name: t.user?.name,
        Email: t.user?.email,
        Phone: t.user?.phone,
        EmployeeId: t.employeeId,
        Qualification: t.qualification,
        Subjects: t.subjects?.join(', '),
        Experience: t.experience,
        Salary: t.salary,
        JoiningDate: t.dateOfJoining ? new Date(t.dateOfJoining).toLocaleDateString() : '',
      }));
      filename = `teachers_export_${Date.now()}.xlsx`;
    } else if (type === 'parents') {
      const parents = await Parent.find()
        .populate('user', '-password')
        .populate({ path: 'children', populate: { path: 'user', select: 'name email' } });
      
      data = parents.map(p => ({
        Name: p.user?.name,
        Email: p.user?.email,
        Phone: p.user?.phone,
        Relation: p.relation,
        Occupation: p.occupation,
        AnnualIncome: p.annualIncome,
        ChildrenCount: p.children?.length || 0,
        ChildrenNames: p.children?.map(c => c.user?.name).join(', ') || '',
      }));
      filename = `parents_export_${Date.now()}.xlsx`;
    } else if (type === 'classes') {
      const classes = await Class.find();
      data = classes.map(c => ({
        ClassName: c.name,
        Section: c.section,
        AcademicYear: c.academicYear,
        MaxStudents: c.maxStudents,
        Room: c.room,
      }));
      filename = `classes_export_${Date.now()}.xlsx`;
    }

    if (data.length === 0) {
      return res.status(404).json({ success: false, message: 'No data to export' });
    }

    const worksheet = xlsx.utils.json_to_sheet(data);
    const workbook = xlsx.utils.book_new();
    xlsx.utils.book_append_sheet(workbook, worksheet, 'Data');

    const buffer = xlsx.write(workbook, { type: 'buffer', bookType: 'xlsx' });

    res.setHeader('Content-Disposition', `attachment; filename=${filename}`);
    res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
    res.send(buffer);
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = {
  importStudents,
  importTeachers,
  importParents,
  downloadTemplate,
  exportData,
};