const { default: mongoose } = require('mongoose');
const TaskassignModel = require('../model/TaskassignModel');
const TaskModel = require('../model/TaskModel');

class TaskRepository {
   findByTitle(title) {
      return TaskModel.findOne({
         title: String(title).trim()
      });
   }

   create(data) {
      return TaskModel.create(data);
   }

   findById(id) {
      return TaskModel.findById(id).lean();
   }

   findByTitleExceptId(title, id) {
      return TaskModel.findOne({
         title: String(title).trim(),
         _id: { $ne: id }
      }).lean();
   }

   updateById(id, update) {
      return TaskModel.findByIdAndUpdate(id, { $set: update }, { new: true, runValidators: true }).lean();
   }

   softDelete(id) {
      return TaskModel.findOneAndUpdate({ _id: id, deletedAt: null }, { $set: { deletedAt: new Date() } });
   }

   getTaskList({ condition, orderBy, skip, recordsPerPage }) {
      return TaskModel.find(condition).sort(orderBy).skip(skip).limit(recordsPerPage).lean();
   }

   countTasks(condition) {
      return TaskModel.countDocuments(condition);
   }
   getTaskAssiList({ condition, orderBy, skip, recordsPerPage }) {
      return TaskassignModel.find(condition).sort(orderBy).skip(skip).limit(recordsPerPage).lean();
   }

   countAssiTasks(condition) {
      return TaskassignModel.countDocuments(condition);
   }

   createassignTask(data) {
      return TaskassignModel.create(data);
   }
   createMany(data) {
      return TaskassignModel.insertMany(data);
   }

   // findByAssignId(id) {
   //    return TaskassignModel.findById(id)
   //       .populate('userId', 'first_name')
   //       .populate('taskId', 'title')
   //       .populate('assignedBy', 'role')
   //       .lean();
   // }

   async findByAssignId(id) {
      const result = await TaskassignModel.aggregate([
         {
            $match: {
               $_id: new mongoose.Types.ObjectId(id)
            }
         },
         {
            $lookup: {
               from: 'users',
               localfields: 'userId',
               forignfield: '_id',
               as: 'customer_info',
            }
         },
         { $unwind: '$customer_info' },
         {
            $lookup: {
               from: 'task',
               localfields: 'taskId',
               forignfield: '_id',
               as: 'task_info'
            }
         },
         { $unwind: '$task_info' },
         {
            $lookup: {
               from: 'users',
               localfields: 'assignedBy',
               forignfield: '_id',
               as: 'assign_info'
            }
         },
         { $unwind: '$task_info' }
      ]);
   }
}

module.exports = new TaskRepository();
