const mongoose = require('mongoose');

const commandSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  commandText: String,
  intent: String, // e.g., 'OPEN_APP', 'TYPE_TEXT', 'DELETE_FILE'
  timestamp: { type: Date, default: Date.now },
  status: String // 'Success' or 'Failed'
});

const CommandLog = mongoose.model('CommandLog', commandSchema);

module.exports = CommandLog;
