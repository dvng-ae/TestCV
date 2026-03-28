const path = require('path');
const multer = require('multer');
const { v4: uuidv4 } = require('uuid');
const Profile = require('../models/Profile');
const User = require('../models/User');

// ── Multer Configuration ─────────────────────────────────────────────────────
const storage = multer.diskStorage({
  destination: function (_req, _file, cb) {
    const dir = path.join(__dirname, '..', 'public', 'uploads');
    const fs = require('fs');
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
    cb(null, dir);
  },
  filename: function (_req, file, cb) {
    const ext = path.extname(file.originalname);
    const safeName = `${uuidv4()}-${Date.now()}${ext}`;
    cb(null, safeName);
  },
});

const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    const allowedTypes = ['image/jpeg', 'image/png', 'image/gif', 'image/webp', 'application/pdf'];
    if (allowedTypes.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error('Only JPEG, PNG, GIF, WEBP, and PDF files are allowed.'));
    }
  },
});

// ── Controller Functions ─────────────────────────────────────────────────────

/** GET /api/profile/me */
const getMyProfile = async (req, res) => {
  try {
    let profile = await Profile.findOne({ user: req.user.id });
    if (!profile) {
      profile = await Profile.create({ user: req.user.id });
    }
    return res.status(200).json(profile);
  } catch (err) {
    console.error('[profileController.getMyProfile]', err);
    return res.status(500).json({ message: 'Server error.' });
  }
};

/** PUT /api/profile/me */
const updateMyProfile = async (req, res) => {
  const { bio, headline, photo, subjects, qualifications, publications, projects, customDetails, media } = req.body;

  // ── VALIDATION: Check if data is not empty ─────────────────────────────────
  const hasData =
    bio?.trim() || headline?.trim() ||
    (subjects && subjects.length > 0) ||
    (qualifications && qualifications.length > 0) ||
    (publications && publications.length > 0) ||
    (projects && projects.length > 0) ||
    (customDetails && customDetails.length > 0) ||
    (media && media.attachments && media.attachments.length > 0);

  if (!hasData) {
    console.warn('[profileController.updateMyProfile] Attempt to save empty profile by user:', req.user.id);
    return res.status(400).json({ message: 'Profile cannot be empty. Please add at least some content.' });
  }

  try {
    // ── VALIDATION: Validate nested arrays ──────────────────────────────────
    if (qualifications && Array.isArray(qualifications)) {
      for (const q of qualifications) {
        if (!q.degree?.trim() || !q.institution?.trim()) {
          return res.status(400).json({ message: 'Each qualification must have a degree and institution.' });
        }
      }
    }

    if (publications && Array.isArray(publications)) {
      for (const p of publications) {
        if (!p.title?.trim()) {
          return res.status(400).json({ message: 'Each publication must have a title.' });
        }
      }
    }

    if (projects && Array.isArray(projects)) {
      for (const p of projects) {
        if (!p.title?.trim()) {
          return res.status(400).json({ message: 'Each project must have a title.' });
        }
      }
    }

    if (customDetails && Array.isArray(customDetails)) {
      for (const c of customDetails) {
        if (!c.sectionTitle?.trim() || !c.content?.trim()) {
          return res.status(400).json({ message: 'Each custom section must have a title and content.' });
        }
      }
    }

    // Update profile with validated data
    const profile = await Profile.findOneAndUpdate(
      { user: req.user.id },
      { $set: { bio, headline, photo, subjects, qualifications, publications, projects, customDetails, media } },
      { new: true, upsert: true, runValidators: true }
    );

    console.log('[profileController.updateMyProfile] Profile updated successfully for user:', req.user.id);
    return res.status(200).json(profile);
  } catch (err) {
    console.error('[profileController.updateMyProfile]', err);
    if (err.name === 'ValidationError') return res.status(400).json({ message: err.message });
    return res.status(500).json({ message: 'Server error. Please try again.' });
  }
};

