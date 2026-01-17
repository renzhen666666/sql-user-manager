const mongoose = require('mongoose');

const intDataSchema = new mongoose.Schema({
  owner: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    index: true
  },
  counterType: {
    type: String,
    required: true,
    enum: ['followers', 'following', 'likes', 'posts', 'comments', 'views', 'custom'],
    index: true
  },
  targetId: {
    type: mongoose.Schema.Types.ObjectId,
    default: null,
    index: true
  },
  targetType: {
    type: String,
    enum: ['user', 'post', 'comment', 'custom'],
    default: null
  },
  count: {
    type: Number,
    default: 0,
    min: 0
  },
  updatedAt: {
    type: Date,
    default: Date.now
  }
});

intDataSchema.index({ owner: 1, counterType: 1, targetId: 1 }, { unique: true });

class IntDataManager {
  static async increment(ownerId, counterType, targetId = null, targetType = null, amount = 1) {
    try {
      const result = await this.findOneAndUpdate(
        { owner: ownerId, counterType, targetId },
        { 
          $inc: { count: amount },
          $set: { targetType, updatedAt: new Date() }
        },
        { new: true, upsert: true }
      );
      
      return { success: true, count: result.count };
    } catch (error) {
      return { success: false, message: error.message };
    }
  }

  static async decrement(ownerId, counterType, targetId = null, targetType = null, amount = 1) {
    try {
      const result = await this.findOneAndUpdate(
        { owner: ownerId, counterType, targetId, count: { $gte: amount } },
        { 
          $inc: { count: -amount },
          $set: { targetType, updatedAt: new Date() }
        },
        { new: true }
      );
      
      if (!result) {
        return { success: false, message: 'Count would go below zero or not found' };
      }
      
      return { success: true, count: result.count };
    } catch (error) {
      return { success: false, message: error.message };
    }
  }

  static async set(ownerId, counterType, targetId = null, targetType = null, value) {
    try {
      const result = await this.findOneAndUpdate(
        { owner: ownerId, counterType, targetId },
        { 
          $set: { count: Math.max(0, value), targetType, updatedAt: new Date() }
        },
        { new: true, upsert: true }
      );
      
      return { success: true, count: result.count };
    } catch (error) {
      return { success: false, message: error.message };
    }
  }

  static async get(ownerId, counterType, targetId = null) {
    try {
      const data = await this.findOne({ owner: ownerId, counterType, targetId });
      return { success: true, count: data ? data.count : 0 };
    } catch (error) {
      return { success: false, message: error.message };
    }
  }

  static async getAllCounters(ownerId) {
    try {
      const counters = await this.find({ owner: ownerId }).lean();
      return { success: true, data: counters };
    } catch (error) {
      return { success: false, message: error.message };
    }
  }

  static async getCounterByType(ownerId, counterType) {
    try {
      const counters = await this.find({ owner: ownerId, counterType }).lean();
      return { success: true, data: counters };
    } catch (error) {
      return { success: false, message: error.message };
    }
  }

  static async reset(ownerId, counterType, targetId = null) {
    try {
      const result = await this.findOneAndUpdate(
        { owner: ownerId, counterType, targetId },
        { 
          $set: { count: 0, updatedAt: new Date() }
        },
        { new: true }
      );
      
      return { success: true, count: result ? result.count : 0 };
    } catch (error) {
      return { success: false, message: error.message };
    }
  }

  static async delete(ownerId, counterType, targetId = null) {
    try {
      const result = await this.deleteOne({ owner: ownerId, counterType, targetId });
      return { success: true, deletedCount: result.deletedCount };
    } catch (error) {
      return { success: false, message: error.message };
    }
  }
}

intDataSchema.loadClass(IntDataManager);

module.exports = mongoose.model('IntData', intDataSchema);