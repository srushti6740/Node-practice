const mongoose = require('mongoose');
const { userServiceModel } = require('../../User/model');
const { aboutModel, reviewModel, paymentModel, productModel } = require('../model');
const ReviewsModel = require('../model/ReviewsModel');
const { CARD_TYPE } = require('../../../utils/constants');
const AboutModel = require('../model/AboutModel');
const MediaModel = require('../model/MediaModel');
const PopupModel = require('../model/PopupModel');
const PaymentModel = require('../model/PaymentModel');
const ProductModel = require('../model/ProductModel');

class CardRepository {
   async getUserInfoById(id) {
      const result = await userServiceModel.aggregate([
         {
            $match: {
               _id: new mongoose.Types.ObjectId(id)
            }
         },
         {
            $lookup: {
               from: 'users',
               localField: 'userId',
               foreignField: '_id',
               as: 'userData'
            }
         },
         {
            $lookup: {
               from: 'categories',
               localField: 'categoryId',
               foreignField: '_id',
               as: 'categoryData'
            }
         },
         {
            $lookup: {
               from: 'categories',
               localField: 'subcategoryId',
               foreignField: '_id',
               as: 'subcategoryData'
            }
         },
         {
            $lookup: {
               from: 'plans',
               localField: 'planId',
               foreignField: '_id',
               as: 'planData'
            }
         },
         {
            $addFields: {
               name: {
                  $ifNull: [{ $arrayElemAt: ['$userData.name', 0] }, null]
               },
               email: {
                  $ifNull: [{ $arrayElemAt: ['$userData.email', 0] }, null]
               },
               phone_number: {
                  $ifNull: [{ $arrayElemAt: ['$userData.phone_number', 0] }, null]
               },
               categoryName: {
                  $ifNull: [{ $arrayElemAt: ['$categoryData.name', 0] }, null]
               },
               subcategoryName: {
                  $ifNull: [{ $arrayElemAt: ['$subcategoryData.name', 0] }, null]
               },
               planName: {
                  $ifNull: [{ $arrayElemAt: ['$planData.name', 0] }, null]
               }
            }
         },
         {
            $project: {
               userData: 0,
               categoryData: 0,
               subcategoryData: 0,
               planData: 0
            }
         }
      ]);

      return result[0] || null;
   }

   async editUserInfo({
      id,
      what_you_do,
      owner_designation,
      one_line_about_you,
      logo,
      map_link,
      contact,
      whatsapp,
      otheremail,
      shop_address,
      shop_name,
      website,
      socialmedia,
      opening_hours,
      tagline
   }) {
      const updateData = {
         what_you_do,
         owner_designation,
         one_line_about_you,
         logo,
         owner_designation,
         one_line_about_you,
         map_link,
         contact,
         whatsapp,
         otheremail,
         shop_address,
         shop_name,
         website,
         socialmedia,
         opening_hours,
         tagline
      };

      Object.keys(updateData).forEach((element) => {
         if (updateData[element] === undefined) {
            delete updateData[element];
         }
      });

      const user = await userServiceModel.findOneAndUpdate(
         {
            _id: new mongoose.Types.ObjectId(id)
         },
         {
            $set: updateData
         },
         {
            new: true,
            runValidators: true
         }
      );
      const result = await userServiceModel.aggregate([
         {
            $match: {
               _id: new mongoose.Types.ObjectId(id)
            }
         },
         {
            $lookup: {
               from: 'users',
               localField: 'userId',
               foreignField: '_id',
               as: 'userData'
            }
         },
         {
            $unwind: {
               path: '$userData',
               preserveNullAndEmptyArrays: true
            }
         },
         {
            $project: {
               _id: 1,
               userId: 1,
               phone_number: '$userData.phone_number',
               email: '$userData.email',
               user: { $literal: user }
            }
         }
      ]);
      return result[0];
   }

   async editAbout({
      id,
      what_you_do,
      owner_designation,
      one_line_about_you,
      heading,
      business_type,
      description,
      services,
      why_choose_us,
      year_started
   }) {
      const updateData = {
         what_you_do,
         owner_designation,
         one_line_about_you,
         heading,
         business_type,
         description,
         services,
         why_choose_us,
         year_started
      };
      // if (logo !== undefined && logo !== null && logo !== '') {
      //     updateData.logo = logo;
      // }
      Object.keys(updateData).forEach((element) => {
         if (updateData[element] === undefined) {
            delete updateData[element];
         }
      });
      return await aboutModel.findOneAndUpdate(
         {
            userServiceId: new mongoose.Types.ObjectId(id)
         },
         {
            $set: updateData
         },
         {
            new: true,
            runValidators: true,
            upsert: true
         }
      );
   }

   async editReview({ id, star_rating, Number_of_reviews, google_review_link, google_place_id }) {
      const updateData = { id, star_rating, Number_of_reviews, google_review_link, google_place_id };

      Object.keys(updateData).forEach((key) => {
         if (updateData[key] === undefined) {
            delete updateData[key];
         }
      });
      return await ReviewsModel.findOneAndUpdate(
         {
            userServiceId: new mongoose.Types.ObjectId(id)
         },
         {
            $set: updateData
         },
         {
            new: true,
            runValidators: true,
            upsert: true
         }
      );
   }