/** PATCH /api/profile/me/visibility */
const updateVisibility = async (req, res) => {
  const allowed = ['bio', 'qualifications', 'publications', 'projects', 'subjects', 'customDetails', 'media'];
  const update = {};
  allowed.forEach((key) => {
    if (typeof req.body[key] === 'boolean') update[`visibility.${key}`] = req.body[key];
  });
  try {
    const profile = await Profile.findOneAndUpdate(
      { user: req.user.id },
      { $set: update },
      { new: true, upsert: true }
    );
    return res.status(200).json(profile.visibility);
  } catch (err) {
    console.error('[profileController.updateVisibility]', err);
    return res.status(500).json({ message: 'Server error.' });
  }
};

/** POST /api/profile/me/attachment */
const uploadAttachment = [
  upload.single('file'),
  async (req, res) => {
    if (!req.file) return res.status(400).json({ message: 'No file uploaded.' });
    const sizeKB = Math.round(req.file.size / 1024);
    const fileUrl = `/uploads/${req.file.filename}`;
    try {
      const profile = await Profile.findOneAndUpdate(
        { user: req.user.id },
        { $push: { 'media.attachments': { name: req.file.originalname, url: fileUrl, fileType: req.file.mimetype, sizeKB } } },
        { new: true, upsert: true }
      );
      return res.status(200).json({
        message: 'File uploaded successfully.',
        attachment: { name: req.file.originalname, url: fileUrl, fileType: req.file.mimetype, sizeKB },
        profile,
      });
    } catch (err) {
      console.error('[profileController.uploadAttachment]', err);
      return res.status(500).json({ message: 'Server error.' });
    }
  },
];

/** POST /api/profile/me/photo */
const uploadPhoto = [
  upload.single('file'),
  async (req, res) => {
    if (!req.file) return res.status(400).json({ message: 'No photo uploaded.' });
    const fileUrl = `/uploads/${req.file.filename}`;
    try {
      const profile = await Profile.findOneAndUpdate(
        { user: req.user.id },
        { $set: { photo: fileUrl } },
        { new: true, upsert: true }
      );
      return res.status(200).json({
        message: 'Photo uploaded successfully.',
        photo: fileUrl,
        profile,
      });
    } catch (err) {
      console.error('[profileController.uploadPhoto]', err);
      return res.status(500).json({ message: 'Server error.' });
    }
  },
];

/** GET /api/profile/:userId  (HOD / VC / SUPERADMIN) */
const getProfileByUser = async (req, res) => {
  try {
    const profile = await Profile.findOne({ user: req.params.userId }).populate('user', 'name email role department');
    if (!profile) return res.status(404).json({ message: 'Profile not found.' });
    return res.status(200).json(profile);
  } catch (err) {
    console.error('[profileController.getProfileByUser]', err);
    return res.status(500).json({ message: 'Server error.' });
  }
};

/**
 * GET /api/profile/public/:userId  — NO AUTH REQUIRED
 * Returns profile filtered by teacher's own visibility settings.
 */
const getPublicProfile = async (req, res) => {
  try {
    const profile = await Profile.findOne({ user: req.params.userId })
      .populate('user', 'name email role department');
    if (!profile) return res.status(404).json({ message: 'Profile not found.' });

    const vis = profile.visibility || {};
    const out = {
      user: profile.user,
      headline: profile.headline,
      bio: vis.bio !== false ? profile.bio : undefined,
      subjects: vis.subjects !== false ? profile.subjects : undefined,
      qualifications: vis.qualifications !== false ? profile.qualifications : undefined,
      publications: vis.publications !== false ? profile.publications : undefined,
      projects: vis.projects !== false ? profile.projects : undefined,
      customDetails: vis.customDetails !== false ? profile.customDetails : undefined,
      media: vis.media === true ? profile.media : undefined,
      photo: profile.photo, // Always expose photo if it exists (visibility toggle doesn't hide standalone avatar realistically)
      visibility: profile.visibility,
    };
    return res.status(200).json(out);
  } catch (err) {
    console.error('[profileController.getPublicProfile]', err);
    return res.status(500).json({ message: 'Server error.' });
  }
};

module.exports = {
  getMyProfile,
  updateMyProfile,
  updateVisibility,
  uploadAttachment,
  uploadPhoto,
  getProfileByUser,
  getPublicProfile,
};
