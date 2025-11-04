import express from 'express';
import auth from '../../middleware/auth.js';
import validate from '../../middleware/validate.js';
import folderValidation from '../../validations/folder.validation.js';
import folderController from '../../controllers/folder.controller.js';

const router = express.Router();

router.use(auth());

router
  .route('/')
  .get(folderController.getRootFolders)
  .post(validate(folderValidation.createFolder), folderController.createFolder);

router
  .route('/:id')
  .get(folderController.getFolder);

router
  .route('/:id/public')
  .post(folderController.makeFolderPublic);

router
  .route('/lessons')
  .post(validate(folderValidation.createLesson), folderController.createLesson);

router
  .route('/lessons/:lessonId/timecodes')
  .post(validate(folderValidation.addTimecode), folderController.addTimecode);

// Public routes (no auth required)
router
  .route('/public/folder/:shareToken')
  .get(folderController.getPublicFolder);

router
  .route('/public/lesson/:shareToken')
  .get(folderController.getPublicLesson);

export default router;