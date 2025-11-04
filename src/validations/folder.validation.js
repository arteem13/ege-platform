import Joi from 'joi';

const createFolder = {
  body: Joi.object().keys({
    name: Joi.string().required().trim().min(1).max(100),
    parentId: Joi.string().hex().length(24),
  }),
};

const createLesson = {
  body: Joi.object().keys({
    folderId: Joi.string().hex().length(24).required(),
    title: Joi.string().required().trim().min(1).max(200),
    videoUrl: Joi.string().required().uri(),
  }),
};

const addTimecode = {
  body: Joi.object().keys({
    time: Joi.string().required().pattern(/^[0-9]{1,2}:[0-9]{2}$/),
    label: Joi.string().required().trim().min(1).max(100),
  }),
};

export default {
  createFolder,
  createLesson,
  addTimecode,
};