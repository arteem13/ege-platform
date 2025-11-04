import express from 'express';
import validate from '../../middleware/validate.js';
import authValidation from '../../validations/auth.validation.js';
import authController from '../../controllers/auth.controller.js';

const router = express.Router();

router.post(
  '/register',
  validate(authValidation.register),
  authController.register
);

router.post(
  '/login',
  validate(authValidation.login),
  authController.login
);

export default router;