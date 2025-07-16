import mongoose from 'mongoose';

const LocationSchema = new mongoose.Schema({
  address: {
    type: String,
    required: true,
    maxlength: 255
  },
  city: {
    type: String,
    required: true,
    maxlength: 100
  },
  state: {
    type: String,
    required: true,
    maxlength: 100
  },
  country: {
    type: String,
    required: true,
    maxlength: 100
  },
  zipcode: {
    type: String,
    required: true,
    maxlength: 20
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

const Location = mongoose.models.Location || mongoose.model('Location', LocationSchema);
export default Location;