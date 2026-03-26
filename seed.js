require('dotenv').config();
const mongoose = require('mongoose');
const User = require('./models/User');
const CareerPath = require('./models/CareerPath');
const Badge = require('./models/Badge');
const Skill = require('./models/Skill');

const careers = [
  { title: 'Frontend Developer', requiredSkills: ['HTML', 'CSS', 'JavaScript', 'React', 'TypeScript', 'Git'], avgSalary: 95000, growthPercent: 23, description: 'Build user interfaces and web experiences.' },
  { title: 'Backend Developer', requiredSkills: ['Node.js', 'Python', 'SQL', 'REST APIs', 'Git', 'Docker'], avgSalary: 105000, growthPercent: 20, description: 'Design and implement server-side logic and databases.' },
  { title: 'Full Stack Developer', requiredSkills: ['HTML', 'CSS', 'JavaScript', 'React', 'Node.js', 'SQL', 'Git', 'Docker'], avgSalary: 112000, growthPercent: 25, description: 'End-to-end web application development.' },
  { title: 'ML Engineer', requiredSkills: ['Python', 'Machine Learning', 'TensorFlow', 'Deep Learning', 'Statistics', 'SQL'], avgSalary: 135000, growthPercent: 40, description: 'Build and deploy machine learning models at scale.' },
  { title: 'Data Scientist', requiredSkills: ['Python', 'Statistics', 'Machine Learning', 'SQL', 'Data Visualization', 'R'], avgSalary: 125000, growthPercent: 35, description: 'Extract insights from data using statistical methods and ML.' },
  { title: 'Data Analyst', requiredSkills: ['SQL', 'Excel', 'Python', 'Data Visualization', 'Statistics', 'Tableau'], avgSalary: 75000, growthPercent: 22, description: 'Analyze data to support business decision-making.' },
  { title: 'Data Engineer', requiredSkills: ['Python', 'SQL', 'Apache Spark', 'Airflow', 'AWS', 'Docker'], avgSalary: 130000, growthPercent: 30, description: 'Build scalable data pipelines and infrastructure.' },
  { title: 'Cloud Architect', requiredSkills: ['AWS', 'Azure', 'Docker', 'Kubernetes', 'Terraform', 'Networking'], avgSalary: 155000, growthPercent: 28, description: 'Design cloud infrastructure and migration strategies.' },
  { title: 'DevOps Engineer', requiredSkills: ['Docker', 'Kubernetes', 'CI/CD', 'Linux', 'AWS', 'Terraform', 'Git'], avgSalary: 120000, growthPercent: 26, description: 'Automate deployments and manage infrastructure.' },
  { title: 'Cybersecurity Analyst', requiredSkills: ['Networking', 'Linux', 'Penetration Testing', 'SIEM', 'Cryptography', 'Python'], avgSalary: 105000, growthPercent: 33, description: 'Protect systems and data from cyber threats.' },
  { title: 'Product Manager', requiredSkills: ['Product Strategy', 'Agile', 'Data Analysis', 'User Research', 'Communication', 'SQL'], avgSalary: 130000, growthPercent: 18, description: 'Define product vision and drive cross-functional execution.' },
  { title: 'UX Designer', requiredSkills: ['Figma', 'User Research', 'Wireframing', 'Prototyping', 'Design Thinking', 'CSS'], avgSalary: 95000, growthPercent: 20, description: 'Design intuitive and delightful user experiences.' },
  { title: 'UI Designer', requiredSkills: ['Figma', 'Adobe XD', 'CSS', 'Typography', 'Color Theory', 'Design Systems'], avgSalary: 90000, growthPercent: 17, description: 'Craft beautiful visual interfaces and design systems.' },
  { title: 'Mobile Developer', requiredSkills: ['React Native', 'JavaScript', 'Swift', 'Kotlin', 'Git', 'REST APIs'], avgSalary: 110000, growthPercent: 22, description: 'Build native and cross-platform mobile applications.' },
  { title: 'iOS Developer', requiredSkills: ['Swift', 'Xcode', 'UIKit', 'SwiftUI', 'Git', 'REST APIs'], avgSalary: 115000, growthPercent: 19, description: 'Develop apps for the Apple ecosystem.' },
  { title: 'Android Developer', requiredSkills: ['Kotlin', 'Java', 'Android Studio', 'Jetpack Compose', 'Git', 'REST APIs'], avgSalary: 110000, growthPercent: 18, description: 'Build Android applications and services.' },
  { title: 'Game Developer', requiredSkills: ['C++', 'Unity', 'C#', '3D Math', 'Physics', 'Game Design'], avgSalary: 95000, growthPercent: 15, description: 'Create interactive games across platforms.' },
  { title: 'Blockchain Developer', requiredSkills: ['Solidity', 'Ethereum', 'JavaScript', 'Cryptography', 'Smart Contracts', 'Web3.js'], avgSalary: 140000, growthPercent: 30, description: 'Build decentralized applications and smart contracts.' },
  { title: 'AI Research Scientist', requiredSkills: ['Python', 'Deep Learning', 'Mathematics', 'Research Methods', 'PyTorch', 'NLP'], avgSalary: 160000, growthPercent: 45, description: 'Advance the state of the art in artificial intelligence.' },
  { title: 'NLP Engineer', requiredSkills: ['Python', 'NLP', 'Deep Learning', 'Transformers', 'TensorFlow', 'Linguistics'], avgSalary: 145000, growthPercent: 38, description: 'Build systems that understand human language.' },
  { title: 'Computer Vision Engineer', requiredSkills: ['Python', 'OpenCV', 'Deep Learning', 'CNN', 'PyTorch', 'Mathematics'], avgSalary: 140000, growthPercent: 35, description: 'Develop systems that interpret visual information.' },
  { title: 'Site Reliability Engineer', requiredSkills: ['Linux', 'Kubernetes', 'Python', 'Monitoring', 'CI/CD', 'Networking'], avgSalary: 140000, growthPercent: 24, description: 'Ensure reliability and uptime of production systems.' },
  { title: 'QA Engineer', requiredSkills: ['Selenium', 'Python', 'Jest', 'API Testing', 'Git', 'CI/CD'], avgSalary: 85000, growthPercent: 15, description: 'Ensure software quality through testing and automation.' },
  { title: 'Solutions Architect', requiredSkills: ['AWS', 'System Design', 'Microservices', 'Networking', 'SQL', 'Communication'], avgSalary: 150000, growthPercent: 25, description: 'Design technical solutions for complex business problems.' },
  { title: 'Technical Writer', requiredSkills: ['Technical Writing', 'Markdown', 'Documentation', 'Communication', 'Git', 'HTML'], avgSalary: 75000, growthPercent: 12, description: 'Create clear technical documentation and guides.' },
  { title: 'Database Administrator', requiredSkills: ['SQL', 'MongoDB', 'PostgreSQL', 'Performance Tuning', 'Backup/Recovery', 'Linux'], avgSalary: 95000, growthPercent: 10, description: 'Manage and optimize database systems.' },
  { title: 'Systems Administrator', requiredSkills: ['Linux', 'Windows Server', 'Networking', 'Scripting', 'Active Directory', 'Security'], avgSalary: 85000, growthPercent: 8, description: 'Manage IT infrastructure and server systems.' },
  { title: 'Network Engineer', requiredSkills: ['Networking', 'Cisco', 'Firewalls', 'TCP/IP', 'VPN', 'Linux'], avgSalary: 90000, growthPercent: 12, description: 'Design and maintain network infrastructure.' },
  { title: 'Ethical Hacker', requiredSkills: ['Penetration Testing', 'Networking', 'Linux', 'Python', 'Web Security', 'Cryptography'], avgSalary: 110000, growthPercent: 30, description: 'Test and improve security through ethical hacking.' },
  { title: 'Robotics Engineer', requiredSkills: ['C++', 'Python', 'ROS', 'Control Systems', 'Computer Vision', 'Mathematics'], avgSalary: 115000, growthPercent: 25, description: 'Build and program robotic systems.' },
  { title: 'Embedded Systems Engineer', requiredSkills: ['C', 'C++', 'RTOS', 'Microcontrollers', 'Hardware', 'Linux'], avgSalary: 105000, growthPercent: 14, description: 'Develop firmware for embedded devices.' },
  { title: 'AR/VR Developer', requiredSkills: ['Unity', 'C#', '3D Math', 'OpenXR', 'Spatial Computing', 'JavaScript'], avgSalary: 120000, growthPercent: 32, description: 'Create immersive augmented and virtual reality experiences.' },
  { title: 'MLOps Engineer', requiredSkills: ['Python', 'Docker', 'Kubernetes', 'MLflow', 'CI/CD', 'AWS'], avgSalary: 140000, growthPercent: 42, description: 'Operationalize ML models in production environments.' },
  { title: 'Platform Engineer', requiredSkills: ['Kubernetes', 'Terraform', 'AWS', 'CI/CD', 'Go', 'Docker'], avgSalary: 145000, growthPercent: 28, description: 'Build and maintain internal developer platforms.' },
  { title: 'API Developer', requiredSkills: ['REST APIs', 'GraphQL', 'Node.js', 'Authentication', 'Documentation', 'Git'], avgSalary: 100000, growthPercent: 20, description: 'Design and implement APIs for systems integration.' },
  { title: 'Scrum Master', requiredSkills: ['Agile', 'Scrum', 'Jira', 'Communication', 'Facilitation', 'Conflict Resolution'], avgSalary: 100000, growthPercent: 15, description: 'Facilitate agile processes and remove team impediments.' },
  { title: 'Business Analyst', requiredSkills: ['Data Analysis', 'SQL', 'Excel', 'Communication', 'Requirements Gathering', 'Process Mapping'], avgSalary: 80000, growthPercent: 14, description: 'Bridge business needs with technical solutions.' },
  { title: 'IT Consultant', requiredSkills: ['System Design', 'Communication', 'Project Management', 'Cloud Computing', 'Security', 'Networking'], avgSalary: 95000, growthPercent: 11, description: 'Advise organizations on technology strategy.' },
  { title: 'CTO', requiredSkills: ['System Design', 'Leadership', 'Cloud Computing', 'Product Strategy', 'Architecture', 'Communication'], avgSalary: 200000, growthPercent: 10, description: 'Lead technology vision and engineering teams.' },
  { title: 'Engineering Manager', requiredSkills: ['Leadership', 'Agile', 'Communication', 'System Design', 'Mentoring', 'Project Management'], avgSalary: 170000, growthPercent: 12, description: 'Lead and grow high-performing engineering teams.' },
  { title: 'Growth Hacker', requiredSkills: ['Analytics', 'A/B Testing', 'SEO', 'Python', 'Marketing Automation', 'SQL'], avgSalary: 90000, growthPercent: 20, description: 'Drive rapid user and revenue growth through experimentation.' },
  { title: 'Technical Product Manager', requiredSkills: ['Product Strategy', 'SQL', 'System Design', 'Agile', 'Data Analysis', 'Communication'], avgSalary: 145000, growthPercent: 22, description: 'Manage technical products with deep engineering understanding.' },
  { title: 'Salesforce Developer', requiredSkills: ['Apex', 'Salesforce', 'JavaScript', 'SOQL', 'REST APIs', 'Lightning'], avgSalary: 110000, growthPercent: 16, description: 'Build and customize Salesforce applications.' },
  { title: 'SAP Consultant', requiredSkills: ['SAP', 'ABAP', 'Business Processes', 'SQL', 'Integration', 'Communication'], avgSalary: 115000, growthPercent: 10, description: 'Implement and customize SAP enterprise solutions.' },
  { title: 'BI Developer', requiredSkills: ['SQL', 'Power BI', 'Tableau', 'Data Modeling', 'ETL', 'Python'], avgSalary: 95000, growthPercent: 18, description: 'Build dashboards and reporting solutions.' },
  { title: 'IoT Developer', requiredSkills: ['Python', 'C++', 'MQTT', 'Embedded Systems', 'AWS IoT', 'Networking'], avgSalary: 100000, growthPercent: 25, description: 'Build connected device solutions and IoT platforms.' },
  { title: 'Quantum Computing Researcher', requiredSkills: ['Quantum Mechanics', 'Python', 'Linear Algebra', 'Qiskit', 'Mathematics', 'Research Methods'], avgSalary: 150000, growthPercent: 50, description: 'Research and develop quantum computing algorithms.' },
  { title: 'Penetration Tester', requiredSkills: ['Penetration Testing', 'Burp Suite', 'Linux', 'Python', 'Web Security', 'Networking'], avgSalary: 105000, growthPercent: 28, description: 'Test security defenses through simulated attacks.' },
  { title: 'Release Engineer', requiredSkills: ['CI/CD', 'Git', 'Docker', 'Scripting', 'Linux', 'Jenkins'], avgSalary: 110000, growthPercent: 15, description: 'Manage and automate the software release process.' },
  { title: 'Accessibility Specialist', requiredSkills: ['WCAG', 'HTML', 'CSS', 'Assistive Tech', 'User Testing', 'ARIA'], avgSalary: 85000, growthPercent: 20, description: 'Ensure digital products are accessible to all users.' }
];

