const { createValidationResponse } = require('../../../utils/helper');
const { isEmpty, isString, isObject } = require('../../../utils/validator');
const ServiceError = require('../../../utils/serviceError');
const mongoose = require('mongoose');

class Validator {
   static createPlan(req, res, next) {
      const { name, description, price, year, category } = req.body;
      const errors = {};

      if (isEmpty(name)) {
         errors.name = req.__('VALIDATIONS.required', 'Name');
      } else if (isEmpty(description)) {
         errors.description = req.__('VALIDATIONS.required', 'Description');
      } else if (isEmpty(price)) {
         errors.price = req.__('VALIDATIONS.required', 'Price');
      } else if (isEmpty(year)) {
         errors.year = req.__('VALIDATIONS.required', 'Year');
      }

      if (isEmpty(category)) {
         errors.category = req.__('VALIDATIONS.required', 'Category');
      }
      if (Object.keys(errors).length > 0) {
         return createValidationResponse(res, errors);
      }
      next();
   }

   static updatePlan(req, res, next) {
      const data = req.body;
      const errors = {};
      const fields = ['name', 'description', 'price', 'year', 'category'];

      if (!isObject(data)) {
         errors.body = req.__('VALIDATIONS.required', 'Update data');
         return finish(errors, res, next);
      }

      const providedFields = Object.keys(data).filter((field) => fields.includes(field));
      if (providedFields.length === 0) {
         errors.body = req.__('VALIDATIONS.required', 'Update data');
      }

      fields.forEach((field) => {
         if (data[field] === undefined) return;

         if (isEmpty(data[field]) || !isString(data[field])) {
            errors[field] = req.__('VALIDATIONS.invalid', field);
         } else if (field === 'email' && !isEmail(data[field])) {
            errors.email = req.__('VALIDATIONS.invalid', 'Email');
         }
      });

      next();
   }

   static planDetail(req, res, next) {
         const errors = {};
   
         if (isEmpty(req.query.id)) {
            errors.id = req.__('VALIDATIONS.required', 'id');
         }
   
         if (Object.keys(errors).length > 0) {
            return createValidationResponse(res, errors);
         }
         next();
      }
   
}

module.exports = Validator;
