const STATUS_CODES = require('http-status-codes');
const CustomError = require('../../../utils/customError');
const ServiceError = require('../../../utils/serviceError');
const { logger } = require('../../../utils/logger');
const mongoose = require('mongoose');

const {
   createResponse,
   handleHTTPError,
   getPageNumber,
   getRecordsPerPage,
   getSortOrder,
   getSortBy
} = require('../../../utils/helper');
const categoryService = require('./CategoryService');
const FileUploader = require('../../../services/fileUpload');

class Controller {
   static async createCategory(req, res) {
      try {
         const { name, description } = req.body;

         const main_category_id = req.body.main_category_id?.trim() || null;

         let filePath = {};

         if (req.files) {
            const allowedFileType = ['application/pdf', 'image/jpeg', 'image/png', 'image/svg+xml'];

            filePath = await FileUploader.multipleUploadFile(req, res, allowedFileType, 'categories');
         }

         let category;

         try {
            category = await categoryService.createCategory({
               name,
               description,
               image: filePath?.image,
               main_category_id
            });
         } catch (error) {
            if (!(error instanceof ServiceError)) {
               throw error;
            }

            switch (error.error) {
               case 'CATEGORY_ALREADY_EXISTS':
                  throw new CustomError(['CATEGORY.ALREADY_CREATED'], STATUS_CODES.CONFLICT);

               case 'CATEGORY_NOT_FOUND':
                  throw new CustomError(['CATEGORY.NOT_EXIST'], STATUS_CODES.NOT_FOUND);

               default:
                  throw error;
            }
         }

         return createResponse({
            res,
            status: STATUS_CODES.OK,
            message: req.__('CATEGORY.CREATE.SUCCESS'),
            payload: { data: category }
         });
      } catch (error) {
         logger.error(__filename, 'createCategory', req.custom.uuid, 'Error during create category', error);

         return handleHTTPError({ error, res });
      }
   }

   static async updateCategory(req, res) {
      try {
         let category;
         try {
            category = await categoryService.updateCategory({
               id: String(req.query.id),
               data: req.body,
               file: req.files?.image
            });
         } catch (error) {
            if (!(error instanceof ServiceError)) {
               throw error;
            }
            switch (error.error) {
               case 'DATA_NOT_EXIST':
                  throw new CustomError(['CATEGORY.NOT_EXIST'], STATUS_CODES.NOT_FOUND);
               case 'NAME_ALREADY_EXISTS':
                  throw new CustomError(['CATEGORY.NAME_ALREADY_EXISTS'], STATUS_CODES.CONFLICT);
               default:
                  throw error;
            }
         }
         return createResponse({
            res,
            status: STATUS_CODES.OK,
            message: req.__('CATEGORY.UPDATE.SUCCESS'),
            payload: { data:category }
         });
      } catch (error) {
         logger.error(__filename, 'updateCategory', req.custom.uuid, 'Error during update category', error);
         handleHTTPError({ error, res });
      }
   }

   static async categoryDetail(req, res) {
      try {
         let category;
         try {
            category = await categoryService.getCategoryById(String(req.query.id));
         } catch (error) {
            if (!(error instanceof ServiceError)) {
               throw error;
            }
            switch (error.error) {
               case 'DATA_NOT_EXIST':
                  throw new CustomError(['CATEGORY.NOT_EXIST'], STATUS_CODES.NOT_FOUND);
               default:
                  throw error;
            }
         }
         return createResponse({
            res,
            status: STATUS_CODES.OK,
            message: req.__('CATEGORY.DETAIL.SUCCESS'),
            payload: { data: category }
         });
      } catch (error) {
         logger.error(__filename, 'categoryDetail', req.custom.uuid, 'Error during get category detail', error);
         handleHTTPError({ error, res });
      }
   }

   static async getCategoryList(req, res) {
      try {
         const pageNumber = getPageNumber(req);
         const recordsPerPage = getRecordsPerPage(req);
         const sortOrder = getSortOrder(req);

         const { category, total, sortField } = await categoryService.getCategoryList({
            filters: req.query,
            sortBy: getSortBy(req),
            sortOrder,
            pageNumber,
            recordsPerPage
         });

         return createResponse({
            res,
            status: STATUS_CODES.OK,
            message: req.__('CATEGORY.LIST.SUCCESS'),
            payload: { data: category },
            pager: { sortField, sortOrder, pageNumber, recordsPerPage, totalRecords: total }
         });
      } catch (error) {
         logger.error(__filename, 'getCategoryList', req.custom.uuid, 'Error during get category list', error);
         handleHTTPError({ error, res });
      }
   }

   static async categoryDelete(req, res) {
      try {
         try {
            await categoryService.deleteCategory(String(req.query.id));
         } catch (error) {
            if (!(error instanceof ServiceError)) {
               throw error;
            }
            switch (error.error) {
               case 'DATA_NOT_EXIST':
                  throw new CustomError(['CATEGORY.NOT_EXIST'], STATUS_CODES.NOT_FOUND);
               default:
                  throw error;
            }
         }
         return createResponse({
            res,
            status: STATUS_CODES.OK,
            message: req.__('CATEGORY.DELETE.SUCCESS')
         });
      } catch (error) {
         logger.error(__filename, 'categoryDelete', req.custom.uuid, 'Error during delete category', error);
         handleHTTPError({ error, res });
      }
   }
}
module.exports = Controller;
