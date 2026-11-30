const planModel = require('../model/PlanModel');

class PlanRepository {
   findByName(name) {
      return planModel.findOne({
         name: String(name).trim()
      });
   }

   create(data) {
      return planModel.create(data);
   }
   async findAll({ condition, orderBy, skip, limit }) {
      const [rows, total] = await Promise.all([
         planModel.find(condition).select('-password').sort(orderBy).skip(skip).limit(limit).lean(),
         planModel.countDocuments(condition)
      ]);
      return { rows, total };
   }

   findById(id) {
      return planModel.findOne({ _id: id, deletedAt: null });
   }

   updateById(id, update) {
      return planModel.findOneAndUpdate({ _id: id }, { $set: update }, { new: true, runValidators: true }).lean();
   }
}

module.exports = new PlanRepository();
