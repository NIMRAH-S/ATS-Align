import mongoose from 'mongoose';

const resumeSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  title: {
    type: String,
    required: true,
    default: 'Untitled Resume'
  },
  personalInfo: {
    name: { type: String, default: '' },
    email: { type: String, default: '' },
    phone: { type: String, default: '' },
    linkedin: { type: String, default: '' },
    github: { type: String, default: '' },
    location: { type: String, default: '' }
  },
  summary: {
    type: String,
    default: ''
  },
  experience: [{
    company: String,
    role: String,
    duration: String,
    description: String
  }],
  education: [{
    institution: String,
    degree: String,
    year: String,
    gpa: String
  }],
  skills: [{
    type: String
  }],
  projects: [{
    title: String,
    description: String,
    techStack: String,
    link: String
  }],
  certifications: [{
    name: String,
    issuer: String,
    year: String
  }]
}, {
  timestamps: true
});

const Resume = mongoose.models.Resume || mongoose.model('Resume', resumeSchema);
export default Resume;
