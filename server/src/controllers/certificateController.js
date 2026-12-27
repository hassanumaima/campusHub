import { Registration } from '../models/Registration.js';
import { ApiError } from '../utils/ApiError.js';

const eventWithSociety = {
  path: 'event',
  select: 'title startsAt organizer',
  populate: { path: 'organizer', select: 'society' },
};

// The only details a certificate shows. No email, roll number or ticket code.
const toCertificate = ({ certificateId, student, event }) => ({
  certificateId,
  studentName: student.name,
  eventTitle: event.title,
  society: event.organizer.society,
  eventDate: event.startsAt,
});

export const getMyCertificate = async (req, res) => {
  const registration = await Registration.findOne({ _id: req.params.id, student: req.user._id })
    .populate('student', 'name')
    .populate(eventWithSociety);

  if (!registration) throw new ApiError(404, 'Registration not found');
  if (!registration.attended) {
    throw new ApiError(403, 'Certificates are only for students who attended the event');
  }
  if (registration.event.startsAt > new Date()) {
    throw new ApiError(403, 'Your certificate will be available once the event has started');
  }

  res.json({ success: true, certificate: toCertificate(registration) });
};

export const verifyCertificate = async (req, res) => {
  const certificateId = req.params.certificateId.trim().toUpperCase();

  // attended: true means that undoing attendance also makes the certificate invalid.
  const registration = await Registration.findOne({ certificateId, attended: true })
    .populate('student', 'name')
    .populate(eventWithSociety);

  if (!registration || registration.event.startsAt > new Date()) {
    throw new ApiError(404, 'No valid certificate has this ID');
  }

  res.json({ success: true, certificate: toCertificate(registration) });
};
