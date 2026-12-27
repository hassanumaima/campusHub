import { Registration } from '../models/Registration.js';
import { ApiError } from '../utils/ApiError.js';
import { generateCertificateId } from '../utils/codes.js';
import { findOwnEvent } from '../utils/findOwnEvent.js';
import { toCsv } from '../utils/toCsv.js';

const TWO_HOURS = 2 * 60 * 60 * 1000;

const getOpeningTime = (event) => new Date(event.startsAt.getTime() - TWO_HOURS);

// Ticket codes are left out, so attendance needs the code from the student's own ticket.
const findRegistrants = async (event) => {
  const registrations = await Registration.find({ event: event._id })
    .select('attended attendedAt createdAt')
    .populate('student', 'name rollNumber');
  return registrations.sort((a, b) => a.student.name.localeCompare(b.student.name));
};

export const getAttendance = async (req, res) => {
  const event = await findOwnEvent(req.params.id, req.user);
  res.json({
    success: true,
    event,
    opensAt: getOpeningTime(event),
    registrations: await findRegistrants(event),
  });
};

export const markAttendance = async (req, res) => {
  const event = await findOwnEvent(req.params.id, req.user);
  if (event.status !== 'approved') {
    throw new ApiError(400, 'Attendance can only be marked for approved events');
  }
  if (new Date() < getOpeningTime(event)) {
    throw new ApiError(400, 'Attendance opens 2 hours before the event starts');
  }

  const ticketCode = req.body.ticketCode.trim().toUpperCase();
  const ticket = await Registration.findOne({ ticketCode }).populate('student', 'name');
  if (!ticket) throw new ApiError(404, 'No ticket has this code. Please check it and try again');
  if (!ticket.event.equals(event._id)) {
    throw new ApiError(400, 'This ticket is for a different event');
  }

  // The filter includes attended: false, so two requests at once cannot both mark the ticket.
  const marked = await Registration.findOneAndUpdate(
    { _id: ticket._id, attended: false },
    {
      attended: true,
      attendedAt: new Date(),
      // Keep the same ID if attendance was undone and is now marked again.
      certificateId: ticket.certificateId || generateCertificateId(),
    }
  );
  if (!marked) throw new ApiError(409, `${ticket.student.name} is already marked as attended`);

  res.json({ success: true, message: `${ticket.student.name} is marked as attended` });
};

export const undoAttendance = async (req, res) => {
  const event = await findOwnEvent(req.params.id, req.user);

  const registration = await Registration.findOneAndUpdate(
    { _id: req.params.registrationId, event: event._id, attended: true },
    { attended: false, attendedAt: null }
  );
  if (!registration) throw new ApiError(404, 'No attendance to undo for this registration');

  res.json({ success: true, message: 'Attendance undone' });
};

export const downloadAttendance = async (req, res) => {
  const event = await findOwnEvent(req.params.id, req.user);
  const registrations = await findRegistrants(event);

  const formatUtc = (date) => (date ? date.toISOString().slice(0, 16).replace('T', ' ') : '');
  const rows = registrations.map(({ student, attended, attendedAt, createdAt }) => [
    student.name,
    student.rollNumber,
    attended ? 'Yes' : 'No',
    formatUtc(attendedAt),
    formatUtc(createdAt),
  ]);
  const header = ['Name', 'Roll number', 'Attended', 'Attended at (UTC)', 'Registered at (UTC)'];

  // attachment() makes the browser download the file and sets the type from the name.
  res.attachment(`attendance-${event._id}.csv`).send(toCsv([header, ...rows]));
};
