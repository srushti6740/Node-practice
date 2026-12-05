const STATUS_CODES = require('http-status-codes');
const CustomError = require('../../../utils/customError');
const ServiceError = require('../../../utils/serviceError');
const { logger } = require('../../../utils/logger');
const FileUploader = require('../../../services/fileUpload');
const mongoose = require('mongoose');
const {
   createResponse,
   handleHTTPError
} = require('../../../utils/helper');
const cardService = require('./CardService');
const { json } = require('body-parser');

class Controller {
   static async editcardinfo(req, res) {
      try {
         let filePath = {};
         const { id } = req.query;

         if (!mongoose.Types.ObjectId.isValid(id)) {
            throw new CustomError(
               ['USER.INVALID_INPUT'],
               STATUS_CODES.BAD_REQUEST
            );
         }
         if (req.files) {
            const allowedFileType = ['application/pdf', 'image/jpeg', 'image/png', 'image/svg+xml'];

            filePath = await FileUploader.multipleUploadFile(req, res, allowedFileType, 'logo');
         }
         const {
            type,
            map_link,
            contact,
            whatsapp,
            otheremail,
            shop_address,
            website,
            socialmedia,
            opening_hours,
            tagline,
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
            caption,
            media_link,
            title,
            is_document,
            is_video,
            is_gallery,
            popup_title,
            emoji,
            message,
            button_text,
            button_link,
            show_from_date,
            show_until_date

         } = req.body;
         let data;
         try {
            data = await cardService.editcardinfo({
               type,
               id,
               logo: filePath?.logo,
               map_link,
               contact,
               whatsapp,
               otheremail,
               shop_address,
               website,
               socialmedia,
               opening_hours,
               tagline,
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
               caption,
               media_link,
               title,
               is_document,
               is_video,
               is_gallery,
               popup_title,
               emoji,
               message,
               button_text,
               button_link,
               show_from_date,
               show_until_date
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
         handleHTTPError({ error, res });
      }
   }

}

module.exports = Controller;