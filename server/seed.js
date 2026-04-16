const mongoose = require('mongoose');
const dotenv = require('dotenv');
const bcrypt = require('bcryptjs');

const User = require('./models/User');
const Poll = require('./models/Poll');
const LiveSession = require('./models/LiveSession');
const AlumniMeet = require('./models/AlumniMeet');
const Connection = require('./models/Connection');
const Message = require('./models/Message');
const Award = require('./models/Award');
const Notification = require('./models/Notification');

dotenv.config();

const seedData = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/echonet');
    console.log('MongoDB Connected for Seeding');

    await User.deleteMany();
    await Poll.deleteMany();
    await LiveSession.deleteMany();
    await AlumniMeet.deleteMany();
    await Connection.deleteMany();
    await Message.deleteMany();
    await Award.deleteMany();
    await Notification.deleteMany();

    const salt = await bcrypt.genSalt(10);
    const password = await bcrypt.hash('password123', salt);

    const studentNames = ["Arjun Sharma", "Priya Patel", "Rahul Verma", "Sneha Singh", "Karan Mehta"];
    const alumniNames = ["Amit Kumar", "Neha Gupta", "Rohit Joshi", "Pooja Nair", "Vikram Reddy"];
    const companies = ["TCS", "Infosys", "Google India", "Wipro", "Flipkart"];
    const domains = ["Software", "Finance", "Marketing", "Data Science", "Management"];
    const standardSkills = ["React", "Node.js", "Python", "Data Science", "UI/UX", "MongoDB"];

    // Students
    const studentsData = studentNames.map((name, i) => ({
      name,
      email: `student${i + 1}@echonet.com`,
      password,
      role: 'student',
      college: 'Delhi Technological University',
      course: i % 2 === 0 ? 'B.Tech' : 'MCA',
      branch: 'Computer Science',
      currentYear: '3rd Year',
      batchYear: '2025',
      skills: [standardSkills[i], standardSkills[(i+1)%standardSkills.length]],
      bio: "Aspiring software developer looking for amazing mentorship opportunities."
    }));

    // Alumni
    const alumniData = alumniNames.map((name, i) => ({
      name,
      email: `alumni${i + 1}@echonet.com`,
      password,
      role: 'alumni',
      college: 'Delhi Technological University',
      course: 'B.Tech',
      branch: 'Computer Science',
      graduationYear: `${2016 + i}`,
      batch: `${2012+i}-${2016+i}`,
      company: companies[i],
      jobTitle: `Senior ${domains[i]} Engineer`,
      domain: domains[i],
      experience: `${5 + i} years`,
      skills: [standardSkills[i], standardSkills[(i+2)%standardSkills.length], "Leadership"],
      bio: `Currently leading projects at ${companies[i]}. Always open to helping out juniors from DTU!`
    }));

    const allUsers = await User.insertMany([...studentsData, ...alumniData]);
    const students = allUsers.filter(u => u.role === 'student');
    const alumni = allUsers.filter(u => u.role === 'alumni');

    // Polls
    const pollsData = Array.from({ length: 5 }).map((_, i) => ({
      createdBy: students[i]._id,
      question: `What's the best tech stack for a placement project in ${2024+i}?`,
      options: ['MERN Stack', 'Spring Boot + React', 'Django + Vue'],
      votes: [
        { userId: alumni[0]._id, optionIndex: 0 },
        { userId: alumni[1]._id, optionIndex: 1 }
      ]
    }));
    await Poll.insertMany(pollsData);

    // Sessions
    const sessionsData = Array.from({ length: 3 }).map((_, i) => ({
      hostedBy: alumni[i]._id,
      title: `Resume Review & Placement Prep with ${alumni[i].name}`,
      description: `Join me to analyze exactly what top MNCs are looking for inside a freshers resume.`,
      sessionDate: new Date(Date.now() + 86400000 * (i + 1)),
      link: `https://meet.google.com/abc-defg-hij`
    }));
    await LiveSession.insertMany(sessionsData);

    // Meets
    const meetsData = Array.from({ length: 3 }).map((_, i) => ({
      organizer: alumni[i % alumni.length]._id,
      title: `DTU Alumni Chapter Meetup Bangalore ${2024+i}`,
      description: `Catch up with old batchmates and juniors moving to Bangalore. Open networking event!`,
      venue: i % 2 === 0 ? 'Online G-Meet' : 'Toit, Indiranagar',
      type: i % 2 === 0 ? 'online' : 'offline',
      eventDate: new Date(Date.now() + 86400000 * (i + 5)),
      attendees: [students[0]._id, students[1]._id, alumni[2]._id]
    }));
    await AlumniMeet.insertMany(meetsData);

    // Connections
    const connectionsData = Array.from({ length: 5 }).map((_, i) => ({
      senderId: students[i]._id,
      receiverId: alumni[i]._id,
      status: 'accepted'
    }));
    await Connection.insertMany(connectionsData);

    // Messages
    const messagesData = Array.from({ length: 10 }).map((_, i) => ({
      senderId: i % 2 === 0 ? students[0]._id : alumni[0]._id,
      receiverId: i % 2 === 0 ? alumni[0]._id : students[0]._id,
      content: i % 2 === 0 ? "Hi! I wanted to ask about interviewing at TCS." : "Hey Arjun! Sure, Id be happy to chat this weekend.",
      isRead: false
    }));
    await Message.insertMany(messagesData);

    // Awards
    const awardsData = Array.from({ length: 3 }).map((_, i) => ({
      userId: alumni[i]._id,
      title: `Top Contributor Q${i+1}`,
      category: 'Top Mentor'
    }));
    await Award.insertMany(awardsData);

    console.log('Indian College Seed Data Inserted Successfully');
    process.exit();
  } catch (error) {
    console.error('Seeding Error:', error);
    process.exit(1);
  }
};

seedData();
