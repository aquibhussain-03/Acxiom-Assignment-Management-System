const Membership = require('../models/Membership');
const User = require('../models/User');

// @desc    Add new membership
// @route   POST /api/maintenance/membership/add
// @access  Private (Admin only)
exports.addMembership = async (req, res) => {
  try {
    const { fullName, email, phone, address, membershipType, username } = req.body;

    // Validate all required fields
    if (!fullName || !email || !phone || !address || !membershipType) {
      return res.status(400).json({
        success: false,
        message: 'All fields are mandatory',
      });
    }

    // Find user by email or create if not exists
    let user = await User.findOne({ email });
    let userWasCreated = false;
    let generatedUsername = null;

    if (!user) {
      // Determine username: use provided or auto-generate
      if (username && username.trim()) {
        // Check if username is already taken
        const existingUser = await User.findOne({ username: username.trim() });
        if (existingUser) {
          return res.status(400).json({
            success: false,
            message: `Username "${username}" is already taken. Please choose another.`,
          });
        }
        generatedUsername = username.trim();
      } else {
        // Auto-generate username from email
        generatedUsername = email.split('@')[0] + Math.floor(Math.random() * 1000);
      }

      // Create a new user account for this membership
      user = await User.create({
        username: generatedUsername,
        email,
        password: 'Password123', // Default password
        fullName,
        phone,
        role: 'user',
      });
      userWasCreated = true;
    }

    // Check if user already has active membership
    const existingMembership = await Membership.findOne({
      userId: user._id,
      status: 'active',
    });

    if (existingMembership) {
      return res.status(400).json({
        success: false,
        message: 'User already has an active membership',
      });
    }

    // Create membership
    const membership = await Membership.create({
      userId: user._id,
      fullName,
      email,
      phone,
      address,
      membershipType,
      createdBy: req.user._id,
    });

    res.status(201).json({
      success: true,
      message: 'Membership created successfully',
      data: membership,
      userCreated: userWasCreated,
      username: user.username, // Return the username (generated or provided)
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// @desc    Get membership by membership number
// @route   GET /api/maintenance/membership/:membershipNumber
// @access  Private (Admin only)
exports.getMembershipByNumber = async (req, res) => {
  try {
    const { membershipNumber } = req.params;

    const membership = await Membership.findOne({ membershipNumber })
      .populate('userId', 'username email fullName')
      .populate('createdBy', 'username fullName');

    if (!membership) {
      return res.status(404).json({
        success: false,
        message: 'Membership not found',
      });
    }

    res.status(200).json({
      success: true,
      data: membership,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// @desc    Update membership (extend or cancel)
// @route   PUT /api/maintenance/membership/update
// @access  Private (Admin only)
exports.updateMembership = async (req, res) => {
  try {
    const { membershipNumber, action, extensionType } = req.body;

    // Validate membership number
    if (!membershipNumber) {
      return res.status(400).json({
        success: false,
        message: 'Membership number is mandatory',
      });
    }

    // Find membership
    const membership = await Membership.findOne({ membershipNumber });

    if (!membership) {
      return res.status(404).json({
        success: false,
        message: 'Membership not found',
      });
    }

    // Handle cancel action
    if (action === 'cancel') {
      membership.status = 'cancelled';
      membership.updatedAt = Date.now();
      await membership.save();

      return res.status(200).json({
        success: true,
        message: 'Membership cancelled successfully',
        data: membership,
      });
    }

    // Handle extend action
    if (action === 'extend') {
      if (!extensionType) {
        return res.status(400).json({
          success: false,
          message: 'Extension type is required',
        });
      }

      const previousEndDate = new Date(membership.endDate);
      let newEndDate = new Date(membership.endDate);

      // Calculate new end date based on extension type
      switch (extensionType) {
        case '6months':
          newEndDate.setMonth(newEndDate.getMonth() + 6);
          break;
        case '1year':
          newEndDate.setFullYear(newEndDate.getFullYear() + 1);
          break;
        case '2years':
          newEndDate.setFullYear(newEndDate.getFullYear() + 2);
          break;
        default:
          return res.status(400).json({
            success: false,
            message: 'Invalid extension type',
          });
      }

      // Add to extension history
      membership.extensionHistory.push({
        extendedOn: Date.now(),
        previousEndDate,
        newEndDate,
        extensionType,
        extendedBy: req.user._id,
      });

      membership.endDate = newEndDate;
      membership.status = 'active';
      membership.updatedAt = Date.now();
      await membership.save();

      return res.status(200).json({
        success: true,
        message: 'Membership extended successfully',
        data: membership,
      });
    }

    return res.status(400).json({
      success: false,
      message: 'Invalid action. Use "extend" or "cancel"',
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// @desc    Get all memberships
// @route   GET /api/maintenance/membership/all
// @access  Private (Admin only)
exports.getAllMemberships = async (req, res) => {
  try {
    const memberships = await Membership.find()
      .populate('userId', 'username email fullName')
      .populate('createdBy', 'username fullName')
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: memberships.length,
      data: memberships,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};