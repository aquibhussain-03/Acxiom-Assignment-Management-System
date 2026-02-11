const Vendor = require('../models/Vendor');
const Product = require('../models/Product');
const Cart = require('../models/Cart');
const Order = require('../models/Order');
const GuestList = require('../models/GuestList');

// Get all vendors by category
exports.getVendorsByCategory = async (req, res) => {
  try {
    const { category } = req.query;

    const query = { isActive: true };
    if (category && category !== 'All') {
      query.category = category;
    }

    const vendors = await Vendor.find(query).select('-password').sort({ createdAt: -1 });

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

// Get vendor's products
exports.getVendorProducts = async (req, res) => {
  try {
    const { vendorId } = req.params;

    const products = await Product.find({
      vendor: vendorId,
      isActive: true,
      approvalStatus: 'approved', // Only show approved products to users
    }).populate('vendor', 'name category');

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

// Add to Cart
exports.addToCart = async (req, res) => {
  try {
    const { productId, quantity } = req.body;

    if (!productId || !quantity) {
      return res.status(400).json({
        success: false,
        message: 'Please provide product ID and quantity',
      });
    }

    const product = await Product.findById(productId);
    if (!product) {
      return res.status(404).json({
        success: false,
        message: 'Product not found',
      });
    }

    let cart = await Cart.findOne({ user: req.user.id });

    if (!cart) {
      cart = await Cart.create({
        user: req.user.id,
        items: [],
      });
    }

    // Check if product already in cart
    const itemIndex = cart.items.findIndex((item) => item.product.toString() === productId);

    if (itemIndex > -1) {
      // Update quantity
      cart.items[itemIndex].quantity += quantity;
    } else {
      // Add new item
      cart.items.push({
        product: productId,
        quantity,
        price: product.price,
      });
    }

    cart.calculateTotal();
    await cart.save();

    await cart.populate('items.product', 'productName price image');

    res.status(200).json({
      success: true,
      message: 'Product added to cart',
      data: cart,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Get User Cart
exports.getCart = async (req, res) => {
  try {
    let cart = await Cart.findOne({ user: req.user.id }).populate('items.product', 'productName price image vendor');

    if (!cart) {
      cart = await Cart.create({
        user: req.user.id,
        items: [],
      });
    }

    res.status(200).json({
      success: true,
      data: cart,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Update Cart Item Quantity
exports.updateCartItem = async (req, res) => {
  try {
    const { productId, quantity } = req.body;

    const cart = await Cart.findOne({ user: req.user.id });

    if (!cart) {
      return res.status(404).json({
        success: false,
        message: 'Cart not found',
      });
    }

    const itemIndex = cart.items.findIndex((item) => item.product.toString() === productId);

    if (itemIndex === -1) {
      return res.status(404).json({
        success: false,
        message: 'Product not found in cart',
      });
    }

    if (quantity <= 0) {
      cart.items.splice(itemIndex, 1);
    } else {
      cart.items[itemIndex].quantity = quantity;
    }

    cart.calculateTotal();
    await cart.save();

    await cart.populate('items.product', 'productName price image');

    res.status(200).json({
      success: true,
      message: 'Cart updated',
      data: cart,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Remove from Cart
exports.removeFromCart = async (req, res) => {
  try {
    const { productId } = req.params;

    const cart = await Cart.findOne({ user: req.user.id });

    if (!cart) {
      return res.status(404).json({
        success: false,
        message: 'Cart not found',
      });
    }

    cart.items = cart.items.filter((item) => item.product.toString() !== productId);
    cart.calculateTotal();
    await cart.save();

    await cart.populate('items.product', 'productName price image');

    res.status(200).json({
      success: true,
      message: 'Product removed from cart',
      data: cart,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Checkout - Create Order
exports.checkout = async (req, res) => {
  try {
    const { shippingDetails, paymentMethod } = req.body;

    const cart = await Cart.findOne({ user: req.user.id }).populate('items.product');

    if (!cart || cart.items.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'Cart is empty',
      });
    }

    // Validate shipping details
    const requiredFields = ['name', 'email', 'phone', 'address', 'city', 'state', 'pinCode'];
    for (const field of requiredFields) {
      if (!shippingDetails[field]) {
        return res.status(400).json({
          success: false,
          message: `Please provide ${field}`,
        });
      }
    }

    // Group items by vendor
    const vendorOrders = {};
    for (const item of cart.items) {
      const vendorId = item.product.vendor.toString();
      if (!vendorOrders[vendorId]) {
        vendorOrders[vendorId] = [];
      }
      vendorOrders[vendorId].push({
        product: item.product._id,
        productName: item.product.productName,
        price: item.price,
        quantity: item.quantity,
        vendor: vendorId,
      });
    }

    // Create separate orders for each vendor
    const orders = [];
    for (const vendorId in vendorOrders) {
      const orderItems = vendorOrders[vendorId];
      const totalAmount = orderItems.reduce((sum, item) => sum + item.price * item.quantity, 0);

      const order = await Order.create({
        user: req.user.id,
        items: orderItems,
        shippingDetails,
        paymentMethod,
        totalAmount,
        vendor: vendorId,
        status: 'Received',
      });

      orders.push(order);
    }

    // Clear cart
    cart.items = [];
    cart.totalAmount = 0;
    await cart.save();

    res.status(201).json({
      success: true,
      message: 'Order placed successfully',
      data: orders,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Get User Orders
exports.getUserOrders = async (req, res) => {
  try {
    const orders = await Order.find({ user: req.user.id })
      .populate('vendor', 'name category')
      .populate('items.product', 'productName price image')
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: orders.length,
      data: orders,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Get Single Order
exports.getOrderById = async (req, res) => {
  try {
    const { orderId } = req.params;

    const order = await Order.findById(orderId)
      .populate('vendor', 'name category email phone')
      .populate('items.product', 'productName price image');

    if (!order) {
      return res.status(404).json({
        success: false,
        message: 'Order not found',
      });
    }

    // Check if order belongs to this user
    if (order.user.toString() !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to view this order',
      });
    }

    res.status(200).json({
      success: true,
      data: order,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Guest List Management
exports.addGuest = async (req, res) => {
  try {
    const { guestName, email, phone, numberOfGuests, eventDate, notes } = req.body;

    if (!guestName || !email) {
      return res.status(400).json({
        success: false,
        message: 'Please provide guest name and email',
      });
    }

    const guest = await GuestList.create({
      user: req.user.id,
      guestName,
      email,
      phone,
      numberOfGuests,
      eventDate,
      notes,
    });

    res.status(201).json({
      success: true,
      message: 'Guest added successfully',
      data: guest,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

exports.getUserGuests = async (req, res) => {
  try {
    const guests = await GuestList.find({ user: req.user.id }).sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: guests.length,
      data: guests,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

exports.deleteGuest = async (req, res) => {
  try {
    const { guestId } = req.params;

    const guest = await GuestList.findById(guestId);

    if (!guest) {
      return res.status(404).json({
        success: false,
        message: 'Guest not found',
      });
    }

    if (guest.user.toString() !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to delete this guest',
      });
    }

    await guest.deleteOne();

    res.status(200).json({
      success: true,
      message: 'Guest deleted successfully',
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};