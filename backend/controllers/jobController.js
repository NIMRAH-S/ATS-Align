import JobApplication from '../../models/JobApplication.js';
import Resume from '../../models/Resume.js'; // Ensure Resume is registered for populate

// @desc    Get user job applications
// @route   GET /api/jobs
// @access  Private
export const getJobs = async (req, res) => {
  try {
    const jobs = await JobApplication.find({ userId: req.user.id })
      .populate('resumeId', 'title updatedAt')
      .sort({ dateApplied: -1 });
    res.json(jobs);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Create job application
// @route   POST /api/jobs
// @access  Private
export const createJob = async (req, res) => {
  try {
    const { company, jobTitle, jobUrl, status, notes, dateApplied, resumeId } = req.body;
    if (!company || !jobTitle) {
      return res.status(400).json({ message: 'Please add company and job title' });
    }

    const job = await JobApplication.create({
      company,
      jobTitle,
      jobUrl,
      status: status || 'Applied',
      notes,
      resumeId: resumeId || undefined,
      interviewReachedAt: status === 'Interview' ? new Date() : undefined,
      dateApplied: dateApplied || Date.now(),
      userId: req.user.id
    });
    const populated = await job.populate('resumeId', 'title updatedAt');
    res.status(201).json(populated);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Update job application
// @route   PUT /api/jobs/:id
// @access  Private
export const updateJob = async (req, res) => {
  try {
    const job = await JobApplication.findById(req.params.id);
    if (!job) {
      return res.status(404).json({ message: 'Job not found' });
    }
    if (job.userId.toString() !== req.user.id) {
      return res.status(401).json({ message: 'User not authorized' });
    }
    const updatePayload = { ...req.body };
    if (req.body.status === 'Interview' && job.status !== 'Interview') {
      updatePayload.interviewReachedAt = new Date();
    }

    const updatedJob = await JobApplication.findByIdAndUpdate(
      req.params.id,
      updatePayload,
      { new: true }
    ).populate('resumeId', 'title updatedAt');
    res.json(updatedJob);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Delete job application
// @route   DELETE /api/jobs/:id
// @access  Private
export const deleteJob = async (req, res) => {
  try {
    const job = await JobApplication.findById(req.params.id);
    if (!job) {
      return res.status(404).json({ message: 'Job not found' });
    }
    if (job.userId.toString() !== req.user.id) {
      return res.status(401).json({ message: 'User not authorized' });
    }
    await job.deleteOne();
    res.json({ id: req.params.id });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
