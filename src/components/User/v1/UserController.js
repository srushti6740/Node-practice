const STATUS_CODES = require('http-status-codes');
const CustomError = require('../../../utils/customError');
const ServiceError = require('../../../utils/serviceError');
const { logger } = require('../../../utils/logger');
const FileUploader = require('../../../services/fileUpload');

const {
   createResponse,
   handleHTTPError,
   createJWTTokenWithExpire,
   generateOTP,
   getOtpExpire,
   verifyJWTTokenWithoutBarer,
   getPageNumber,
   getRecordsPerPage,
   getSortBy,
   getSortOrder
} = require('../../../utils/helper');
const userService = require('./UserService');
const { json } = require('body-parser');

class Controller {
   static async sendOTP(req, res) {
      try {
         const { email } = req.body;
         let otp;
         try {
            otp = await userService.sendOTP({ email });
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
            message: req.__('OTP.CREATE.SUCCESS')
         });
      } catch (error) {
         logger.error(__filename, 'createUser', req.custom.uuid, 'Error during create user', error);
         handleHTTPError({ error, res });
      }
   }

   static async createUser(req, res) {
      try {
         let filePath = {};

         if (req.files) {
            const allowedFileType = ['application/pdf', 'image/jpeg', 'image/png', 'image/svg+xml'];

            filePath = await FileUploader.multipleUploadFile(req, res, allowedFileType, 'logo');
         }
         const {

            email,
            otp,
            username,
            password,
            phone_code,
            phone_number,
            categoryId,
            subcategoryId,
            planId,
            shop_name
           

         } = req.body;
         let data1;
         try {
             data1 = await userService.verifyOTP({ email: req.body.email, otp: otp });
         } catch (error) {
            if (!(error instanceof ServiceError)) {
               throw error;
            }
            switch (error.error) {
               case 'OTP_ALREADY_VERIFIED':
                  throw new CustomError(['USER.OTP.OTP_ALREADY_VERIFIED'], STATUS_CODES.BAD_REQUEST);
               case 'DATA_NOT_EXIST':
                  throw new CustomError(['USER.NOT_EXIST'], STATUS_CODES.NOT_FOUND);
               case 'OTP_INVALID':
                  throw new CustomError(['USER.OTP.INVALID'], STATUS_CODES.BAD_REQUEST);
               case 'OTP_EXPIRED':
                  throw new CustomError(['USER.OTP.EXPIRED'], STATUS_CODES.BAD_REQUEST);
               case 'OTP_ATTEMPTS_EXCEEDED':
                  throw new CustomError(['USER.OTP.ATTEMPTS_EXCEEDED'], STATUS_CODES.TOO_MANY_REQUESTS);
               default:
                  throw error;
            }
         }

         if (Array.isArray(contact)) return contact;

         const parsed = JSON.parse(contact);
         Array.isArray(parsed) ? parsed : [];


         let data, user_service, token;
         try {
            data = await userService.createUser({

               email,
               username,
               password,
               phone_code,
               phone_number,
               categoryId,
               subcategoryId,
               planId,
               shop_name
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
            message: req.__('USER.CREATE.SUCCESS'),
            payload: data
         });
      } catch (error) {
         logger.error(__filename, 'createUser', req.custom.uuid, 'Error during create user', error);
         handleHTTPError({ error, res });
      }
   }
     static async addUserlinfo(req, res) {
      try {
         let filePath = {};

         if (req.files) {
            const allowedFileType = ['application/pdf', 'image/jpeg', 'image/png', 'image/svg+xml'];

            filePath = await FileUploader.multipleUploadFile(req, res, allowedFileType, 'logo');
         }
         const {

            map_link,
            contact,
            whatsapp,
            otheremail,
            shop_address,
            website,
            socialmedia,
            opening_hours,
            tagline

         } = req.body;
         let data1;
   

         if (Array.isArray(contact)) return contact;

         const parsed = JSON.parse(contact);
         Array.isArray(parsed) ? parsed : [];


         let data, user_service, token;
         try {
            data = await userService.createUserinfo({

               shop_name,
               logo: filePath?.logo,
               map_link,
               contact: parsed,
               whatsapp: JSON.parse(whatsapp),
               otheremail: JSON.parse(otheremail),
               shop_address,
               website,
               socialmedia,
               opening_hours,
               tagline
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
            message: req.__('USER.CREATE.SUCCESS'),
            payload: data
         });
      } catch (error) {
         logger.error(__filename, 'createUser', req.custom.uuid, 'Error during create user', error);
         handleHTTPError({ error, res });
      }
   }

   static async userLogin(req, res) {
      try {
         const { email, password } = req.body;
         let user;
         try {
            user = await userService.login({ email, password });
         } catch (error) {
            if (!(error instanceof ServiceError)) {
               throw error;
            }
            switch (error.error) {
               case 'INVALID_CREDENTIALS':
                  throw new CustomError(['USER.INVALID_CREDENTIALS'], STATUS_CODES.UNAUTHORIZED);
               case 'USER_INACTIVE':
                  throw new CustomError(['USER.IN_ACTIVE'], STATUS_CODES.UNAUTHORIZED);
               default:
                  throw error;
            }
         }
         return createResponse({
            res,
            status: STATUS_CODES.OK,
            message: req.__('USER.LOGIN.SUCCESS'),
            payload: { user: user.user, token: user.token }
         });
      } catch (error) {
         logger.error(__filename, 'userLogin', req.custom.uuid, 'Error during login', error);
         handleHTTPError({ error, res });
      }
   }

   static async getUserList(req, res) {
      try {
         const pageNumber = getPageNumber(req);
         const recordsPerPage = getRecordsPerPage(req);
         const sortOrder = getSortOrder(req);

         // the list has no business errors to map
         const { users, total, sortField } = await userService.getUserList({
            filters: req.query,
            sortBy: getSortBy(req),
            sortOrder,
            pageNumber,
            recordsPerPage
         });

         return createResponse({
            res,
            status: STATUS_CODES.OK,
            message: req.__('USER.LIST.SUCCESS'),
            payload: { data: users },
            pager: { sortField, sortOrder, pageNumber, recordsPerPage, totalRecords: total }
         });
      } catch (error) {
         logger.error(__filename, 'getUserList', req.custom.uuid, 'Error during get user list', error);
         handleHTTPError({ error, res });
      }
   }

   static async userDetail(req, res) {
      try {
         let user;
         try {
            user = await userService.getUserById(String(req.query.id));
         } catch (error) {
            if (!(error instanceof ServiceError)) {
               throw error;
            }
            switch (error.error) {
               case 'DATA_NOT_EXIST':
                  throw new CustomError(['USER.NOT_EXIST'], STATUS_CODES.NOT_FOUND);
               default:
                  throw error;
            }
         }
         return createResponse({
            res,
            status: STATUS_CODES.OK,
            message: req.__('USER.DETAIL.SUCCESS'),
            payload: { data: user }
         });
      } catch (error) {
         logger.error(__filename, 'userDetail', req.custom.uuid, 'Error during get user detail', error);
         handleHTTPError({ error, res });
      }
   }

   static async updateUser(req, res) {
      try {
         let user;
         try {
            user = await userService.updateUser({ id: req.user._id, data: req.body });
         } catch (error) {
            if (!(error instanceof ServiceError)) {
               throw error;
            }
            switch (error.error) {
               case 'DATA_NOT_EXIST':
                  throw new CustomError(['USER.NOT_EXIST'], STATUS_CODES.NOT_FOUND);
               case 'EMAIL_ALREADY_EXISTS':
                  throw new CustomError(['USER.ALREADY_REGISTER'], STATUS_CODES.CONFLICT);
               default:
                  throw error;
            }
         }
         return createResponse({
            res,
            status: STATUS_CODES.OK,
            message: req.__('USER.UPDATE.SUCCESS'),
            payload: { user }
         });
      } catch (error) {
         logger.error(__filename, 'updateUser', req.custom.uuid, 'Error during update user', error);
         handleHTTPError({ error, res });
      }
   }

   static async userDelete(req, res) {
      try {
         try {
            await userService.deleteUser(String(req.query.id));
         } catch (error) {
            if (!(error instanceof ServiceError)) {
               throw error;
            }
            switch (error.error) {
               case 'DATA_NOT_EXIST':
                  throw new CustomError(['USER.NOT_EXIST'], STATUS_CODES.NOT_FOUND);
               default:
                  throw error;
            }
         }
         return createResponse({
            res,
            status: STATUS_CODES.OK,
            message: req.__('USER.DELETE.SUCCESS')
         });
      } catch (error) {
         logger.error(__filename, 'userDelete', req.custom.uuid, 'Error during delete user', error);
         handleHTTPError({ error, res });
      }
   }

   static async refreshToken(req, res) {
      try {
         let data;
         try {
            data = await userService.refreshToken({ refreshToken: req.body.refreshToken });
         } catch (error) {
            if (!(error instanceof ServiceError)) {
               throw error;
            }
            switch (error.error) {
               case 'DATA_NOT_EXIST':
                  throw new CustomError(['USER.NOT_EXIST'], STATUS_CODES.UNAUTHORIZED);
               case 'USER_INACTIVE':
                  throw new CustomError(['USER.IN_ACTIVE'], STATUS_CODES.UNAUTHORIZED);
               case 'REFRESH_TOKEN_EXPIRED':
                  throw new CustomError(['AUTH.REFRESH_TOKEN_EXPIRED'], STATUS_CODES.UNAUTHORIZED);
               case 'REFRESH_TOKEN_INVALID':
                  throw new CustomError(['AUTH.REFRESH_TOKEN_INVALID'], STATUS_CODES.UNAUTHORIZED);
               default:
                  throw error;
            }
         }
         return createResponse({
            res,
            status: STATUS_CODES.OK,
            message: req.__('AUTH.REFRESH_TOKEN.SUCCESS'),
            payload: data
         });
      } catch (error) {
         logger.error(__filename, 'refreshToken', req.custom.uuid, 'Error during refresh token', error);
         handleHTTPError({ error, res });
      }
   }

   static async resetPassword(req, res) {
      try {
         try {
            await userService.resetPassword({ resetToken: req.body.resetToken, newPassword: req.body.newPassword });
         } catch (error) {
            if (!(error instanceof ServiceError)) {
               throw error;
            }
            switch (error.error) {
               case 'DATA_NOT_EXIST':
                  throw new CustomError(['USER.NOT_EXIST'], STATUS_CODES.NOT_FOUND);
               case 'RESET_TOKEN_INVALID':
                  throw new CustomError(['AUTH.RESET_TOKEN_INVALID'], STATUS_CODES.BAD_REQUEST);
               default:
                  throw error;
            }
         }
         return createResponse({ res, status: STATUS_CODES.OK, message: req.__('AUTH.RESET_PASSWORD.SUCCESS') });
      } catch (error) {
         logger.error(__filename, 'resetPassword', req.custom.uuid, 'Error during reset password', error);
         handleHTTPError({ error, res });
      }
   }

   static async forgotPassword(req, res) {
      try {
         // no business errors to map: the service stays silent for unknown emails on purpose
         await userService.forgotPassword({ email: req.body.email });
         return createResponse({ res, status: STATUS_CODES.OK, message: req.__('AUTH.FORGOT_PASSWORD.SUCCESS') });
      } catch (error) {
         logger.error(__filename, 'forgotPassword', req.custom.uuid, 'Error during forgot password', error);
         handleHTTPError({ error, res });
      }
   }

   static async forgotverifyOTP(req, res) {
      try {
         const { email, otp } = req.body;
         let data;
         try {
            data = await userService.verifyOTP({ email, otp });
            console.log('🚀 ~ Controller ~ forgotverifyOTP ~ data:', data);
         } catch (error) {
            if (!(error instanceof ServiceError)) {
               throw error;
            }
            switch (error.error) {
               case 'DATA_NOT_EXIST':
                  throw new CustomError(['USER.NOT_EXIST'], STATUS_CODES.NOT_FOUND);
               case 'OTP_INVALID':
                  throw new CustomError(['USER.OTP.INVALID'], STATUS_CODES.BAD_REQUEST);
               case 'OTP_EXPIRED':
                  throw new CustomError(['USER.OTP.EXPIRED'], STATUS_CODES.BAD_REQUEST);
               case 'OTP_ATTEMPTS_EXCEEDED':
                  throw new CustomError(['USER.OTP.ATTEMPTS_EXCEEDED'], STATUS_CODES.TOO_MANY_REQUESTS);
               default:
                  throw error;
            }
         }
         return createResponse({
            res,
            status: STATUS_CODES.OK,
            message: req.__('AUTH.OTP.VERIFIED'),
            payload: data
         });
      } catch (error) {
         logger.error(__filename, 'verifyOTP', req.custom.uuid, 'Error during verify otp', error);
         handleHTTPError({ error, res });
      }
   }

   static async userAllData(req, res) {
      try {
         const userId = req.user._id;
         const data = await userService.getUserProfile(userId);

         return createResponse({
            res,
            status: STATUS_CODES.OK,
            message: req.__('USER.DETAIL.SUCCESS'),
            payload: data
         });
      } catch (error) {
         logger.error(__filename, 'userDetail', req.custom.uuid, 'Error during get user detail', error);
         handleHTTPError({ error, res });
      }
   }
}

module.exports = Controller;
