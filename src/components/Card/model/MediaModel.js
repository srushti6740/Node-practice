const mongoose = require('mongoose');

const { Schema } = mongoose;

const MediaSchema = new Schema(
   {
      userServiceId: {
         type: mongoose.Types.ObjectId,
         ref: 'userservice'
      },

      photo: {
         type: String
      },
      caption: {
         type: String
      },

      show: {
         type: Boolean
      },
      media_link: {
         type: String
      },
      order: {
         type: Number
      },
      is_gallery: {
         type: Boolean
      },

      title: {
         type: String
      },
      document: {
         type: String
      },
      is_document: {
         type: Boolean
      },
      is_video: {
         type: Boolean
      }
   },
   { timestamps: true }
);

module.exports = mongoose.model('media', MediaSchema);
