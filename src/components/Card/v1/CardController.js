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

         const allowedFileType = ['application/pdf', 'image/jpeg', 'image/jpg', 'image/png', 'image/svg+xml'];

         let filePath = {};
         let filePath1 = {};
         let filePath3 = {};
         let mediaFiles = {};

         // Logo upload
         if (req.files?.logo) {
            filePath = await FileUploader.multipleUploadFile(req, res, allowedFileType, 'logo');
         }

         // Product upload
         if (type === CARD_TYPE.PRODUCT && req.files) {
            filePath1 = await FileUploader.multipleUploadFile(req, res, allowedFileType, 'products');
         }

         // Media upload - dynamic fields
         if ((type === CARD_TYPE.GALLERY || type === CARD_TYPE.DOCUMENT) && req.files) {
            mediaFiles = await FileUploader.multipleUploadFile(req, res, allowedFileType, 'media');
         }

         if (type === CARD_TYPE.PAYMENT && req.files?.payment) {
            filePath3 = await FileUploader.multipleUploadFile(req, res, allowedFileType, 'payment');
         }
         let parsedProducts = [];

         if (type === CARD_TYPE.PRODUCT && req.body.products) {
            try {
               parsedProducts = JSON.parse(req.body.products);
            } catch {
               throw new CustomError(['USER.INVALID_INPUT'], STATUS_CODES.BAD_REQUEST);
            }
         }

         // Primary information fields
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

         const updateFields = {};

         primaryInfoFields.forEach((key) => {
            if (req.body[key] !== undefined) {
               updateFields[key] = req.body[key];
            }
         });

         if (filePath?.logo) {
            updateFields.logo = filePath.logo;
         }

         const {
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
            price,
            name,
            link,
            category,
            short_description,
            show,

            gallery,
            documents,
            videos,
            popup_title,
            emoji,
            message,
            button_text,
            button_link,
            show_from_date,
            show_until_date,

            upi_payment_details,
            bank_payment_details,
            gst_number,
            pan,
            payment_note
         } = req.body;

         let data;
         // Parse products

         // Parse media subtype data
         let parsedGallery = [];

         if (type === CARD_TYPE.GALLERY) {
            try {
               parsedGallery = JSON.parse(gallery);
            } catch {
               throw new CustomError(['USER.INVALID_INPUT'], STATUS_CODES.BAD_REQUEST);
            }
         }

         let parsedDocument = [];

         if (type === CARD_TYPE.DOCUMENT) {
            try {
               parsedDocument = JSON.parse(documents);
            } catch {
               throw new CustomError(['USER.INVALID_INPUT'], STATUS_CODES.BAD_REQUEST);
            }
         }
         let parseVideos = [];

         if (type === CARD_TYPE.VIDEO) {
            try {
               parseVideos = JSON.parse(videos);
            } catch {
               throw new CustomError(['USER.INVALID_INPUT'], STATUS_CODES.BAD_REQUEST);
            }
         }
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

               // MEDIA
               gallery: parsedGallery,
               galleryImages: mediaFiles,

               documents: parsedDocument,
               documentImages: mediaFiles,

               videos: parseVideos,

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
