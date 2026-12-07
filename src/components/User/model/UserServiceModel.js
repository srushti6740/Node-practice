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
      subcategoryId: {
         type: Schema.Types.ObjectId,
         ref: 'category'
      },
      planId: {
         type: Schema.Types.ObjectId,
         ref: 'plan'
      },
      shop_name: {
         type: String,
         trim: true
      },
      logo: {
         type: String
      },
      what_you_do: {
         type: String
      },
      owner_designation: {
         type: String
      },
      one_line_about_you: {
         type: String
      },
      coverPhoto: {
         type: String
      },
      map_link: {
         type: String
      },
      contact: [{
         label: String,
         phoneno: String
      }],
      whatsapp: [{
         label: String,
         phoneno: String
      }],
      otheremail: [{
         label: {
            type: String
         },
         type: {
            type: String
         }
      }],
      shop_address: {
         type: String
      },
      website: {
         type: String
      },
      socialmedia: [{
         platformname: String,
         link: String
      }],
      opening_hours: {
         show: {
            type: Boolean,
            default: true
         },
         days: [{
            day: String,
            time: String,
            closed: Boolean,
            fulltime: Boolean
         }]
      },
      tagline: {
         type: String
      }
   },
   { timestamps: true }
);

module.exports = mongoose.model('userservice', UserServiceSchema);
