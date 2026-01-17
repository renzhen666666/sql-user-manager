const express = require('express');
const router = express.Router();
const User = require('../models/User');
const ListData = require('../models/ListData');
const IntData = require('../models/IntData');
const { authMiddleware, optionalAuth } = require('../middleware/auth');

router.get('/me', authMiddleware, async (req, res) => {
  try {
    res.json({
      success: true,
      data: { user: req.user }
    });
  } catch (error) {
    res.status(500).json({ 
      success: false, 
      message: '服务器错误', 
      error: error.message 
    });
  }
});

router.get('/:userId', optionalAuth, async (req, res) => {
  try {
    const { userId } = req.params;
    const user = await User.findById(userId);

    if (!user) {
      return res.status(404).json({ 
        success: false, 
        message: '用户不存在' 
      });
    }

    res.json({
      success: true,
      data: { user }
    });
  } catch (error) {
    res.status(500).json({ 
      success: false, 
      message: '服务器错误', 
      error: error.message 
    });
  }
});

router.put('/me', authMiddleware, async (req, res) => {
  try {
    const { username, avatar, bio } = req.body;
    const updateData = {};

    if (username) updateData.username = username;
    if (avatar !== undefined) updateData.avatar = avatar;
    if (bio !== undefined) updateData.bio = bio;

    updateData.updatedAt = new Date();

    const user = await User.findByIdAndUpdate(
      req.user._id,
      updateData,
      { new: true, runValidators: true }
    );

    res.json({
      success: true,
      message: '用户信息更新成功',
      data: { user }
    });
  } catch (error) {
    res.status(500).json({ 
      success: false, 
      message: '服务器错误', 
      error: error.message 
    });
  }
});

router.delete('/me', authMiddleware, async (req, res) => {
  try {
    await User.findByIdAndDelete(req.user._id);
    await ListData.deleteMany({ owner: req.user._id });
    await IntData.deleteMany({ owner: req.user._id });

    res.clearCookie('token');
    res.json({
      success: true,
      message: '账户已删除'
    });
  } catch (error) {
    res.status(500).json({ 
      success: false, 
      message: '服务器错误', 
      error: error.message 
    });
  }
});

module.exports = router;