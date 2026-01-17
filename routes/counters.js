const express = require('express');
const router = express.Router();
const IntData = require('../models/IntData');
const { authMiddleware } = require('../middleware/auth');

router.post('/increment', authMiddleware, async (req, res) => {
  try {
    const { counterType, targetId, targetType, amount } = req.body;
    const ownerId = req.user._id;

    const result = await IntData.increment(
      ownerId, 
      counterType, 
      targetId, 
      targetType, 
      amount || 1
    );

    if (result.success) {
      res.json({
        success: true,
        message: '计数增加成功',
        data: { count: result.count }
      });
    } else {
      res.status(400).json(result);
    }
  } catch (error) {
    res.status(500).json({ 
      success: false, 
      message: '服务器错误', 
      error: error.message 
    });
  }
});

router.post('/decrement', authMiddleware, async (req, res) => {
  try {
    const { counterType, targetId, targetType, amount } = req.body;
    const ownerId = req.user._id;

    const result = await IntData.decrement(
      ownerId, 
      counterType, 
      targetId, 
      targetType, 
      amount || 1
    );

    if (result.success) {
      res.json({
        success: true,
        message: '计数减少成功',
        data: { count: result.count }
      });
    } else {
      res.status(400).json(result);
    }
  } catch (error) {
    res.status(500).json({ 
      success: false, 
      message: '服务器错误', 
      error: error.message 
    });
  }
});

router.post('/set', authMiddleware, async (req, res) => {
  try {
    const { counterType, targetId, targetType, value } = req.body;
    const ownerId = req.user._id;

    if (value === undefined || value === null) {
      return res.status(400).json({ 
        success: false, 
        message: '缺少value参数' 
      });
    }

    const result = await IntData.set(
      ownerId, 
      counterType, 
      targetId, 
      targetType, 
      value
    );

    if (result.success) {
      res.json({
        success: true,
        message: '计数设置成功',
        data: { count: result.count }
      });
    } else {
      res.status(400).json(result);
    }
  } catch (error) {
    res.status(500).json({ 
      success: false, 
      message: '服务器错误', 
      error: error.message 
    });
  }
});

router.get('/:counterType', authMiddleware, async (req, res) => {
  try {
    const { counterType } = req.params;
    const { targetId } = req.query;
    const ownerId = req.user._id;

    const result = targetId 
      ? await IntData.get(ownerId, counterType, targetId)
      : await IntData.getCounterByType(ownerId, counterType);

    res.json(result);
  } catch (error) {
    res.status(500).json({ 
      success: false, 
      message: '服务器错误', 
      error: error.message 
    });
  }
});

router.get('/', authMiddleware, async (req, res) => {
  try {
    const ownerId = req.user._id;
    const result = await IntData.getAllCounters(ownerId);

    res.json(result);
  } catch (error) {
    res.status(500).json({ 
      success: false, 
      message: '服务器错误', 
      error: error.message 
    });
  }
});

router.post('/reset', authMiddleware, async (req, res) => {
  try {
    const { counterType, targetId } = req.body;
    const ownerId = req.user._id;

    const result = await IntData.reset(ownerId, counterType, targetId);

    if (result.success) {
      res.json({
        success: true,
        message: '计数重置成功',
        data: { count: result.count }
      });
    } else {
      res.status(400).json(result);
    }
  } catch (error) {
    res.status(500).json({ 
      success: false, 
      message: '服务器错误', 
      error: error.message 
    });
  }
});

router.delete('/:counterType/:targetId', authMiddleware, async (req, res) => {
  try {
    const { counterType, targetId } = req.params;
    const ownerId = req.user._id;

    const result = await IntData.delete(ownerId, counterType, targetId);

    if (result.success) {
      res.json({
        success: true,
        message: '计数删除成功',
        data: result
      });
    } else {
      res.status(400).json(result);
    }
  } catch (error) {
    res.status(500).json({ 
      success: false, 
      message: '服务器错误', 
      error: error.message 
    });
  }
});

module.exports = router;