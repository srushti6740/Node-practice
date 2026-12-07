const { userModel, otpModel } = require('../model');
const userServiceModel = require('../model/UserServiceModel');
const mongoose = require('mongoose');

/**
 * Data access only. No business rules here.
 */
class UserRepository {
   /** with password (needed for login) */
   findUserByEmail(email) {
      return userModel.findOne({ email: String(email) });
   }
   findOtpByEmail(email) {
      return otpModel.findOne({ email: String(email) });
   }

   findByEmail(email) {
      return userModel.findOne({ email: String(email).toLowerCase(), deletedAt: null });
   }

   emailTaken(email, excludeId) {
      const condition = { email: String(email).toLowerCase(), deletedAt: null };
      if (excludeId) condition._id = { $ne: excludeId };
      return userModel.exists(condition);
   }

   /** without password */
   findById(id) {
      return userModel.findOne({ _id: id, deletedAt: null }).select('-password').lean();
   }

   findUserById(id) {
      return userModel.findOne({ _id: id, deletedAt: null });
   }

   create(data) {
      return userModel.create(data);
   }

   createUserService(data) {
      return userServiceModel.create(data);
   }

   createOtp(data) {
      return otpModel.create(data);
   }

   async saveOtp({ email, otp, expiresAt }) {
      return otpModel.findOneAndUpdate(
         { email: String(email).toLowerCase(), deletedAt: null },
         { $set: { otp: String(otp), expiresAt, attempts: 0, isVerified: false } },
         { new: true }
      );
   }

   findOtp(email) {
      return otpModel.findOne({ email: String(email).toLowerCase() });
   }

   incrementOtpAttempts(id) {
      return otpModel.updateOne({ _id: id }, { $inc: { attempts: 1 } });
   }

   markOtpVerified(id) {
      return otpModel.updateOne(
         { _id: id },
         { $set: { isActive: true, isVerified: true }, $unset: { otp: '', expiresAt: '' } }
      );
   }

   deleteOtps(email) {
      return otpModel.updateOne(
         { email: String(email).toLowerCase(), deletedAt: null },
         { $unset: { otp: '', expiresAt: '' }, $set: { isVerified: false, attempts: 0 } }
      );
   }

   clearOtp(id) {
      return userModel.updateOne(
         { _id: id },
         { $unset: { otp: '', expiresAt: '' }, $set: { isVerified: false, attempts: 0 } }
      );
   }

   updateById(id, update) {
      return userModel
         .findOneAndUpdate({ _id: id, deletedAt: null }, { $set: update }, { new: true })
         .select('-password')
         .lean();
   }

   updatePassword(id, hashedPassword) {
      return userModel.updateOne({ _id: id }, { $set: { password: hashedPassword } });
   }

   updateUserPassword(id, hashedPassword) {
      return this.updatePassword(id, hashedPassword);
   }

   async findAll({ condition, orderBy, skip, limit }) {
      const [rows, total] = await Promise.all([
         userModel.find(condition).select('-password').sort(orderBy).skip(skip).limit(limit).lean(),
         userModel.countDocuments(condition)
      ]);
      return { rows, total };
   }

   /** soft delete */
   softDelete(id) {
      return userModel.findOneAndUpdate({ _id: id, deletedAt: null }, { $set: { deletedAt: new Date() } });
   }

   findByIds(ids) {
      return userModel.find({
         _id: { $in: ids },
         deletedAt: null
      });
   }
   findByIdUser(userId) {
      return userModel.findById(userId);
   }
   getdata(userId) {
      return userServiceModel.aggregate([
         {
            $match: {
               userId: new mongoose.Types.ObjectId(userId)
            }
         },
         {
            $lookup: {
               from: 'categories',
               localField: 'categoryId',
               foreignField: '_id',
               as: 'category',
               pipeline: [{ $project: { _id: 1, name: 1, description: 1, image: 1, main_category_id: 1 } }]
            }
         },
         {
            $unwind: {
               path: '$category',
               preserveNullAndEmptyArrays: true
            }
         },
         {
            $lookup: {
               from: 'categories',
               localField: 'subcategoryId',
               foreignField: '_id',
               as: 'subcategories',
               pipeline: [{ $project: { _id: 1, name: 1, description: 1, image: 1, main_category_id: 1 } }]
            }
         },
         {
            $unwind: {
               path: '$subcategories',
               preserveNullAndEmptyArrays: true
            }
         },
         {
            $lookup: {
               from: 'plans',
               localField: 'planId',
               foreignField: '_id',
               as: 'plans',
               pipeline: [{ $project: { _id: 1, name: 1, description: 1, price: 1, year: 1, category: 1 } }]
            }
         },
         {
            $unwind: {
               path: '$plans',
               preserveNullAndEmptyArrays: true
            }
         },
         {
            $project: {
                _id: 1,
                shop_name: 1,
                categoryId: 1,
                subcategoryId: 1,
                planId: 1
            }
         }
      ]);
   }
   
}

module.exports = new UserRepository();
