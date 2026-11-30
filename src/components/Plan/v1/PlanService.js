const { error } = require('firebase-functions/logger');
const mongoose = require('mongoose');
const CategoryRepository = require('../../category/v1/CategoryRepository');
const PlanRepository = require('./PlanRepository');
const fs = require('fs');
const ServiceError = require('../../../utils/serviceError');
const path = require('path');

class planService {
   static async createPlan({ name, description, price, year, category }) {
      const exists = await PlanRepository.findByName(name);

      if (exists) {
         throw new ServiceError('PLAN_ALREADY_EXISTS');
      }

      const plan = await PlanRepository.create({
         name: name.trim(),
         description,
         price,
         year,
         category
      });

      return plan;
   }

   static async getPlanList({ filters = {}, sortBy, sortOrder, pageNumber, recordsPerPage }) {
      const SORTABLE_FIELDS = ['createdAt', 'name', 'price', 'year'];
      const sortField = SORTABLE_FIELDS.includes(sortBy) ? sortBy : 'createdAt';
      const orderBy = { [sortField]: String(sortOrder).toLowerCase() === 'asc' ? 1 : -1 };

      const condition = { deletedAt: null };
      const FILTER_FIELDS = ['name', 'price'];
      const REGEX_FILTERS = ['name', 'price', 'year'];

      for (const key of FILTER_FIELDS) {
         const value = filters[key];
         if (value === undefined || typeof value !== 'string' || value === '')
            continue; // ignore operators/objects
         else if (REGEX_FILTERS.includes(key)) condition[key] = { $regex: escapeRegex(value), $options: 'i' };
         else condition[key] = value;
      }

      const { rows, total } = await PlanRepository.findAll({
         condition,
         orderBy,
         skip: (pageNumber - 1) * recordsPerPage,
         limit: recordsPerPage
      });
      return { plan: rows, total, sortField };
   }

   static async getPlanById(id) {
      if (!mongoose.Types.ObjectId.isValid(id)) {
         throw new ServiceError('DATA_NOT_EXIST');
      }
      const plan = await PlanRepository.findById(id);
      if (!plan) {
         throw new ServiceError('DATA_NOT_EXIST');
      }
      return plan;
   }

   static async updatePlan(id, data) {
      const update = {};
      ['name', 'description', 'price', 'year', 'category'].forEach((key) => {
         if (data[key] !== undefined) update[key] = data[key];
      });

      const plan = await PlanRepository.updateById(id, update);
      if (!plan) {
         throw new ServiceError('DATA_NOT_EXIST');
      }
      return plan;
   }
}

module.exports = planService;
