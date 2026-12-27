import { Event } from '../models/Event.js';
import { Society } from '../models/Society.js';
import { User } from '../models/User.js';
import { ApiError } from '../utils/ApiError.js';

const pickSocietyFields = ({ name, description, logoUrl, category }) => ({
  name,
  description,
  logoUrl: logoUrl ?? '',
  category,
});

const follows = (user, societyId) =>
  Boolean(user?.followedSocieties?.some((id) => id.equals(societyId)));

const toCounts = (groups) => Object.fromEntries(groups.map(({ _id, total }) => [_id, total]));

export const getSocieties = async (req, res) => {
  const [societies, followers, upcoming] = await Promise.all([
    Society.find().sort({ name: 1 }),
    // $unwind makes one document per followed society, so they can be counted.
    User.aggregate([
      { $unwind: '$followedSocieties' },
      { $group: { _id: '$followedSocieties', total: { $sum: 1 } } },
    ]),
    Event.aggregate([
      { $match: { status: 'approved', startsAt: { $gt: new Date() } } },
      { $group: { _id: '$society', total: { $sum: 1 } } },
    ]),
  ]);
  const followerCounts = toCounts(followers);
  const upcomingCounts = toCounts(upcoming);

  res.json({
    success: true,
    societies: societies.map((society) => ({
      ...society.toObject(),
      followerCount: followerCounts[society._id] ?? 0,
      upcomingCount: upcomingCounts[society._id] ?? 0,
      isFollowing: follows(req.user, society._id),
    })),
  });
};

export const getSociety = async (req, res) => {
  const society = await Society.findById(req.params.id);
  if (!society) throw new ApiError(404, 'Society not found');

  const approved = { society: society._id, status: 'approved' };
  const now = new Date();
  const [upcomingEvents, pastEvents, followerCount] = await Promise.all([
    Event.find({ ...approved, startsAt: { $gt: now } }).sort({ startsAt: 1 }),
    Event.find({ ...approved, startsAt: { $lte: now } }).sort({ startsAt: -1 }).limit(30),
    User.countDocuments({ followedSocieties: society._id }),
  ]);

  res.json({
    success: true,
    society,
    followerCount,
    isFollowing: follows(req.user, society._id),
    upcomingEvents,
    pastEvents,
  });
};

export const followSociety = async (req, res) => {
  if (!(await Society.exists({ _id: req.params.id }))) throw new ApiError(404, 'Society not found');
  // $addToSet ignores a society that is already in the list.
  await User.updateOne({ _id: req.user._id }, { $addToSet: { followedSocieties: req.params.id } });
  res.json({ success: true, isFollowing: true });
};

export const unfollowSociety = async (req, res) => {
  await User.updateOne({ _id: req.user._id }, { $pull: { followedSocieties: req.params.id } });
  res.json({ success: true, isFollowing: false });
};

export const getFollowedEvents = async (req, res) => {
  const { followedSocieties } = req.user;
  const events = await Event.find({
    society: { $in: followedSocieties },
    status: 'approved',
    startsAt: { $gt: new Date() },
  })
    .sort({ startsAt: 1 })
    .populate('society', 'name');
  res.json({ success: true, events, followedCount: followedSocieties.length });
};

// The two below are used by the admin routes.
export const createSociety = async (req, res) => {
  const society = await Society.create(pickSocietyFields(req.body));
  res.status(201).json({ success: true, society });
};

export const updateSociety = async (req, res) => {
  const society = await Society.findById(req.params.id);
  if (!society) throw new ApiError(404, 'Society not found');
  society.set(pickSocietyFields(req.body));
  await society.save();
  res.json({ success: true, society });
};