const badges = [
  { name: 'First Skill Added', description: 'Add your first skill to your profile.', icon: '🌟', condition: 'Add 1 skill', conditionType: 'skills_count', conditionValue: 1, pointsRequired: 5 },
  { name: '5 Skills Master', description: 'Accumulate 5 skills in your toolkit.', icon: '🎯', condition: 'Add 5 skills', conditionType: 'skills_count', conditionValue: 5, pointsRequired: 20 },
  { name: 'Skill Collector', description: 'Reach 10 skills — you\'re building a serious toolkit!', icon: '💎', condition: 'Add 10 skills', conditionType: 'skills_count', conditionValue: 10, pointsRequired: 50 },
  { name: 'Polymath', description: 'Master 20 skills across categories.', icon: '🧠', condition: 'Add 20 skills', conditionType: 'skills_count', conditionValue: 20, pointsRequired: 100 },
  { name: 'Century Club', description: 'Earn 100 total points.', icon: '💯', condition: 'Reach 100 points', conditionType: 'points', conditionValue: 100, pointsRequired: 25 },
  { name: 'Rising Star', description: 'Earn 250 total points.', icon: '⭐', condition: 'Reach 250 points', conditionType: 'points', conditionValue: 250, pointsRequired: 50 },
  { name: 'Career Planner', description: 'Generate your first career timeline.', icon: '🗺️', condition: 'Create a timeline', conditionType: 'timeline', conditionValue: 1, pointsRequired: 15 },
  { name: '3D Explorer', description: 'Explore the Career Path Explorer in 3D.', icon: '🌐', condition: 'Use Career Explorer', conditionType: 'explorer', conditionValue: 1, pointsRequired: 10 },
  { name: 'Timeline Guru', description: 'Complete 3 career timelines.', icon: '📈', condition: 'Create 3 timelines', conditionType: 'timeline', conditionValue: 3, pointsRequired: 30 },
  { name: 'Elite Member', description: 'Earn 500 total points — you\'re in the elite!', icon: '👑', condition: 'Reach 500 points', conditionType: 'points', conditionValue: 500, pointsRequired: 100 }
];

