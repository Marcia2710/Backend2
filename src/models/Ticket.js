import mongoose from 'mongoose';

const ticketSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Users',
      required: true
    },
    event: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Events',
      required: true
    },
    status: {
      type: String,
      enum: ['confirmed', 'pending', 'cancelled'],
      default: 'confirmed'
    },
    quantity: {
      type: Number,
      required: true,
      min: 1
    },
    reservationCode: {
      type: String,
      required: true,
      unique: true
    },
    cancelledAt: {
      type: Date,
      default: null
    }
  },
  { timestamps: true }
);

const TicketModel = mongoose.model('Tickets', ticketSchema);

export default TicketModel;
