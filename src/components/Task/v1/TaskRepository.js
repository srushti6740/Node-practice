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
      return TaskassignModel.aggregate([
         { $match: condition },
         { $sort: orderBy },
         { $skip: skip },
         { $limit: recordsPerPage },
         ...this.assignmentLookupStages()
      ]);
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

   assignmentLookupStages() {
      return [
         {
            $lookup: {
               from: 'users',
               localField: 'userId',
               foreignField: '_id',
               as: 'customer_info'
            }
         },
         {
            $unwind: {
               path: '$customer_info',
               preserveNullAndEmptyArrays: true
            }
         },
         {
            $lookup: {
               from: 'tasks',
               localField: 'taskId',
               foreignField: '_id',
               as: 'task_info'
            }
         },
         {
            $unwind: {
               path: '$task_info',
               preserveNullAndEmptyArrays: true
            }
         },
         {
            $lookup: {
               from: 'users',
               localField: 'assignedBy',
               foreignField: '_id',
               as: 'assign_info'
            }
         },
         {
            $unwind: {
               path: '$assign_info',
               preserveNullAndEmptyArrays: true
            }
         },
         {
            $project: {
               _id: 1,
               uid: '$customer_info._id',
               first_name: '$customer_info.first_name',
               last_name: '$customer_info.last_name',
               email: '$customer_info.email',
               tid: '$task_info._id',
               task: '$task_info.title',
               description: '$task_info.description',
               priority: '$task_info.priority',
               dueDate: '$task_info.dueDate',
               assigner_name: '$assign_info.first_name',
               assigned_by: '$assign_info.role'
            }
         }
      ];
   }

   async findByAssignId(id) {
      const result = await TaskassignModel.aggregate([
         {
            $match: {
               _id: new mongoose.Types.ObjectId(id)
            }
         },
         ...this.assignmentLookupStages()
      ]);

      return result[0] || null;
   }
}

module.exports = new TaskRepository();
