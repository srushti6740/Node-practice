const mongoose = require('mongoose');
const { Schema } = mongoose;

const UserServiceSchema = new Schema(
   {
      userId: {
         type: Schema.Types.ObjectId,
         ref: 'user'
      },
      categoryId: {
         type: Schema.Types.ObjectId,
         ref: 'category'
      },
      subcategoryId: [
         {
            type: Schema.Types.ObjectId,
            ref: 'category'
         }
      ],
      planId: [
         {
            type: Schema.Types.ObjectId,
            ref: 'plan'
         }
      ],
      shop_name: {
         type: String,
         trim: true
      }
   },
   { timestamps: true }
);

module.exports = mongoose.model('userservice', UserServiceSchema);
