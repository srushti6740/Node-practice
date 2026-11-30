const mongoose = require('mongoose');

const { Schema } = mongoose;

const PlanSchema = new Schema({
   name: {
      type: String,
      required: true,
      trim: true
   },
   description: {
      type: String,
      required: [true, 'Description is required!'],
      trim: true
   },
   price: {
      type: String,
      required: true
   },
   year: { type: String, required: true },
   category: {
      type: String,
      required: true
   }
});

module.exports = mongoose.model('plan', PlanSchema);
