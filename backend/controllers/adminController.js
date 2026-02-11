const User = require('../models/User');
const Vendor = require('../models/Vendor');
const VendorMembership = require('../models/VendorMembership');
const Order = require('../models/Order');
const Product = require('../models/Product');

// User Management
exports.getAllUsers = async (req, res) => {
  try {
    const users = await User.find({ role: 'user' }).select('-password').sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: users.length,
      data: users,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

exports.addUser = async (req, res) => {
  try {
    const { name, email, password, phone, address } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Please provide name, email, and password',
      });
    }

    const userExists = await User.findOne({ email });
    if (userExists) {
      return res.status(400).json({
        success: false,
        message: 'User already exists with this email',
      });
    }

    const user = await User.create({
      name,
      email,
      password,
      phone: phone || '',
      address: address || '',
      role: 'user',
    });

    res.status(201).json({
      success: true,
      message: 'User created successfully',
      data: {
        id: user._id,
        name: user.name,
        email: user.email,
        phone: user.phone,
        address: user.address,
      },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

exports.updateUser = async (req, res) => {
  try {
    const { userId } = req.params;
    const { name, email, phone, address, isActive } = req.body;

    let user = await User.findById(userId);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found',
      });
    }

    user = await User.findByIdAndUpdate(
      userId,
      { name, email, phone, address, isActive },
      { new: true, runValidators: true }
    ).select('-password');

    res.status(200).json({
      success: true,
      message: 'User updated successfully',
      data: user,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

exports.deleteUser = async (req, res) => {
  try {
    const { userId } = req.params;

    const user = await User.findById(userId);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found',
      });
    }

    // Soft delete
    user.isActive = false;
    await user.save();

    res.status(200).json({
      success: true,
      message: 'User deactivated successfully',
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Vendor Management
exports.getAllVendors = async (req, res) => {
  try {
    const vendors = await Vendor.find().select('-password').sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: vendors.length,
      data: vendors,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

exports.addVendor = async (req, res) => {
  try {
    const { name, email, password, category, phone, address } = req.body;

    if (!name || !email || !password || !category) {
      return res.status(400).json({
        success: false,
        message: 'Please provide name, email, password, and category',
      });
    }

    const vendorExists = await Vendor.findOne({ email });
    if (vendorExists) {
      return res.status(400).json({
        success: false,
        message: 'Vendor already exists with this email',
      });
    }

    const vendor = await Vendor.create({
      name,
      email,
      password,
      category,
      phone: phone || '',
      address: address || '',
      role: 'vendor',
    });

    res.status(201).json({
      success: true,
      message: 'Vendor created successfully',
      data: {
        id: vendor._id,
        name: vendor.name,
        email: vendor.email,
        category: vendor.category,
        phone: vendor.phone,
        address: vendor.address,
      },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

exports.updateVendor = async (req, res) => {
  try {
    const { vendorId } = req.params;
    const { name, email, category, phone, address, isActive } = req.body;

    let vendor = await Vendor.findById(vendorId);

    if (!vendor) {
      return res.status(404).json({
        success: false,
        message: 'Vendor not found',
      });
    }

    vendor = await Vendor.findByIdAndUpdate(
      vendorId,
      { name, email, category, phone, address, isActive },
      { new: true, runValidators: true }
    ).select('-password');

    res.status(200).json({
      success: true,
      message: 'Vendor updated successfully',
      data: vendor,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

exports.deleteVendor = async (req, res) => {
  try {
    const { vendorId } = req.params;

    const vendor = await Vendor.findById(vendorId);

    if (!vendor) {
      return res.status(404).json({
        success: false,
        message: 'Vendor not found',
      });
    }

    // Soft delete
    vendor.isActive = false;
    await vendor.save();

    res.status(200).json({
      success: true,
      message: 'Vendor deactivated successfully',
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Vendor Membership Management
exports.addVendorMembership = async (req, res) => {
  try {
    const { vendor, vendorId, planType, membershipType, startDate, endDate, amount, isActive } = req.body;

    // Support both 'vendor' and 'vendorId' field names
    const vendorIdToUse = vendor || vendorId;
    const planTypeToUse = planType || membershipType;

    if (!vendorIdToUse || !planTypeToUse || !endDate || !amount) {
      return res.status(400).json({
        success: false,
        message: 'Please provide all required fields (vendor, planType, endDate, amount)',
      });
    }

    const vendorDoc = await Vendor.findById(vendorIdToUse);
    if (!vendorDoc) {
      return res.status(404).json({
        success: false,
        message: 'Vendor not found',
      });
    }

    const membership = await VendorMembership.create({
      vendor: vendorIdToUse,
      planType: planTypeToUse,
      startDate: startDate || Date.now(),
      endDate,
      amount,
      isActive: isActive !== undefined ? isActive : true,
    });

    // Populate vendor details before sending response
    await membership.populate('vendor', 'name email category');

    res.status(201).json({
      success: true,
      message: 'Vendor membership added successfully',
      data: membership,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

exports.getVendorMemberships = async (req, res) => {
  try {
    const memberships = await VendorMembership.find()
      .populate('vendor', 'name email category')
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

exports.updateVendorMembership = async (req, res) => {
  try {
    const { membershipId } = req.params;
    const { planType, membershipType, endDate, amount, isActive, status } = req.body;

    let membership = await VendorMembership.findById(membershipId);

    if (!membership) {
      return res.status(404).json({
        success: false,
        message: 'Membership not found',
      });
    }

    // Build update object with only provided fields
    const updateData = {};
    if (planType || membershipType) updateData.planType = planType || membershipType;
    if (endDate) updateData.endDate = endDate;
    if (amount !== undefined) updateData.amount = amount;
    if (isActive !== undefined) updateData.isActive = isActive;
    if (status) updateData.status = status;

    membership = await VendorMembership.findByIdAndUpdate(
      membershipId,
      updateData,
      { new: true, runValidators: true }
    ).populate('vendor', 'name email category');

    res.status(200).json({
      success: true,
      message: 'Membership updated successfully',
      data: membership,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Product Approval Management
exports.getAllProducts = async (req, res) => {
  try {
    const products = await Product.find()
      .populate('vendor', 'name email category')
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: products.length,
      data: products,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

exports.getPendingProducts = async (req, res) => {
  try {
    const products = await Product.find({ approvalStatus: 'pending' })
      .populate('vendor', 'name email category')
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: products.length,
      data: products,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

exports.approveProduct = async (req, res) => {
  try {
    const { productId } = req.params;

    const product = await Product.findByIdAndUpdate(
      productId,
      { approvalStatus: 'approved' },
      { new: true }
    ).populate('vendor', 'name email category');

    if (!product) {
      return res.status(404).json({
        success: false,
        message: 'Product not found',
      });
    }

    res.status(200).json({
      success: true,
      message: 'Product approved successfully',
      data: product,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

exports.rejectProduct = async (req, res) => {
  try {
    const { productId } = req.params;
    const { rejectionReason } = req.body;

    const product = await Product.findByIdAndUpdate(
      productId,
      {
        approvalStatus: 'rejected',
        rejectionReason: rejectionReason || 'No reason provided',
      },
      { new: true }
    ).populate('vendor', 'name email category');

    if (!product) {
      return res.status(404).json({
        success: false,
        message: 'Product not found',
      });
    }

    res.status(200).json({
      success: true,
      message: 'Product rejected successfully',
      data: product,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Admin Dashboard Stats
exports.getAdminStats = async (req, res) => {
  try {
    const totalUsers = await User.countDocuments({ role: 'user' });
    const totalVendors = await Vendor.countDocuments();
    const totalOrders = await Order.countDocuments();
    const totalProducts = await Product.countDocuments({ isActive: true, approvalStatus: 'approved' });
    const pendingProducts = await Product.countDocuments({ approvalStatus: 'pending' });

    const recentOrders = await Order.find()
      .populate('user', 'name email')
      .populate('vendor', 'name category')
      .sort({ createdAt: -1 })
      .limit(10);

    const revenue = await Order.aggregate([
      { $group: { _id: null, total: { $sum: '$totalAmount' } } },
    ]);

    const totalRevenue = revenue.length > 0 ? revenue[0].total : 0;

    res.status(200).json({
      success: true,
      data: {
        totalUsers,
        totalVendors,
        totalOrders,
        totalProducts,
        totalRevenue,
        recentOrders,
      },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};