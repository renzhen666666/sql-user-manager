const mongoose = require('mongoose');

const listDataSchema = new mongoose.Schema({
  owner: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    index: true
  },
  listType: {
    type: String,
    required: true,
    enum: ['followers', 'following', 'likes', 'bookmarks', 'custom'],
    index: true
  },
  targetId: {
    type: mongoose.Schema.Types.ObjectId,
    required: true,
    index: true
  },
  targetType: {
    type: String,
    required: true,
    enum: ['user', 'post', 'comment', 'custom']
  },
  metadata: {
    type: mongoose.Schema.Types.Mixed,
    default: {}
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

listDataSchema.index({ owner: 1, listType: 1, targetId: 1 }, { unique: true });

class ListDataManager {
  static async add(ownerId, listType, targetId, targetType, metadata = {}) {
    try {
      const existing = await this.findOne({ owner: ownerId, listType, targetId });
      if (existing) {
        return { success: false, message: 'Already exists in list' };
      }
      
      const item = await this.create({
        owner: ownerId,
        listType,
        targetId,
        targetType,
        metadata
      });
      
      return { success: true, data: item };
    } catch (error) {
      return { success: false, message: error.message };
    }
  }

  static async remove(ownerId, listType, targetId) {
    try {
      const result = await this.deleteOne({ owner: ownerId, listType, targetId });
      return { success: true, deletedCount: result.deletedCount };
    } catch (error) {
      return { success: false, message: error.message };
    }
  }

  static async checkExists(ownerId, listType, targetId) {
    try {
      const exists = await this.exists({ owner: ownerId, listType, targetId });
      return { success: true, exists: !!exists };
    } catch (error) {
      return { success: false, message: error.message };
    }
  }

  static async getList(ownerId, listType, options = {}) {
    try {
      const { limit = 50, skip = 0, sort = { createdAt: -1 } } = options;
      const list = await this.find({ owner: ownerId, listType })
        .sort(sort)
        .limit(limit)
        .skip(skip)
        .lean();
      
      const total = await this.countDocuments({ owner: ownerId, listType });
      
      return { success: true, data: list, total };
    } catch (error) {
      return { success: false, message: error.message };
    }
  }

  static async getReverseList(targetId, listType, options = {}) {
    try {
      const { limit = 50, skip = 0, sort = { createdAt: -1 } } = options;
      const list = await this.find({ targetId, listType })
        .populate('owner', 'username avatar')
        .sort(sort)
        .limit(limit)
        .skip(skip)
        .lean();
      
      const total = await this.countDocuments({ targetId, listType });
      
      return { success: true, data: list, total };
    } catch (error) {
      return { success: false, message: error.message };
    }
  }

  static async toggle(ownerId, listType, targetId, targetType, metadata = {}) {
    try {
      const exists = await this.exists({ owner: ownerId, listType, targetId });
      
      if (exists) {
        await this.deleteOne({ owner: ownerId, listType, targetId });
        return { success: true, action: 'removed' };
      } else {
        await this.create({ owner: ownerId, listType, targetId, targetType, metadata });
        return { success: true, action: 'added' };
      }
    } catch (error) {
      return { success: false, message: error.message };
    }
  }

  static async clearList(ownerId, listType) {
    try {
      const result = await this.deleteMany({ owner: ownerId, listType });
      return { success: true, deletedCount: result.deletedCount };
    } catch (error) {
      return { success: false, message: error.message };
    }
  }
}

listDataSchema.loadClass(ListDataManager);

module.exports = mongoose.model('ListData', listDataSchema);