const mongoose = require('mongoose');

const { Schema } = mongoose;

const ReviewSchema = new Schema({
    userServiceId: {
       type: mongoose.Types.ObjectId,
        ref: 'userservice'
    },
    star_rating: {
        type: String
    },
    Number_of_reviews: {
        type: String
    },
    google_review_link: {
        type: String
    },

    google_place_id: {
        type: String
    }

}, { timestamps: true })

module.exports = mongoose.model('review', ReviewSchema);