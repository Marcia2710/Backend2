import mongoose from 'mongoose';

const eventSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    description: { type: String, required: true, trim: true },
    date: { type: Date, required: true },
    location: { type: String, required: true, trim: true },
    capacity: { type: Number, required: true, min: 1 },
    price: { type: Number, default: 0, min: 0 },
    organizer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Users',
      required: true
    },
    status: {
      type: String,
      enum: ['published', 'cancelled'],
      default: 'published'
    }
  },
  { timestamps: true }
);

const EventModel = mongoose.model('Events', eventSchema);

export default EventModel;