const mockUsers = [
  { name: 'Alex Rivera', email: 'alex@demo.com', passwordHash: 'demo123', currentRole: 'Professional', points: 350, skills: ['JavaScript', 'React', 'Node.js', 'CSS', 'Git', 'Docker', 'SQL', 'Python'] },
  { name: 'Maya Chen', email: 'maya@demo.com', passwordHash: 'demo123', currentRole: 'Student', points: 180, skills: ['Python', 'Machine Learning', 'SQL', 'Statistics', 'TensorFlow'] },
  { name: 'Sam Patel', email: 'sam@demo.com', passwordHash: 'demo123', currentRole: 'Job Seeker', points: 240, skills: ['AWS', 'Docker', 'Kubernetes', 'Linux', 'CI/CD', 'Terraform'] },
  { name: 'Jordan Lee', email: 'jordan@demo.com', passwordHash: 'demo123', currentRole: 'Professional', points: 420, skills: ['Python', 'Java', 'System Design', 'Microservices', 'SQL', 'Git', 'Docker', 'AWS', 'Leadership'] },
  { name: 'Admin User', email: 'admin@skillscape.com', passwordHash: 'admin123', currentRole: 'Professional', points: 999, role: 'admin', skills: [] }
];

async function seed() {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('✅ Connected to MongoDB');

    // Clear existing data
    await User.deleteMany({});
    await CareerPath.deleteMany({});
    await Badge.deleteMany({});
    await Skill.deleteMany({});
    console.log('🗑️  Cleared existing data');

    // Seed career paths
    await CareerPath.insertMany(careers);
    console.log(`✅ Seeded ${careers.length} career paths`);

    // Seed badges
    const savedBadges = await Badge.insertMany(badges);
    console.log(`✅ Seeded ${badges.length} badges`);

    // Seed mock users
    for (const mockUser of mockUsers) {
      const user = new User({
        name: mockUser.name,
        email: mockUser.email,
        passwordHash: mockUser.passwordHash,
        currentRole: mockUser.currentRole,
        points: mockUser.points,
        role: mockUser.role || 'user'
      });
      await user.save();

      // Add skills for each user
      const skillDocs = [];
      const categories = ['Programming', 'AI/ML', 'Cloud', 'Data', 'Design', 'Soft Skills', 'DevOps', 'Security'];
      for (const skillName of mockUser.skills) {
        const cat = categorizeSkill(skillName);
        const skill = new Skill({
          userId: user._id,
          name: skillName,
          category: cat,
          proficiency: Math.floor(Math.random() * 4) + 2
        });
        await skill.save();
        skillDocs.push(skill._id);
      }
      user.skills = skillDocs;

      // Award badges based on points and skill count
      const earnedBadges = savedBadges.filter(b => {
        if (b.conditionType === 'skills_count') return mockUser.skills.length >= b.conditionValue;
        if (b.conditionType === 'points') return mockUser.points >= b.conditionValue;
        return false;
      });
      user.badges = earnedBadges.map(b => b._id);
      await user.save();

      console.log(`✅ Seeded user: ${mockUser.name} (${mockUser.skills.length} skills, ${earnedBadges.length} badges)`);
    }

    console.log('\n🎉 Database seeding complete!');
    process.exit(0);
  } catch (err) {
    console.error('❌ Seed error:', err);
    process.exit(1);
  }
}

