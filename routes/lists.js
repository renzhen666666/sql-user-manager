const express = require('express');
const router = express.Router();
const ListData = require('../models/ListData');
const IntData = require('../models/IntData');
const { authMiddleware } = require('../middleware/auth');

router.post('/', authMiddleware, async (req, res) => {
  try {
    const { listType, targetId, targetType, metadata } = req.body;
    const ownerId = req.user._id;

    if (!listType || !targetId || !targetType) {
      return res.status(400).json({ 
        success: false, 
        message: '缺少必要参数' 
      });
    }

    const result = await ListData.add(ownerId, listType, targetId, targetType, metadata);

    if (result.success) {
      if (listType === 'followers') {
        await IntData.increment(targetId, 'followers', ownerId, 'user');
      } else if (listType === 'following') {
        await IntData.increment(ownerId, 'following', targetId, 'user');
      }

      res.json({
        success: true,
        message: '添加成功',
        data: result.data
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

router.delete('/:listType/:targetId', authMiddleware, async (req, res) => {
  try {
    const { listType, targetId } = req.params;
    const ownerId = req.user._id;

    const result = await ListData.remove(ownerId, listType, targetId);

    if (result.success) {
      if (listType === 'followers') {
        await IntData.decrement(targetId, 'followers', ownerId, 'user');
      } else if (listType === 'following') {
        await IntData.decrement(ownerId, 'following', targetId, 'user');
      }

      res.json({
        success: true,
        message: '删除成功',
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

router.get('/:listType', authMiddleware, async (req, res) => {
  try {
    const { listType } = req.params;
    const { limit, skip } = req.query;
    const ownerId = req.user._id;

    const result = await ListData.getList(ownerId, listType, {
      limit: parseInt(limit) || 50,
      skip: parseInt(skip) || 0
    });

    res.json(result);
  } catch (error) {
    res.status(500).json({ 
      success: false, 
      message: '服务器错误', 
      error: error.message 
    });
  }
});

router.get('/:listType/check/:targetId', authMiddleware, async (req, res) => {
  try {
    const { listType, targetId } = req.params;
    const ownerId = req.user._id;

    const result = await ListData.checkExists(ownerId, listType, targetId);

    res.json(result);
  } catch (error) {
    res.status(500).json({ 
      success: false, 
      message: '服务器错误', 
      error: error.message 
    });
  }
});

router.post('/toggle', authMiddleware, async (req, res) => {
  try {
    const { listType, targetId, targetType, metadata } = req.body;
    const ownerId = req.user._id;

    if (!listType || !targetId || !targetType) {
      return res.status(400).json({ 
        success: false, 
        message: '缺少必要参数' 
      });
    }

    const result = await ListData.toggle(ownerId, listType, targetId, targetType, metadata);

    if (result.success) {
      if (result.action === 'added') {
        if (listType === 'followers') {
          await IntData.increment(targetId, 'followers', ownerId, 'user');
        } else if (listType === 'following') {
          await IntData.increment(ownerId, 'following', targetId, 'user');
        } else if (listType === 'likes') {
          await IntData.increment(targetId, 'likes', null, targetType);
        }
      } else if (result.action === 'removed') {
        if (listType === 'followers') {
          await IntData.decrement(targetId, 'followers', ownerId, 'user');
        } else if (listType === 'following') {
          await IntData.decrement(ownerId, 'following', targetId, 'user');
        } else if (listType === 'likes') {
          await IntData.decrement(targetId, 'likes', null, targetType);
        }
      }

      res.json({
        success: true,
        message: result.action === 'added' ? '添加成功' : '删除成功',
        data: { action: result.action }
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