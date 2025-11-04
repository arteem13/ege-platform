import httpStatus from 'http-status';
import catchAsync from '../utils/catchAsync.js';
import ApiError from '../utils/ApiError.js';
import Folder from '../models/folder.model.js';
import { generateShareToken } from '../utils/security.js';

const getRootFolders = catchAsync(async (req, res) => {
  const folders = await Folder.find({
    user: req.user._id,
    parent: null,
  }).populate('children', 'name lessons');

  res.json({
    success: true,
    folders,
  });
});

const getFolder = catchAsync(async (req, res) => {
  const folder = await Folder.findOne({
    _id: req.params.id,
    user: req.user._id,
  })
    .populate('children', 'name lessons')
    .populate('parent', 'name');

  if (!folder) {
    throw new ApiError(httpStatus.NOT_FOUND, 'Folder not found');
  }

  res.json({
    success: true,
    folder,
  });
});

const createFolder = catchAsync(async (req, res) => {
  const { name, parentId } = req.body;

  const folderData = {
    name,
    user: req.user._id,
  };

  if (parentId) {
    const parentFolder = await Folder.findOne({
      _id: parentId,
      user: req.user._id,
    });

    if (!parentFolder) {
      throw new ApiError(httpStatus.NOT_FOUND, 'Parent folder not found');
    }

    folderData.parent = parentId;
  }

  const folder = await Folder.create(folderData);

  if (parentId) {
    await Folder.findByIdAndUpdate(parentId, {
      $push: { children: folder._id },
    });
  }

  res.status(httpStatus.CREATED).json({
    success: true,
    folder,
  });
});

const createLesson = catchAsync(async (req, res) => {
  const { folderId, title, videoUrl } = req.body;

  const folder = await Folder.findOne({
    _id: folderId,
    user: req.user._id,
  });

  if (!folder) {
    throw new ApiError(httpStatus.NOT_FOUND, 'Folder not found');
  }

  const lesson = {
    title,
    videoUrl,
    timecodes: [],
  };

  folder.lessons.push(lesson);
  await folder.save();

  const newLesson = folder.lessons[folder.lessons.length - 1];

  res.status(httpStatus.CREATED).json({
    success: true,
    lesson: newLesson,
  });
});

const addTimecode = catchAsync(async (req, res) => {
  const { lessonId } = req.params;
  const { time, label } = req.body;

  const folder = await Folder.findOne({
    'lessons._id': lessonId,
    user: req.user._id,
  });

  if (!folder) {
    throw new ApiError(httpStatus.NOT_FOUND, 'Lesson not found');
  }

  const lesson = folder.lessons.id(lessonId);
  lesson.timecodes.push({ time, label });

  await folder.save();

  res.status(httpStatus.CREATED).json({
    success: true,
    timecode: lesson.timecodes[lesson.timecodes.length - 1],
  });
});

const getPublicFolder = catchAsync(async (req, res) => {
  const folder = await Folder.findOne({
    shareToken: req.params.shareToken,
    isPublic: true,
  }).select('-user -children');

  if (!folder) {
    throw new ApiError(httpStatus.NOT_FOUND, 'Folder not found or access denied');
  }

  res.json({
    success: true,
    folder,
  });
});

const getPublicLesson = catchAsync(async (req, res) => {
  const folder = await Folder.findOne({
    'lessons.shareToken': req.params.shareToken,
    'lessons.isPublic': true,
  });

  if (!folder) {
    throw new ApiError(httpStatus.NOT_FOUND, 'Lesson not found or access denied');
  }

  const lesson = folder.lessons.find(l => l.shareToken === req.params.shareToken);
  lesson.views += 1;
  await folder.save();

  res.json({
    success: true,
    lesson,
    folder: { name: folder.name },
  });
});

const makeFolderPublic = catchAsync(async (req, res) => {
  const folder = await Folder.findOne({
    _id: req.params.id,
    user: req.user._id,
  });

  if (!folder) {
    throw new ApiError(httpStatus.NOT_FOUND, 'Folder not found');
  }

  folder.isPublic = true;
  folder.shareToken = generateShareToken();
  await folder.save();

  res.json({
    success: true,
    shareToken: folder.shareToken,
    publicUrl: `${process.env.CLIENT_URL}/public/folder/${folder.shareToken}`,
  });
});

export default {
  getRootFolders,
  getFolder,
  createFolder,
  createLesson,
  addTimecode,
  getPublicFolder,
  getPublicLesson,
  makeFolderPublic,
};