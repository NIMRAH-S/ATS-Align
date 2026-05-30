import User from '../../models/User.js';
import Resume from '../../models/Resume.js';
import JobApplication from '../../models/JobApplication.js';

// @desc    Get platform statistics
// @route   GET /api/admin/stats
// @access  Private/Admin
export const getStats = async (req, res) => {
  try {
    const totalUsers = await User.countDocuments();
    const totalResumes = await Resume.countDocuments();
    const totalJobs = await JobApplication.countDocuments();
    
    // For "active" users, let's say users who logged in or were created in the last 24 hours
    const oneDayAgo = new Date(Date.now() - 24 * 60 * 60 * 1000);
    const activeUsers = await User.countDocuments({ updatedAt: { $gte: oneDayAgo } });

    res.json({
      totalUsers,
      activeUsers,
      totalResumes,
      totalJobs
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get recent users
// @route   GET /api/admin/users/recent
// @access  Private/Admin
export const getRecentUsers = async (req, res) => {
  try {
    const users = await User.find()
      .select('-password')
      .sort({ createdAt: -1 })
      .limit(10);
    
    res.json(users);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
// @desc    Update user plan
// @route   PUT /api/admin/users/:id/plan
// @access  Private/Admin
export const updateUserPlan = async (req, res) => {
  try {
    const { plan } = req.body;
    console.log(`Attempting to update plan for user ID: ${req.params.id}`);
    const user = await User.findById(req.params.id);
    console.log(`User found: ${user ? user.name : 'null'}`);

    if (user) {
      user.plan = plan;
      const updatedUser = await user.save();
      res.json(updatedUser);
    } else {
      res.status(404).json({ message: 'User not found' });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Restrict a user
// @route   PUT /api/admin/users/:id/restrict
// @access  Private/Admin
export const restrictUser = async (req, res) => {
  try {
    const user = await User.findById(req.params.id);

    if (user) {
      user.isRestricted = true;
      await user.save();
      res.json({ message: 'User restricted successfully', user });
    } else {
      res.status(404).json({ message: 'User not found' });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Delete a user and cleanup related activity
// @route   DELETE /api/admin/users/:id
// @access  Private/Admin
export const deleteUser = async (req, res) => {
  try {
    const userId = req.params.id;

    if (req.user.id === userId) {
      return res.status(400).json({ message: 'You cannot delete your own admin account' });
    }

    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    await Promise.all([
      User.findByIdAndDelete(userId),
      Resume.deleteMany({ userId }),
      JobApplication.deleteMany({ userId }),
    ]);

    res.json({ message: 'User deleted successfully and related activity removed' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Unrestrict a user
// @route   PUT /api/admin/users/:id/unrestrict
// @access  Private/Admin
export const unrestrictUser = async (req, res) => {
  try {
    const user = await User.findById(req.params.id);

    if (user) {
      user.isRestricted = false;
      await user.save();
      res.json({ message: 'User unrestricted successfully', user });
    } else {
      res.status(404).json({ message: 'User not found' });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