function categorizeSkill(name) {
  const map = {
    Programming: ['JavaScript', 'Python', 'Java', 'C++', 'C', 'C#', 'TypeScript', 'Go', 'Rust', 'Swift', 'Kotlin', 'Ruby', 'PHP', 'R', 'Solidity', 'Apex', 'ABAP', 'HTML', 'CSS'],
    'AI/ML': ['Machine Learning', 'Deep Learning', 'TensorFlow', 'PyTorch', 'NLP', 'Computer Vision', 'OpenCV', 'CNN', 'Transformers', 'Statistics', 'Mathematics', 'Linear Algebra', 'Qiskit', 'Quantum Mechanics'],
    Cloud: ['AWS', 'Azure', 'Google Cloud', 'Terraform', 'Serverless', 'Cloud Computing', 'AWS IoT'],
    Data: ['SQL', 'MongoDB', 'PostgreSQL', 'Data Visualization', 'Tableau', 'Power BI', 'Excel', 'Apache Spark', 'Airflow', 'ETL', 'Data Modeling', 'Data Analysis', 'SOQL'],
    Design: ['Figma', 'Adobe XD', 'Wireframing', 'Prototyping', 'Design Thinking', 'Typography', 'Color Theory', 'Design Systems', 'User Research', 'WCAG', 'ARIA', 'Assistive Tech'],
    'Soft Skills': ['Communication', 'Leadership', 'Agile', 'Scrum', 'Product Strategy', 'Mentoring', 'Project Management', 'Facilitation', 'Conflict Resolution', 'Requirements Gathering', 'Process Mapping', 'A/B Testing', 'SEO', 'Marketing Automation', 'User Testing', 'Game Design', 'Research Methods', 'Business Processes'],
    DevOps: ['Docker', 'Kubernetes', 'CI/CD', 'Linux', 'Git', 'Jenkins', 'Monitoring', 'Scripting', 'Microservices', 'System Design', 'Architecture', 'REST APIs', 'GraphQL', 'Authentication', 'Documentation', 'Technical Writing', 'Markdown', 'Jira'],
    Security: ['Penetration Testing', 'SIEM', 'Cryptography', 'Networking', 'Web Security', 'Firewalls', 'TCP/IP', 'VPN', 'Cisco', 'Burp Suite', 'Security', 'Active Directory', 'Windows Server', 'Backup/Recovery', 'Performance Tuning']
  };

  for (const [category, skills] of Object.entries(map)) {
    if (skills.includes(name)) return category;
  }
  return 'Programming';
}

seed();
