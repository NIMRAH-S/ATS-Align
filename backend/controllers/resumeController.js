import Resume from '../../models/Resume.js';
import User from '../../models/User.js';

// @desc    Get user resumes
// @route   GET /api/resumes
// @access  Private
export const getResumes = async (req, res) => {
  try {
    const resumes = await Resume.find({ userId: req.user.id }).sort({ updatedAt: -1 });
    res.json(resumes);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get single resume
// @route   GET /api/resumes/:id
// @access  Private
export const getResume = async (req, res) => {
  try {
    const resume = await Resume.findById(req.params.id);
    if (!resume) {
      return res.status(404).json({ message: 'Resume not found' });
    }
    // Make sure user owns this
    if (resume.userId.toString() !== req.user.id) {
      return res.status(401).json({ message: 'User not authorized' });
    }
    res.json(resume);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Create resume
// @route   POST /api/resumes
// @access  Private
export const createResume = async (req, res) => {
  try {
    const user = await User.findById(req.user.id);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    if (user.plan === 'free') {
      const resumeCount = await Resume.countDocuments({ userId: req.user.id });
      if (resumeCount >= 2) {
        return res.status(403).json({ message: 'Free plan allows up to 2 resumes. Upgrade to Pro for unlimited resumes.' });
      }
    }

    const defaultData = req.body || {};
    const resume = await Resume.create({
      ...defaultData,
      title: defaultData.title || 'Untitled Resume',
      userId: req.user.id
    });
    res.status(201).json(resume);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Update resume
// @route   PUT /api/resumes/:id
// @access  Private
export const updateResume = async (req, res) => {
  try {
    const resume = await Resume.findById(req.params.id);
    if (!resume) {
      return res.status(404).json({ message: 'Resume not found' });
    }
    if (resume.userId.toString() !== req.user.id) {
      return res.status(401).json({ message: 'User not authorized' });
    }
    const updatedResume = await Resume.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true }
    );
    res.json(updatedResume);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Delete resume
// @route   DELETE /api/resumes/:id
// @access  Private
export const deleteResume = async (req, res) => {
  try {
    const resume = await Resume.findById(req.params.id);
    if (!resume) {
      return res.status(404).json({ message: 'Resume not found' });
    }
    if (resume.userId.toString() !== req.user.id) {
      return res.status(401).json({ message: 'User not authorized' });
    }
    await resume.deleteOne();
    res.json({ id: req.params.id });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Duplicate resume
// @route   POST /api/resumes/:id/duplicate
// @access  Private
export const duplicateResume = async (req, res) => {
  try {
    const user = await User.findById(req.user.id);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    if (user.plan === 'free') {
      const resumeCount = await Resume.countDocuments({ userId: req.user.id });
      if (resumeCount >= 2) {
        return res.status(403).json({ message: 'Free plan allows up to 2 resumes. Upgrade to Pro for unlimited resumes.' });
      }
    }

    const originalResume = await Resume.findById(req.params.id);
    if (!originalResume) {
      return res.status(404).json({ message: 'Resume not found' });
    }
    if (originalResume.userId.toString() !== req.user.id) {
      return res.status(401).json({ message: 'User not authorized' });
    }

    // Convert mongoose document to plain object and remove fields we don't want copied
    const resumeData = originalResume.toObject();
    delete resumeData._id;
    delete resumeData.__v;
    delete resumeData.createdAt;
    delete resumeData.updatedAt;

    resumeData.title = `${resumeData.title || 'Untitled'} (Copy)`;

    const duplicatedResume = await Resume.create(resumeData);
    
    res.status(201).json(duplicatedResume);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
