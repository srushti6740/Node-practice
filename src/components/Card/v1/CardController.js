const STATUS_CODES = require('http-status-codes');
const CustomError = require('../../../utils/customError');
const ServiceError = require('../../../utils/serviceError');
const { logger } = require('../../../utils/logger');
const mongoose = require('mongoose');

const { createResponse, handleHTTPError } = require('../../../utils/helper');
const cardService = require('./CardService');
const { json } = require('body-parser');
const FileUploader = require('../../../services/fileUpload');
const CardRepository = require('./CardRepository');
const { CARD_TYPE } = require('../../../utils/constants');

class Controller {
   static async editcardinfo(req, res) {
      try {
         const { id } = req.query;
         const { type } = req.body;

         if (!mongoose.Types.ObjectId.isValid(id)) {
            throw new CustomError(['USER.INVALID_INPUT'], STATUS_CODES.BAD_REQUEST);
         }
         let filePath = {};
         let filePath1 = {};
         let filePath2 = {};
         let filePath3 = {};
         let filePath4 = {};

         const allowedFileType = ['application/pdf', 'image/jpeg', 'image/png', 'image/svg+xml'];

         if (req.files?.logo) {
            filePath = await FileUploader.multipleUploadFile(req, res, allowedFileType, 'logo');
         }

         if (req.files) {
            filePath1 = await FileUploader.multipleUploadFile(req, res, allowedFileType, 'products');
         }

         if (req.files) {
            filePath2 = await FileUploader.multipleUploadFile(req, res, allowedFileType, 'media');
         }

         if (req.files && type == CARD_TYPE.PAYMENT) {
            filePath3 = await FileUploader.multipleUploadFile(
               req,
               res,
               allowedFileType,
               'payment'
            );
         }
         if (req.files?.document) {
            filePath4 = await FileUploader.multipleUploadFile(req, res, allowedFileType, 'document');
         }


         let parsedProducts = [];
         if (type === CARD_TYPE.PRODUCT) {
            if (req.body.products) {
               parsedProducts = JSON.parse(req.body.products);
            }
         }
         const primaryInfoFields = [
            'what_you_do',
            'owner_designation',
            'one_line_about_you',
            'map_link',
            'contact',
            'whatsapp',
            'otheremail',
            'shop_name',
            'shop_address',
            'website',
            'socialmedia',
            'opening_hours',
            'tagline'
         ];

         const mediaFlags = {
            is_video: req.body.is_video === "true",
            is_gallery: req.body.is_gallery === "true",
            is_document: req.body.is_document === "true"
         };

         const updateFields = {};

         primaryInfoFields.forEach(key => {
            if (req.body[key] !== undefined) {
               updateFields[key] = req.body[key];
            }
         });

         // Add uploaded logo only when a new logo exists
         if (filePath?.logo) {
            updateFields.logo = filePath.logo;
         }

         const {

            // About
            heading,
            business_type,
            description,
            services,
            why_choose_us,
            year_started,
            // Reviews
            star_rating,
            Number_of_reviews,
            google_review_link,
            google_place_id,
            // Product
            section_title,
            price,
            name,
            link,
            category,
            short_description,
            products,
            show,
            // Media
            caption,
            media_link,
            title,
            is_document,
            is_video,
            is_gallery,
            // PopUp
            popup_title,
            emoji,
            message,
            button_text,
            button_link,
            show_from_date,
            show_until_date,
            // Payment
            upi_payment_details,
            bank_payment_details,
            gst_number,
            pan,
            payment_note
         } = req.body;
         let data;

         try {
            data = await cardService.editcardinfo({
               type,
               id,
               ...updateFields,
               heading,
               business_type,
               description,
               services,
               why_choose_us,
               year_started,
               star_rating,
               Number_of_reviews,
               google_review_link,
               google_place_id,
               section_title,
               products: parsedProducts,
               image: filePath1,
               price,
               name,
               link,
               category,
               short_description,
               show,
               photo: filePath2,
               caption,
               media_link,
               title,
               document: filePath4?.document,
               is_document: mediaFlags.is_document,
               is_video: mediaFlags.is_video,
               is_gallery: mediaFlags.is_gallery,
               popup_title,
               emoji,
               message,
               button_text,
               button_link,
               show_from_date,
               show_until_date,
               upi_payment_details,
               bank_payment_details,
               qrImages: filePath3,
               gst_number,
               pan,
               payment_note
            });
         } catch (error) {
            if (!(error instanceof ServiceError)) {
               throw error;
            }
            switch (error.error) {
               case 'EMAIL_ALREADY_EXISTS':
                  throw new CustomError(['USER.ALREADY_REGISTER'], STATUS_CODES.CONFLICT);
               default:
                  throw error;
            }
         }

         return createResponse({
            res,
            status: STATUS_CODES.OK,
            message: req.__('CARD.EDIT.SUCCESS'),
            payload: data
         });
      } catch (error) {
         logger.error(__filename, 'editcardinfo', req.custom.uuid, 'Error during edit card info', error);
         return handleHTTPError({ error, res });
      }
   }

   static async cardDetails(req, res) {
      try {
         let card;
         try {
            card = await cardService.findByIdType(String(req.query.id), String(req.query.type));
         } catch (error) {
            if (!(error instanceof ServiceError)) {
               throw error;
            }
            switch (error.error) {
               case 'DATA_NOT_EXIST':
                  throw new CustomError(['CARD.NOT_EXIST'], STATUS_CODES.NOT_FOUND);
               default:
                  throw error;
            }
         }
         return createResponse({
            res,
            status: STATUS_CODES.OK,
            message: req.__('CARD.DETAIL.SUCCESS'),
            payload: { data: card }
         });
      } catch (error) {
         logger.error(__filename, 'cardDetails', req.custom.uuid, 'Error during get card detail', error);
         handleHTTPError({ error, res });
      }
   }
}

module.exports = Controller;