   async editPopup({
      id,
      popup_title,
      emoji,
      message,
      button_text,
      button_link,
      show_from_date,
      show_until_date,
      show
   }) {
      const updateData = {
         id,
         popup_title,
         emoji,
         message,
         button_text,
         button_link,
         show_from_date,
         show_until_date,
         show
      };

      Object.keys(updateData).forEach((key) => {
         if (updateData[key] === undefined) {
            delete updateData[key];
         }
      });

      return await PopupModel.findOneAndUpdate(
         {
            userServiceId: new mongoose.Types.ObjectId(id)
         },
         {
            $set: updateData
         },
         {
            new: true,
            runValidators: true,
            upsert: true
         }
      );
   }

   async getProductInfoById(id) {
      return await ProductModel.findOne({
         userServiceId: new mongoose.Types.ObjectId(id)
      });
   }

   async editProduct({ id, section_title, image, price, name, link, category, short_description, show }) {
      const updateData = { section_title, image, price, name, link, category, short_description, show };

      Object.keys(updateData).forEach((key) => {
         if (updateData[key] === undefined) {
            delete updateData[key];
         }
      });

      const userServiceId = new mongoose.Types.ObjectId(id);

      return await ProductModel.findOneAndUpdate(
         {
            userServiceId
         },
         {
            $set: updateData,
            $setOnInsert: { userServiceId }
         },
         {
            new: true,
            runValidators: true,
            upsert: true
         }
      );
   }

   async editMedia({ id, caption, photo, document, media_link, title, is_document, is_video, is_gallery }) {
      const updateData = { caption, photo, document, media_link, title, is_document, is_video, is_gallery };
      Object.keys(updateData).forEach((key) => {
         if (updateData[key] === undefined) {
            delete updateData[key];
         }
      });
      return await MediaModel.findOneAndUpdate(
         {
            userServiceId: new mongoose.Types.ObjectId(id)
         },
         {
            $set: updateData,
            $setOnInsert: { userServiceId: new mongoose.Types.ObjectId(id) }
         },
         {
            new: true,
            runValidators: true,
            upsert: true
         }
      );
   }

   async editPayment({ id, upi_payment_details, bank_payment_details, gst_number, pan, payment_note }) {
      const updateData = { upi_payment_details, bank_payment_details, gst_number, pan, payment_note };

      Object.keys(updateData).forEach((key) => {
         if (updateData[key] === undefined) {
            delete updateData[key];
         }
      });

      return await paymentModel.findOneAndUpdate(
         {
            userServiceId: new mongoose.Types.ObjectId(id)
         },
         {
            $set: updateData
         },
         {
            new: true,
            runValidators: true,
            upsert: true
         }
      );
   }

   async getAboutById(id) {
      return await AboutModel.findOne({
         userServiceId: new mongoose.Types.ObjectId(id)
      });
   }

   async getMediaById(id) {
      return await MediaModel.find({
         userServiceId: new mongoose.Types.ObjectId(id)
      });
   }

   async getPopupById(id) {
      return await PopupModel.findOne({
         userServiceId: new mongoose.Types.ObjectId(id)
      });
   }

   async getPaymentById(id) {
      return await PaymentModel.findOne({
         userServiceId: new mongoose.Types.ObjectId(id)
      });
   }

   async getReviewsById(id) {
      return await ReviewsModel.findOne({
         userServiceId: new mongoose.Types.ObjectId(id)
      });
   }

   async getProductById(id) {
      return await ProductModel.find({
         userServiceId: new mongoose.Types.ObjectId(id)
      });
   }

   async getAllproduct(id) {
      return await ProductModel.find({
         userServiceId: new mongoose.Types.ObjectId(id)
      });
   }

   async deleteAllProductData(id, session) {
      return await ProductModel.deleteMany({ userServiceId: id }, { session });
   }

   static async getMediaByType(filter, session) {
      return MediaModel.find(filter).session(session);
   }

   static async deleteMediaByType(filter, session) {
      return MediaModel.deleteMany(filter, { session });
   }

   static async getMediaById(id) {
      return MediaModel.find({
         userServiceId: id
      });
   }

   static async deleteMediaByType(id, filter) {
      return MediaModel.deleteMany({
         userServiceId: id,
         ...filter
      });
   }

   async getGalleryById(id) {
      return await MediaModel.find({
         is_gallery: true,
         userServiceId: new mongoose.Types.ObjectId(id)
      });
   }

   async deleteAllGalleryData(id) {
      return await MediaModel.deleteMany({ userServiceId: id, is_gallery: true });
   }

   async CreateGallery(data) {
      return MediaModel.insertMany(data);
   }

   async CreateProducts(data, session) {
      return productModel.insertMany(data, session);
   }

   async getDocumentById(id, session) {
      return MediaModel.find({
         is_document: true,
         userServiceId: id
      }).session(session);
   }

   async deleteAllDocumentData(id, session) {
      return MediaModel.deleteMany({ userServiceId: id, is_document: true }, { session });
   }

   async CreateDocument(data, session) {
      return MediaModel.insertMany(data, { session });
   }
   async getVideoById(id, session) {
      return MediaModel.find({
         is_video: true,
         userServiceId: id
      }).session(session);
   }

   async deleteAllVideoData(id, session) {
      return MediaModel.deleteMany({ userServiceId: id, is_video: true }, { session });
   }

   async CreateVideo(data, session) {
      return MediaModel.insertMany(data, { session });
   }
}

module.exports = new CardRepository();
