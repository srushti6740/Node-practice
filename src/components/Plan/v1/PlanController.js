const STATUS_CODES = require('http-status-codes');
const CustomError = require('../../../utils/customError');
const ServiceError = require('../../../utils/serviceError');
const { logger } = require('../../../utils/logger');
const {
   createResponse,
   handleHTTPError,
   getSortBy,
   getPageNumber,
   getRecordsPerPage,
   getSortOrder
} = require('../../../utils/helper');
const planService = require('./PlanService');

class Controller {
   static async createPlan(req, res) {
      try {
         const { name, description, price, year, category } = req.body;

         const plan = await planService.createPlan({
            name,
            description,
            price,
            year,
            category
         });

         return createResponse({
            res,
            status: STATUS_CODES.OK,
            message: req.__('PLAN.CREATE.SUCCESS'),
            payload: { data: plan }
         });
      } catch (error) {
         if (error instanceof ServiceError) {
            switch (error.error) {
               case 'PLAN_ALREADY_EXISTS':
                  error = new CustomError(['PLAN.ALREADY_CREATED'], STATUS_CODES.CONFLICT);
                  break;

               case 'PLAN_NOT_FOUND':
                  error = new CustomError(['PLAN.NOT_EXIST'], STATUS_CODES.NOT_FOUND);
                  break;
            }
         }

         logger.error(__filename, 'createPlan', req.custom.uuid, 'Error during create plan', error);

         return handleHTTPError({ error, res });
      }
   }

   static async getPlanList(req, res) {
      try {
         const pageNumber = getPageNumber(req);
         const recordsPerPage = getRecordsPerPage(req);
         const sortOrder = getSortOrder(req);

         const { plan, total, sortField } = await planService.getPlanList({
            filters: req.query,
            sortBy: getSortBy(req),
            sortOrder,
            pageNumber,
            recordsPerPage
         });

         return createResponse({
            res,
            status: STATUS_CODES.OK,
            message: req.__('PLAN.LIST.SUCCESS'),
            payload: { data: plan },
            pager: { sortField, sortOrder, pageNumber, recordsPerPage, totalRecords: total }
         });
      } catch (error) {
         logger.error(__filename, 'getPlanList', req.custom.uuid, 'Error during get plan list', error);
         handleHTTPError({ error, res });
      }
   }

   static async getPlanDetails(req, res) {
      try {
         let plan;
         try {
            plan = await planService.getPlanById(String(req.query.id));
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
            message: req.__('PLAN.DETAIL.SUCCESS'),
            payload: { data: plan }
         });
      } catch (erorr) {}
   }

   static async updatePlan(req, res) {
      try {
         let plan;
         try {
            plan = await planService.updatePlan(req.query.id, req.body);
         } catch (error) {
            if (!(error instanceof ServiceError)) {
               throw error;
            }
            switch (error.error) {
               case 'DATA_NOT_EXIST':
                  throw new CustomError(['PLAN.NOT_EXIST'], STATUS_CODES.NOT_FOUND);
               case 'EMAIL_ALREADY_EXISTS':
                  throw new CustomError(['PLAN.ALREADY_REGISTER'], STATUS_CODES.CONFLICT);
               default:
                  throw error;
            }
         }
         return createResponse({
            res,
            status: STATUS_CODES.OK,
            message: req.__('PLAN.UPDATE.SUCCESS'),
            payload: { data: plan }
         });
      } catch (error) {
         logger.error(__filename, 'updatePlan', req.custom.uuid, 'Error during update plan', error);
         handleHTTPError({ error, res });
      }
   }
}

module.exports = Controller;
